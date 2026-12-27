# percussionist

Kubernetes-native orchestration for [OpenCode](https://opencode.ai) agents.
Each agent run is a first-class Kubernetes resource — declarative, observable,
and scriptable from CI. Attach to a live run with `opencode attach` any time.

## Features

- **Declarative runs** — create an `Run` CR; the operator handles pod
  scheduling, auth secrets, service routing, and lifecycle mirroring.
- **Runner sidecars** — attach auxiliary containers (databases, proxies, etc.)
  to every run pod via `spec.sidecars[]`; opencode waits for declared TCP ports
  before starting work. Sidecar config cascades from project defaults to per-run
  overrides.
- **Dispatcher MCP** — the dispatcher sidecar exposes an MCP server on port 4097
  with tools (`fail_run`, `get_status`) so agents can signal failure or query
  their own run state without cluster API access.
- **Git workspaces** — clone any repo into `/workspace` before the agent starts,
  with branch/tag/SHA resolution and SSH key support.
- **Persistent caching** — project-scoped PVCs automatically cache package manager
  stores (pnpm, npm, bun) and build artifacts (Turbo) across all runs, dramatically
  reducing install time for monorepos and repeated builds.
- **Project boards** — each `Project` carries an embedded kanban-style
  board: parallel worker dispatch, automatic retries, human-in-the-loop review,
  and rework. The manager controller drives task execution from the board.
- **ClusterAgents** — cluster-scoped agent role definitions reusable across
  projects and runs; referenced by name rather than inlined per-run.
- **Web dashboard** — real-time run table, project/board views, agent catalog,
  and historical session analytics. Browser OS notifications and drum audio fire
  on run phase changes and board worker transitions; use `beatctl web` to serve
  the dashboard from `localhost` (a secure context) so these features work
  without HTTPS.
- **`beatctl` CLI** — submit, watch, attach, and cancel runs without touching
  `kubectl`.
- **Provider auth** — OAuth tokens (GitHub Copilot, ChatGPT Plus, Claude Pro)
  imported once and shared cluster-wide via Kubernetes Secrets.
- **Manager agent** — the manager controller embeds an OpenCode 2 agent runtime in-process (`@opencode/sdk`) with K8s tool access, a decision engine that diagnoses failures and parses ambiguous output, and an interactive chat API. Chat via the web dashboard or `beatctl chat`.
- **Vector memory** — per-project semantic memory service with LLM-powered context injection (`RELEVANT PROJECT CONTEXT:` in worker prompts) and automatic session summarization on run completion; summaries are stored in ConfigMaps and the vector database for use by BUILD task generators.
- **Runner packages** — declare Alpine packages (`spec.runner.packages`) that get installed at pod init time; the manager injects `AVAILABLE SYSTEM TOOLS:` into agent prompts so agents know what's available.
- **GitOps upgrades** — `beatctl deploy --gitops` puts the control plane behind Flux, pinned to an exact release. Upgrades stay on-demand (dashboard button or one patched field) but apply CRDs before rolling the Deployments, which the in-place upgrade path cannot do. Manifests ship as an OCI artifact alongside the images on every release.

## Repo layout

```
.
├── k8s/                # All Kubernetes manifests
│   ├── crds/           # CustomResourceDefinitions (v1alpha1)
│   │   ├── run.yaml
│   │   ├── project.yaml
│   │   ├── task.yaml
│   │   ├── clusteragent.yaml
│   │   └── clustersettings.yaml
│   ├── deploy/         # Kubernetes Deployment + RBAC manifests
│   │   ├── operator.yaml
│   │   ├── manager-controller.yaml
│   │   ├── agent-config.yaml  # opencode.json config + agent skill for manager decision engine
│   │   └── web.yaml
│   ├── flux/           # GitOps bootstrap (OCIRepository + Kustomizations)
│   ├── agents/         # Production ClusterAgent definitions
│   ├── samples/        # Example manifests and smoke test
│   └── tests/          # E2E test manifests
├── images/            # Docker image definitions
│   ├── runner/          # opencode + git + ssh + node (Alpine-based)
│   ├── node/            # Shared Node 24 base
│   ├── web/             # Bun runtime
│   └── manager/         # Node 24 base
├── packages/          # TypeScript packages (pnpm workspace)
│   ├── api/             # Zod schemas, constants, type helpers
│   ├── kube/            # Shared K8s client helpers
│   ├── operator/        # CRD reconciler (informer + reconciler loop)
│   ├── dispatcher/      # Sidecar: session driver + MCP server (fail_run, get_status)
│   ├── manager-controller/  # Board controller + decision engine + MCP tools
│   ├── memory-service/      # Per-project vector embedding service (Bun + pgvector)
│   ├── web/             # Dashboard SPA + Hono server + PostgreSQL stats DB
│   └── cli/             # beatctl — user-facing CLI
└── scripts/            # Cluster image loader + smoke test helpers
```

## Prerequisites

- `kubectl` pointed at a cluster you control (minikube, k3s, kind, or remote)
- `docker` to build images locally
- `pnpm` and Node 24 for the TypeScript workspace
- `opencode` CLI on your workstation (for `opencode attach`)
- At least one provider API key or OAuth token (see [Provider auth](#provider-auth))

## Getting started

### 1. Build and load all images

```sh
./scripts/minikube-load.sh
```

Builds `runner`, `operator`, `dispatcher`, `web`, and `manager` images and loads
them into minikube. For other cluster types:

| Cluster | How to make images available |
|---------|------------------------------|
| **minikube** | `./scripts/minikube-load.sh` (handles build + load) |
| **Docker Desktop** | Nothing — the daemon is shared |
| **k3s** | `docker save percussionist/runner:dev \| sudo k3s ctr images import -` |
| **kind** | `kind load docker-image percussionist/runner:dev` |
| **Remote** | Push to a registry; set `RUNNER_IMAGE_DEFAULT` on the operator Deployment |

When you change code and a pod is still pinning the old image, minikube's
plain `image load` silently no-ops. Pass `--force` to evict stale pods and
force a clean reload:

```sh
./scripts/minikube-load.sh --only dispatcher --force   # interactive
./scripts/minikube-load.sh --force --yes                # CI / scripts
```

`--force` does three things: rebuilds with `--no-cache`, evicts pods pinning
the old image ID, and runs `minikube image rm` before the fresh load.

### 2. Deploy CRDs + operator + web

```sh
beatctl deploy
```

Installs all five CRDs (`run`, `project`, `task`, `clusteragent`, `clustersettings`),
the operator, manager controller, and web dashboard,
then waits for rollouts to complete. Equivalent manual flow:

```sh
kubectl apply -f k8s/crds/run.yaml
kubectl apply -f k8s/crds/project.yaml
kubectl apply -f k8s/crds/task.yaml
kubectl apply -f k8s/crds/clusteragent.yaml
kubectl apply -f k8s/crds/clustersettings.yaml
kubectl apply -f k8s/deploy/operator.yaml
kubectl apply -f k8s/deploy/manager-controller.yaml
kubectl apply -f k8s/deploy/web.yaml
kubectl -n percussionist rollout status deploy/percussionist-operator
kubectl -n percussionist rollout status deploy/percussionist-manager
kubectl -n percussionist rollout status deploy/percussionist-web
```

Or hand the control plane to Flux, so that later upgrades apply CRDs as well as
images (the in-place upgrade path cannot — see
[docs/guide/gitops.md](docs/guide/gitops.md)):

```sh
beatctl deploy --gitops
```

To uninstall everything:

```sh
beatctl deploy --down
```

### 3. Submit a run

```sh
beatctl submit --task "say hello briefly" --project my-project --name hello
beatctl ls
# NAME   PHASE    SESSION                 TOK-IN  TOK-OUT  AGE
# hello  Running  ses_250c...              0       0        3s
beatctl logs hello -f
```

Typical lifecycle (elapsed ~5–10 s on a warm node):

```
NAME    PHASE            SESSION ID               TOKENS IN   TOKENS OUT
hello   Pending
hello   Running          ses_250d3c2afffe...              0           0
hello   Succeeded        ses_250d3c2afffe...             65          85

A run in `WaitingForInput` means the agent needs human clarification.
Reply from the dashboard or via `beatctl submit --attach`.
```

### 4. Talk to a live run

Open the run in the dashboard (`beatctl web`) and use the **Session** tab: the
transcript streams live, the composer underneath sends your next turn into the
agent's session, and **Stop** interrupts the current one. For an interactive
run (`beatctl submit -i`, or the "Interactive mode" switch in the dashboard's
create form) the same tab offers **Start session** — the runner sits idle until
someone does. This works on every runner image, including the default
OpenCode 2 runner.

The terminal route is still there for the v1 `runner` image:

```sh
beatctl attach hello
```

Execs into the run's pod and drops you into the opencode TUI attached to the
live agent session. It runs `kubectl exec` into the pod's `opencode` container
(which serves the headless agent API on `http://127.0.0.1:4096`) and launches
`opencode attach` against it — no port-forward or Secret read involved. The
default `runner-opencode` image embeds OpenCode 2 and has no TUI, so there
`beatctl attach` and the dashboard's Terminal tab report that and the Session
tab is the interactive path.

Or combine submit + attach in one step:

```sh
beatctl submit -i -a --name scratch --project my-project
# creates the run, waits for Running, then attaches
```

### 5. Tear down

```sh
beatctl cancel hello        # deletes the CR and all owned resources
beatctl deploy --down       # removes the operator, CRDs, and web dashboard
```

## Architecture

### Run

```mermaid
flowchart TD
    CR[Run CR]

    CR -->|watched by| OP[operator\nDeployment]

    OP -->|creates / owns| SEC[Secret\nauth pwd]
    OP -->|creates / owns| SVC[Service\nClusterIP]
    OP -->|creates / owns| POD[Pod]
    OP -->|creates / owns\nif spec.agents set| AGCM[ConfigMap\nagents]
    OP -->|mirrors pod phase| CR

    POD --> INIT[git-clone init container\nif spec.source.git set]
    POD --> OC[opencode container\nopencode serve :4096]
    POD --> DISP[dispatcher sidecar\nMCP + session driver]
    POD --> SC1[sidecar 1\ne.g. test database]
    POD --> SC2[sidecar N\ndefined in spec.sidecars]

    AGCM -->|volume mount\n/root/.config/opencode/agents| OC
    SVC -->|ClusterIP :4096| OC

    DISP -->|HTTP 127.0.0.1:4096| OC
    DISP -->|patches| STATUS[CR .status subresource]
    DISP -->|MCP :4097\nfail_run, get_status| AGENT[agent]

    SC1 -->|ports ready?\nnc -z polling| OC
    SC2 -->|ports ready?\nnc -z polling| OC
```

- **opencode container** runs `opencode serve --hostname 0.0.0.0 --port 4096`
  — a headless HTTP API server (no web UI). It is exposed only via the run's
  ClusterIP Service; `beatctl attach` execs into the container to reach it.
- **dispatcher sidecar** waits for the runner's health endpoint, creates a
  session, fires `POST /session/:id/prompt_async`, then concurrently polls
  `/session/:id/message` and consumes the SSE `/event` stream for low-latency
  token updates. Once the last assistant message's `time.completed` is set it
  patches the CR to `Succeeded` (or `Failed` on error) and exits. A per-run
  hard-timeout guard (derived from `RUN_TIMEOUT_SECONDS` / `spec.timeoutSeconds`,
  firing 60 s before the pod's deadline, legacy fallback 65 min) fails the run
  gracefully through the normal snapshot → stats → `Failed` path if it stalls.
  The dispatcher also serves an MCP server on port 4097 exposing tools for agent use:
  - `complete_run(...)` — signal BUILD task completion
  - `complete_plan(...)` — signal PLAN task completion
  - `fail_run(reason)` — signal task failure, triggering facilitator analysis
  - `get_status()` — return current run state (phase, session ID, tokens)
- **sidecar containers** (`spec.sidecars[]`) are user-defined pods that start
  alongside opencode. The operator waits for all declared TCP ports on sidecars
  to become reachable before starting the agent. Up to 5 sidecars per run; config
  cascades from project-level defaults to per-run overrides.
- **operator** uses a hand-rolled informer (no kubebuilder for TypeScript),
  creates child objects with `ownerReferences` for cascading deletion, and
  mirrors Pod phase into the CR status. It fetches a fresh Run CR before each
  reconcile and coalesces events that arrive during processing into another pass.

### Project + Board

```mermaid
flowchart TD
    PCR[Project CR\nspec.agents, maxParallel, phase]
    TASK[Task CR\nstatus.column, status.worker]

    PCR -->|watched by| MGR[manager\nDeployment]
    TASK -->|watched by| MGR
    WRK -->|watched by| MGR

    MGR -->|pulls ready tasks\nup to maxParallel|MGR
    MGR -->|creates worker CRs| WRK[Run\nworker CR]
    MGR -->|reads worker status| WRK
    MGR -->|patches task status| TASK

    WRK --> POD[Pod\noperator-managed]

    COLS["Column flow\nready → in-progress → review → rework → done"]
    MGR -->|moves task column| COLS

    AGENT[ClusterAgent CR\nclassic role definitions] -->|resolved by operator|MGR
```

- **Projects** are the canonical home for environment config (git, secrets, model,
  image, resources). Every run and board worker inherits from its project.
- **Tasks** are first-class `Task` CRs with their own `spec` (title, type,
  description, agent, priority) and `status` (column, worker state). They are not
  embedded in the project spec — `spec.agents`, `spec.maxParallel`, and `spec.phase`
  are top-level project fields.
- **The manager controller** reconciles projects from Project, Task, and Run informer
  events plus periodic resync: pulls ready tasks up to `maxParallel`, monitors active
  workers from Run status, retries failed tasks (up to 3 retries), escalates when
  exhausted, and re-dispatches rework tasks with feedback context. Queue events that
  arrive while a project is already reconciling are coalesced into a follow-up reconcile.
- **Worker runs** are `Run` CRs created by the manager; they reference their
  parent project via `spec.project` for provenance and config resolution.

### ClusterAgent

```mermaid
flowchart LR
    CA[ClusterAgent CR\ncluster-scoped] -->|content served at reconcile| OP[operator]
    OP -->|mounts as ConfigMap| POD[run pod]

    BOARD[project spec.agents] -->|references by name| CA
```

`ClusterAgent` is a cluster-scoped resource that defines reusable agent role
definitions (system prompts + front-matter metadata). Projects reference agents
by name in `spec.agents[]`, and runs reference them via `spec.agent` or
`spec.agents`. The operator resolves names to content at reconcile time and
mounts them into the pod as a ConfigMap.

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: ClusterAgent
metadata:
  name: code-reviewer
spec:
  content: |
    ---
    description: Reviews code for quality and security issues
    mode: subagent
    permission:
      edit: deny
      bash: deny
    ---

    You are a code reviewer. Focus on security, correctness, and maintainability.
```

CLI reference: `beatctl agent list`, `beatctl agent create --name <name> -f agent.yaml`

### Manager Agent

The manager controller embeds an LLM-powered agent that diagnoses board issues,
parses ambiguous facilitator output, and supports interactive chat. It runs as
a module inside the manager process; the OpenCode 2 agent runtime is embedded in that same process (no sidecar since v0.2.24).

```mermaid
flowchart TD
    MGR[manager-controller\nDeployment]

    MGR -->|in-process| DEC[Decision Engine\nfailure analysis\nfacilitation parsing\nreview parsing\nbuild task gen parsing]
    MGR -->|in-process| CHAT[Chat Handler :4098]

    MGR -.->|in-process| SIDECAR[embedded OpenCode 2 host\n127.0.0.1:4096]

    DEC -->|createSession + sendPrompt| SIDECAR
    SIDECAR -->|responses| DEC
    CHAT -->|chat sessions| SIDECAR
    SIDECAR -->|chat responses| CHAT

    CHAT -->|SSE + POST| WEB[Web Dashboard\nvia agent-chat proxy]
    CHAT -->|port-forward| CLI[beatctl chat]

    K8S -->|session ConfigMap| CM[(manager-chat-history\nConfigMap)]
    CM -->|restore on restart| CHAT

    AGCFG[k8s/deploy/agent-config.yaml\nConfigMap] -->|mounted volume\nagent definition| SIDECAR
```

The agent module hooks into the board reconcile at four escalation points:

| Decision point | Trigger | Agent fallback |
|----------------|---------|----------------|
| **Failure analysis** | Worker run retries exhausted (3+ failures) | Diagnoses root cause, recommends retry_same / retry_alternative / skip / escalate |
| **Facilitation parse** | Facilitator agent finished but standard JSON parser failed | Reads raw session, reconstructs valid FacilitationResult |
| **Review parse** | Success-review facilitator finished but no parseable result | Reads raw review session, extracts approval/rejection instead of blind approve |
| **BUILD task gen parse** | BUILD task generator finished but no valid JSON array | Reads raw session, reconstructs BUILD task definitions, applies them immediately |

### Run

```mermaid
flowchart TD
    CR[Run CR]

    CR -->|watched by| OP[operator\nDeployment]

    OP -->|creates / owns| SEC[Secret\nauth pwd]
    OP -->|creates / owns| SVC[Service\nClusterIP]
    OP -->|creates / owns| POD[Pod]
    OP -->|creates / owns\nif ClusterAgents or inline agents set| AGCM[ConfigMap\nagents]
    OP -->|mirrors pod phase| CR

    POD --> INIT[git-clone init container\nif spec.source.git set]
    POD --> OC[opencode container\nopencode serve :4096]
    POD --> DISP[dispatcher sidecar\nMCP + session driver]
    POD --> SC1[sidecar 1\ne.g. test database]
    POD --> SC2[sidecar N\ndefined in spec.sidecars]

    AGCM -->|volume mount\n/root/.config/opencode/agents| OC
    SVC -->|ClusterIP :4096| OC

    DISP -->|HTTP 127.0.0.1:4096| OC
    DISP -->|patches| STATUS[CR .status subresource]
    DISP -->|MCP :4097\nfail_run, get_status| AGENT[agent]

    SC1 -->|ports ready?\nnc -z polling| OC
    SC2 -->|ports ready?\nnc -z polling| OC

    PROJ[Project] -->|spec.project ref\ngit, sidecars, model| CR
```

- **opencode container** runs `opencode serve --hostname 0.0.0.0 --port 4096`
  — a headless HTTP API server (no web UI). It is exposed only via the run's
  ClusterIP Service; `beatctl attach` execs into the container to reach it.
- **dispatcher sidecar** waits for the runner's health endpoint, creates a
  session, fires `POST /session/:id/prompt_async`, then concurrently polls
  `/session/:id/message` and consumes the SSE `/event` stream for low-latency
  token updates. Once the last assistant message's `time.completed` is set it
  patches the CR to `Succeeded` (or `Failed` on error) and exits. A per-run
  hard-timeout guard (derived from `RUN_TIMEOUT_SECONDS` / `spec.timeoutSeconds`,
  firing 60 s before the pod's deadline, legacy fallback 65 min) fails the run
  gracefully through the normal snapshot → stats → `Failed` path if it stalls.
  The dispatcher also serves an MCP server on port 4097 exposing tools for agent use:
  - `complete_run(...)` — signal BUILD task completion
  - `complete_plan(...)` — signal PLAN task completion
  - `fail_run(reason)` — signal task failure, triggering facilitator analysis
  - `get_status()` — return current run state (phase, session ID, tokens)
- **sidecar containers** (`spec.sidecars[]`) are user-defined pods that start
  alongside opencode. The operator waits for all declared TCP ports on sidecars
  to become reachable before starting the agent. Up to 5 sidecars per run; config
  cascades from project-level defaults to per-run overrides.
- **operator** uses a hand-rolled informer (no kubebuilder for TypeScript),
  creates child objects with `ownerReferences` for cascading deletion, and
  mirrors Pod phase into the CR status. It fetches a fresh Run CR before each
  reconcile and coalesces events that arrive during processing into another pass.

### Run phases

| Phase | Description |
|-------|-------------|
| `Pending` | CR created; not yet enqueued for reconciliation |
| `Initializing` | Operator is creating pod/service/ingress resources |
| `Running` | Pod ready, dispatcher has started work (prompt dispatched or waiting for attach) |
| `WaitingForInput` | Agent needs human clarification — visible as pending questions on the board. Reply via dashboard `/runs/:name/reply` endpoint |
| `Succeeded` | Run completed successfully (terminal) |
| `Failed` | Run hit an error that could not be recovered from (terminal) |
| `Cancelled` | Run was deleted or timed out (terminal) |

### Session analytics

```mermaid
flowchart LR
    POD[Run Pod\ndispatcher sidecar]
    POD -->|POST /api/stats/session\nfire-and-forget, non-fatal| WEB[percussionist-web pod]
    WEB --> DB[(PostgreSQL\nsession/auth/analytics)]
    DB -->|hourly cleanup\nRETENTION_DAYS| DB
    USER[user / LLM CLI]
    USER -->|GET /api/stats/export| WEB
```

## `beatctl` CLI

`beatctl` reuses your existing kubeconfig (same rules as `kubectl`: `KUBECONFIG`
then `~/.kube/config`).

### Installation

```sh
# Run from source during development
pnpm beatctl --help

# Install globally
pnpm --filter @percussionist/cli build
pnpm link --global --filter @percussionist/cli

# Or build a self-contained binary (Bun runtime embedded, ~98 MB)
pnpm bundle
./packages/cli/bin/beatctl ls
```

### Commands

| Command | What it does |
|---------|-------------|
| `beatctl deploy` | Install CRDs and apply PostgreSQL, operator, manager controller, and web manifests; waits for rollouts. |
| `beatctl deploy --gitops` | Install the same manifests via Flux, pinned to a release, so later upgrades apply CRDs too. Add `--release <tag>` to pin a version other than the checkout's. |
| `beatctl deploy --down` | Delete all operator/web/manager resources and CRDs. Removes the Flux bootstrap first if present. |
| `beatctl web` | Port-forward the dashboard to `localhost` and open it in your browser. `localhost` is a secure context so browser notifications and drum audio work without HTTPS. |
| `beatctl submit -t "<task>" --project <name>` | Create an `Run` with an inline task prompt (requires a project name). |
| `beatctl submit -i --project <name>` | Interactive run — no prompt; runner stays alive until a session is started from the dashboard's Session tab (or `beatctl attach` on the v1 image). |
| `beatctl submit ... -a` | After submit, poll until `Running` then hand off to attach. |
| `beatctl submit -f run.yaml` | Create from a YAML file (requires `-t` or `-i`; project is resolved via `spec.project` in the file). |
| `beatctl ls` | Table of runs with phase, session ID, token totals, age. |
| `beatctl get <name>` | Detailed view of a single run (`-o yaml` / `-o json` supported). |
| `beatctl logs <name> [-f]` | Stream container logs. `-c dispatcher` to watch the sidecar. |
| `beatctl attach <name>` | Exec into the run's pod and launch `opencode attach` against the in-pod agent server (`kubectl exec -it pod/<pod> -c opencode`). v1 `runner` image only; on `runner-opencode` use the dashboard's Session tab. |
| `beatctl chat` | Port-forward the manager agent and start an interactive chat REPL. |
| `beatctl wait <name>` | Block until terminal phase. Exit 0 = Succeeded, 1 = other terminal or deleted, 2 = timeout, 3 = API error. `--for <phase>` to await a specific phase. |
| `beatctl cancel <name>` | Delete the run and all owned resources. |
| `beatctl board get <project>` | Show the board state (columns, workers, escalations) for an Project. |
| `beatctl board task add <project> --title "Task title" --agent <agent>` | Add a task to the project's board. |
| `beatctl board task move --task-name <task-name> --to <phase>` | Move a task between phases (Task CR names are unique within a namespace; no `<project>` positional). |
| `beatctl board task remove --task-name <task-name>` | Remove a task from the board (spec + status). |
| `beatctl project list` / `get` / `create` / `delete` | Manage Project templates. |
| `beatctl agent list` / `get` / `create` / `delete` | Manage ClusterAgent resources (cluster-scoped). |

Global flags: `-n, --namespace <ns>` (default: `percussionist` or `$PERCUSSIONIST_NAMESPACE`).

### Scripting with `wait`

```sh
beatctl submit --name ci-lint -f run.yaml --project my-project
if beatctl wait ci-lint --timeout 600; then
  echo "lint passed"
else
  beatctl logs ci-lint -c opencode --tail 200
  exit 1
fi
beatctl cancel ci-lint
```

Exit codes: `0` awaited phase reached · `1` terminal phase other than awaited,
or the CR was deleted mid-wait · `2` timeout · `3` Kubernetes API error (non-404).

> `--project` is required unless using `-f` with a fully-specified run YAML that
> includes `spec.project`. When in doubt, always provide it.

## Git workspace source

Point a run at a repo and the operator clones it into `/workspace` before the
agent starts. The runner's working directory is `/workspace`.

Git configuration is normally set on an `Project` so all runs from that
project inherit it:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  source:
    git:
      url: https://github.com/octocat/Hello-World.git
      ref: main        # optional; omitted = remote HEAD (default branch)
```

Individual runs override the project defaults with explicit fields. A minimal run
just references its project:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Run
metadata:
  name: hello
spec:
  task: "Find the entry point and summarise what it does."
  project: my-project   # pulls git, secrets, model from project
```

### Run-level override

You can pin a different repo or branch on a per-run basis:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Run
metadata:
  name: explore-branch
spec:
  task: "Find the entry point and summarise what it does."
  project: my-project
  source:
    git:
      url: https://github.com/other/repo.git
      ref: experimental-feature
```

Ref handling:

- Omitted → default branch, `--depth=1`
- Branch or tag → `--depth=1 --branch <ref>`
- Full SHA (7–40 hex chars) → full clone + `git checkout --detach <sha>`

For private repos, reference a Secret containing an SSH key:

```bash
kubectl create secret generic agent-key \
  --type=kubernetes.io/ssh-auth \
  --from-file=ssh-privatekey=$HOME/.ssh/id_ed25519 \
  -n percussionist
```

```yaml
# On a project or run spec:
spec:
  source:
    git:
      url: git@github.com:you/private-repo.git
      ref: main
      sshSecret:
        name: agent-key
        # key: ssh-privatekey   # default
      author:
        name: Percussionist Agent
        email: agent@example.com
```

`author` sets `GIT_AUTHOR_*` and `GIT_COMMITTER_*` in both the init container
and the runner, so in-run `git commit` works without manual `git config`.

### SSH host-key verification

Git SSH host-key verification mode is configured with
`spec.source.git.sshHostKeyVerification`:

- `strict` — always verify against known_hosts; reject unknown hosts
- `accept-new` — accept unknown host keys on first connect, reject changed keys
- `no` — disable host-key verification (**default**, for backward compatibility)

When using `strict` or `accept-new`, set `known_hostsSecret` so the runner can
verify host keys against your trusted entries.

## Caching

Percussionist automatically caches package manager stores and build artifacts
across all runs in the same project, dramatically reducing install time for
monorepos and repeated builds.

### How it works

- Each `Project` gets a dedicated **data PersistentVolumeClaim** named
  `{project}-data` mounted at `/data` in run pods.
- Operator defaults for this PVC are **50Gi** and **ReadWriteOnce (RWO)**.
- `ReadWriteMany` is supported when your storage class supports RWX and you
  override the access mode/class via the operator's storage overrides
  (`DEFAULT_STORAGE_ACCESS_MODE`, `DEFAULT_STORAGE_CLASS`).
- Package managers are automatically configured via environment variables to use
  the cache:
  - **pnpm**: `PNPM_HOME=/data/cache/pnpm`, `pnpm_config_store_dir=/data/cache/pnpm-store`
  - **npm**: `NPM_CONFIG_CACHE=/data/cache/npm`
  - **bun**: `BUN_INSTALL_CACHE_DIR=/data/cache/bun`
  - **Turbo**: `TURBO_CACHE_DIR=/data/cache/turbo`

### Cache structure

```
/data/cache/
├── pnpm/          # pnpm home (global bins)
├── pnpm-store/    # pnpm store (hardlinked packages)
├── npm/           # npm cache
├── bun/           # bun install cache
└── turbo/         # Turbo build cache
```

### Lifecycle

- **Created**: Automatically when the first run in a project starts.
- **Shared**: All runs in the same project share the same data PVC and cache.
- **Deleted**: Automatically when the `Project` is deleted (via owner
  references).

### Storage requirements

Default configuration works on typical single-node setups (`ReadWriteOnce`).
If you need true multi-writer RWX behavior, use an RWX-capable storage class and
set the operator's storage overrides (`DEFAULT_STORAGE_ACCESS_MODE`,
`DEFAULT_STORAGE_CLASS`, `DEFAULT_STORAGE_SIZE` — see below).

| Cluster type | RWX solution |
|--------------|--------------|
| **minikube/k3s** | Install NFS provisioner or use single-node setup with RWO + pod affinity |
| **Production** | Use cloud provider storage (EFS on AWS, Azure Files, GCP Filestore) |
| **Self-hosted** | Deploy NFS server or CephFS/GlusterFS |

### Configuration overrides

Override the PVC name, mount path, and storage class per project or run via
`spec.data`:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Run
metadata:
  name: my-run
spec:
  task: "run pnpm install && pnpm build"
  project: my-project
  data:
    pvcName: custom-data-pvc         # default: {project}-data
    mountPath: /custom-data          # default: /data
    storageClass: fast-ssd          # default: cluster default
```

Access mode and size are **not** `spec.data` fields — they are operator
environment overrides applied when the data PVC is created:

| Env var | Default | Purpose |
|---------|---------|---------|
| `DEFAULT_STORAGE_ACCESS_MODE` | `ReadWriteOnce` | PVC access mode (set to `ReadWriteMany` for RWX-capable storage) |
| `DEFAULT_STORAGE_SIZE` | `50Gi` | PVC size |
| `DEFAULT_STORAGE_CLASS` | `standard` | StorageClass for data PVCs (per-CR override via `spec.data.storageClass`) |

### Performance impact

Typical improvements for a monorepo with ~100 packages:

- **First run**: No change (cache is empty) — ~2-3 minutes
- **Second run**: 60-80% faster — ~30-60 seconds
- **Subsequent runs**: 80-90% faster — ~10 seconds
- **Turbo builds**: Near-instant cache hits for unchanged packages

### GitHub token (`gh` CLI authentication)

To allow the agent to use `gh` CLI (push, create PRs, comment on issues, etc.),
provide a GitHub personal access token stored in a Kubernetes Secret:

```bash
# From an environment variable:
GITHUB_TOKEN=ghp_xxxx beatctl github-token create -n percussionist

# Or pass the token directly:
beatctl github-token create --token ghp_xxxx -n percussionist
```

Reference it on a project or run spec:

```yaml
spec:
  source:
    git:
      url: git@github.com:org/repo.git
      githubTokenSecret:
        name: git-github-token
        # key: token   # default
```

The operator mounts the token read-only at `/etc/git-github/token`, exports
`GITHUB_TOKEN` into the runner container, and runs `gh auth login --with-token`
in the init container before cloning. The token is independent of the SSH key —
both can be set simultaneously (SSH for cloning, token for `gh` CLI operations).

CLI equivalents (flags override project values):

```bash
beatctl submit \
  -t "make a small docs change and commit" \
  --project my-project \
  --git-url git@github.com:you/private-repo.git \
  --git-ref main \
  --git-ssh-secret agent-key \
  --git-github-token-secret git-github-token \
  --git-author-name "Percussionist Agent" \
  --git-author-email "agent@example.com"
```

## Runner sidecars

Attach auxiliary containers (databases, proxies, message queues, etc.) to every
run pod via `spec.sidecars[]`. Sidecar containers start alongside opencode; the
operator waits for all declared TCP ports on sidecars to become reachable before
starting the agent. This ensures dependencies are ready when the prompt is fired.

### Spec fields

```yaml
sidecars:
  - name: postgres        # RFC 1123 DNS label (K8s container name)
    image: postgres:16
    ports:                # opencode waits for these before starting
      - 5432
    env:                  # optional environment variables (max 32)
      - name: POSTGRES_DB
        value: agentdb
```

### Project-level defaults

Sidecar configuration cascades from project to run. Define sidecars on the
`Project` so all worker runs inherit them:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  sidecars:
    - name: redis
      image: redis:7-alpine
      ports:
        - 6379
```

Per-run `sidecars[]` overrides project defaults for that specific run. Max **5**
sidecars per level (project and run).

### How it works

1. The operator renders sidecar containers into the pod spec alongside opencode
   and the dispatcher sidecar.
2. Before starting opencode, a startup script polls all declared sidecar ports
   using `nc -z 127.0.0.1 <port>` — since all containers share the pod network
   namespace, `localhost` reaches any sidecar.
3. Once every port is reachable, opencode starts and the dispatcher begins its
   normal session lifecycle.

## Project boards

An `Project` coordinates multi-task agentic development through a
14-phase state machine stored in `Task.status.phase`. The web dashboard
renders a simplified board view mapping phases to columns
(`ideas`, `backlog`, `in-progress`, `review`, `done`).
Tasks are standalone `Task` CRs (not embedded in the project spec).

### Project board fields (on Project)

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `spec.maxParallel` | int | 2 | WIP limit: max concurrent worker runs (1–20) |
| `spec.agents[]` | AgentRef[] | — | ClusterAgent names available as task assignees |
| `spec.phase` | enum | Active | Board lifecycle: Active / Complete / Archived |
| `spec.embedding` | EmbeddingSpec | optional | Per-project vector memory configuration. See [Vector Memory](#vector-memory) below. |
| `spec.runner` | RunnerPackages | optional | Alpine packages installed in every run pod. See [Runner Packages](#runner-packages) below. |
| `spec.exec` | ExecSpec | optional | Maintenance/exec pod image. See [Exec / maintenance pod image](#exec--maintenance-pod-image) below. |

### Task fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `metadata.name` | string | — | Canonical task ID (CR name, e.g. `my-project-build-a3f9c2`). Immutable. |
| `spec.title` | string (max 256 chars) | — | Short human-readable title shown on the card |
| `spec.type` | enum | — | `PLAN` or `BUILD` |
| `spec.description` | string (max 8192 chars) | optional | Acceptance criteria and context sent to the worker agent |
| `spec.priority` | enum | medium | Priority for ordering: high / medium / low |
| `spec.agent` | string | required | ClusterAgent name from `spec.agents[]` that handles this task |
| `spec.projectRef` | string | — | Owning project name |
| `spec.predecessorRef` | string | optional | Task that must reach "done" before this task becomes "ready" |

### Creating tasks

Create a project then add tasks via the CLI or web dashboard:

```sh
beatctl project create --name my-project \
  --display-name "My Project" \
  --model anthropic/claude-sonnet-4 \
  --git-url https://github.com/octocat/Hello-World.git
```

Then add tasks to the board:

```sh
# Add ClusterAgents (team roster) first — reference cluster-scoped agent definitions.
beatctl agent create --name code-reviewer -f agents/code-reviewer.yaml

# Add a task. It starts in the "backlog" column.
beatctl board task add my-project \
  --title "Implement login" \
  --description "Add OAuth login with GitHub provider" \
  --agent code-reviewer

# View board state
beatctl board get my-project
```

The manager controller automatically picks up tasks in "backlog", creates worker
runs, and moves them across phases as they progress.

### Human-in-the-loop

The manager escalates tasks that reach `failed` phase. Retry behavior is
flow-configurable: when `flow.retry.enabled` is set, the manager applies
exponential backoff up to `maxAttempts`, with a `poisonPillThresholdSeconds`
guard against rapid repeated failures. When retry is disabled or exhausted,
the task stays in `awaiting-human` phase for human decision. Review task state
via `beatctl board get <project>` or in the dashboard:

1. **Approve** — marks the task annotation `percussionist.dev/action-approved`;
   the reconciler transitions to `generating-builds` (PLAN) or `awaiting-merge`
   (BUILD).
2. **Request changes** — sets `percussionist.dev/action-request-changes` with
   feedback text; transitions to `rework-requested`, the manager re-dispatches
   with feedback context embedded in the prompt.
3. **Abandon** — sets `percussionist.dev/action-abandon`; transitions to `done`.

When a worker asks the agent for clarification, the run enters `WaitingForInput`
phase and the task transitions to `waiting-for-input`. Reply via the web UI's
`/runs/:name/reply` endpoint, which writes the answer to a Task annotation
(`percussionist.dev/action-answer`). The reconciler picks it up and transitions
back to `running`. A parked task can also be exited directly: the
`percussionist.dev/action-abandon` and `percussionist.dev/action-request-changes`
annotations transition it to `done` / `rework-requested` respectively, mirroring
the `awaiting-human` exits.

### Status fields

Task state is authoritative in `Task.status`:

- `.status.phase` — current lifecycle phase (14 phases, see `docs/task-lifetime.md`)
- `.status.worker.runName` — active Run name
- `.status.worker.status` — `Running / Succeeded / Failed / Escalated`
- `.status.worker.gitBranch` — git branch used by the worker
- `.status.worker.gitBranch`, `.status.worker.parentBranch`, `.status.worker.mergeIntoBranch` — feature-branch metadata used when `spec.featureBranchingEnabled` is true
- `.status.worker.escalation` — escalation text when status is `Escalated`
- `.status.worker.retryCount` — number of attempts so far

Project-level aggregates in `Project.status.board`:

- `.status.board.activeWorkers` — count of currently running workers
- `.status.board.escalations[]` — escalation texts for tasks needing human attention
- `.status.board.pendingQuestions[]` — worker sessions waiting for human input

The web dashboard renders board state on project detail pages under the Board tab.

### Exec / maintenance pod image

Manager MCP tools such as `exec_in_workspace`, `read_plan`, `install_packages`,
and worktree cleanup spawn short-lived maintenance pods inside the project's
data PVC namespace. The container image for these pods defaults to `alpine/git:v2.54.0`
when no override is set.

Override it per-project with `spec.exec.image`:

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  exec:
    image: ubuntu:24.04
```

When `spec.exec.image` is omitted or empty, the manager falls back to
`alpine/git:v2.54.0`. Choose a richer image (for example `ubuntu:24.04`) when
maintenance commands need tools that are not available in the image,
such as `curl` or distro-specific package managers.

## Feature branch workflow

Projects can optionally enable isolated feature branch development by setting `spec.featureBranchingEnabled: true`. This prevents git mirror conflicts when multiple tasks work in parallel, and enables incremental feature development.

### Branch structure

```mermaid
gitGraph
    commit id: "main"
    branch feature/plan-abc
    checkout feature/plan-abc
    commit id: "plan work"
    
    branch feature/plan-abc--build-001
    checkout feature/plan-abc--build-001
    commit id: "build-001 work"
    commit id: "build-001 complete"
    
    checkout feature/plan-abc
    merge feature/plan-abc--build-001 tag: "build-001 merged"
    
    branch feature/plan-abc--build-002
    checkout feature/plan-abc--build-002
    commit id: "build-002 work"
    commit id: "build-002 complete"
    
    checkout feature/plan-abc
    merge feature/plan-abc--build-002 tag: "build-002 merged"
    
    checkout main
    commit id: "other work"
```

**Branch naming:**
- PLAN tasks: `feature/{plan-task-id}`
- BUILD tasks (with parent PLAN): `feature/{plan-task-id}--{build-task-id}`
- Standalone BUILD tasks: `feature/{build-task-id}`

### Workflow

1. **PLAN task** works on `feature/plan-abc` (created from `main`)
   - The planner must create `.percussionist/plans/{plan-task-id}.md` on the PLAN branch
   - PLAN review evaluates that plan artifact, not code implementation output
   - Multiple runs (retries/rework) continue on same branch
   - PLAN branch persists after completion for manual merge later

2. **BUILD tasks** created by approved PLAN
   - Each BUILD gets branch: `feature/plan-abc--build-001`
   - BUILD branches created from parent PLAN branch
   - Each BUILD task description includes the plan artifact path and enough full-plan context for the builder

3. **BUILD approval & merge**
   - On approval, merge run merges BUILD → parent PLAN branch
   - BUILD branch deleted after successful merge
   - Next BUILD in sequence sees predecessor's changes

4. **Predecessor dependencies**
   - BUILD tasks with `spec.predecessorRef` wait for predecessor merge
   - Reconciler blocks start until predecessor is `done` AND `mergedAt` exists
   - Ensures correct build order

5. **Feature merge** (`flow.integration.mode`)
   - PLAN's `feature/{plan-id}` branch contains all BUILD changes
   - `auto-merge` (default): a merge run merges the feature branch directly to the target branch — no human in the loop
   - `pr`: a run opens a GitHub PR from the feature branch; the manager polls the PR state (15-min cache interval) and auto-transitions the task to `done` when merged, or `awaiting-human` if the PR is closed without merging (requires `source.git.githubTokenSecret`)
   - `manual`: the task parks in `awaiting-human`; a human merges the branch to the target outside the system and marks the task done
   - `disabled`: no integration merge; the task goes to `done` once all BUILD children are done

### Benefits

- **No worktree conflicts**: Each task uses unique branch
- **Incremental progress**: Retries continue from previous work
- **Feature isolation**: All work stays on feature branch until ready
- **Clean history**: Features merge as cohesive units

### Worktree Cleanup

Remote git worktrees live under `/data/worktrees/{run-name}`. Worktree cleanup is
handled by the pod init container at startup (`git worktree prune`). MCP tools no
longer delete runs eagerly — runs are preserved as historical records and cleaned
up by the TTL controller after `runTTLDays` days (configured via ClusterSettings,
default 7). When a task reaches `done`, it spawns a short-lived cleanup pod that
removes all deterministic worker worktrees for that task and runs `git worktree prune`
against the bare mirror. Local git workspaces (`source.local: true`) are persistent
and are not cleaned up by this flow.

### Enabling

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  featureBranchingEnabled: true  # Enable feature branches
  # ... rest of project spec
```

When enabled:
- New tasks use feature branches
- Existing tasks continue on `main` (backward compatible)
- Default: `false` (work on `main`)

## Web dashboard

The dashboard (`percussionist-web`) is exposed via Ingress at a stable URL.
`beatctl deploy` automatically configures TLS, so for minikube with the default IP:

```
https://app.192.168.49.2.nip.io/
```

[nip.io](https://nip.io) resolves `*.192.168.49.2.nip.io` to `192.168.49.2` —
no `/etc/hosts` edits needed. The cert is self-signed; accept the browser
warning once on first visit (or add it to your OS trust store).

### Pages

| Page | URL | What it shows |
|------|-----|---------------|
| **Runs** | `/` | Live `Run` list — phase badges, token totals, age, attach button. |
| **Projects** | `/projects` | Project templates with board views (Task cards per column, worker status, escalations). |
| **Agents** | `/agents` | Cluster-wide agent catalog — reusable `.md` definitions. |
| **Stats** | `/stats` | Historical session analytics from the stats DB. |
| **Agent chat** | (floating button bottom-right) | Interactive chat with the manager agent — ask about board state, task status, or cluster issues. |

> Board detail is accessible via a project's Board tab rather than as a separate page.

### Stats view

Aggregates data persisted by the dispatcher after each run. Shows:

- **Summary cards** — total runs, success rate, average duration, total tokens.
- **Tool usage** — call counts per tool with proportional bars.
- **Model breakdown** — runs and tokens per model with stacked bars.
- **Tokens per run** — top 20 sessions by total token count.
- **Sessions table** — one row per session with phase, model, tokens, duration.

A day-range selector (7d / 30d / 90d / All) refetches from `/api/stats/export?days=N`.

### Setup (minikube)

1. Enable the Traefik ingress addon. The old `ingress` (nginx) addon is
   unmaintained and cannot run alongside Traefik, so disable it first:
   ```sh
   minikube addons disable ingress
   minikube addons enable traefik
   ```
2. Run `beatctl deploy` — it generates a self-signed wildcard TLS cert for
   `*.<node-ip>.nip.io`, stores it as a Secret in the `kube-system` namespace,
   and applies all manifests with the correct `https://` ingress base URL. On
   minikube the Traefik addon binds the node ports 80/443 via hostPort, so the
   dashboard is reachable with no port suffix:

   ```
   https://app.<node-ip>.nip.io/
   ```

> **Note:** the web server runs under Bun. Bun's TLS stack does not pick up
> the custom `https.Agent` that `@kubernetes/client-node` configures for the
> in-cluster CA. `k8s/deploy/web.yaml` sets `NODE_EXTRA_CA_CERTS` to the service
> account CA bundle path so Bun trusts the cluster API server certificate.

### Setup (MicroK8s)

MicroK8s 1.35+ ships Traefik via the `ingress` addon (IngressClass `public` by
default, backward compatible with the previous NGINX routing). Enable the addons
and export the kubeconfig, then deploy:

```sh
microk8s enable dns rbac hostpath-storage ingress
microk8s config > ~/.kube/percussionist-microk8s
export KUBECONFIG=~/.kube/percussionist-microk8s
beatctl deploy
```

`beatctl deploy` auto-detects the MicroK8s platform, sets
`DEFAULT_STORAGE_CLASS=microk8s-hostpath`, and wires the wildcard TLS Secret to
Traefik via the documented `--default-ssl-certificate` mechanism. The dashboard
is reachable on the Ingress port (`30443` when the `traefik` Service is a
NodePort, or `:443` with no suffix when Traefik binds hostPort/LoadBalancer).

> **Single-node caveat:** `hostpath-storage` is node-local — not highly
> available. Use it only for single-node (dev/test) clusters, not multi-node or
> production.

> **Note:** the web server runs under Bun. Bun's TLS stack does not pick up
> the custom `https.Agent` that `@kubernetes/client-node` configures for the
> in-cluster CA. `k8s/deploy/web.yaml` sets `NODE_EXTRA_CA_CERTS` to the service
> account CA bundle path so Bun trusts the cluster API server certificate.

## Web UI access

Runs no longer expose a browser UI: the run pod's opencode container runs
`opencode serve --hostname 0.0.0.0 --port 4096` — a headless HTTP API server
(no web UI), reachable interactively via `beatctl attach` (the run pod's
ClusterIP Service on port 4096). The operator creates no Ingress for runs; the
`PERCUSSIONIST_INGRESS_BASE_URL`, `PERCUSSIONIST_INGRESS_CLASS`, and
`PERCUSSIONIST_INGRESS_ANNOTATIONS` operator env vars apply only to the
per-project code-server IDE Ingress (`ide-{project}.<base host>`). There is no
`spec.expose.web` opt-out — no such field exists in any schema.

For browser access to a project workspace, enable the opt-in code-server — see
[docs/features/code-server.md](docs/features/code-server.md).

### MicroK8s quickstart

```sh
microk8s enable dns rbac hostpath-storage ingress
microk8s config > ~/.kube/percussionist-microk8s
export KUBECONFIG=~/.kube/percussionist-microk8s
beatctl deploy
```

MicroK8s 1.35+ ships Traefik via the `ingress` addon (IngressClass `public` by
default, backward compatible with the previous NGINX routing). `beatctl deploy`
auto-detects the platform, sets `DEFAULT_STORAGE_CLASS=microk8s-hostpath`, and
wires the wildcard TLS Secret to Traefik via the `--default-ssl-certificate`
mechanism. The dashboard is reachable on the Ingress port (`30443` when the
`traefik` Service is a NodePort, or `:443` with no suffix when Traefik binds
hostPort/LoadBalancer).

> **Single-node caveat:** `hostpath-storage` is node-local — not highly
> available. Use it only for single-node (dev/test) clusters.

### minikube

```sh
minikube addons disable ingress   # old nginx addon is unmaintained
minikube addons enable traefik
```

Traefik binds the node ports 80/443 via hostPort, so URLs carry no port suffix.

### Operator configuration (code-server IDE Ingress)

Set these environment variables on the operator Deployment to control the
per-project code-server IDE Ingress (see commented-out examples in
`k8s/deploy/operator.yaml`):

```sh
# Set automatically by `beatctl deploy` — shown here for manual overrides
PERCUSSIONIST_INGRESS_BASE_URL=https://192.168.49.2.nip.io

# Optional: ingress class name (default: traefik)
PERCUSSIONIST_INGRESS_CLASS=traefik

# Optional: extra annotations merged onto every Ingress (JSON)
# The SSE /event endpoint needs long timeouts and no buffering:
PERCUSSIONIST_INGRESS_ANNOTATIONS='{"traefik.ingress.kubernetes.io/router.timeout":"3600"}'

# Optional: when set, code-server Ingresses are rendered with a `spec.tls`
# block referencing this secret (minikube per-Ingress TLS):
PERCUSSIONIST_INGRESS_TLS_SECRET=percussionist-tls-wildcard
```

DNS options:

```sh
# nip.io wildcard DNS (recommended — no local config needed)
PERCUSSIONIST_INGRESS_BASE_URL=https://$(minikube ip).nip.io

# *.localhost (Linux with systemd-resolved, macOS Ventura+, Windows 11)
PERCUSSIONIST_INGRESS_BASE_URL=http://percussionist.localhost
```

### Security note

The code-server IDE runs behind the Ingress and is only reachable on your local
network via the node IP (or your tailnet). Do not bind the ingress controller to
a public interface without adding authentication.

## Provider auth

Not every LLM provider uses a static API key. GitHub Copilot, OpenAI
subscriptions, and OpenCode Go / Console accounts use OAuth device-code flows.
OpenCode 1 stored those tokens in `~/.local/share/opencode/auth.json`;
OpenCode 2 stores them in `~/.local/share/opencode/opencode.db` (the JSON
array printed by `opencode auth export`). `runner-opencode` accepts either
shape in `OPENCODE_AUTH_CONTENT` and registers credentials with the embedded
SDK — so the workflow is: sign in once locally, ship the credentials to a
cluster Secret, project them as an env var in run pods.

### One-time setup

```bash
# OpenCode Go / Console subscription (models stay under opencode-go/*)
opencode auth login opencode --method device   # opens https://opencode.ai/console/device

# Other OAuth providers:
opencode auth login github-copilot             # opens https://github.com/login/device
# opencode auth login openai                   # ChatGPT Plus/Pro
# opencode auth login anthropic                # Claude Pro/Max (OpenCode 1 auth.json)

# Import active credentials into the cluster (read-only on your workstation)
beatctl auth import

# Optional: restrict to one integration, or import an exported JSON file
beatctl auth import --provider opencode
opencode auth export > opencode-auth.json
beatctl auth import --file opencode-auth.json
```

`beatctl auth import` reads active credentials from
`$XDG_DATA_HOME/opencode/opencode.db` (falling back to a legacy `auth.json`)
and writes them in `opencode auth export` shape. For OpenCode Go / Console,
the credential's integration ID is `opencode` — not `opencode-go` — even
though run specs still reference models as `opencode-go/<model>`. Inside the
OpenCode TUI the same sign-in is `/connect` → OpenCode account. `--file`
accepts either the v2 export array or a legacy v1 `auth.json` object.

This creates a Secret called `agent-auth` in the `percussionist` namespace.
The Secret key keeps the historical name `auth.json` even when its value is an
OpenCode 2 export array. Re-run after re-authenticating locally; only that key
is replaced, so other keys in the Secret survive. That matters because
`agent-auth` is also where the claude engine's subscription token lives (key
`CLAUDE_CODE_OAUTH_TOKEN`, from `claude setup-token` — see
`k8s/samples/claude-engine.yaml`). One Secret serves both engines: the
operator injects the engine-appropriate key per run, so a project whose
agents mix `claude-code/*` and opencode models needs no per-engine wiring.

The **manager agent** uses the same `agent-auth` Secret and the same embedded
OpenCode runner, so importing credentials covers worker runs and manager chat,
decision-making, and gossip. New run pods pick up the Secret when they start;
the persistent manager pod reads `OPENCODE_AUTH_CONTENT` once at container
start, so restart it after importing credentials (or after upgrading the
manager image):

```bash
kubectl -n percussionist rollout restart deploy/percussionist-manager
```

### Referencing from a run

```yaml
spec:
  task: "Say hi"
  model: github-copilot/claude-sonnet-4.5
  secrets:
    authSecret:
      name: agent-auth
```

Or with inline flags:

```bash
beatctl submit \
  -t "Say hi" \
  -m github-copilot/claude-sonnet-4.5 \
  --auth-secret agent-auth
```

`llmKeysSecret` (static API keys) and `authSecret` (OAuth tokens) are
orthogonal — both may be set. If both configure the same provider, the
auth.json entry wins. The exception is the claude engine, which refuses a
run configured with both: `ANTHROPIC_API_KEY` silently overrides
subscription auth while looking like it's on the subscription.

### Config file injection (`opencodeConfigMap`)

To supply a full `opencode.json` config file — for example to configure a
custom provider such as lmstudio or ollama:

```bash
kubectl create configmap my-opencode-config \
  --from-file=opencode.json=./my-opencode.json \
  -n percussionist
```

```yaml
spec:
  task: "Say hi"
  secrets:
    opencodeConfigMap:
      name: my-opencode-config
      # key: opencode.json   # default
```

The operator projects the ConfigMap value as `OPENCODE_CONFIG_CONTENT`, which
opencode reads before its on-disk `~/.config/opencode/opencode.json`.

### Caveats

- Token lifetime is provider-controlled. GitHub Copilot tokens are long-lived
  until revoked under [github.com/settings/applications](https://github.com/settings/applications);
  OpenCode account (Go / Console) and other refresh-rotated tokens may expire
  or rotate — re-run `beatctl auth import` after re-authenticating locally on
  auth errors.
- One Secret shared across many runs means one revocation affects all. This is
  intentional — per-run tokens create orphan-Secret cleanup churn.
- `beatctl auth` never prints raw tokens. `--dry-run` shows a type and
  length summary for sanity-checking.
- The token is not in plain text in any Kubernetes object, but is reachable
  from inside the pod via `/proc/<pid>/environ` — same exposure as
  `OPENCODE_SERVER_PASSWORD`.

---

## Customizing agents and skills

Agents and skills can be delivered through two complementary channels.

### Manager-specific agent skill (ConfigMap-delivered)

The manager controller's decision engine uses a dedicated agent skill defined in
`k8s/deploy/agent-config.yaml`. This ConfigMap contains:
- `opencode.json` — LLM provider config; note that `opencode-web` does not
  support `mcpServers` (runner-only feature), so MCP tools are not configured
  at the config level — the manager provides context inline in prompts.
- `agents/manager-decision.md` — agent definition with structured action schema

The ConfigMap is mounted into the opencode-web sidecar container. The agent skill
instructs the model to output typed JSON decisions (retry, skip, escalate) rather
than free-form text, ensuring the decision engine can parse results reliably.

### Cluster-wide baseline (baked into the runner image)

Place agent markdown files and skill directories under `images/runner/content/`:

```
images/runner/content/
├── agents/
│   └── <name>.md            # one file per agent, filename = agent name
└── skills/
    └── <name>/
        └── SKILL.md         # one folder per skill
```

These are copied into `/root/.config/opencode/` when the runner image is built.
Every pod sees them as cluster-wide defaults regardless of workspace. The
directory is empty by default — add files and rebuild to ship them.

```bash
docker build -t percussionist/runner:dev images/runner
./scripts/minikube-load.sh --only runner
```

See `images/runner/content/README.md` for file format details.

### Per-repo extensions (travel with the workspace)

Commit agents and skills under `.opencode/` in the workspace repository:

```
<repo>/
└── .opencode/
    ├── agents/
    │   └── <name>.md
    └── skills/
        └── <name>/
            └── SKILL.md
```

When the operator clones the repo via `spec.source.git`, opencode discovers
these automatically by walking up from `/workspace` — no operator or image
changes required.

### Precedence

Both channels are additive. When the same name exists in both, the workspace
version wins (project-local paths are searched before global).

---

## Session analytics

Every run is recorded in the control-plane PostgreSQL database, covering
prompts, responses, tool invocations, files read/written, token counts, and
timing. Intended for periodic LLM-assisted pattern analysis.

### What is stored

| Table | Contents |
|-------|----------|
| `runs` | session ID, run name, task, model, agent, phase, timestamps, token totals, error |
| `messages` | full part list (JSON), role, model, per-message token counts, timing |
| `tool_calls` | tool name, arguments (JSON), success, error, duration |
| `file_ops` | file path, operation (`read`/`write`/`delete`), message index |
| `task_events` | append-only audit log of `Task` column transitions (task name, from/to column, timestamp) |

Stats are sent for both succeeded and failed runs. The call is fire-and-forget
and never delays run completion.

### Exporting for analysis

```bash
# Last 30 days (default)
curl https://app.<minikube-ip>.nip.io/api/stats/export > sessions.json

# All time
curl https://app.<minikube-ip>.nip.io/api/stats/export?days=0 > sessions.json

# Pipe into an LLM
curl .../api/stats/export | llm "find patterns in agent tool usage and prompt effectiveness"
```

The export is a JSON array; each element is a session with nested `messages`,
`toolCalls`, and `fileOps` arrays.

The export is capped at **200 sessions** per request (`EXPORT_MAX_SESSIONS`,
env-overridable on the `percussionist-web` Deployment). The cap applies inside
the window — `days=0` returns the whole table **truncated to the 200 most
recent sessions**, and the truncation is logged to the web pod's stdout. Raise
`EXPORT_MAX_SESSIONS` if a large-window LLM analysis needs more sessions.

### Retention

Sessions are deleted after **30 days** by an hourly cleanup job in the web pod.
Override via `RETENTION_DAYS` on the `percussionist-web` Deployment (`0` = keep forever):

```yaml
# k8s/deploy/web.yaml — under the web container env:
- name: RETENTION_DAYS
  value: "90"
```

### Web pod configuration

| Env var | Default | Description |
|---------|---------|-------------|
| `DATABASE_URL` | — | PostgreSQL connection string, supplied by the `percussionist-db` Secret |
| `DATABASE_POOL_MAX` | `10` | Maximum PostgreSQL pool connections |
| `RETENTION_DAYS` | `30` | Days to retain session data (`0` = forever) |
| `EXPORT_MAX_SESSIONS` | `200` | Max sessions returned by `GET /api/stats/export` (`days=0` truncates to the most recent N) |

For local web development, set `DATABASE_URL` to a PostgreSQL instance (or set
`PERCUSSIONIST_ALLOW_PGLITE=1` to opt into an ephemeral PGlite database).

PostgreSQL is provisioned by `k8s/deploy/postgres.yaml` (pgvector image) and
`beatctl deploy` creates the `percussionist-db` Secret if it does not exist. For
an external database, provide a `percussionist-db` Secret with a `url` key and
omit the in-cluster PostgreSQL manifest from a custom kustomize overlay.

### Operator configuration

The operator automatically injects `WEB_STATS_URL` into every dispatcher pod,
resolving to the web service in the same namespace:

```
http://percussionist-web.<namespace>.svc.cluster.local:8080
```

Override by setting `WEB_STATS_URL` on the operator Deployment if the web pod
lives elsewhere. Set it to an empty string to disable stats collection entirely.

## Vector Memory

Percussionist provides a per-project vector memory service that enables
semantic context injection and automatic session summarization.

### Architecture

When you set `spec.embedding.enabled: true` on a Project:
1. The operator deploys a `memory-{project}` Deployment + Service running a
   Bun server backed by PostgreSQL/pgvector.
2. The memory service calls Ollama's embedding API to generate vectors
   (configurable via `spec.embedding.model` and `spec.embedding.dimensions`).
3. Every query is scoped by the project's Kubernetes UID in the shared PostgreSQL
   database, so deleting and recreating a project cannot expose old memories.
4. The manager controller's MCP tools and prompt builder interact with the
   memory service via cluster DNS at `http://memory-{project}.percussionist.svc.cluster.local:4100`.

### Features

#### Context Injection in Worker Prompts

When `buildWorkerRun()` prepares a task's prompt (in `worker-builder.ts`), it
queries the memory service for relevant context using the task's description
and title as the semantic query. Matching memories are injected as:

```
RELEVANT PROJECT CONTEXT:
[1] (relevance: 0.923)
<memory content>
```

This gives each worker agent visibility into past relevant decisions, findings,
and session summaries without manual context loading.

#### Automatic Session Summarization

When a worker run reaches `Succeeded` or `Failed` phase, and
`spec.embedding.enabled: true`, the manager fires a fire-and-forget
`SummarizeSession` effect:

1. **Reads session data** from the dispatcher's ConfigMap snapshot
2. **Compacts messages** to fit within the LLM context window (60K chars max)
3. **Calls the LLM** via the manager's embedded OpenCode host with a summarization prompt
4. **Stores the summary** in:
   - The `{runName}-session` ConfigMap as `summary-{sessionID}` (up to 16K chars)
   - The vector memory database, tagged as `type: "session-summary"`, for future
     context retrieval

Summaries are idempotent — if a summary already exists for a session ID, the
summarizer skips it.

#### BUILD Task Generator Reads Summaries

The BUILD task generation facilitator (`buildBuildTaskGeneratorRun()` in
`facilitator.ts`) reads stored session summaries from the `{runName}-session`
ConfigMap before constructing its prompt. It scans for any `summary-*` key
and includes the content as `PLAN SESSION CONTEXT:` in the buildgen agent's
prompt. If no stored summary is available, it falls back to the task description.

### Configuration

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  source:
    git:
      url: https://github.com/example/repo.git
  embedding:
    enabled: true
    model: nomic-embed-text    # Ollama embedding model (default)
    dimensions: 768             # Vector dimensions (default)
    ollamaUrl: http://ollama:11434  # Ollama service URL (default: cluster DNS)
    resources:
      requests:
        cpu: 100m
        memory: 256Mi
      limits:
        memory: 512Mi
```

### Prerequisites

The cluster must have Ollama running with an embedding model:

```bash
kubectl apply -f k8s/deploy/ollama.yaml
kubectl -n percussionist wait --for=condition=Ready pod -l app.kubernetes.io/component=ollama
```

Model warmup is handled per-project by the memory service at startup.
The memory service pulls the model declared in `spec.embedding.model`
(default `nomic-embed-text`), so no global preload or manual pull is required.

### MCP Tools

When the memory service is enabled, the manager MCP server (port 4097) exposes
three related tools to agents:

| Tool | Description |
|------|-------------|
| `store_memory(project, content, metadata?)` | Store a memory with semantic embedding |
| `query_memory(project, query, limit?)` | Semantic search across stored memories |
| `get_context(project, query, task?)` | Get relevant context formatted for prompt injection |
| `list_memories(project, task?, limit?, offset?)` | List stored memories with pagination and optional task filter |
| `get_memory(project, id)` | Retrieve a single memory by its UUID |
| `update_memory(project, id, content?, metadata?)` | Update a memory's content and/or metadata (regenerates embedding if content changes) |
| `delete_memory(project, id)` | Delete a memory and its associated embedding vector atomically |

## Runner Packages

Projects can declare Alpine Linux packages to install in every run pod
via `spec.runner.packages`. These are installed at pod initialization
time in the workspace-init container through `apk add`.

### Enable

```yaml
apiVersion: percussionist.dev/v1alpha1
kind: Project
metadata:
  name: my-project
spec:
  runner:
    packages:
      - ripgrep
      - jq
      - tree
```

### How it works

1. The workspace-init container runs `apk update --quiet && apk add --no-cache <packages>`
   before git mirror fetch or worktree setup.
2. All declared packages are available via `$PATH` in the runner pod.
3. The manager injects the package list as `AVAILABLE SYSTEM TOOLS:` in the
   agent prompt so agents know what's available without manual discovery.
4. Per-run override via `spec.runner.packages` on a Run CR.

### Manager MCP tools

| Tool | Description |
|------|-------------|
| `list_available_packages(project)` | Returns the packages declared for a project |
| `install_packages(project, packages)` | Installs ad-hoc packages via a maintenance pod (not persistent across restarts) |

### Base image

Packages are installed on top of the runner image
(`ghcr.io/erkkaha/percussionist/runner-opencode:latest`). The base image always
includes git, openssh, node, npm, pnpm, bun, bash, curl, unzip, and github-cli.
