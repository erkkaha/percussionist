import { describe, expect, test } from 'bun:test';
import {
  agentConfigEntry,
  apiCredentials,
  buildConfigContent,
  envCredentials,
  oauthCredentials,
  parseAgentFile,
} from './config.js';

const BUILDER = `---
name: builder
description: Builder agent — implements a BUILD task, commits the work
mode: primary
temperature: 0.2
permission:
  edit: allow
  bash: allow
  webfetch: allow
---
You are a builder agent.

Implement the task.
`;

describe('parseAgentFile', () => {
  test('reads frontmatter scalars, nested permission map and body', () => {
    const p = parseAgentFile(BUILDER);
    expect(p.name).toBe('builder');
    expect(p.fields.mode).toBe('primary');
    expect(p.fields.temperature).toBe(0.2);
    expect(p.fields.permission).toEqual({ edit: 'allow', bash: 'allow', webfetch: 'allow' });
    expect(p.body).toBe('You are a builder agent.\n\nImplement the task.');
  });

  test('inline flow-map permission is accepted', () => {
    const p = parseAgentFile('---\nname: r\npermission: { edit: deny, bash: allow }\n---\nBody');
    expect(p.fields.permission).toEqual({ edit: 'deny', bash: 'allow' });
  });

  test('no frontmatter yields a prompt-only agent', () => {
    expect(parseAgentFile('Just a prompt')).toEqual({
      name: undefined,
      body: 'Just a prompt',
      fields: {},
    });
  });

  test('unparseable frontmatter keeps the prompt', () => {
    const p = parseAgentFile('---\nname: [oops\n---\nPrompt');
    expect(p.body).toBe('Prompt');
    expect(p.fields).toEqual({});
  });
});

describe('agentConfigEntry', () => {
  test('copies known keys and maps body to prompt, drops name and unknowns', () => {
    const p = parseAgentFile(`---\nname: x\nmode: subagent\nfoo: bar\ndescription: d\n---\nP`);
    expect(agentConfigEntry(p)).toEqual({ description: 'd', mode: 'subagent', prompt: 'P' });
  });
});

describe('buildConfigContent', () => {
  const cluster = JSON.stringify({
    $schema: 'https://opencode.ai/config.json',
    provider: {
      'llama.cpp': {
        npm: '@ai-sdk/openai-compatible',
        options: { baseURL: 'http://x/v1', apiKey: 'k1' },
      },
    },
    mcp: {
      'percussionist-dispatcher': {
        type: 'remote',
        url: 'http://127.0.0.1:4097/mcp',
        enabled: true,
      },
    },
  });
  const auth = JSON.stringify({
    'github-copilot': { type: 'oauth', access: 'a', refresh: 'r', expires: 1 },
    'opencode-go': { type: 'api', key: 'sk-go' },
  });

  test('leaves provider settings alone and classifies credentials', () => {
    const r = buildConfigContent({ configContent: cluster, authContent: auth });
    const cfg = JSON.parse(r.content);
    expect(cfg.provider['opencode-go']).toBeUndefined();
    expect(cfg.provider['llama.cpp'].options.apiKey).toBe('k1');
    expect(r.notes.some((n) => n.includes('opencode-go api key will be registered'))).toBe(true);
    // github-copilot is an env-method credential, not an unsupported one.
    expect(r.warnings).toEqual([]);
    expect(r.notes.some((n) => n.includes('github-copilot') && n.includes('GITHUB_TOKEN'))).toBe(
      true,
    );
  });

  test('keeps an existing dispatcher MCP entry and adds one when missing', () => {
    const kept = JSON.parse(
      buildConfigContent({ configContent: cluster, dispatcherMcpUrl: 'http://127.0.0.1:4097/mcp' })
        .content,
    );
    expect(Object.keys(kept.mcp)).toEqual(['percussionist-dispatcher']);

    const added = JSON.parse(
      buildConfigContent({ dispatcherMcpUrl: 'http://127.0.0.1:4097/mcp' }).content,
    );
    expect(added.mcp['percussionist-dispatcher']).toEqual({
      type: 'remote',
      url: 'http://127.0.0.1:4097/mcp',
      enabled: true,
    });
  });

  test('inlines mounted agent files under the legacy agent key', () => {
    const r = buildConfigContent({
      agentFiles: [
        { name: 'builder', content: BUILDER },
        { name: 'reviewer', content: '---\ndescription: R\nmode: subagent\n---\nReview.' },
      ],
    });
    const cfg = JSON.parse(r.content);
    expect(Object.keys(cfg.agent).sort()).toEqual(['builder', 'reviewer']);
    expect(cfg.agent.builder).toEqual({
      description: 'Builder agent — implements a BUILD task, commits the work',
      mode: 'primary',
      temperature: 0.2,
      permission: { edit: 'allow', bash: 'allow', webfetch: 'allow' },
      prompt: 'You are a builder agent.\n\nImplement the task.',
    });
    expect(cfg.agent.reviewer).toEqual({ description: 'R', mode: 'subagent', prompt: 'Review.' });
  });

  test('a file name is the fallback agent name; config-defined agents win', () => {
    const r = buildConfigContent({
      configContent: JSON.stringify({ agent: { builder: { prompt: 'from config' } } }),
      agentFiles: [
        { name: 'builder', content: 'from file' },
        { name: 'extra', content: 'E' },
      ],
    });
    const cfg = JSON.parse(r.content);
    expect(cfg.agent.builder).toEqual({ prompt: 'from config' });
    expect(cfg.agent.extra).toEqual({ prompt: 'E' });
  });

  test('classifies OpenCode 2 auth export entries and skips inactive ones', () => {
    const authV2 = JSON.stringify([
      {
        id: 'cred_1',
        integrationID: 'opencode',
        label: 'Default',
        active: true,
        value: {
          type: 'oauth',
          methodID: 'device',
          refresh: 'r',
          access: 'a',
          expires: 1234,
          metadata: { server: 'https://opencode.ai/console' },
        },
      },
      {
        integrationID: 'opencode-go',
        label: 'service',
        active: true,
        value: { type: 'key', key: 'sk-go' },
      },
      {
        integrationID: 'openai',
        active: false,
        value: {
          type: 'oauth',
          methodID: 'chatgpt-browser',
          refresh: 'r2',
          access: 'a2',
          expires: 1,
        },
      },
      { integrationID: 'custom', active: true, value: { type: 'external', methodID: 'x' } },
    ]);
    const r = buildConfigContent({ authContent: authV2 });
    expect(r.content).toBe('{}');
    expect(r.notes).toContain(
      'auth: opencode oauth credential (device) will be registered with the SDK',
    );
    expect(r.notes).toContain('auth: opencode-go api key will be registered with the SDK');
    expect(r.warnings).toEqual([
      'auth: custom credential of type "external" cannot be injected into the embedded host — ignored',
    ]);
  });

  test('invalid JSON inputs are reported, not thrown', () => {
    const r = buildConfigContent({ configContent: '{nope', authContent: 'x' });
    expect(r.content).toBe('{}');
    expect(r.warnings).toHaveLength(2);
  });
});

describe('apiCredentials', () => {
  test('returns api entries only, skipping oauth and malformed input', () => {
    const auth = JSON.stringify({
      'github-copilot': { type: 'oauth', access: 'a' },
      'opencode-go': { type: 'api', key: 'sk-go' },
      empty: { type: 'api', key: '' },
    });
    expect(apiCredentials(auth)).toEqual([{ providerID: 'opencode-go', key: 'sk-go' }]);
    expect(apiCredentials('{oops')).toEqual([]);
    expect(apiCredentials(undefined)).toEqual([]);
  });

  test('returns key entries from an OpenCode 2 auth export array', () => {
    const auth = JSON.stringify([
      {
        integrationID: 'opencode',
        label: 'service',
        active: true,
        value: { type: 'key', key: 'sk-service' },
      },
      {
        integrationID: 'opencode-go',
        active: false,
        value: { type: 'key', key: 'sk-off' },
      },
      { integrationID: 'bad', active: true, value: { type: 'key', key: '' } },
      {
        integrationID: 'oc',
        active: true,
        value: { type: 'oauth', methodID: 'device', refresh: 'r', access: 'a', expires: 1 },
      },
    ]);
    expect(apiCredentials(auth)).toEqual([{ providerID: 'opencode', key: 'sk-service' }]);
  });
});

describe('envCredentials', () => {
  test('maps the github-copilot oauth token to GITHUB_TOKEN, preferring refresh', () => {
    const auth = JSON.stringify({
      'github-copilot': { type: 'oauth', access: 'gho_a', refresh: 'gho_r', expires: 0 },
      'opencode-go': { type: 'api', key: 'sk' },
      other: { type: 'oauth', access: 'x' },
    });
    expect(envCredentials(auth)).toEqual([
      { providerID: 'github-copilot', env: 'GITHUB_TOKEN', value: 'gho_r' },
    ]);
    expect(
      envCredentials(JSON.stringify({ 'github-copilot': { type: 'oauth', access: 'gho_a' } })),
    ).toEqual([{ providerID: 'github-copilot', env: 'GITHUB_TOKEN', value: 'gho_a' }]);
    expect(envCredentials(undefined)).toEqual([]);
  });

  test('buildConfigContent notes the env mapping instead of warning', () => {
    const r = buildConfigContent({
      authContent: JSON.stringify({ 'github-copilot': { type: 'oauth', refresh: 'gho_r' } }),
    });
    expect(r.warnings).toEqual([]);
    expect(r.notes.some((n) => n.includes('GITHUB_TOKEN'))).toBe(true);
  });

  test('does not treat OpenCode 2 oauth entries as GITHUB_TOKEN', () => {
    const auth = JSON.stringify([
      {
        integrationID: 'github-copilot',
        active: true,
        value: { type: 'oauth', methodID: 'device', refresh: 'gho_r', access: 'gho_r', expires: 0 },
      },
    ]);
    expect(envCredentials(auth)).toEqual([]);
  });
});

describe('oauthCredentials', () => {
  test('parses active oauth entries from an OpenCode 2 auth export', () => {
    const auth = JSON.stringify([
      {
        id: 'cred_1',
        integrationID: 'opencode',
        label: 'Default',
        active: true,
        value: {
          type: 'oauth',
          methodID: 'device',
          refresh: 'refresh-token',
          access: 'access-token',
          expires: 1798733828337,
          metadata: { server: 'https://opencode.ai/console', accountID: 'acc_1' },
        },
      },
      {
        integrationID: 'github-copilot',
        active: true,
        value: { type: 'oauth', methodID: 'device', refresh: 'r', access: 'a', expires: 0 },
      },
      {
        integrationID: 'openai',
        active: false,
        value: {
          type: 'oauth',
          methodID: 'chatgpt-browser',
          refresh: 'r',
          access: 'a',
          expires: 1,
        },
      },
      { integrationID: 'external', active: true, value: { type: 'external', methodID: 'x' } },
      {
        integrationID: 'broken',
        active: true,
        value: { type: 'oauth', methodID: 'device', refresh: 'r', access: 'a', expires: -1 },
      },
      {
        integrationID: 'float',
        active: true,
        value: { type: 'oauth', methodID: 'device', refresh: 'r', access: 'a', expires: 1.5 },
      },
    ]);
    expect(oauthCredentials(auth)).toEqual([
      {
        providerID: 'opencode',
        methodID: 'device',
        refresh: 'refresh-token',
        access: 'access-token',
        expires: 1798733828337,
        metadata: { server: 'https://opencode.ai/console', accountID: 'acc_1' },
        label: 'Default',
      },
      {
        providerID: 'github-copilot',
        methodID: 'device',
        refresh: 'r',
        access: 'a',
        expires: 0,
      },
    ]);
  });

  test('maps legacy v1 oauth entries to their v2 methods and metadata', () => {
    const auth = JSON.stringify({
      openai: { type: 'oauth', refresh: 'r1', access: 'a1', expires: 5, accountId: 'acc_1' },
      anthropic: {
        type: 'oauth',
        refresh: 'r2',
        access: 'a2',
        expires: 6,
        enterpriseUrl: 'https://ghe.example',
      },
      'github-copilot': { type: 'oauth', refresh: 'gho', access: 'gho' },
    });
    expect(oauthCredentials(auth)).toEqual([
      {
        providerID: 'openai',
        methodID: 'chatgpt-browser',
        refresh: 'r1',
        access: 'a1',
        expires: 5,
        metadata: { accountID: 'acc_1' },
      },
      {
        providerID: 'anthropic',
        methodID: 'oauth',
        refresh: 'r2',
        access: 'a2',
        expires: 6,
        metadata: { enterpriseUrl: 'https://ghe.example' },
      },
    ]);
    expect(oauthCredentials('{oops')).toEqual([]);
    expect(oauthCredentials(undefined)).toEqual([]);
  });
});
