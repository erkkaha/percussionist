// config.ts — assemble the OpenCode 2 host configuration from the same inputs
// the v1 runner received, so the operator needs no engine-specific plumbing.
//
//   OPENCODE_CONFIG_CONTENT  cluster opencode.json (providers, models, mcp) —
//                            v1 schema; the SDK normalizes it (provider→providers,
//                            npm→package, options→settings, mcp→mcp.servers).
//   OPENCODE_AUTH_CONTENT    credentials blob: either v1 auth.json
//                            ({ "<provider>": { type, key | oauth… } }) or an
//                            OpenCode 2 `opencode auth export` array
//                            ([{ integrationID, label?, active?, value }]).
//   agents/*.md              ClusterAgent files mounted by the operator, in
//                            opencode's agent-file format (frontmatter + prompt).
//
// Two things v2 no longer does for us:
//   - It has no OPENCODE_AUTH_CONTENT. Credentials live in its database, and
//     the embedded host's database is in-memory (so its legacy auth.json import
//     never runs). API keys and OAuth credentials are therefore registered at
//     runtime through the SDK (see RunnerHost.connectCredentials). OpenCode
//     2.6+ stores OpenCode account / Console sign-ins as an OAuth credential
//     under integration `opencode`; those are passed through `credential.create`
//     with the exported methodID/metadata.
//   - Agent files in the XDG config directory were not observed to load in
//     2.0.10 (see the spike notes), so agents are inlined under the legacy
//     `agent` key, which v2 migrates to `agents`.

import { parse as parseYaml } from 'yaml';

export type AgentFile = { name: string; content: string };

export type BuildConfigOptions = {
  configContent?: string;
  authContent?: string;
  agentFiles?: AgentFile[];
  /** When set, guarantees an MCP entry pointing at the dispatcher. */
  dispatcherMcpUrl?: string;
};

export type BuildConfigResult = {
  /** JSON document for OpenCode.create({ config: { content } }). */
  content: string;
  /** Human-readable notes: what was injected, what could not be. */
  notes: string[];
  warnings: string[];
};

type Json = Record<string, unknown>;

function asObject(v: unknown): Json {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {};
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Frontmatter keys copied onto the agent definition. Anything else is dropped. */
const AGENT_KEYS = [
  'description',
  'mode',
  'model',
  'temperature',
  'top_p',
  'permission',
  'tools',
  'disable',
  'color',
  'steps',
] as const;

export type ParsedAgent = { name?: string; body: string; fields: Json };

export function parseAgentFile(content: string): ParsedAgent {
  const match = FRONTMATTER.exec(content);
  if (!match) return { body: content.trim(), fields: {} };
  const body = content.slice(match[0].length).trim();
  let fields: Json = {};
  try {
    fields = asObject(parseYaml(match[1] ?? ''));
  } catch {
    // Unparseable frontmatter: keep the prompt, lose the metadata. A prompt-only
    // agent is more useful than no agent.
  }
  const name = typeof fields.name === 'string' ? fields.name : undefined;
  return { name, body, fields };
}

/** Build the legacy-`agent` config entry for one mounted agent file. */
export function agentConfigEntry(parsed: ParsedAgent): Json {
  const entry: Json = {};
  for (const k of AGENT_KEYS) {
    if (parsed.fields[k] !== undefined) entry[k] = parsed.fields[k];
  }
  if (parsed.body) entry.prompt = parsed.body;
  return entry;
}

export function buildConfigContent(opts: BuildConfigOptions): BuildConfigResult {
  const notes: string[] = [];
  const warnings: string[] = [];

  let config: Json = {};
  if (opts.configContent && opts.configContent.trim() !== '') {
    try {
      config = asObject(JSON.parse(opts.configContent));
      notes.push(
        `config: ${Object.keys(config).length} top-level key(s) from OPENCODE_CONFIG_CONTENT`,
      );
    } catch (e) {
      warnings.push(
        `config: OPENCODE_CONFIG_CONTENT is not valid JSON — ignored (${e instanceof Error ? e.message : String(e)})`,
      );
    }
  }

  // --- credentials ---------------------------------------------------------------
  // API keys are NOT written into the config document. A `providers.<id>.
  // settings.apiKey` entry makes the catalog provider's models appear in
  // model.list before the connection registered through integration.connect.key
  // is routable, which defeats RunnerHost's readiness check (observed in-cluster:
  // "Model unavailable" on the first prompt). Keys and OAuth credentials go
  // through parseAuthContent() → RunnerHost instead; this block only reports
  // what cannot be registered.
  if (opts.authContent && opts.authContent.trim() !== '') {
    const parsed = parseAuthContent(opts.authContent);
    if (parsed.error) {
      warnings.push(`auth: OPENCODE_AUTH_CONTENT is not valid JSON — ignored (${parsed.error})`);
    }
    for (const cred of parsed.api) {
      notes.push(`auth: ${cred.providerID} api key will be registered with the SDK`);
    }
    for (const cred of parsed.env) {
      notes.push(`auth: ${cred.providerID} token will be exposed as ${cred.env}`);
    }
    for (const cred of parsed.oauth) {
      notes.push(
        `auth: ${cred.providerID} oauth credential (${cred.methodID}) will be registered with the SDK`,
      );
    }
    for (const cred of parsed.unsupported) {
      warnings.push(
        `auth: ${cred.providerID} credential of type "${cred.type}" cannot be injected into the embedded host — ignored`,
      );
    }
  }

  // --- dispatcher MCP ----------------------------------------------------------
  if (opts.dispatcherMcpUrl) {
    const mcp = asObject(config.mcp);
    const present = Object.values(mcp).some((v) => asObject(v).url === opts.dispatcherMcpUrl);
    if (!present) {
      mcp['percussionist-dispatcher'] = {
        type: 'remote',
        url: opts.dispatcherMcpUrl,
        enabled: true,
      };
      notes.push(`mcp: added percussionist-dispatcher → ${opts.dispatcherMcpUrl}`);
    }
    config.mcp = mcp;
  }

  // --- agents ------------------------------------------------------------------
  if (opts.agentFiles && opts.agentFiles.length > 0) {
    const agents = asObject(config.agent);
    for (const file of opts.agentFiles) {
      const parsed = parseAgentFile(file.content);
      const name = parsed.name ?? file.name;
      if (!name) continue;
      if (agents[name] !== undefined) {
        notes.push(`agent: ${name} already defined in config — mounted file not applied`);
        continue;
      }
      agents[name] = agentConfigEntry(parsed);
    }
    config.agent = agents;
    notes.push(`agents: ${Object.keys(agents).join(', ') || '(none)'}`);
  }

  return { content: JSON.stringify(config), notes, warnings };
}

/**
 * v1 `type: oauth` entries that are really a long-lived token the SDK can take
 * from the environment. OpenCode 1.x stored the GitHub device-flow token
 * (`gho_…`, expires 0) under github-copilot's `refresh`/`access` and minted
 * short-lived Copilot tokens from it. Keep that mapping for legacy v1 blobs;
 * OpenCode 2 exports store GitHub Copilot device credentials as oauth entries
 * with a methodID, which are registered directly via the SDK.
 */
export const OAUTH_ENV_CREDENTIALS: Record<string, { env: string; fields: string[] }> = {
  'github-copilot': { env: 'GITHUB_TOKEN', fields: ['refresh', 'access'] },
};

export type EnvCredential = { providerID: string; env: string; value: string };
export type ApiCredential = { providerID: string; key: string };
export type OAuthCredential = {
  providerID: string;
  methodID: string;
  refresh: string;
  access: string;
  expires: number;
  metadata?: Record<string, unknown>;
  label?: string;
};

type UnsupportedCredential = { providerID: string; type: string };

type ParsedAuth = {
  /** JSON parse/shape error, if any. */
  error?: string;
  api: ApiCredential[];
  env: EnvCredential[];
  oauth: OAuthCredential[];
  unsupported: UnsupportedCredential[];
};

/** Method IDs OpenCode 2's legacy auth.json migration assigns to v1 providers. */
function legacyOAuthMethodID(providerID: string): string {
  if (providerID === 'openai') return 'chatgpt-browser';
  if (['github-copilot', 'opencode', 'xai'].includes(providerID)) return 'device';
  return 'oauth';
}

function nonNegativeInt(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : undefined;
}

function parseAuthContent(authContent: string | undefined): ParsedAuth {
  const out: ParsedAuth = { api: [], env: [], oauth: [], unsupported: [] };
  if (!authContent || authContent.trim() === '') return out;

  let root: unknown;
  try {
    root = JSON.parse(authContent);
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
    return out;
  }

  if (Array.isArray(root)) {
    // OpenCode 2 `opencode auth export`: [{ integrationID, label, active, value }]
    for (const raw of root) {
      const entry = asObject(raw);
      const providerID = typeof entry.integrationID === 'string' ? entry.integrationID : '';
      if (!providerID) continue;
      if (entry.active === false) continue;
      const value = asObject(entry.value);
      const type = typeof value.type === 'string' ? value.type : 'unknown';
      if (type === 'key') {
        if (typeof value.key === 'string' && value.key !== '') {
          out.api.push({ providerID, key: value.key });
        } else {
          out.unsupported.push({ providerID, type });
        }
      } else if (type === 'oauth') {
        const methodID = typeof value.methodID === 'string' ? value.methodID : '';
        const refresh = typeof value.refresh === 'string' ? value.refresh : '';
        const access = typeof value.access === 'string' ? value.access : '';
        const expires = nonNegativeInt(value.expires);
        if (methodID && refresh && access && expires !== undefined) {
          const metadata = asObject(value.metadata);
          const label = typeof entry.label === 'string' && entry.label ? entry.label : undefined;
          out.oauth.push({
            providerID,
            methodID,
            refresh,
            access,
            expires,
            ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
            ...(label ? { label } : {}),
          });
        } else {
          out.unsupported.push({ providerID, type });
        }
      } else {
        // `external` credentials reference secrets managed outside the store.
        out.unsupported.push({ providerID, type });
      }
    }
    return out;
  }

  const auth = asObject(root);
  if (!root || typeof root !== 'object') {
    out.error = 'expected a JSON object or array';
    return out;
  }

  // v1 auth.json: { "<provider>": { type: "api", key } | { type: "oauth", … } }
  for (const [providerID, raw] of Object.entries(auth)) {
    const entry = asObject(raw);
    const type = typeof entry.type === 'string' ? entry.type : 'unknown';
    if (type === 'api') {
      if (typeof entry.key === 'string' && entry.key !== '') {
        out.api.push({ providerID, key: entry.key });
      } else {
        out.unsupported.push({ providerID, type });
      }
    } else if (type === 'oauth') {
      const envMap = OAUTH_ENV_CREDENTIALS[providerID];
      if (envMap) {
        const value = envMap.fields
          .map((f) => entry[f])
          .find((v): v is string => typeof v === 'string' && v !== '');
        if (value) {
          out.env.push({ providerID, env: envMap.env, value });
        } else {
          out.unsupported.push({ providerID, type });
        }
        continue;
      }
      const refresh = typeof entry.refresh === 'string' ? entry.refresh : '';
      const access = typeof entry.access === 'string' ? entry.access : '';
      const expires = nonNegativeInt(entry.expires);
      if (refresh && access && expires !== undefined) {
        const metadata: Record<string, unknown> = {};
        if (typeof entry.accountId === 'string' && entry.accountId !== '') {
          metadata.accountID = entry.accountId;
        }
        if (typeof entry.enterpriseUrl === 'string' && entry.enterpriseUrl !== '') {
          metadata.enterpriseUrl = entry.enterpriseUrl;
        }
        out.oauth.push({
          providerID,
          methodID: legacyOAuthMethodID(providerID),
          refresh,
          access,
          expires,
          ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
        });
      } else {
        out.unsupported.push({ providerID, type });
      }
    } else {
      out.unsupported.push({ providerID, type });
    }
  }
  return out;
}

/** Env-var credentials derived from v1 oauth entries (see OAUTH_ENV_CREDENTIALS). */
export function envCredentials(authContent: string | undefined): EnvCredential[] {
  return parseAuthContent(authContent).env;
}

/** API keys from a v1 auth.json or OpenCode 2 auth export, for RunnerHost. */
export function apiCredentials(authContent: string | undefined): ApiCredential[] {
  return parseAuthContent(authContent).api;
}

/** OAuth credentials from a v1 auth.json or OpenCode 2 auth export, for RunnerHost. */
export function oauthCredentials(authContent: string | undefined): OAuthCredential[] {
  return parseAuthContent(authContent).oauth;
}
