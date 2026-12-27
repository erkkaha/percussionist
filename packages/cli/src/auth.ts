// `beatctl auth import` — push the user's local OpenCode credentials into
// a cluster Secret so run pods can consume them via OPENCODE_AUTH_CONTENT.
//
// Why this exists
// ---------------
// Several OpenCode providers only auth via OAuth device-code flows (GitHub
// Copilot, ChatGPT Plus, Claude Pro, and OpenCode Console / Go subscriptions).
// There's no static API key to drop into `llmKeysSecret`. OpenCode 1.x stored
// them in $XDG_DATA_HOME/opencode/auth.json; OpenCode 2 stores them in
// $XDG_DATA_HOME/opencode/opencode.db and can print them in the same shape as
// `opencode auth export` (a JSON array). The cluster Secret is projected into
// run pods as `OPENCODE_AUTH_CONTENT`, which runner-opencode accepts in either
// shape and registers with the embedded SDK:
//
//   workstation: `opencode auth login <provider>`   (once, interactively)
//   workstation: `beatctl auth import`              (copy into cluster)
//   cluster:     spec.secrets.authSecret            (run pods, wired by operator)
//                manager Deployment env             (embedded manager agent)
//   pod:         runner-opencode reads OPENCODE_AUTH_CONTENT (zero config)
//
// Default behaviour is "import every active provider found locally" because
// that's what most users want the first time. Filter with `--provider`.
// `--file` accepts either a legacy auth.json object or `opencode auth export`
// output.

import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { CoreV1Api, V1Secret } from '@kubernetes/client-node';
import { PatchStrategy, setHeaderOptions } from '@kubernetes/client-node';
import { patchWebAuthSecret } from './auth-keys.js';
import { fatal, loadKube } from './kube.js';

export interface AuthImportOpts {
  namespace: string;
  name: string;
  key: string;
  provider?: string[];
  file?: string;
  dryRun?: boolean;
}

// We don't re-validate credential values — that's OpenCode's job. We just pass
// the blob through in whichever shape the source used.
type Json = Record<string, unknown>;
type AuthEntry = Json;
type AuthFile = Record<string, AuthEntry>;
export type AuthCredentialV2 = {
  [key: string]: unknown;
  integrationID: string;
  value: AuthEntry;
};
type ParsedAuth =
  | { format: 'v1'; entries: AuthFile }
  | { format: 'v2'; entries: AuthCredentialV2[] };
type LoadedAuth = { parsed: ParsedAuth; source: string };

function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function dataDir(): string {
  // Honour $XDG_DATA_HOME first (opencode does the same), fall back to
  // the Linux/macOS default of ~/.local/share. Windows is outside
  // percussionist's support surface.
  const xdg = process.env.XDG_DATA_HOME;
  return xdg && xdg.length > 0 ? xdg : path.join(os.homedir(), '.local', 'share');
}

// Exported for unit tests.
export function authJsonPath(override?: string): string {
  if (override) return override;
  return path.join(dataDir(), 'opencode', 'auth.json');
}

/** OpenCode 2's credential database path (override is for tests). */
export function authDbPath(override?: string): string {
  if (override) return override;
  return path.join(dataDir(), 'opencode', 'opencode.db');
}

/** Read OpenCode 2's `credential` table as an `opencode auth export` array. */
export function readAuthDb(dbPath: string): AuthCredentialV2[] {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  try {
    const rows = db
      .prepare(
        'SELECT id, integration_id, label, active, value FROM credential ORDER BY time_created, id',
      )
      .all() as unknown as Array<{
      id?: unknown;
      integration_id?: unknown;
      label?: unknown;
      active?: unknown;
      value?: unknown;
    }>;
    const entries: AuthCredentialV2[] = [];
    for (const row of rows) {
      if (typeof row.integration_id !== 'string' || row.integration_id === '') continue;
      if (typeof row.value !== 'string') continue;
      let value: unknown;
      try {
        value = JSON.parse(row.value);
      } catch {
        continue;
      }
      if (!isRecord(value)) continue;
      entries.push({
        ...(typeof row.id === 'string' ? { id: row.id } : {}),
        integrationID: row.integration_id,
        ...(typeof row.label === 'string' ? { label: row.label } : {}),
        active: Boolean(row.active),
        value,
      });
    }
    return entries;
  } finally {
    db.close();
  }
}

function parseAuthText(raw: string, source: string): ParsedAuth {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.error(`beatctl: failed to parse ${source}: ${(e as Error).message}`);
    process.exit(1);
  }
  if (Array.isArray(parsed)) {
    const entries: AuthCredentialV2[] = [];
    for (const item of parsed) {
      if (
        !isRecord(item) ||
        typeof item.integrationID !== 'string' ||
        item.integrationID === '' ||
        !isRecord(item.value)
      ) {
        console.error(
          `beatctl: failed to parse ${source}: expected OpenCode 2 credential entries with integrationID and value`,
        );
        process.exit(1);
      }
      entries.push({ ...item, integrationID: item.integrationID, value: item.value });
    }
    return { format: 'v2', entries };
  }
  if (isRecord(parsed)) return { format: 'v1', entries: parsed as AuthFile };
  console.error(`beatctl: failed to parse ${source}: expected a JSON object or array`);
  process.exit(1);
}

function readSourceFile(file: string): string {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    const err = e as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') {
      console.error(
        `beatctl: ${file} not found. Run \`opencode auth login\` first, or pass an \`opencode auth export\` file with --file.`,
      );
      process.exit(1);
    }
    throw e;
  }
}

function loadAuthSource(fileOverride?: string): LoadedAuth {
  if (fileOverride) {
    return {
      parsed: parseAuthText(readSourceFile(fileOverride), fileOverride),
      source: fileOverride,
    };
  }

  // OpenCode 2's database is authoritative when it has credentials. Legacy
  // auth.json files can linger from OpenCode 1 after migration; only fall back
  // to them when the v2 store is absent or empty.
  const dbPath = authDbPath();
  let dbError: unknown;
  if (fs.existsSync(dbPath)) {
    try {
      const entries = readAuthDb(dbPath);
      if (entries.length > 0) {
        return { parsed: { format: 'v2', entries }, source: dbPath };
      }
    } catch (e) {
      dbError = e;
    }
  }
  const legacyPath = authJsonPath();
  if (fs.existsSync(legacyPath)) {
    return {
      parsed: parseAuthText(readSourceFile(legacyPath), legacyPath),
      source: legacyPath,
    };
  }
  if (dbError) {
    console.error(`beatctl: failed to read ${dbPath}: ${(dbError as Error).message}`);
    process.exit(1);
  }
  console.error(`beatctl: no OpenCode credentials found at ${dbPath} or ${legacyPath}.`);
  console.error(
    '         Run `opencode auth login` first, or pass `--file` with JSON from `opencode auth export`.',
  );
  process.exit(1);
}

// Present a token safely — never print the raw value, but give enough
// signal that the user can tell providers apart ("yes that's the right
// Copilot account"). Exported for unit tests.
export function summarise(entry: AuthEntry): string {
  // OpenCode 2 export entry: { integrationID, value: { … } }
  if (typeof entry.integrationID === 'string' && isRecord(entry.value)) {
    const value = entry.value;
    const type = typeof value.type === 'string' ? value.type : 'unknown';
    const parts: string[] = [`type=${type}`];
    if (type === 'oauth') {
      if (typeof value.methodID === 'string' && value.methodID) {
        parts.push(`method=${value.methodID}`);
      }
      const ref =
        typeof value.refresh === 'string'
          ? value.refresh
          : typeof value.access === 'string'
            ? value.access
            : '';
      if (ref) parts.push(`token=${ref.slice(0, 4)}…${ref.slice(-4)} (${ref.length}c)`);
    } else if (type === 'key') {
      const k = typeof value.key === 'string' ? value.key : '';
      if (k) parts.push(`key=${k.slice(0, 4)}…${k.slice(-4)} (${k.length}c)`);
    }
    return parts.join(', ');
  }

  const parts: string[] = [];
  const t = typeof entry.type === 'string' ? entry.type : 'unknown';
  parts.push(`type=${t}`);
  if (t === 'oauth') {
    // Show only provenance-level hints. `refresh`/`access` are the same
    // long-lived GitHub OAuth token for copilot; for other providers the
    // distinction may matter, but we don't need to know.
    const ref = typeof entry.refresh === 'string' ? entry.refresh : '';
    if (ref) parts.push(`token=${ref.slice(0, 4)}…${ref.slice(-4)} (${ref.length}c)`);
    if (typeof entry.enterpriseUrl === 'string' && entry.enterpriseUrl) {
      parts.push(`ghe=${entry.enterpriseUrl}`);
    }
  } else if (t === 'api') {
    const k = typeof entry.key === 'string' ? entry.key : '';
    if (k) parts.push(`key=${k.slice(0, 4)}…${k.slice(-4)} (${k.length}c)`);
  }
  return parts.join(', ');
}

// Exported for unit tests (created-vs-updated Secret semantics are exercised
// with a fake CoreV1Api).
export async function upsertSecret(
  core: CoreV1Api,
  namespace: string,
  name: string,
  key: string,
  jsonBlob: string,
): Promise<'created' | 'updated'> {
  const body: V1Secret = {
    apiVersion: 'v1',
    kind: 'Secret',
    metadata: {
      name,
      namespace,
      labels: {
        // Mirror the managed-by convention even though the operator
        // doesn't reconcile this Secret — helps humans running kubectl.
        'app.kubernetes.io/managed-by': 'percussionist',
        'percussionist.dev/component': 'auth',
      },
    },
    type: 'Opaque',
    stringData: { [key]: jsonBlob },
  };

  try {
    await core.readNamespacedSecret({ name, namespace });
    // Exists: patch only our key. The auth.json blob itself is still
    // replaced wholesale (the local file is authoritative — partial merges
    // of its *entries* invite "stale provider kept around" bugs after a
    // logout), but sibling keys are preserved: the agent-auth Secret also
    // carries CLAUDE_CODE_OAUTH_TOKEN for the claude engine, and a
    // whole-Secret replace here silently wiped it.
    await core.patchNamespacedSecret(
      {
        name,
        namespace,
        body: { metadata: { labels: body.metadata?.labels }, stringData: { [key]: jsonBlob } },
      },
      setHeaderOptions('Content-Type', PatchStrategy.MergePatch),
    );
    return 'updated';
  } catch (e) {
    const code = (e as { code?: number }).code;
    if (code !== 404) throw e;
    await core.createNamespacedSecret({ namespace, body });
    return 'created';
  }
}

export async function runAuthImport(opts: AuthImportOpts): Promise<void> {
  const { parsed, source } = loadAuthSource(opts.file);
  const requested = opts.provider && opts.provider.length > 0 ? opts.provider : undefined;

  let summaries: Array<{ id: string; summary: string }>;
  let blob: string;

  if (parsed.format === 'v1') {
    const auth = parsed.entries;
    const allProviders = Object.keys(auth);
    if (allProviders.length === 0) {
      console.error(`beatctl: ${source} is empty. Run \`opencode auth login <provider>\` first.`);
      process.exit(1);
    }
    let pick: string[];
    if (requested) {
      const missing = requested.filter((p) => !(p in auth));
      if (missing.length > 0) {
        console.error(`beatctl: provider(s) not found in ${source}: ${missing.join(', ')}`);
        console.error(`         available: ${allProviders.join(', ')}`);
        process.exit(1);
      }
      pick = requested;
    } else {
      pick = allProviders;
    }
    const subset: AuthFile = {};
    summaries = [];
    for (const id of pick) {
      const entry = auth[id];
      if (!entry) {
        console.error(`Provider "${id}" not found in auth file`);
        process.exit(1);
      }
      subset[id] = entry;
      summaries.push({ id, summary: summarise(entry) });
    }
    blob = JSON.stringify(subset);
  } else {
    const entries = parsed.entries;
    if (entries.length === 0) {
      console.error(`beatctl: ${source} is empty. Run \`opencode auth login\` first.`);
      process.exit(1);
    }
    const active = entries.filter((e) => e.active !== false);
    if (active.length === 0) {
      console.error(
        `beatctl: ${source} has no active credentials. Run \`opencode auth login\` first.`,
      );
      process.exit(1);
    }
    const allProviders = Array.from(new Set(active.map((e) => e.integrationID)));
    let selected: AuthCredentialV2[];
    if (requested) {
      const missing = requested.filter((p) => !allProviders.includes(p));
      if (missing.length > 0) {
        console.error(`beatctl: provider(s) not found in ${source}: ${missing.join(', ')}`);
        console.error(`         available: ${allProviders.join(', ')}`);
        process.exit(1);
      }
      const wanted = new Set(requested);
      selected = active.filter((e) => wanted.has(e.integrationID));
    } else {
      selected = active;
    }
    summaries = selected.map((e) => ({ id: e.integrationID, summary: summarise(e) }));
    blob = JSON.stringify(selected);
  }

  // Human-readable preamble. Always printed, including under --dry-run.
  console.error(`Source: ${source}`);
  console.error(`Target: Secret "${opts.name}" (key "${opts.key}") in ns "${opts.namespace}"`);
  console.error('Providers:');
  for (const { id, summary } of summaries) {
    console.error(`  - ${id}  [${summary}]`);
  }

  if (opts.dryRun) {
    console.error(`\n--dry-run: no changes made. Secret payload size: ${blob.length} bytes.`);
    return;
  }

  const { core } = loadKube();
  const action = await upsertSecret(core, opts.namespace, opts.name, opts.key, blob).catch((e) =>
    fatal('upsert secret', e),
  );
  console.error(`\nSecret ${action}.`);
  console.error(`\nReference it in Run specs with:`);
  console.error(`  spec:`);
  console.error(`    secrets:`);
  console.error(`      authSecret:`);
  console.error(`        name: ${opts.name}`);
  if (opts.key !== 'auth.json') {
    console.error(`        key: ${opts.key}`);
  }
  console.error(
    `\nOr with beatctl submit --auth-secret ${opts.name}${opts.key !== 'auth.json' ? ` --auth-key ${opts.key}` : ''}.`,
  );
  console.error(`\nRun pods pick up the new credentials on their next run.`);
  console.error(`Restart the manager so its embedded OpenCode host reloads them:`);
  console.error(`  kubectl -n ${opts.namespace} rollout restart deploy/percussionist-manager`);
}

// ---------------------------------------------------------------------------
// `beatctl auth web-token` — manage the web UI auth token.
//
// The token is stored in a K8s Secret named "web-auth" with keys:
//   token     — the AUTH_SECRET value (any string)
//   disabled  — "1" when auth is disabled, absent otherwise
//
// The web Deployment reads these via envFrom/secretKeyRef (see k8s/deploy/web.yaml).

const WEB_AUTH_SECRET = 'web-auth';
const TOKEN_KEY = 'token';
const DISABLED_KEY = 'disabled';

export interface WebTokenShowOpts {
  namespace: string;
}

export async function runWebTokenShow(opts: WebTokenShowOpts): Promise<void> {
  const { core } = loadKube();

  let secret: V1Secret;
  try {
    secret = await core.readNamespacedSecret({ name: WEB_AUTH_SECRET, namespace: opts.namespace });
  } catch {
    console.error('beatctl: no web-auth Secret found — auth is not configured.');
    console.error('         Set a token with: beatctl auth web-token set <token>');
    process.exit(1);
  }

  const token = secret.data?.[TOKEN_KEY];
  const disabled = secret.data?.[DISABLED_KEY];
  const isDisabled = disabled && atob(disabled) === '1';

  if (token) {
    const decoded = atob(token);
    console.log(decoded);
  }

  if (isDisabled) {
    console.error(
      '\nAuth is DISABLED (AUTH_DISABLED=1). Use `beatctl auth web-token enable` to enforce.',
    );
  } else if (!token) {
    console.error('\nNo token set. Auth is effectively disabled (AUTH_SECRET is empty).');
    console.error('Set a token with: beatctl auth web-token set <token>');
  }
}

export interface WebTokenSetOpts {
  namespace: string;
  token: string;
  dryRun?: boolean;
}

export async function runWebTokenSet(opts: WebTokenSetOpts): Promise<void> {
  // Route through patchWebAuthSecret so sibling keys (session-secret,
  // github-*, legacy-token-auth, disabled) are carried forward rather than
  // wiped by a full Secret replace.
  await patchWebAuthSecret(opts.namespace, { [TOKEN_KEY]: opts.token }, opts.dryRun === true);
}

export interface WebTokenRotateOpts {
  namespace: string;
  dryRun?: boolean;
}

export async function runWebTokenRotate(opts: WebTokenRotateOpts): Promise<void> {
  const token = randomBytes(32).toString('hex');
  if (opts.dryRun) {
    console.error(`--dry-run: would set token to "${token}"`);
    return;
  }
  await runWebTokenSet({ namespace: opts.namespace, token, dryRun: false });
}

export interface WebTokenToggleOpts {
  namespace: string;
  disable: boolean;
  dryRun?: boolean;
}

export async function runWebTokenToggle(opts: WebTokenToggleOpts): Promise<void> {
  // Both branches route through patchWebAuthSecret so sibling keys are
  // preserved. The disable branch sets disabled="1"; the enable branch sets
  // nothing but removes the disabled key (if present).
  if (opts.disable) {
    await patchWebAuthSecret(opts.namespace, { [DISABLED_KEY]: '1' }, opts.dryRun === true);
  } else {
    await patchWebAuthSecret(opts.namespace, {}, opts.dryRun === true, undefined, [DISABLED_KEY]);
  }
}
