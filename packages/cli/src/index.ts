#!/usr/bin/env node

// beatctl — the percussionist CLI.
//
// Subcommands are thin: each one does argument parsing here and delegates to
// a focused module. Global flags (--namespace) are repeated on every command
// rather than hoisted so `beatctl logs foo -n ns` reads naturally.

import type { TaskPhase } from '@percussionist/api';
import { Command } from 'commander';
import { runAgentCreate, runAgentDelete, runAgentGet, runAgentList } from './agent.js';
import { runAttach } from './attach.js';
import {
  runAuthImport,
  runWebTokenRotate,
  runWebTokenSet,
  runWebTokenShow,
  runWebTokenToggle,
} from './auth.js';
import {
  runAuthKeyList,
  runAuthKeyRotate,
  runGithubAllow,
  runGithubSetApp,
  runMcpTokenRotate,
  runSessionSecretRotate,
} from './auth-keys.js';
import { runAuthLogin, runAuthLogout, runAuthWhoami } from './auth-login.js';
import {
  runBoardFindings,
  runBoardGet,
  runBoardPlan,
  runBoardTaskAdd,
  runBoardTaskApprove,
  runBoardTaskInteractive,
  runBoardTaskMove,
  runBoardTaskRemove,
  runBoardTaskRequestChanges,
  runBoardTaskRetry,
} from './board.js';
import { runCancel } from './cancel.js';
import { runChat } from './chat.js';
import { type DeployOpts, runDeploy } from './deploy.js';
import { runDoctor } from './doctor.js';
import { runGithubTokenCreate } from './github-token.js';
import { DEFAULT_NAMESPACE } from './kube.js';
import { runLogs } from './logs.js';
import { runProjectCreate, runProjectDelete, runProjectGet, runProjectList } from './project.js';
import { runSshKeyCreate } from './ssh-key.js';
import { createAgentFileAccumulator, runSubmit } from './submit.js';
import { runValidateAgents } from './validate.js';
import { runGet, runLs } from './view.js';
import { runWait } from './wait.js';
import { runWeb } from './web.js';

const program = new Command();

program
  .name('beatctl')
  .description('CLI for percussionist — orchestrate OpenCode runs on Kubernetes')
  .version('0.1.0');

// deploy --------------------------------------------------------------------
// The deploy option set is factored out so the flag → DeployOpts mapping can be
// unit-tested (see parseDeployArgs) without invoking a real deploy.
function withDeployOptions(cmd: Command): Command {
  return cmd
    .description('install or remove percussionist CRDs and deployments')
    .option('-n, --namespace <ns>', 'namespace for rollout checks', DEFAULT_NAMESPACE)
    .option('--repo-root <path>', 'repo root containing k8s/crds and k8s/deploy', process.cwd())
    .option('--down', 'remove deployed resources', false)
    .option('--no-wait', "don't wait for deployment rollout")
    .option(
      '--gitops',
      'install via Flux so upgrades include CRDs (installs source- and kustomize-controller)',
      false,
    )
    .option('--release <tag>', 'release tag to pin under --gitops (default: this checkout)')
    .option(
      '--platform <platform>',
      'target platform: auto|minikube|microk8s|generic (default: auto; auto-detects from the cluster)',
      'auto',
    )
    .option(
      '--domain <host>',
      'base domain for the dashboard + wildcard cert (default: <node-ip>.nip.io)',
    )
    .option('--http-port <port>', 'override the ingress HTTP port', (v: string) => Number(v))
    .option(
      '--https-port <port>',
      'override the ingress HTTPS port (NodePort pin target on microk8s)',
      (v: string) => Number(v),
    )
    .option('--storage-class <name>', 'override DEFAULT_STORAGE_CLASS in the operator manifest')
    .option('--ingress-class <name>', 'override the IngressClass')
    .option(
      '--skip-tls',
      'skip TLS setup (no cert, no default-cert wiring, no port pinning)',
      false,
    )
    .option('--tls-secret <ns>/<name>', 'TLS Secret name (default: percussionist-tls-wildcard)')
    .option('--database-url <url>', 'PostgreSQL URL for the percussionist-db Secret')
    .option(
      '--database-storage-class <name>',
      'StorageClass for the bundled PostgreSQL PVC (default: the cluster default class)',
    );
}

withDeployOptions(program.command('deploy')).action(runDeploy);

/**
 * Parse a `beatctl deploy` argument vector into a `DeployOpts` without running the
 * deploy. Used by the unit tests to assert the flag → DeployOpts mapping (e.g.
 * `--skip-tls` → `skipTls`, `--platform` → `platform`); commander maps kebab-case
 * flags to camelCase `DeployOpts` keys automatically.
 */
export function parseDeployArgs(args: string[]): DeployOpts {
  const cmd = withDeployOptions(new Command('deploy')).action(() => {});
  cmd.parse(args, { from: 'user' });
  return cmd.opts() as DeployOpts;
}

// web -----------------------------------------------------------------------
program
  .command('web')
  .description(
    'open the percussionist dashboard in your browser via localhost port-forward (enables browser notifications and audio)',
  )
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-p, --port <port>', 'local port to bind (default: random free port)')
  .option('--no-browser', "print the URL but don't open a browser")
  .action(runWeb);

// submit --------------------------------------------------------------------
// Shared accumulator for the repeatable inline-agent flags: --agent-file
// collects { path } entries in argv order and --agent-name binds to the last
// entry that has no name yet — the "preceding --agent-file" the help text
// promises. A --agent-name with no preceding unnamed file is a usage error
// (see createAgentFileAccumulator in submit.ts).
const inlineAgentFiles = createAgentFileAccumulator();

program
  .command('submit')
  .description('create a new Run')
  .option('-t, --task <task>', 'inline task prompt')
  .option(
    '-i, --interactive',
    "don't dispatch a prompt; keep the runner alive for `beatctl attach`",
  )
  .option('-a, --attach', 'after submit, wait for Running and attach automatically')
  .option('--name <name>', 'run name (auto-generated if omitted)')
  // No default for -n: with -f, a namespace in the file wins unless -n is
  // explicitly passed, and the fallback below honors $PERCUSSIONIST_NAMESPACE.
  .option('-n, --namespace <ns>', 'namespace')
  .option('-f, --file <path>', 'read run YAML from file')
  .option('--image <image>', 'override runner image')
  .option('--agent <agent>', 'agent name')
  .option('-m, --model <model>', 'model name (e.g. github-copilot/claude-sonnet-4.5)')
  .option('--timeout <seconds>', 'hard timeout (seconds)')
  .option('--llm-keys-secret <name>', 'Secret with provider API keys')
  .option(
    '--auth-secret <name>',
    'Secret with OpenCode credentials (created by `beatctl auth import`)',
  )
  .option(
    '--auth-key <key>',
    'key inside --auth-secret holding OpenCode credentials (default: auth.json)',
  )
  .option('--git-url <url>', 'git repository URL (ssh or https)')
  .option('--git-ref <ref>', 'branch, tag, or commit SHA to clone')
  .option('--git-author-name <name>', 'git commit author name for in-run commits')
  .option('--git-author-email <email>', 'git commit author email for in-run commits')
  .option(
    '--git-ssh-secret <name>',
    'Secret name containing the SSH private key for private repos (create with `beatctl ssh-key create`)',
  )
  .option(
    '--git-github-token-secret <name>',
    'Secret name containing a GitHub token for gh CLI auth (create with `beatctl github-token create`)',
  )
  .option(
    '--project <name>',
    'Project to use as defaults; explicit flags always override project values',
  )
  // inline agents
  .option(
    '--agent-file <path>',
    'path to an agent .md file (repeatable)',
    inlineAgentFiles.pushFile,
  )
  .option(
    '--agent-name <name>',
    'override the agent name for the preceding --agent-file (repeatable)',
    inlineAgentFiles.bindName,
  )
  .action(runSubmit);

// ls ------------------------------------------------------------------------
program
  .command('ls')
  .alias('list')
  .description('list Runs in a namespace')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-A, --all-namespaces', 'list Runs across all namespaces')
  .action(runLs);

// get -----------------------------------------------------------------------
program
  .command('get <name>')
  .description('show details for a single Run')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-o, --output <fmt>', 'output format (yaml|json)')
  .action((name: string, opts) => runGet(name, opts));

// logs ----------------------------------------------------------------------
program
  .command('logs <name>')
  .description("stream logs from a run's pod (delegates to kubectl logs)")
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-c, --container <name>', 'container (opencode|dispatcher)', 'opencode')
  .option('-f, --follow', 'stream new log lines', false)
  .option('--tail <lines>', 'show only the last N lines')
  .action((name: string, opts) => runLogs(name, opts));

// attach --------------------------------------------------------------------
program
  .command('attach <name>')
  .description('exec into the run pod and open a shell')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((name: string, opts) => runAttach(name, opts));

// chat ----------------------------------------------------------------------
program
  .command('chat')
  .description('chat with the manager agent (REPL, or one-shot with --message)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--local-port <port>', 'local port to bind (default: random free port)')
  .option('-m, --message <text>', 'send one message, print the reply, and exit')
  .action((opts) => runChat(opts));

// cancel --------------------------------------------------------------------
program
  .command('cancel <name>')
  .alias('rm')
  .description('delete a run (cascades to its pod/service/secret)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((name: string, opts) => runCancel(name, opts));

// wait ----------------------------------------------------------------------
// Exit codes are documented on runWait; intended for CI / `submit && wait`.
program
  .command('wait <name>')
  .description('block until a run reaches a terminal phase (exit 0 on Succeeded)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--timeout <seconds>', 'abort with exit code 2 if not settled within N seconds', '600')
  .option(
    '--for <phase>',
    'wait for a specific phase (e.g. Running, Succeeded); default: any terminal, success=Succeeded',
  )
  .option('-q, --quiet', 'suppress the progress line on stderr')
  .action((name: string, opts) => runWait(name, opts));

// ssh-key -------------------------------------------------------------------
// Subcommand group for managing SSH key Secrets used for private repo access.
const sshKey = program
  .command('ssh-key')
  .description('manage SSH key Secrets for private git repos');

sshKey
  .command('create')
  .description('create or update a kubernetes.io/ssh-auth Secret from a local SSH private key')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--name <name>', 'Secret name to create/update', 'git-ssh-key')
  .option(
    '--key <path>',
    'path to SSH private key file (default: first found among ~/.ssh/id_ed25519, id_ecdsa, id_rsa)',
  )
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action(runSshKeyCreate);

// github-token --------------------------------------------------------------
// Subcommand group for managing GitHub token Secrets used for gh CLI auth.
const githubToken = program
  .command('github-token')
  .description('manage GitHub token Secrets for gh CLI authentication in runners');

githubToken
  .command('create')
  .description('create or update an Opaque Secret holding a GitHub personal access token')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--name <name>', 'Secret name to create/update', 'git-github-token')
  .option('--token <token>', 'GitHub personal access token (default: $GITHUB_TOKEN env var)')
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action(runGithubTokenCreate);

// auth ----------------------------------------------------------------------
// Subcommand group so we can grow `beatctl auth list/rotate/revoke` later
// without another top-level restructure.
const auth = program.command('auth').description('manage opencode provider credentials');

auth
  .command('import')
  .description('copy local OpenCode credentials into a cluster Secret')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--name <name>', 'Secret name to create/update', 'agent-auth')
  .option('--key <key>', 'key inside the Secret that holds credentials', 'auth.json')
  .option(
    '-p, --provider <id>',
    'import only this provider (repeatable); default: all',
    (val: string, prev: string[] = []) => [...prev, val],
  )
  .option(
    '--file <path>',
    'read from an exported JSON file instead of $XDG_DATA_HOME/opencode/opencode.db',
  )
  .option('--dry-run', "print what would be imported; don't touch the cluster")
  .action(runAuthImport);

// auth web-token ------------------------------------------------------------
const webToken = auth
  .command('web-token')
  .description('manage the web UI auth token (stored in web-auth Secret)');

webToken
  .command('show')
  .description('print the current auth token (for copying into the login page)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((opts) => runWebTokenShow(opts));

webToken
  .command('set <token>')
  .description('set or update the web UI auth token')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((token: string, opts) => runWebTokenSet({ ...opts, token }));

webToken
  .command('rotate')
  .description('generate a random 64-char hex token and store it')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((opts) => runWebTokenRotate(opts));

webToken
  .command('disable')
  .description('set AUTH_DISABLED=1 (bypass auth entirely)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((opts) => runWebTokenToggle({ ...opts, disable: true }));

webToken
  .command('enable')
  .description('remove AUTH_DISABLED so auth is enforced')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((opts) => runWebTokenToggle({ ...opts, disable: false }));

// auth login / logout / whoami ----------------------------------------------
// OAuth 2.0 device grant (RFC 8628) — the `gh auth login` shape. Approve the
// printed code in an already-signed-in browser; no token is pasted.
auth
  .command('login')
  .description('sign in via the dashboard using a device code')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--no-browser', 'print the URL instead of opening a browser')
  .action((opts) => runAuthLogin({ namespace: opts.namespace, noBrowser: !opts.browser }));

auth
  .command('logout')
  .description('discard the locally stored session')
  .action(() => runAuthLogout());

auth
  .command('whoami')
  .description('print the signed-in identity')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((opts) => runAuthWhoami(opts));

// auth key ------------------------------------------------------------------
// Scoped API keys held by agents (operator, manager-controller, per-run pods).
const authKey = auth.command('key').description('manage scoped agent API keys');

authKey
  .command('list')
  .alias('ls')
  .description('list agent API keys with their scopes and usage')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--json', 'emit raw JSON')
  .action((opts) => runAuthKeyList(opts));

authKey
  .command('rotate <component>')
  .description('re-mint a standing component key (operator | manager)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((component: string, opts) => runAuthKeyRotate(component, opts));

// auth github ---------------------------------------------------------------
const authGithub = auth
  .command('github')
  .description('configure GitHub sign-in (GitHub App credentials + allowlist)');

authGithub
  .command('set-app <clientId> <clientSecret>')
  .description('store the GitHub App client id and secret')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((clientId: string, clientSecret: string, opts) =>
    runGithubSetApp({ ...opts, clientId, clientSecret }),
  );

authGithub
  .command('allow <logins...>')
  .description('replace the allowlist of GitHub logins permitted to sign in')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((logins: string[], opts) => runGithubAllow({ ...opts, logins }));

// auth session-secret / mcp-token -------------------------------------------
auth
  .command('session-secret')
  .description('rotate the session signing secret (signs out every browser)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((opts) => runSessionSecretRotate(opts));

auth
  .command('mcp-token')
  .description("rotate the token gating the manager's MCP port")
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--dry-run', "print what would be created; don't touch the cluster")
  .action((opts) => runMcpTokenRotate(opts));

// project -------------------------------------------------------------------
// Subcommand group for managing reusable run templates.
const project = program
  .command('project')
  .description('manage Project templates (reusable run defaults)');

project
  .command('list')
  .alias('ls')
  .description('list all projects in a namespace')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action(runProjectList);

project
  .command('get <name>')
  .description("show a project's spec")
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-o, --output <fmt>', 'output format (yaml|json)')
  .action((name: string, opts) => runProjectGet(name, opts));

project
  .command('create')
  .description('create a new project from flags or a YAML file')
  .option('--name <name>', 'project name (required unless -f)')
  // No default for -n: with -f, a namespace in the file wins unless -n is
  // explicitly passed, and the fallback below honors $PERCUSSIONIST_NAMESPACE.
  .option('-n, --namespace <ns>', 'namespace')
  .option('-f, --file <path>', 'read project YAML from file')
  .option('--display-name <name>', 'human-readable label')
  .option('--git-url <url>', 'git repository URL')
  .option('--git-ref <ref>', 'default branch, tag, or SHA')
  .option('--git-author-name <name>', 'default git commit author name')
  .option('--git-author-email <email>', 'default git commit author email')
  .option('--git-ssh-secret <name>', 'Secret with SSH private key')
  .option(
    '--git-github-token-secret <name>',
    'Secret with GitHub token for gh CLI auth (create with `beatctl github-token create`)',
  )
  .option('--llm-keys-secret <name>', 'Secret with provider API keys')
  .option('--auth-secret <name>', 'Secret with OpenCode credentials (from `beatctl auth import`)')
  .option('--auth-key <key>', 'key inside --auth-secret (default: auth.json)')
  .option('-m, --model <model>', 'default model (e.g. anthropic/claude-sonnet-4)')
  .option('--agent <agent>', 'default agent (e.g. build, plan)')
  .option('--dry-run', "print YAML; don't apply to cluster")
  .action(runProjectCreate);

project
  .command('delete <name>')
  .alias('rm')
  .description('delete a project')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .action((name: string, opts) => runProjectDelete(name, opts));

// agent ---------------------------------------------------------------------
// Subcommand group for managing cluster-scoped agent definitions.
const agent = program
  .command('agent')
  .description('manage ClusterAgent resources (cluster-wide agent catalog)');

agent
  .command('list')
  .alias('ls')
  .description('list all ClusterAgents in the cluster')
  .action(runAgentList);

agent
  .command('get <name>')
  .description('show details of a ClusterAgent')
  .option('-o, --output <fmt>', 'output format (yaml|json)', 'default')
  .action((name: string, opts) => runAgentGet(name, opts));

agent
  .command('create')
  .description('create a new ClusterAgent from flags or a YAML file')
  .option('--name <name>', 'agent name (required unless --file)')
  .option('-f, --file <path>', 'read agent YAML from file')
  .option('--dry-run', "print YAML; don't apply to cluster")
  .action(runAgentCreate);

agent
  .command('delete <name>')
  .alias('rm')
  .description('delete a ClusterAgent')
  .action((name: string) => runAgentDelete(name));

// board --------------------------------------------------------------------
// Subcommand group for managing the kanban board embedded in an Project.
const board = program
  .command('board')
  .description('manage the kanban board embedded in an Project');

board
  .command('get <project>')
  .description('show the board state (columns, workers, escalations)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('-o, --output <fmt>', 'output format (yaml|json)', 'default')
  .action((projectName: string, opts) => runBoardGet(projectName, opts));

board
  .command('plan <project>')
  .description('read a PLAN artifact (omit --task to list stored plans)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task <name>', 'PLAN task name whose artifact to print')
  .action((projectName: string, opts) =>
    runBoardPlan(projectName, { namespace: opts.namespace, taskName: opts.task }),
  );

board
  .command('findings <project>')
  .description('list findings agents reported, both triaged and still in the inbox')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--all', 'include each finding’s full description')
  .action((projectName: string, opts) =>
    runBoardFindings(projectName, { namespace: opts.namespace, all: opts.all }),
  );

// board task ---------------------------------------------------------------
const boardTask = board.command('task').description('manage tasks on the project board');

boardTask
  .command('add <project>')
  .description('add a task to the board')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--title <title>', 'task title')
  .option('--description <text>', 'acceptance criteria and context')
  .option('--type <type>', 'task type: PLAN or BUILD', 'PLAN')
  .option('--priority <level>', 'priority: high, medium, low', 'medium')
  .option('--agent <agent>', 'agent name (must be in project agents list)')
  .action((projectName: string, opts) => {
    if (!opts.title || !opts.agent) {
      console.error('beatctl: --title and --agent are required');
      process.exit(1);
    }
    runBoardTaskAdd(projectName, {
      namespace: opts.namespace,
      title: opts.title,
      description: opts.description,
      type: opts.type as 'PLAN' | 'BUILD',
      priority: opts.priority as 'high' | 'medium' | 'low',
      agent: opts.agent,
    });
  });

boardTask
  .command('move')
  .description('move a task between phases (validated against the transition table)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task-name <name>', 'task CR name to move')
  .option('--to <phase>', 'target phase name (required)')
  .action((opts) => {
    if (!opts.taskName || !opts.to) {
      console.error('beatctl: --task-name and --to are required');
      process.exit(1);
    }
    runBoardTaskMove({
      namespace: opts.namespace,
      taskName: opts.taskName,
      to: opts.to as TaskPhase,
    });
  });

boardTask
  .command('remove')
  .description('remove a task from the board')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task-name <name>', 'task CR name to remove (required)')
  .action((opts) => {
    if (!opts.taskName) {
      console.error('beatctl: --task-name is required');
      process.exit(1);
    }
    runBoardTaskRemove({
      namespace: opts.namespace,
      taskName: opts.taskName,
    });
  });

boardTask
  .command('approve')
  .description('approve a task parked in awaiting-human')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task-name <name>', 'task CR name to approve (required)')
  .action((opts) => {
    if (!opts.taskName) {
      console.error('beatctl: --task-name is required');
      process.exit(1);
    }
    runBoardTaskApprove({
      namespace: opts.namespace,
      taskName: opts.taskName,
    });
  });

boardTask
  .command('request-changes')
  .description(
    'send a task back for rework — awaiting-human, or an open-PR task parked in awaiting-feature-merge',
  )
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task-name <name>', 'task CR name to rework (required)')
  .option('--feedback <text>', 'what needs to change — becomes the rework brief (required)')
  .action((opts) => {
    if (!opts.taskName || !opts.feedback) {
      console.error('beatctl: --task-name and --feedback are required');
      process.exit(1);
    }
    runBoardTaskRequestChanges({
      namespace: opts.namespace,
      taskName: opts.taskName,
      feedback: opts.feedback,
    });
  });

boardTask
  .command('retry')
  .description('recover a failed task (re-run it, or send it straight to review)')
  .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
  .option('--task-name <name>', 'task CR name to retry (required)')
  .option('--review', 'the work already landed — go to human review instead of re-running')
  .action((opts) => {
    if (!opts.taskName) {
      console.error('beatctl: --task-name is required');
      process.exit(1);
    }
    runBoardTaskRetry({
      namespace: opts.namespace,
      taskName: opts.taskName,
      review: opts.review,
    });
  });

// board task interactive ----------------------------------------------------
// The interactive-run option set is factored out so the flag → options mapping
// can be unit-tested (see parseBoardTaskInteractiveArgs) without a cluster.
function withBoardTaskInteractiveOptions(cmd: Command): Command {
  return cmd
    .option('-n, --namespace <ns>', 'namespace', DEFAULT_NAMESPACE)
    .option('--task-name <name>', 'task CR name to attach an interactive run to (required)')
    .option('--agent <agent>', "override the task's agent for the interactive run")
    .option('--model <model>', "override the task's model for the interactive run");
}

export function parseBoardTaskInteractiveArgs(args: string[]): {
  namespace: string;
  taskName?: string;
  agent?: string;
  model?: string;
} {
  const cmd = withBoardTaskInteractiveOptions(new Command('interactive')).action(() => {});
  cmd.parse(args, { from: 'user' });
  const opts = cmd.opts();
  return {
    namespace: opts.namespace,
    taskName: opts.taskName,
    agent: opts.agent,
    model: opts.model,
  };
}

withBoardTaskInteractiveOptions(
  boardTask
    .command('interactive')
    .description(
      "start an auxiliary interactive run on a task's branch (attach with beatctl attach)",
    ),
).action((opts) => {
  if (!opts.taskName) {
    console.error('beatctl: --task-name is required');
    process.exit(1);
  }
  runBoardTaskInteractive({
    namespace: opts.namespace,
    taskName: opts.taskName,
    agent: opts.agent,
    model: opts.model,
  });
});

// validate ------------------------------------------------------------------
// Subcommand group for read-only cluster validation checks.
const validate = program
  .command('validate')
  .description('run validation checks against percussionist resources');

validate
  .command('agents')
  .description('audit ClusterAgent capabilities and Project roster coverage')
  .option('-n, --namespace <ns>', 'namespace (reserved; audit is cluster-wide)', DEFAULT_NAMESPACE)
  .action(runValidateAgents);

// doctor ---------------------------------------------------------------------
// Read-only cluster diagnostics. Only get/list verbs plus bounded probes; the
// opt-in --probe-dns exec is the only in-pod action. Exit codes:
// 0 = all checks pass, 1 = any check fails, 2 = cluster unreachable/fatal.
program
  .command('doctor')
  .description(
    'run read-only cluster diagnostics (CRDs, RBAC, NetworkPolicy, DNS, storage, credentials, providers, models, dashboard, health)',
  )
  .option('-n, --namespace <ns>', 'namespace to inspect', DEFAULT_NAMESPACE)
  .option(
    '--check <name>',
    'run only the named check category (repeatable)',
    (val: string, prev: string[] = []) => [...prev, val],
  )
  .option('--json', 'emit a machine-readable JSON report', false)
  .option(
    '--probe-dns',
    'exec `getent hosts` into a ready pod to verify in-cluster DNS (opt-in, best-effort)',
    false,
  )
  .option('--timeout <seconds>', 'per-probe timeout in seconds', '30')
  .action((opts) =>
    runDoctor({
      namespace: opts.namespace,
      check: opts.check,
      json: Boolean(opts.json),
      probeDns: Boolean(opts.probeDns),
      timeout: Number(opts.timeout),
    }),
  );

if (import.meta.main) {
  program.parseAsync(process.argv).catch((e) => {
    console.error('beatctl:', (e as Error).message ?? e);
    process.exit(1);
  });
}
