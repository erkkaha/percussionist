# Changelog

All notable changes to Percussionist are documented here.
## [v0.3.5] - 2026-12-27

### <!-- 1 -->🐛 Bug Fixes

- Support OpenCode 2 OAuth credentials _(auth)_
- Remind to restart manager after import _(auth)_

### <!-- 10 -->💼 Other

- Bump helm/kind-action from 1.15.0 to 1.15.2 (#161) _(deps)_
- Bump fluxcd/flux2 from 2.9.5 to 2.10.1 (#162) _(deps)_
- Bump @tanstack/react-query from 5.108.2 to 5.108.4 (#175) _(deps)_
- Bump @types/node from 26.6.6 to 26.6.11 (#176) _(deps-dev)_
- Bump lucide-react from 1.77.0 to 1.85.0 (#178) _(deps)_
- Bump recharts from 3.11.0 to 3.11.3 (#180) _(deps)_
- Bump @anthropic-ai/claude-agent-sdk from 0.3.330 to 0.3.333 (#181) _(deps)_
- Bump lint-staged from 17.6.1 to 17.6.3 (#182) _(deps-dev)_
- Bump fluxcd/flux2 from 2.10.1 to 2.10.2 (#184) _(deps)_
- Bump hono from 4.13.19 to 5.0.3 (#179) _(deps)_
- Bump @electric-sql/pglite to 0.6.3 and pglite-pgvector to 0.1.3 (#185) _(deps)_
## [v0.3.4] - 2026-10-31

### <!-- 0 -->🚀 Features

- Upgrade OpenCode SDK and plugin to 2.2.2 _(runner-opencode)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.3.4
## [v0.3.3] - 2026-10-26

### <!-- 1 -->🐛 Bug Fixes

- Pin the claude engine runner image to the release tag _(operator)_
- Offer the current Claude models for the claude-code engine _(web)_
- Bump claude-agent-sdk 0.3.241 → 0.3.303 _(runner-claude)_

### <!-- 3 -->📚 Documentation

- Document the Flux upgrade path across v0.3.0 _(gitops)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.3.3
## [v0.3.2] - 2026-10-26

### <!-- 1 -->🐛 Bug Fixes

- Honor ClusterSettings runner pin in review and PR-feedback runs _(manager)_
- Defer pod creation while a same-name cleanup job is running _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.3.2
## [v0.3.1] - 2026-10-12

### <!-- 1 -->🐛 Bug Fixes

- Bound health-check attempts so a stalled probe cannot stall startup _(dispatcher)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.3.1
## [v0.3.0] - 2026-09-27

### <!-- 0 -->🚀 Features

- Move web and memory storage to PostgreSQL _(db)_

### <!-- 1 -->🐛 Bug Fixes

- Isolate the test suite so partial config mocks cannot leak _(operator)_
- Substitute database storage class into the manifest _(cli)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.3.0
## [v0.2.32] - 2026-09-21

### <!-- 0 -->🚀 Features

- Add ModeBadge component for interactive/automated runs _(web)_
- Expose run purpose facts and related-task enrichment _(web)_
- Add pure run-summary derivation helper _(web)_
- Add run summary client types and typed run fetchers _(web)_
- Add run summary column to the run list _(web)_
- Add run summary strip and overview card to run detail _(web)_
- Add run summary client types and typed run fetchers _(web)_
- Honor request-changes on PR-stage PLAN tasks _(manager)_
- Allow request-changes on PR-stage tasks _(cli)_
- Add request_changes MCP tool for PR-stage parity _(manager)_
- Teach inspect_task_flow about PR-stage tasks _(manager-controller)_
- Surface Request Changes action in the PR stage _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Wait for dispatcher MCP listener before host startup _(runner-opencode)_
- Force NODE_ENV=test in component test setup _(web)_
- Prioritize PR-stage request-changes over comment eval _(manager)_
- Harden PR follow-up idempotency and stale-annotation handling _(manager)_
- Force non-production NODE_ENV in test setup for React.act _(web)_
- Escape unclosed <reason> placeholder breaking VitePress build _(docs)_

### <!-- 2 -->🚜 Refactor

- Extract shared PR follow-up decision helper _(manager)_
- Simplify run command bar and autoscroll conversation _(web)_

### <!-- 3 -->📚 Documentation

- Add run summary design plan _(plan)_
- Document run summary column and detail strip _(dashboard)_
- Continue work on tasks in the PR stage _(plan)_
- Document PR-stage scope-change flow

### <!-- 6 -->🧪 Testing

- Add deterministic PR-stage scope-change wiring test _(e2e)_
- Preload the React test setup via bunfig _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.32
## [v0.2.31] - 2026-09-20

### <!-- 0 -->🚀 Features

- Add slash-command registry and parser for run terminal _(web)_
- Add terminal transcript for the run conversation _(web)_
- Add slash-command bar for the run terminal _(web)_
- Wire the immersive run terminal shell _(web)_
- Add interactive run contract and builder options _(api,manager)_
- Add start_interactive_run MCP tool _(manager)_
- Publish branch on interactive shutdown _(dispatcher)_
- Add interactive run request contract _(api)_
- Add interactive run route and client wrapper _(web)_
- Add Start Interactive Run button to task detail panel _(web)_
- Consume interactive-run requests in the reconciler _(manager)_
- Add beatctl board task interactive _(cli)_
- Add interactive-run board route _(web)_
- Add reconciler interactive-run request pass _(manager)_

### <!-- 1 -->🐛 Bug Fixes

- Use canonical interactive-run reconciler pass _(manager)_
- Make interactive-run audit best-effort _(manager)_

### <!-- 10 -->💼 Other

- Bring in BUILD A (interactive contract + builder) and BUILD C (start_interactive_run MCP tool)
- Bring in BUILD F (publish branch on interactive shutdown)
- Bring in BUILD D (interactive-run web route + client wrapper)
- Bring in BUILD E (Start Interactive Run board button)
- Bring in BUILD A (shared interactive-run contract + builder options)
- Bring in BUILD B (reconciler interactive-run request pass)
- Bring in BUILD C (start_interactive_run MCP tool)

### <!-- 2 -->🚜 Refactor

- Extract shared session-part renderers _(web)_

### <!-- 3 -->📚 Documentation

- Add run page immersive terminal plan _(plans)_
- Document immersive run terminal shell and slash commands _(web)_
- Correct shell view fallback for claude engine _(dashboard)_
- Add plan for interactive run from task _(plans)_

### <!-- 6 -->🧪 Testing

- Cover the immersive run shell and reach attach via /shell _(web)_
- Add deterministic interactive run extended test _(e2e)_
- Pin start_interactive_run does not create the Run _(manager)_
- Add deterministic interactive run extended test _(e2e)_
- Stop start_interactive_run test leaking a status-less buildTask stub _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.31
## [v0.2.30] - 2026-09-20

### <!-- 1 -->🐛 Bug Fixes

- Refetch the run transcript when the agent actually replies _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.30
## [v0.2.29] - 2026-09-20

### <!-- 1 -->🐛 Bug Fixes

- Route dashboard turns on the run's model and show the live transcript _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.29
## [v0.2.28] - 2026-09-20

### <!-- 0 -->🚀 Features

- Drive a run's session from the dashboard _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Return a partial transcript when a later message page fails _(runner-opencode)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.28
## [v0.2.27] - 2026-09-19

### <!-- 0 -->🚀 Features

- Add server attention selection logic _(web)_
- Add GET /api/attention HITL inbox route _(web)_
- Add client attention api and useAttention hook _(web)_
- Add Needs attention page at /attention _(web)_
- Add server-backed needs-attention section to notification bell _(web)_
- Add inline quick actions to attention rows _(web)_
- Add Needs attention sidebar nav item with live count badge _(web)_
- Include open-PR tasks in attention inbox _(web)_
- Make runner-opencode the default runner image _(runner)_

### <!-- 3 -->📚 Documentation

- Add HITL needs-attention inbox plan _(plan)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.27
## [v0.2.26] - 2026-09-19

### <!-- 0 -->🚀 Features

- OpenCode 2 embedded runner as a drop-in image _(runner-opencode)_
- Expose the Copilot GitHub token as GITHUB_TOKEN _(runner-opencode)_
- Embed the OpenCode 2 host, drop the opencode-web sidecar _(manager)_

### <!-- 1 -->🐛 Bug Fixes

- Wait for the requested model before the first prompt _(runner-opencode)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.26
## [v0.2.25] - 2026-09-19

### <!-- 0 -->🚀 Features

- Make run detail a full-height tabbed shell _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Tolerate stale secret RBAC during upgrades _(operator)_
- Constrain detail panel flex chain and ref banner _(web)_
- Constrain long diff file paths and commit header truncation _(web)_
- Harden board FilterBar chip wrapping _(web)_

### <!-- 3 -->📚 Documentation

- Board ui fixes for diff filename overflow and focus-mode overlap _(plan)_
- Add tabbed run page redesign plan _(plans)_

### <!-- 6 -->🧪 Testing

- Add board overflow regression tests and manual checklist _(web)_
- Add RunDetail tab shell coverage _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Merge BUILD-3 (8f681a) FilterBar wrapping into BUILD-4 base _(web)_
- Release v0.2.25
## [v0.2.24] - 2026-09-19

### <!-- 1 -->🐛 Bug Fixes

- Harden control-plane trust boundaries _(security)_
- Resolve rebased core export _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.24
## [v0.2.23] - 2026-09-18

### <!-- 1 -->🐛 Bug Fixes

- Replace exec readiness probes with HTTP/TCP _(operator,k8s)_
- Bump better-auth to 1.7.4 to restore GitHub sign-in _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.23
## [v0.2.22] - 2026-09-18

### <!-- 0 -->🚀 Features

- Keep agent-config/opencode-config converged with ClusterSettings _(operator)_

### <!-- 1 -->🐛 Bug Fixes

- Make git-publish workspace root injectable _(dispatcher)_
- Keep findings panel width when no task is selected _(web)_
- Count run rows before retention delete to avoid cascaded overcount _(web)_
- Stop manager chat replaying and double-rendering replies _(chat)_

### <!-- 3 -->📚 Documentation

- Add plan for hermetic dispatcher git-publish tests _(plans)_
- Fix findings panel width when no task selected _(plan)_

### <!-- 6 -->🧪 Testing

- Isolate git fixtures from pre-commit hook env _(dispatcher)_
- Stub gitCheck.isClean in branch-publish tests _(dispatcher)_
- Sanitize git env in git-publish tests _(dispatcher)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.22
## [v0.2.21] - 2026-09-10

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.21
## [v0.2.20] - 2026-09-08

### <!-- 0 -->🚀 Features

- Add platform layer for deploy — profiles, auto-detection, CLI flags _(cli)_
- Add platform preflight for deploy (addons, RBAC, storage, Traefik) _(cli)_
- Generalize deploy manifest patching for Traefik + operator code-server TLS _(cli)_
- Add promote-finding-to-task route and client API _(web)_
- Add usePromoteFindingToTask hook and Promote to Task button _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Preserve YAML indentation in deploy manifest patching _(cli)_
- Thread platform storage/ingress-class defaults into direct operator patch _(cli)_
- Heal torn git mirrors, TTL cleanup jobs, 1Gi opencode-web, agent-auth sweep _(ops)_
- Override js-yaml >=4.3.1 and nanoid >=3.3.18 for audit _(deps)_

### <!-- 2 -->🚜 Refactor

- Parameterize deploy TLS/ingress setup, remove nginx paths _(cli)_

### <!-- 3 -->📚 Documentation

- Add MicroK8s platform deploy plan _(plans)_
- Revise MicroK8s deploy plan — first-class platform, Traefik ingress, nginx cleanup _(plans)_
- Revise MicroK8s deploy plan to revision 3 — verified facts, full nginx inventory _(plans)_
- Revise MicroK8s deploy plan to revision 4 — Traefik-only, no nginx support _(plans)_
- Drop nginx assumptions, add MicroK8s/Traefik deploy material
- Allow promoting findings to tasks via web UI _(plan)_

### <!-- 6 -->🧪 Testing

- Add unit tests for platform layer and manifest patching _(cli)_
- Cover promote-finding-to-task route and panel button _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.20
## [v0.2.19] - 2026-08-31

### <!-- 5 -->🎨 Styling

- Format prUpdatePromptLines quote style (biome)

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Bump opencode to 1.18.21, claude-code to 2.1.241, agent-sdk to 0.3.241 _(images)_
- Release v0.2.19
## [v0.2.18] - 2026-08-27

### <!-- 1 -->🐛 Bug Fixes

- Defer ClearTaskAnnotations until after successful status patch _(manager)_
- PR-update run replies in each addressed review thread _(reconciler)_

### <!-- 3 -->📚 Documentation

- Manager approve/abandon annotations consumed after status patch _(plan)_

### <!-- 6 -->🧪 Testing

- Add regression tests for lost-intent annotation clear race _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.18
## [v0.2.17] - 2026-08-26

### <!-- 0 -->🚀 Features

- Publish worker branches to namespaced remote refs (refs/percussionist/*) _(git)_
- Close the PR-comment feedback loop in PR-mode integration _(reconciler)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.17
## [v0.2.16] - 2026-08-23

### <!-- 0 -->🚀 Features

- Add focus-mode toggle affordance to TaskDetailPanel _(web)_
- Wire focus state in BoardView (focus mode) _(web)_
- Add PATCH /api/projects/:name/findings/:id proxy to update_finding _(web)_
- Add updateFinding API wrapper and useUpdateFinding hook _(web)_
- Add close/reopen controls to FindingsPanel _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Guard inject-file Secret writes on partial PUT /projects/:name _(web)_
- Make Provider Secrets panel functional with editable key/value rows _(web)_
- Route beatctl auth web-token through patchWebAuthSecret _(cli)_
- Disambiguate inject-file Secret names with a filename hash _(web)_
- Merge sibling keys on PUT /api/settings/secrets/:name _(web)_

### <!-- 3 -->📚 Documentation

- Secret updates destroy sibling keys in three write paths + stubbed settings UI _(plan)_
- Expandable board task detail view (focus mode) _(plan)_
- Findings cannot be closed from UI _(plan)_
- Correct claims that contradict the codebase

### <!-- 6 -->🧪 Testing

- Add focus-mode component tests for TaskDetailPanel and BoardView _(web)_
- Add findings route + panel tests _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.16
## [v0.2.15] - 2026-08-21

### <!-- 0 -->🚀 Features

- Add waiting-for-input exits and DeliverAnswer effect _(manager)_
- Add abandon route and UI for waiting-for-input tasks _(web)_
- Accent CTA variant for board add-task buttons _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Clear stale prNumber and route PLAN merge retries through feature-merge gate _(manager)_
- Clear worker.runName with null in admin tool patches _(manager)_
- Resolve session model from user message in detail route _(web)_
- Populate toolCallsPayload in buildPayloads _(manager)_
- Rework create_run to schedule through reconciliation _(manager)_
- Make pause_reconciliation per-project (A4) _(manager)_
- Validate limit/offset and propagate pull errors (A5, A8) _(memory-service)_
- Only flag snapshot tool output truncated when sliced (A6, C22) _(dispatcher)_
- Harden web client, CLI, operator and manager findings (A9-A16) + CLI hygiene
- Resolve kubeconfig token via getCurrentUser and parse decimal quantities _(kube)_
- Retry transient errors in run/project patch loops _(kube)_
- Make plan ConfigMap writes conflict-free via per-key merge-patch _(kube)_
- Retry findings merge-patch when concurrent create wins _(kube)_
- Keep session-fetch abort timer armed and dedupe ws-exec pod names _(kube)_
- Claim terminal Succeeded phase before deleting succeeded pod _(operator)_
- Re-gate zero-token guard on needsHumanInput to close session.idle race _(dispatcher)_
- Make completion authorization retryable on transient lookup failures _(dispatcher)_

### <!-- 2 -->🚜 Refactor

- Dedupe shared error/port-forward helpers, drop dead code (B7-B9, E)

### <!-- 3 -->📚 Documentation

- Add rev13 plan for merge/PR recovery fixes _(plan)_
- Add full code review plan (percussionist-dev-plan-4abf54) _(plan)_
- Resolve A3 create_run contract per review (rev 2) _(plan)_
- Rework create_run to schedule through reconciliation (rev 3) _(plan)_
- Add rev17 plan for kube write-path and retry fixes _(plan)_
- Add docs review plan 22b590 — false claims and gaps audit _(plan)_
- Add memory and findings tool reference gaps _(mcp-tools)_
- Remove stale per-run web UI section and fix run-pod architecture prose
- Fix code-server port-forward service name in AGENTS.md
- Fix data PVC override facts in README and configuration guide
- Fix NetworkPolicy and MCP auth claims _(security)_
- Fix ClusterSettings example runnerImage -> runner.image
- Fix review preset description and document flow.integration modes
- Document spec.timeoutSeconds run deadline
- Fix beatctl attach documentation to match exec-based implementation
- Fix run-name scheme and task transition table
- Fill CLI reference gaps (board subcommands, validate, chat --message, wait exit codes)
- Add pnpm and bun to runner base-image lists
- Add waiting-for-input exit and answer delivery plan (rev01) _(plan)_
- Document abandon/request-changes exits for waiting-for-input
- Add rev04 plan for Succeeded-pod terminal-phase claim fix _(plan)_
- Revise rev04 plan — Succeeded-pod terminal claim fix with full test-impact correction _(plan)_
- Add rev08 plan for dispatcher completion-auth retry and MCP robustness _(plan)_
- Add CTA colors for board add task and add task form add _(plan)_

### <!-- 6 -->🧪 Testing

- Cover branch-resolver, run builders, chat-handler, runWorker (C1-C4) _(manager)_
- Add operator/CLI coverage for C14-C21, C24 _(operator,cli)_
- Add stats/metrics/session/runs/upgrade/usage-tracker coverage (C8-C13) _(web)_
- Purge nonsensical/tautological tests (D1-D12)
- Add deterministic abandon-exit test for waiting-for-input _(e2e)_
- Pin cleanup refuse-to-delete guard with edge-case scenarios _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Bump bun to 1.4.0 in images and CI
- Release v0.2.15
## [v0.2.14] - 2026-08-11

### <!-- 0 -->🚀 Features

- Derive runPrompt hard timeout from RUN_TIMEOUT_SECONDS _(dispatcher)_
- Add childPhases to board childProgress _(web)_
- Show green checkmark for done children in task detail _(web)_
- Add beatctl doctor scaffolding and report plumbing _(cli)_
- Add static cluster checks to beatctl doctor _(cli)_
- Add credentials, providers, models checks to beatctl doctor _(cli)_
- Add dashboard origin and component health checks to beatctl doctor _(cli)_

### <!-- 1 -->🐛 Bug Fixes

- Resolve push toggle service-worker race via navigator.serviceWorker.ready _(web)_
- Guard SessionView todowrite parts and add ErrorBoundary _(web)_
- Key CreateRunForm agent rows by stable id _(web)_
- Content-overlap diff for LogViewer tail writes _(web)_
- Append older activity events on Load more _(web)_
- Remove dead default notification sound control _(web)_
- Give chat messages stable identity and fix auto-scroll _(web)_
- Grow TerminalTab reconnect backoff on failed attaches _(web)_
- Render SessionDetail from stats DB so TTL-deleted runs stay viewable _(web)_
- Hold incrementalFlush cursor on failed PATCH _(dispatcher)_
- Flush final sendStats on runInteractive termination _(dispatcher)_
- Make housekeeping loops crash-proof and set busy_timeout _(web)_
- Scope board task actions to the project's namespace _(web)_
- Push /api/stats/sessions pagination and aggregation into SQL _(web)_
- Order activity feed by id DESC to match before cursor _(web)_
- Cap /api/stats/export at EXPORT_MAX_SESSIONS with batched child fetches _(web)_

### <!-- 2 -->🚜 Refactor

- Remove dead drizzle layer and getEmbeddings _(memory-service)_
- Remove dead status.column + facilitation result types _(api)_
- Remove dead BoardView mutations and legacy notification prefs _(web)_
- Remove dead canSchedule and fix tautological ternary _(manager-controller)_
- Remove unreachable failure-facilitation flow _(manager)_
- Remove dead product surface routes _(web)_

### <!-- 3 -->📚 Documentation

- Add plan for rev20 dashboard bug sweep _(plans)_
- Plan for configurable run deadline and analytics cursor fix _(dispatcher)_
- Document per-run RUN_TIMEOUT_SECONDS deadline _(dispatcher)_
- Add rev22 dead-code removal plan _(plans)_
- Add child task checkmark plan (percussionist-dev-plan-906e19) _(plan)_
- Add plan for beatctl doctor diagnostics _(plans)_
- Document beatctl doctor diagnostics command _(cli)_
- Plan web server robustness fixes (rev21)

### <!-- 6 -->🧪 Testing

- Add deterministic unit tests for beatctl doctor _(cli)_
- Pin Lost PVC phase as an error in doctor storage check _(cli)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Remove stale manager Dockerfile, fix ghcr-delete and minikube-load scripts _(scripts)_
- Release v0.2.14
## [v0.2.13] - 2026-08-07

### <!-- 0 -->🚀 Features

- Add GitOps upgrade path so CRDs upgrade with images _(deploy)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.13
## [v0.2.12] - 2026-08-07

### <!-- 0 -->🚀 Features

- Extract runPollStatusLoop with scripted-stream tests _(dispatcher)_
- Show AI review in-flight badge in board review column _(web)_
- Show ai approved badge with robot icon in board review column _(web)_
- Attach worker run phase to board tasks _(web)_
- Show waiting-for-input badge instead of failed for parked runs _(web)_
- Board answer flow for runs waiting for user input _(web)_
- Add Terminal sub-tab to task runs panel _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Zod-validate Run/Project specs at reconcile entry, fail with status message _(operator)_
- Treat claude-code as a cloud provider in validateModelAuth and reuse api parseModelRef _(kube)_
- Unify code-server image default on the published ghcr image _(api,web)_
- Pass git url/ref/parentRef via env vars in workspace-init _(operator)_
- Park BUILD tasks on waiting-for-input with dead-run exits _(manager)_
- Avoid duplicate failed task badges _(web)_

### <!-- 10 -->💼 Other

- Rev18 validation gaps, claude-code auth, code-server image default, codegen drift

### <!-- 2 -->🚜 Refactor

- Extract runWorkerOnce with injectable queue seams (rev24 BUILD 3) _(operator)_
- Extract callManagerTool shared MCP client _(web)_
- Use gitUrlHash from @percussionist/kube _(manager-controller)_
- Extract shared upsertSecret helper _(web)_
- Extract shared port-forward module _(cli)_
- Deduplicate reconcileProject upserts into shared helpers _(operator)_
- Extract shared SSE stream helper; fix interactive usage undercount _(dispatcher)_
- Single shared worktree-setup shell in pod-builder _(operator)_

### <!-- 3 -->📚 Documentation

- Document recording fake-kube helper pattern in testing strategy
- Plan board review-stage AI review visibility
- Update plan board review-stage AI review visibility (rev 2)
- Move spec.engine description into Zod describe() so codegen preserves it _(api)_
- Deduplicate copy-pasted infra across packages (rev23 plan)
- Plan for board showing failed when run waits for input _(plans)_
- Plan for board active-run terminal tab _(plans)_
- Revise board active-run terminal plan (gate from live run CR) _(plans)_

### <!-- 5 -->🎨 Styling

- Drop non-null assertions in fake-kube helper (rev24 BUILD 1) _(kube,operator)_

### <!-- 6 -->🧪 Testing

- Plan regression coverage for reconcile/kube/dispatcher paths (rev24)
- Pin non-happy-path reconcile regressions (rev24 BUILD 6) _(manager)_
- RunPrompt race-path/retry tests and hard-timeout guard fix _(dispatcher)_
- Add recording fake-kube test helper (rev24 BUILD 1) _(kube,operator)_
- Write-path regression tests for kube write helpers (rev24 BUILD 2) _(kube)_
- Cover run-key-client, agent-resolver, pvc-helper, ttl flows (rev24 BUILD 5) _(operator)_
- Table-driven reconcile() + safeReconcileProject flow tests (rev24 BUILD 4) _(operator)_
- Cover TaskRow ai review state badges _(web)_
- Add component tests for board terminal gating _(web)_
- Stabilize CI-flaky retry and agent-model fallbacks
- Respect configured shared web token _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Migrate biome config
- Clear biome warnings
- Release v0.2.12
## [v0.2.11] - 2026-08-06

### <!-- 0 -->🚀 Features

- Add humanFolder schema and regenerate CRDs _(api)_
- Clone and open human folder in code-server _(operator)_
- Add human folder toggle to project form _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Give human-folder bootstrap commit an identity and stop clobbering human git config _(operator)_
- Allow disabling human folder via edit form _(web)_
- Wait exits 3 on first-poll 404 instead of claiming deletion _(cli)_
- Repoint board task move to sanctioned phase transitions and drop task add --column _(cli)_
- Bind --agent-name to the preceding --agent-file _(cli)_
- Merge project agent/image/timeout/resources defaults into submit _(cli)_
- Stop -n default from overriding file namespaces on submit/project create _(cli)_

### <!-- 3 -->📚 Documentation

- Add plan for human repo folder on project pvc _(plans)_
- Revise human repo folder plan — clone from spec on project default branch _(plans)_
- Beatctl CLI correctness plan rev19 (percussionist-dev-plan-rev19)

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Enable human folder on percussionist-dev and document _(self-dev)_
- Release v0.2.11
## [v0.2.10] - 2026-08-05

### <!-- 0 -->🚀 Features

- Unify agent auth into one agent-auth Secret _(cli)_

### <!-- 1 -->🐛 Bug Fixes

- Honor project roster agent models in facilitator and agent-swap runs _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.10
## [v0.2.9] - 2026-08-04

### <!-- 0 -->🚀 Features

- Add shared GitHub URL helpers and board integration-mode/repoWebUrl
- Surface PR chip, merge error, and PR-open indicator in task UI
- Show integration mode in BoardHeader
- Plumb per-agent roster models through project form state _(web)_
- Add dedicated Agents tab with per-agent model selection _(web)_
- Resolve IDE links from ClusterSettings.codeServerUrlTemplate _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Stop worktree-cleanup pods racing rm -rf on the done transition _(manager)_

### <!-- 10 -->💼 Other

- Surface PR-gated integration state in web UI (percussionist-dev-plan-0d07a0)
- Dedicated project Agents tab with per-agent model selection (percussionist-dev-plan-27ac8a)
- Dedicated project Agents tab with per-agent model selection (percussionist-dev-plan-27ac8a)

### <!-- 6 -->🧪 Testing

- Add mergeProjectPatch roster-model persistence tests _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.9
## [v0.2.8] - 2026-08-03

### <!-- 0 -->🚀 Features

- Expose codeServer.enabled on board API _(web)_
- Add abandoned field to WorkerStatusSchema _(api)_
- Add child-completion.ts shared gate predicate _(manager-controller)_
- Wire task-done worktree cleanup for aux runs _(manager)_

### <!-- 1 -->🐛 Bug Fixes

- Gate board-level code-server links on spec.codeServer.enabled _(web)_
- Stub gitCheck.isClean in complete_run availability test _(dispatcher)_
- Mark worker.abandoned on TaskAbandoned status patch _(manager-controller)_
- Escalate ChildrenDoneWithoutMerge instead of deadlocking _(manager-controller)_
- Resume PLAN-approve at integration step after ChildrenDoneWithoutMerge _(manager-controller)_
- Use shared child-completion gate in decidePending and canSchedule _(manager-controller)_
- ExplainAwaitingChildren uses shared child-completion gate _(manager-controller)_
- Honor per-run ttlSecondsAfterFinished in TTL expiry _(operator)_
- Make ttlSecondsAfterFinished optional, regen CRD; operator: prefer per-run TTL _(api)_
- Add RBAC for run deletion and batch/v1 jobs _(operator)_
- Dequeue terminal runs from resync loop once pod is gone _(operator)_
- Replace ownerless cleanup Pod with a TTL'd batch/v1 Job _(operator)_
- Trigger worktree cleanup Job from Run delete event _(operator)_
- Stop crash-loop on bad Project CRs, surface status.reconcile _(operator)_
- Clear stale reconcile message, prevent stale project retries _(operator)_
- Derive Project reconcile status constraints from Zod, not hand-edited CRD _(api)_
- Fail fast on permanent Run credentials misconfiguration _(operator)_
- Stop accepting auth tokens via ?token= query param and redact token= from request logs _(web)_
- Respect PR integration mode on merge retry; compose PR body from plan and reviews _(manager)_
- Opt run pods out of Claude commit attribution trailers _(operator)_
- Resolve high-severity audit findings failing scheduled CI _(deps)_

### <!-- 10 -->💼 Other

- Percussionist-dev-plan-rev03 — operator crash-loop and silent Run validation retries

### <!-- 2 -->🚜 Refactor

- Extract decideChildrenCompleteNext helper _(manager-controller)_

### <!-- 3 -->📚 Documentation

- Hide code-server board link when code-server not enabled _(plan)_
- Percussionist-dev-plan-rev02 — fix awaiting-children mergedAt deadlock _(plan)_
- Add plan for run TTL & cleanup lifecycle fixes (percussionist-dev-plan-rev05) _(plan)_
- Update run TTL precedence and worktree cleanup description
- Percussionist-dev-plan-rev10 — remove ?token= query-param auth and redact token from request logs _(plan)_

### <!-- 5 -->🎨 Styling

- Apply biome formatting to PR-open builder and operator test imports

### <!-- 6 -->🧪 Testing

- Cover codeServerEnabled gating in BoardHeader tests _(web)_
- Cover BoardView's code-server enabled gate, not just BoardHeader's ternary _(web)_
- Mock gitCheck.isClean in complete_run happy-path test _(dispatcher)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.8
## [v0.2.7] - 2026-08-02

### <!-- 0 -->🚀 Features

- Add project color field to spec, CRD, and routes _(api)_
- Add project color hash helper and client type support _(web)_
- Render project color chip in sidebar _(web)_
- Add color picker to project create/edit form _(web)_
- Render project color strip on board view _(web)_
- Add url deep-link support to in-tab notification core _(web)_
- Emit deep links from board and run notification producers _(web)_
- Render bell notifications as clickable links _(web)_
- Deep-link task push notifications to the task detail panel _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Show board chat context button on tablets without hover _(web)_
- Survive a missing sqlite-vec instead of failing every test _(memory-service)_
- Restore Agents table vertical scroll on medium screens _(web)_
- Apply unified table-scroll wrapper to remaining route table views _(web)_
- Replace stale terminal runs when retrying a merge _(manager)_
- Consume nested null delete-markers when editing a project _(web)_

### <!-- 10 -->💼 Other

- Project identity colors for sidebar and board (percussionist-dev-plan-580f71)

### <!-- 3 -->📚 Documentation

- Plan for tablet-visible board chat context button _(web)_
- Add plan for notification deep links _(plan)_
- Add percussionist-dev-plan-8b3e46 _(plan)_

### <!-- 6 -->🧪 Testing

- Add unit tests for notification core deep links _(web)_
- Add regression coverage for table scroll wrappers _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Sync pnpm-lock.yaml with committed devDependency bumps
- Release v0.2.7
## [v0.2.6] - 2026-07-31

### <!-- 1 -->🐛 Bug Fixes

- Fail with the missing parent branch instead of a bare exit 128 _(operator)_
- Keep a retried turn from settling the run _(runner-claude)_
- Tell workers the run ends when they stop _(manager)_
- Tell reviewers where findings go, rename report_finding _(agents)_
- Survive a missing sqlite-vec instead of failing every test _(memory-service)_
- Merge from the local source branch instead of origin/<source> _(manager)_
- Promote ideas to the backlog without a worker status _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.6
## [v0.2.5] - 2026-07-31

### <!-- 1 -->🐛 Bug Fixes

- Load jest-dom after happy-dom installs document _(web)_
- Install bun and pnpm so agents and initScripts can build _(runner-claude)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.5
## [v0.2.4] - 2026-07-31

### <!-- 1 -->🐛 Bug Fixes

- Make project edits resettable _(web)_
- Mount known_hosts outside the read-only git-ssh secret _(operator)_
- Render task diffs when the project pins a git-less exec image _(web)_
- Render claude-engine subtask parts without crashing _(web)_

### <!-- 6 -->🧪 Testing

- Isolate test files so module mocks stop leaking across them _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Update bun to 1.3.14 in CI workflow
- Release v0.2.4
## [v0.2.3] - 2026-07-29

### <!-- 1 -->🐛 Bug Fixes

- Persist project merge behavior edits _(web)_
- Count every message's usage, not just the transcript tail _(dispatcher)_
- Retry a truncated turn that reports itself successful _(runner-claude)_
- Load run-pod images under the reference the cluster asks for _(scripts)_
- Detect a truncated turn on the assistant message _(runner-claude)_

### <!-- 3 -->📚 Documentation

- Add LXD MicroK8s Tailscale playbook

### <!-- 6 -->🧪 Testing

- Stop the auth bypass test creating a real Project _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Log the shape of a turn that ends without retrying _(runner-claude)_
- Release v0.2.3
## [v0.2.2] - 2026-07-29

### <!-- 0 -->🚀 Features

- Add runner engine types and claude-code model prefix _(api)_
- Add claude agent sdk runner _(runner-claude)_
- Select runner engine from spec.engine or model prefix _(operator)_
- Surface the claude engine in the runs ui _(web)_
- Default a project with no git source to a local workspace _(api)_
- Label the local-workspace toggle and describe the secret fields _(web)_
- Add a kustomize base and local overlay for machine-specific config _(k8s)_
- Add board approve, request-changes and plan commands _(cli)_
- Audit the agents the flow dispatches by name _(cli)_
- Add one-shot chat with --message _(cli)_
- Surface when memory has no embedding backend _(web)_
- Add board task retry for failed tasks _(cli)_
- Add board findings to read the off-task findings inbox _(cli)_
- Implement mobile compact BoardHeader and tighten BoardView spacing _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Point agent prompts at /workspace instead of /data _(agents)_
- Mount the engine auth key instead of opencode's auth.json _(operator)_
- Use a valid ConfigMap key for findings so report_finding works _(kube)_
- Scope claude settings.json to the run's primary agent _(operator)_
- Retry a turn that died on a transient API error _(runner-claude)_
- Match minikube image rows exactly and always restore replicas _(scripts)_
- Load kubeconfig when not running in a cluster _(kube)_
- Initialise local workspaces on main, not master _(operator)_
- Stop one bad task from freezing a whole project _(manager)_
- Authenticate memory proxy calls and fail health when unusable _(web,memory)_
- Match model names with the implicit :latest tag _(memory)_
- Let the memory service run from a local image _(operator)_
- Drop deleted projects from the reconcile queue _(manager)_
- Give BUILD workers and reviewers the plan, not a dead path _(manager)_
- Report a run's total tokens, not its largest message _(dispatcher)_
- Stop a dead run's edits from landing on the next task _(operator)_
- Wait for the agent's answer, not its opening line _(manager)_
- Keep polling.ts a text file _(dispatcher)_
- Make board task retry produce a run that can actually start _(cli)_
- Report the run's token totals, not its last turn _(runner-claude)_
- Stop beatctl get reporting the wrong runner image _(cli)_
- Publish the runner-claude image and default to it _(ci)_
- Accept the inline permission form the docs advertised _(operator)_
- Polish mobile board header edge cases _(web)_
- Stop init from reverting a live run's uncommitted work _(operator)_

### <!-- 3 -->📚 Documentation

- Describe the observed runs generically in test comments
- Add percussionist-dev-plan-aa67fb _(plan)_

### <!-- 6 -->🧪 Testing

- Stop two board route tests depending on having no cluster _(web)_
- Cover the answer-finality predicate _(manager)_
- Add responsive regression tests for BoardHeader and BoardView _(web)_
- Fix React DOM prop warnings in board-view mocks _(web)_
- Stop board-view's BoardHeader stub leaking into other suites _(web)_
- Stop board-view's react-query stub leaking into other suites _(web)_
- Give the board suites a real router instead of stubbing Link _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.2
## [v0.2.1] - 2026-07-26

### <!-- 1 -->🐛 Bug Fixes

- Normalize SessionList table semantics and add min-width for mobile alignment _(web)_
- Monochrome notification badge for the Android status bar _(web)_
- Gate exec_in_workspace sanitization bypass on bearer-token trust _(manager)_
- Only report WaitingForInput when a human is actually needed _(dispatcher)_

### <!-- 3 -->📚 Documentation

- Add percussionist-dev-plan-6b0248 sessions table plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add session list table structure regression tests _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.1
## [v0.2.0] - 2026-07-26

### <!-- 0 -->🚀 Features

- Replace plain text Input with ModelSelector in GeneralTab _(web)_
- Migrate auto-scroll checkbox to shadcn Checkbox component _(web)_
- Harden agent sandbox, fix CRD defaulting and Kubernetes 404 handling
- Add better-auth with GitHub sign-in and scoped agent API keys _(auth)_
- Add installable PWA shell with push-ready service worker _(web)_
- Add Web Push subscription plumbing _(web)_
- Push run/task transitions that need a human to subscribed devices _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Repair GitHub sign-in allowlist and handle missing provider email _(auth)_
- Replace @commitlint/config-conventional with inline rules to resolve ESM/CJS incompatibility
- Redraw the drum logo as a snare and fix the stick pivots _(web)_
- Label submitted runs so the operator can create their pod _(cli)_
- Fail the run when the poll loop hits an unrecoverable error _(dispatcher)_
- Authenticate the memory service and stop wedging its writes _(memory)_
- Stop the reconciler reverting concurrent Task status writes _(manager)_
- Stop test DB lifecycle from leaking closed connections across test files _(web)_

### <!-- 3 -->📚 Documentation

- Add percussionist-dev-plan-0aedd7 _(plan)_
- Add percussionist-dev-plan-83b6ae _(plan)_
- Correct GitHub App callback matching rules _(auth)_
- Bring auth docs in line with the deployed model _(auth)_

### <!-- 6 -->🧪 Testing

- Add regression tests for LogViewer auto-scroll toggle _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.2.0
## [v0.1.220] - 2026-07-21

### <!-- 1 -->🐛 Bug Fixes

- Replace breakpoint-gated scroll with always-on overflow-x-auto in ProjectsPage _(web)_
- Detect stale chat sessions and use headless opencode serve _(manager)_

### <!-- 3 -->📚 Documentation

- Add be3785 settings projects table scroll plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add regression tests for Projects table overflow behavior _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.220
## [v0.1.219] - 2026-07-01

### <!-- 1 -->🐛 Bug Fixes

- Open opencode attach TUI in terminal instead of plain sh
- Gate terminal mount on pod running, slow readiness retry _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.219
## [v0.1.218] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Forward Bun exec websocket buffer frames _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.218
## [v0.1.217] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Read service account token for terminal exec _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.217
## [v0.1.216] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Replace misleading TUI tip with shell description
- Remove terminal tip text
- Send exec channel protocol and grant get pods exec _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.216
## [v0.1.215] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Plumb cluster CA into terminal exec WebSocket, add auto-reconnect _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.215
## [v0.1.214] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Prevent OOM from listener leak, dangling SIGTERM, and missing idleTimeout _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.214
## [v0.1.213] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Skip session/events proxy for terminal-phase runs _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.213
## [v0.1.212] - 2026-06-30

### <!-- 1 -->🐛 Bug Fixes

- Use Bun native WebSocket for k8s exec to avoid 'Expected 101' error _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.212
## [v0.1.211] - 2026-06-29

### <!-- 1 -->🐛 Bug Fixes

- Use opencode web instead of serve for runner process
- Use opencode serve directly as pod command, no wrapper script

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.211
## [v0.1.210] - 2026-06-29

### <!-- 1 -->🐛 Bug Fixes

- Prevent SQLite WAL corruption on unclean shutdown _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.210
## [v0.1.209] - 2026-06-29

### <!-- 1 -->🐛 Bug Fixes

- Use opencode serve (headless) as main process, shell for terminal attach

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.209
## [v0.1.208] - 2026-06-29

### <!-- 0 -->🚀 Features

- Add PR-mode feature branch merge gate _(manager-controller)_
- Replace opencode web with tmux-wrapped TUI and web terminal attach

### <!-- 1 -->🐛 Bug Fixes

- Add kubeConfig re-export and fix ws type resolution for server build _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.208
## [v0.1.207] - 2026-06-24

### <!-- 1 -->🐛 Bug Fixes

- Derive code-server URL from any subdomain, not just app _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.207
## [v0.1.206] - 2026-06-23

### <!-- 1 -->🐛 Bug Fixes

- Install nodejs, npm and fix pnpm version compat in code-server image

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.206
## [v0.1.205] - 2026-06-23

### <!-- 0 -->🚀 Features

- Add custom code-server image with bun, pnpm and configurable packages

### <!-- 2 -->🚜 Refactor

- Rename code-server ingress to ide, derive URL from window.location

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.205
## [v0.1.204] - 2026-06-23

### <!-- 1 -->🐛 Bug Fixes

- Run code-server as root to fix PVC permission issues _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.204
## [v0.1.203] - 2026-06-23

### <!-- 1 -->🐛 Bug Fixes

- Deduplicate multi-line diff finding widgets with continuation bar _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.203
## [v0.1.202] - 2026-06-23

### <!-- 0 -->🚀 Features

- Embed code-server in iframe with task-specific folder linking _(web)_
- Seed code-server with themed defaults on first start _(operator)_
- Add Percussionist theme to code-server settings _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.202
## [v0.1.201] - 2026-06-23

### <!-- 0 -->🚀 Features

- Code-server sidebar links with settings UI _(web,operator)_
- Show orphan findings outside the diff with HEAD context _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Move manager chat inside SidebarInset so top bar spans full width _(web)_
- Add git cleanliness gate to complete_run with force escape hatch _(dispatcher)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.201
## [v0.1.200] - 2026-06-23

### <!-- 0 -->🚀 Features

- Add JSON pretty-print and Format button to OpenCode config panel _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Add pinned vue dep to fix vitepress build _(docs)_

### <!-- 6 -->🧪 Testing

- Add complete_review tests and failure paths _(dispatcher)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Update opencode runner to version 1.17.9
- Drop native tailscale support
- Release v0.1.200
## [v0.1.199] - 2026-06-22

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.199
## [v0.1.198] - 2026-06-18

### <!-- 1 -->🐛 Bug Fixes

- Handle nginx 504 in agent chat, add ingress timeout annotation _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.198
## [v0.1.197] - 2026-06-18

### <!-- 0 -->🚀 Features

- Move findings schema from task prompt to reviewer agent identity _(agent)_

### <!-- 1 -->🐛 Bug Fixes

- Destructure authWarning prop in BoardHeader, add w-full to projects table _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Remove dead buildSuccessReviewRun function
- Release v0.1.197
## [v0.1.196] - 2026-06-18

### <!-- 0 -->🚀 Features

- Validate model auth before creating runs, surface warnings in UI

### <!-- 1 -->🐛 Bug Fixes

- Replace node-fetch v2 with native https to fix TLS on Node 24 _(kube)_
- Include full worker status in task retry patch to fix 400 _(web)_
- Wire ClusterSettings secrets into the resolution cascade
- Avoid empty-object fallback widening WorkerStatus type in board move/retry _(web)_
- Add missing useCallback import in CreateRunForm _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.196
## [v0.1.195] - 2026-06-18

### <!-- 1 -->🐛 Bug Fixes

- Update PVC defaults and SSH host-key modes to match implementation _(docs)_
- Decouple create-action visibility from showHeader in ProjectsPage _(web)_

### <!-- 3 -->📚 Documentation

- Add docs accuracy sweep plan hsb8g _(plan)_
- Fix docs accuracy for CRDs, board flags, and caching _(readme)_
- Fix MCP verification port 4096 -> 4097 in AGENTS.md _(agents)_
- Fix PVC defaults in AGENTS.md to match operator code _(agents)_
- Add plan for missing add project UI _(plan)_

### <!-- 6 -->🧪 Testing

- Add regression tests for headerless add-project CTA _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.195
## [v0.1.194] - 2026-06-17

### <!-- 0 -->🚀 Features

- Add compact-expanded usage tracker modes _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Integrate usage tracker with sidebar collapse state _(web)_

### <!-- 3 -->📚 Documentation

- Add usage tracker sidebar expand-collapse plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add verification tests for UsageBar expand/collapse modes _(web)_
- Add focused component tests for UsageBar expand/collapse _(web)_
- Remove flaky localStorage legacy compatibility test _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.194
## [v0.1.193] - 2026-06-16

### <!-- 1 -->🐛 Bug Fixes

- Handle unhandled rejections and preserve transient settings errors
- Add percussionist_dispatcher_ prefix to report_finding tool mention in prompt _(worker-builder)_
- Configure tsconfig for bun module resolution _(memory-service)_
- Exclude test files from tsc build _(dispatcher)_
- Exclude src/*.test.ts from tsc build _(manager)_
- Configure server tsconfig for bun module resolution _(web)_

### <!-- 10 -->💼 Other

- Update typescript 5.6.3 -> 6.0.3
- Update zod from 3.23.8 to 4.4.3

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Add dependency scanning and pin @types/bun _(security)_
- Update lockfile with bun-types for web package
- Release v0.1.193
## [v0.1.192] - 2026-06-16

### <!-- 0 -->🚀 Features

- Reframe findings as review-priority signals with inline widgets _(review)_

### <!-- 1 -->🐛 Bug Fixes

- Grant dispatcher clusteragent list permission for create_task tool _(rbac)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Remaining uncommitted changes across web UI, tests, and docs
- Security sweep before going public
- Release v0.1.192
## [v0.1.191] - 2026-06-16

### <!-- 2 -->🚜 Refactor

- Tighten executeEffects project typing _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.191
## [v0.1.190] - 2026-06-16

### <!-- 0 -->🚀 Features

- Add list/update/create_task findings MCP tools + prompt awareness _(agent)_

### <!-- 1 -->🐛 Bug Fixes

- Align label keys and stale hygiene comments

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.190
## [v0.1.189] - 2026-06-16

### <!-- 1 -->🐛 Bug Fixes

- Restore skipSanitization support in exec_in_workspace handler _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.189
## [v0.1.188] - 2026-06-16

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.188
## [v0.1.187] - 2026-06-16

### <!-- 0 -->🚀 Features

- Add findings panel to board view _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Update reviewer prompt with structured findings schema _(agents)_
- Restore skipSanitization for trusted diff script in exec_in_workspace _(web)_

### <!-- 6 -->🧪 Testing

- Add unit tests for schema, ConfigMap helpers, dedup, and dispatcher _(findings)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Regenerate CRD YAML with findings schema in board status
- Release v0.1.187
## [v0.1.186] - 2026-06-16

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.186
## [v0.1.185] - 2026-06-16

### <!-- 0 -->🚀 Features

- Add agent finding reporting, ingestion pipeline, and web API _(findings)_

### <!-- 1 -->🐛 Bug Fixes

- Validate workspace command and package inputs _(manager)_
- Lock mirror cleanup operations with flock _(manager)_
- Validate external status patch inputs with zod _(board)_
- Use session.idle for idle-triggered flushes _(dispatcher)_
- Avoid clobbering run terminal phase _(operator)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.185
## [v0.1.184] - 2026-06-15

### <!-- 0 -->🚀 Features

- Add per-project daily usage persistence _(web)_
- Add project-aware client usage heartbeat tracking _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Resolve empty git diff in task detail panel _(web)_

### <!-- 3 -->📚 Documentation

- Add per-project session tracking plan _(plan)_
- Revise f2304a to keep total-only usage UI _(plan)_

### <!-- 6 -->🧪 Testing

- Add per-project usage regression coverage _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.184
## [v0.1.183] - 2026-06-15

### <!-- 0 -->🚀 Features

- Add active usage category indicator dot _(web)_
- Add runner package form state plumbing _(web)_
- Add runner packages field to execution tab _(web)_
- Add pure agent capability audit engine _(cli)_
- Wire validate agents command and cluster project listing _(cli)_
- Improve validate agents report UX and exit behavior _(cli)_

### <!-- 1 -->🐛 Bug Fixes

- Pause usage tracker intervals when lock is active _(web)_
- Scale usage bar width to pctOfMax instead of full width _(web)_

### <!-- 2 -->🚜 Refactor

- Extract shared usage categorization constants _(web)_
- Dedupe usage lock overlay category colors _(web)_

### <!-- 3 -->📚 Documentation

- Add sidebar usage indicator plan _(plan)_
- Add runner packages execution settings plan _(plan)_
- Add validate agents capability audit plan _(plan)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Polish runner packages helper copy _(web)_
- Release v0.1.183
## [v0.1.182] - 2026-06-14

### <!-- 0 -->🚀 Features

- Add typed agent capability metadata map _(web)_
- Render capability descriptions in agent form _(web)_
- Add terminal-styled testimonials to index page _(docs)_
- Add usage bar with session tracking, settings popover, and lock overlay _(web)_
- Server-side usage tracking with in-memory lock flag _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Show friendly capability labels in agents list _(web)_
- Centralize isLocked() to prevent counter ticking past max _(web)_
- Resolve type errors in usage route and fetch refs before rev-parse in task-diff _(web)_

### <!-- 3 -->📚 Documentation

- Add agent capability descriptions plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add capability metadata regression coverage _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Add yaml 1.1 version to codegen and update crds
- Release v0.1.182
## [v0.1.181] - 2026-06-14

### <!-- 0 -->🚀 Features

- Add agent capability validation foundation _(manager)_
- Enforce capability checks across task creation entrypoints _(core)_
- Gate completion tools by run context _(dispatcher)_
- Harden buildgen agent capability constraints _(manager)_
- Expose and edit agent capabilities _(web)_
- Enrich board task display references _(web)_
- Consume board display refs in board UI _(web)_
- Use friendly parent label in chat context _(web)_
- Add merge verdict types and normalizer _(api)_
- Add complete_merge MCP tool for structured merge verdicts _(dispatcher)_
- Update merge completion prompt and add conflict e2e _(manager)_

### <!-- 1 -->🐛 Bug Fixes

- Gate merge completion on structured verdict _(manager)_
- Gate complete_merge by merge-worker context and fix test env _(dispatcher)_

### <!-- 3 -->📚 Documentation

- Add plan for tool and agent gating _(plan)_
- Refine guardrail plan for tool and agent gating _(plan)_
- Address custom agent alias risk in guardrails _(plan)_
- Refine percussionist-dev-plan-3a0500 guardrails _(plan)_
- Update percussionist-dev-plan-3a0500 with capability-based guardrails _(plan)_
- Finalize percussionist-dev-plan-3a0500 strict guardrails _(plan)_
- Add plan for human-readable board waiting/from labels _(plan)_
- Add merge-verdict implementation plan for a1301a _(plan)_

### <!-- 6 -->🧪 Testing

- Add strict enforcement coverage across stack _(capabilities)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.181
## [v0.1.180] - 2026-06-14

### <!-- 1 -->🐛 Bug Fixes

- Create release in release.yml, dispatch images.yml via API _(ci)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.180
## [v0.1.179] - 2026-06-14

### <!-- 0 -->🚀 Features

- Add manager_approve MCP tool for BUILD merge approvals _(manager)_
- Automate releases with changelog generation, GitHub Releases, and beta channel _(ci)_

### <!-- 1 -->🐛 Bug Fixes

- Add bun setup step to release workflow _(ci)_
- Replace curl+tar with orhun/git-cliff-action for changelog _(ci)_
- Remove duplicate --config arg in git-cliff action _(ci)_

### <!-- 3 -->📚 Documentation

- Add percussionist-dev-plan-12c569 artifact _(plan)_
- Refine percussionist-dev-plan-12c569 for manager_approve _(plan)_
- Document manager_approve approval flow _(manager)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Release v0.1.179
## [v0.1.178] - 2026-06-14

### <!-- 0 -->🚀 Features

- Add inspect_task_flow MCP tool and flow introspection helper _(manager)_
- Mention inspect_task_flow in default manager decision agent prompt _(operator)_

### <!-- 1 -->🐛 Bug Fixes

- Add local horizontal scroll to project form tabs on mobile _(web)_
- Add touch-scroll-x utility and harden tabs primitive for mobile overflow _(web)_

### <!-- 2 -->🚜 Refactor

- Replace native radio buttons with shadcn RadioGroup in AddTaskForm _(web)_

### <!-- 3 -->📚 Documentation

- Add percussionist-dev-plan-8860ff mobile tabs plan _(plan)_
- Add percussionist-dev-plan-1e6da6 implementation plan _(plan)_
- Add inspect_task_flow reference and lifecycle troubleshooting notes
## [v0.1.177] - 2026-06-14

### <!-- 0 -->🚀 Features

- Add spec.exec.image field to Project CRD and wire exec pod resolution _(kube)_
- Add exec/maintenance pod image field to project form UI _(web)_
- Set maintenance pod image to ubuntu:24.04 _(self-dev)_
- Add diff findings schemas and normalizeReviewVerdict helper _(api)_
- Extend complete_review with optional findings and guardrails _(dispatcher)_
- Use shared normalizer and persist diff findings with replacement semantics _(manager)_
- Diff API context upgrade with findings projection _(web)_
- Rework helper, reviewer findings prompts, and E2E coverage _(web,manager)_
- Diff findings summary panel and inline line markers _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Guard undefined regex capture in chat-utils _(web)_

### <!-- 3 -->📚 Documentation

- Add exec pod image configuration plan _(plan)_
- Document spec.exec.image override and alpine fallback _(readme)_
- Add diff ranking and comments plan _(plan)_
- Revise diff ranking plan for 902b57 _(plan)_
## [v0.1.176] - 2026-06-14

### <!-- 1 -->🐛 Bug Fixes

- Upgrade memory service image via MEMORY_SERVICE_IMAGE env var _(operator)_
## [v0.1.175] - 2026-06-13

### <!-- 0 -->🚀 Features

- Responsive mobile full-screen add-task overlay on board _(web)_
- Polish mobile add-task overlay, wire add-from-ideas, enforce single overlay _(web)_
- Extend NodeHostStats with filesystem fields + expose volume in metrics API _(kube,web)_
- Add pod ephemeral-storage request/limit through metrics pipeline _(kube,web)_
- Add volume storage display to Metrics page _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Guard possibly undefined blockContent in chat-utils _(web)_
- Polish branch and agent review metadata with chip-style rendering _(web)_

### <!-- 2 -->🚜 Refactor

- Extract AddTaskForm to dedicated file and make TaskListPanel presentation-aware _(web)_

### <!-- 3 -->📚 Documentation

- Add b00602 mobile add-task fullscreen plan _(plan)_
- Add metrics page volume information plan _(plan)_
- Add task view review ui polish plan _(plan)_
## [v0.1.174] - 2026-06-13

### <!-- 1 -->🐛 Bug Fixes

- Remove unused security.js imports from tools.ts _(manager)_

### <!-- 3 -->📚 Documentation

- Clarify tagging instructions — must ask user before creating tag
## [v0.1.173] - 2026-06-13

### <!-- 0 -->🚀 Features

- Add buildgen summary-source logging and facilitator unit tests _(manager)_
- Add VitePress documentation site with dashboard screenshots _(docs)_
- Add memory CRUD MCP tools and project settings UI _(memory)_
- Add memory CRUD MCP tools and project settings UI _(memory)_

### <!-- 1 -->🐛 Bug Fixes

- Remove embedding-gated trigger from summarizeEffect in decision engine _(manager)_
- Add horizontal scroll to Models table on mobile viewports _(web)_
- Add staleness check, deterministic merge prompt, and resolveMergeBranch for PLAN tasks _(merge)_
- Replace mock.module with __sessionFns to prevent cross-file mock leak _(manager-controller)_

### <!-- 2 -->🚜 Refactor

- Harden session summarizer with retry/backoff, contextual logging, and correct ConfigMap write semantics _(manager)_
- Add observability logs to SummarizeSession fire-and-forget effect _(manager)_

### <!-- 3 -->📚 Documentation

- Add plan for session summarization pipeline fix _(plan)_
- Refine summarization pipeline plan _(plan)_
- Add session summarization pipeline verification runbook findings
- Add stats models mobile scroll plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add summarizer memory-write failure tests and extend route metadata assertions _(manager)_
## [v0.1.172] - 2026-06-13

### <!-- 1 -->🐛 Bug Fixes

- Restore exports lost in bad merge, fix downstream build errors _(kube)_
## [v0.1.171] - 2026-06-13

### <!-- 0 -->🚀 Features

- Add Biome for linting and formatting _(tooling)_
- Add /sessions routes and sidebar navigation entry _(web)_
- Implement dedicated Sessions list and detail pages _(web)_
- Polish session row UX and improve empty/error states _(stats)_

### <!-- 1 -->🐛 Bug Fixes

- Remove unused function parameters
- Replace array index keys with stable keys
- Replace explicit any with proper types in source files
- Replace non-null assertions with runtime guards
- Move hooks before early returns to satisfy Rules of Hooks
- Stabilize function references in hook dependency arrays
- Remove unused map index parameter
- Replace document.cookie with localStorage for sidebar state persistence
- Add null fallback for regex match in heapMbFromLimit
- Reset worktree to remote tip on create to prevent stale-base merges _(operator)_

### <!-- 2 -->🚜 Refactor

- Migrate task type selector to shadcn RadioGroup _(web)_
- Remove embedded Sessions tab from StatsView _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Disable a11y lint rules
- Harden lint rules (useExhaustiveDependencies, useHookAtTopLevel) back to error
## [v0.1.170] - 2026-06-13

### <!-- 0 -->🚀 Features

- Add per-run dispatcher image override _(api)_

### <!-- 1 -->🐛 Bug Fixes

- Correct reviewer MCP tool name and patchRunAnnotations TLS handling

### <!-- 3 -->📚 Documentation

- Add percussionist-dev-plan-d7ad04 _(plan)_
- Add plan for board task type selector shadcn migration _(plan)_
## [v0.1.168] - 2026-06-12

### <!-- 0 -->🚀 Features

- Replace submit_review with complete_review tool _(dispatcher)_
## [v0.1.167] - 2026-06-12

### <!-- 0 -->🚀 Features

- Surface review verdicts on Run detail page and Task detail panel _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Add submit_review tool call and fix search_code prefix in reviewer prompts _(facilitator)_
- Add patch permission on runs to percussionist-dispatcher Role _(rbac)_
## [v0.1.165] - 2026-06-12

### <!-- 1 -->🐛 Bug Fixes

- Use @kubernetes/client-node in patchRunAnnotations and patchTaskStatus _(kube)_
## [v0.1.164] - 2026-06-12

### <!-- 1 -->🐛 Bug Fixes

- Make handleMcp async to fix TS1308 await error _(dispatcher)_
## [v0.1.163] - 2026-06-12

### <!-- 1 -->🐛 Bug Fixes

- Preserve failed review runs and add submit_review MCP tool _(manager)_
## [v0.1.162] - 2026-06-12

### <!-- 1 -->🐛 Bug Fixes

- Preserve board history when selecting tasks so back navigates correctly _(web)_
## [v0.1.161] - 2026-06-12

### <!-- 0 -->🚀 Features

- Show all runs with collapsible summaries in task overview _(web)_
- Add retry-review button for failed reviews _(web)_
## [v0.1.160] - 2026-06-12

### <!-- 0 -->🚀 Features

- Add ReviewRecord schema to Task.status for append-only review history _(api)_
- Update reconciler to preserve full review verdict and append review records _(manager)_
- Add stats reporter foundation for synthetic manager-run cost tracking _(manager)_
- Add flush integration to waitForCompletion and expand stats-reporter tests _(manager)_

### <!-- 1 -->🐛 Bug Fixes

- Add non-empty guard in decideAwaitingChildren to prevent vacuous true from empty child set
- Fix review run-name collision in decideSucceeded _(manager)_
- Separate option descriptions from buttons to prevent vertical overflow _(web)_
- Improve review agent workflow — pretty-print session, grant bash, preserve worktrees

### <!-- 2 -->🚜 Refactor

- Include aiReworkCount in worker run naming _(worker-builder)_

### <!-- 3 -->📚 Documentation

- Add plan for awaiting-children empty child guard _(plan)_
- Add plan for percussionist-dev-plan-58d4ff _(plan)_
- Add review record improvements plan _(plan)_
- Add manager agent cost tracking plan _(plan)_
- Add plan for review run-name collision fix _(plan)_

### <!-- 6 -->🧪 Testing

- Add regression tests for AI auto-rework run name differentiation _(manager)_
- Add regression tests for review run-name collision fix
## [v0.1.159] - 2026-06-12

### <!-- 1 -->🐛 Bug Fixes

- Add awaiting-feature-merge to awaiting-human transition table _(reconciler)_
- Handle MCP isError and JSON parse failure in task-diff _(web)_
- Skip sanitization for trusted diff script in exec_in_workspace _(web)_
- Guard res.json() in task-diff MCP call against non-JSON response _(web)_
- Add worktree access guidance and pod exit code collection _(manager)_
- Prevent option button text overflow and TTS uttering raw markup _(web)_

### <!-- 3 -->📚 Documentation

- Add b02d78 merge-retry transition fix plan _(plan)_

### <!-- 6 -->🧪 Testing

- Add PLAN merge-retry approval test from awaiting-human _(decision)_
## [v0.1.155] - 2026-06-11

### <!-- 0 -->🚀 Features

- Implement markdown rendering for task description _(board)_
- Add single-open session state and row toggle behavior _(stats)_
- Polish session row UX and improve empty/error states _(stats)_
- Command injection remediation in workspace tooling _(manager)_
- Add SSH strict host key verification mode and security documentation _(operator)_
- Add auth middleware and protect sensitive API routes _(web)_
- Merge security hardening from plan-a08d5f

### <!-- 1 -->🐛 Bug Fixes

- Return descriptive error names in sanitizeCommand for test compatibility _(manager-controller)_

### <!-- 3 -->📚 Documentation

- Add bdd975 markdown taskview plan _(plan)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Update add-task placeholder to mention Markdown support _(web)_
## [v0.1.154] - 2026-06-10

### <!-- 0 -->🚀 Features

- Add option block parser and interactive buttons _(chat)_

### <!-- 1 -->🐛 Bug Fixes

- Clean up pod on terminal Run when dispatcher patched status first _(operator)_
- Add chat options instructions to decision agent prompt _(operator)_

### <!-- 3 -->📚 Documentation

- Add plan for interactive chat option buttons _(plan)_
## [v0.1.151] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Prevent refname HEAD ambiguity in git mirror sync _(operator)_
## [v0.1.152] - 2026-06-10

### <!-- 0 -->🚀 Features

- Show resource requests/limits on Metrics page _(web)_
## [v0.1.150] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Resolve plan diff view showing stale/incorrect commits

### <!-- 3 -->📚 Documentation

- Remove stale Vitest references, add missing test config
## [v0.1.149] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Eliminate HEAD ambiguity and prune stale branch refs from mirror

### <!-- 6 -->🧪 Testing

- Add effects.test.ts — executeEffects unit tests _(manager-controller)_
## [v0.1.147] - 2026-06-10

### <!-- 2 -->🚜 Refactor

- Move model warmup from Ollama init to memory-service per-project
## [v0.1.146] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Harden kube not-found handling and clear stale worker refs _(manager)_
- Satisfy worker status typing in task state tools _(manager)_
## [v0.1.144] - 2026-06-10

### <!-- 0 -->🚀 Features

- Add spec.dispatcher.image to ClusterSettings _(api,operator)_

### <!-- 1 -->🐛 Bug Fixes

- Detect component drift in upgrade status _(manager)_
## [v0.1.143] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Resolve all noUnusedLocals violations exposed by tsconfig
## [v0.1.142] - 2026-06-10

### <!-- 1 -->🐛 Bug Fixes

- Distinguish 404 from transient errors in observe() _(manager)_
- Sync vec_memories rowid with memories via transaction _(memory-service)_
- Enforce adminAuth on secrets mutations; fix SettingsPage auth header _(web)_
- Reject running in set_task_state MCP tool _(manager)_
- Deterministic merge/buildgen run names replace randomBytes _(manager)_

### <!-- 2 -->🚜 Refactor

- Extract shared gitUrlHash helper, remove 6 duplicates

### <!-- 6 -->🧪 Testing

- Add transition completeness, memory C1 regression, resolveRunConfig tests

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Dead code sweep, enable noUnusedLocals/noUnusedParameters
## [v0.1.141] - 2026-06-09

### <!-- 1 -->🐛 Bug Fixes

- Add bun setup step to unit-tests job _(ci)_
- Use module-scoped mock.module in embed test _(memory-service)_
- Extract shared mock to prevent module cache conflicts _(memory-service)_
- Save/restore AUTH_DISABLED env var in smoke test to avoid polluting auth tests _(web)_
- Restrict E2E and unit-tests to only run on workflow_dispatch _(ci)_
- Add agent-config.yaml to CI deploy, enhance advances test, rename facilitator test _(e2e)_
- Make opencode-auth secret optional in manager deployment _(deploy)_
- Install Bun in E2E workflow jobs _(ci)_
- Remove incorrect KUBECONFIG env var from E2E steps _(ci)_
- Accept review run failure in advances test, remove racy failed-phase check in achieves test _(e2e)_
- Add reviewStaleSeconds=60 timeout so review run terminates in test window _(e2e)_
- Skip review-run-completes wait, just assert review was spawned and task reaches awaiting-human _(e2e)_

### <!-- 3 -->📚 Documentation

- Add stats sessions single-open plan _(plan)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Add unit-tests job and workflow_dispatch trigger
## [v0.1.140] - 2026-06-09

### <!-- 1 -->🐛 Bug Fixes

- Restore node capacity and host-level memory in metrics routes _(web)_
- Populate agent roster dropdown with available cluster agents _(web)_
## [v0.1.139] - 2026-06-08

### <!-- 1 -->🐛 Bug Fixes

- Unify page headers and tab mobile behavior, add board filter toggle _(web)_
## [v0.1.138] - 2026-06-08

### <!-- 1 -->🐛 Bug Fixes

- Replace mock.global() with globalThis.fetch in memory-service tests
- Rewrite board section of smoke test for current K8s-backed API

### <!-- 3 -->📚 Documentation

- Document conventional commit format in AGENTS.md

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Bump patch/minor deps across all packages and pin versions
- Bump commander 12.1.0 → 15.0.0
- Bump shiki 1.29.0 → 4.1.0
- Bump recharts 2.15.4 → 3.8.1 (fix Tooltip/Legend types)
- Bump lucide-react 0.468.0 → 1.17.0
- Bump diff 7.0.0 → 9.0.0
- Bump katex 0.16.11 → 0.17.0
- Bump @vitejs/plugin-react 4.7.0 → 6.0.2, vite 6.0.0 → 8.0.16
- Add husky pre-commit hook to enforce typecheck + test passing
- Add commitlint with husky commit-msg hook to enforce conventional commits
## [v0.1.137] - 2026-06-08

### <!-- 0 -->🚀 Features

- Harden kubectl helpers and setup/teardown lifecycle _(e2e)_

### <!-- 1 -->🐛 Bug Fixes

- Deterministic ClusterAgent fixture consolidation and PLAN semantic fix
- Exclude test files from tsc build _(operator)_

### <!-- 10 -->💼 Other

- Testing improvements roadmap
- CI tier rollout and smoke-agent alignment

### <!-- 2 -->🚜 Refactor

- Strict deterministic assertions for facilitator/advances/achieves suites _(e2e)_

### <!-- 3 -->📚 Documentation

- Add testing improvements roadmap _(plan)_
- Refresh testing improvements plan for bun _(plan)_
- Refine testing improvements roadmap _(plan)_
- Refine testing improvements roadmap _(plan)_
- Add testing strategy document and contributor workflow guidance
## [v0.1.136] - 2026-06-08

### <!-- 0 -->🚀 Features

- Add in-process model warmup before serving HTTP _(memory-service)_
- Prefer remote-tracking ref for parent baseline in workspace-init _(operator)_
- Prefer remote-tracking ref for parent baseline in workspace-init _(operator)_
- Add readiness probe that waits for Ollama model availability _(memory-service)_

### <!-- 1 -->🐛 Bug Fixes

- Prefer remote-tracking ref for parent baseline in workspace-init _(operator)_

### <!-- 10 -->💼 Other

- Ensure embedding model pull before memory service startup
## [v0.1.135] - 2026-06-08

### <!-- 0 -->🚀 Features

- Capture OpenCode cost data through entire stack into sessions
- Display cost data on stats page _(web)_
## [v0.1.134] - 2026-06-08

### <!-- 1 -->🐛 Bug Fixes

- Remove dead decisionAgentName field, show decision agent content in UI
## [v0.1.133] - 2026-06-08

### <!-- 1 -->🐛 Bug Fixes

- Correct MCP tool names in prompts and add read_session to dispatcher server
## [v0.1.132] - 2026-06-08

### <!-- 1 -->🐛 Bug Fixes

- Sort runs by creationTimestamp desc in list endpoint _(web)_
## [v0.1.131] - 2026-06-08

### <!-- 2 -->🚜 Refactor

- Replace area/line charts with bar charts _(stats)_
## [v0.1.130] - 2026-06-08

### <!-- 0 -->🚀 Features

- Replace /api/stats/export with paginated /api/stats/sessions endpoint _(web)_
## [v0.1.129] - 2026-06-08

### <!-- 0 -->🚀 Features

- Add gzip compression and pagination to runs endpoint _(web)_
## [v0.1.128] - 2026-06-08

### <!-- 0 -->🚀 Features

- Wire mobile-close helper in AppSidebar via useSidebar _(web)_
- Show human approval status on review-lane cards + sort by age _(web)_
- Add per-commit diff view with unified/commits toggle _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Make Stats tab strip horizontally scrollable on mobile _(web)_
- Make Stats tab strip horizontally scrollable on mobile (BUILD C safeguard) _(web)_
- Make Stats tab strip horizontally scrollable on mobile _(web)_
- Make task-context inject icon visible on mobile devices

### <!-- 10 -->💼 Other

- Add mobile sidebar close behavior plan
- Refine mobile sidebar close implementation plan
## [v0.1.126] - 2026-06-07

### <!-- 1 -->🐛 Bug Fixes

- Add missing ConfigMap verbs and WEB_AUTH_TOKEN for internal callers _(rbac,auth)_
## [v0.1.125] - 2026-06-07

### <!-- 1 -->🐛 Bug Fixes

- Add list verb for secrets to web deployment RBAC _(rbac)_
## [v0.1.124] - 2026-06-07

### <!-- 1 -->🐛 Bug Fixes

- Update DISPATCHER_IMAGE env var when applying upgrade _(upgrade)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Switch manager-controller tests from vitest to bun
## [v0.1.123] - 2026-06-07

### <!-- 0 -->🚀 Features

- Add beatctl auth web-token commands for managing web UI auth token _(cli, k8s)_
## [v0.1.122] - 2026-06-07

### <!-- 0 -->🚀 Features

- Wire auth middleware to UI — login page, auth headers, SSE token support _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Wire up task filter + dynamic dimensions + tests _(memory)_
## [v0.1.121] - 2026-06-06

### <!-- 0 -->🚀 Features

- Auto-heal tasks with missing status.phase + buildTask default phase _(reconciler)_

### <!-- 1 -->🐛 Bug Fixes

- Enforce status.phase='pending' on all Task CR creation paths
- Use newline join in task-diff shell script to avoid ash syntax error _(web)_
- Add dark-theme CSS overrides for react-diff-view _(web)_

### <!-- 10 -->💼 Other

- Address tasks missing initial phase
## [v0.1.119] - 2026-06-06

### <!-- 0 -->🚀 Features

- Audit and standardize shadcn component usage _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Harmonize styling across web UI with shared primitives _(web)_
- Remove leftover merge conflict marker _(web)_

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Normalize typography across web UI to use theme tokens _(web)_
## [v0.1.118] - 2026-06-06

### <!-- 2 -->🚜 Refactor

- Move Tools page into Stats as tab _(web)_
## [v0.1.117] - 2026-06-06

### <!-- 0 -->🚀 Features

- Add Agents tab, remove Tokens per Run chart _(web)_
## [v0.1.116] - 2026-06-06

### <!-- 2 -->🚜 Refactor

- Stats page - add trend charts, split into tabs, remove duplicate tool usage _(web)_
## [v0.1.115] - 2026-06-06

### <!-- 0 -->🚀 Features

- Make manager chat full-screen on mobile with responsive CSS _(web)_
- Use kubelet /stats/summary for host-level memory instead of cgroup _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Prevent tab clicks from submitting project edit form _(web)_
- Resolve task diffs from worktree refs _(web)_

### <!-- 10 -->💼 Other

- Add mobile full-screen manager chat plan _(web)_
## [v0.1.113] - 2026-06-05

### <!-- 0 -->🚀 Features

- Add reusable Tabs UI component with ARIA + keyboard navigation _(web)_
- Add reusable Tabs UI component with ARIA + keyboard navigation _(web)_
- Add Notifications settings tab with sound toggle and preview _(web)_
- Add notification sound settings to Zustand store _(web)_
- Metrics time-series history with recharts _(web)_
- Broader percussionist notification sounds _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Add RBAC for node capacity + missing shadcn CSS tokens _(web)_
- Add chart color CSS variables for recharts lines _(web)_
- Average all nodes per minute instead of per-node entries in metric timeseries _(web)_
- Prefix write_plan/read_plan MCP tool calls with percussionist_dispatcher_ in agent prompts

### <!-- 10 -->💼 Other

- Split project settings into tabbed groups
- Notification settings — sound toggle + preview in Settings UI

### <!-- 2 -->🚜 Refactor

- Split project settings form into tabbed groups with URL deep-linking _(web)_
## [v0.1.107] - 2026-06-05

### <!-- 1 -->🐛 Bug Fixes

- Use worktree HEAD for accurate task diffs _(web)_
- ClusterAgent model override silently ignored due to ??= after resolveRunConfig

### <!-- 10 -->💼 Other

- Don't auto-terminate on every assistant turn
## [v0.1.106] - 2026-06-05

### <!-- 3 -->📚 Documentation

- Add migration removal workflow to AGENTS.md
## [v0.1.105] - 2026-06-05

### <!-- 1 -->🐛 Bug Fixes

- Remove double p-6 padding from ToolMetricsView (Layout already provides it) _(web)_
- Generate proper drizzle migration 0003 to drop tool_events table _(web)_
## [v0.1.104] - 2026-06-05

### <!-- 3 -->📚 Documentation

- Add NEVER rule for kubectl cp + kill, Drizzle SQL alias gotcha, tool-metrics endpoint docs
## [v0.1.103] - 2026-06-05

### <!-- 1 -->🐛 Bug Fixes

- Make collapsed sidebar tooltips opaque with sidebar palette _(web)_
- Remove max-w-5xl constraint from SettingsPage, add showHeader prop for tab embedding _(web)_
- Settings whitespace consistency and tab embedding _(web)_
- Use raw column names in subquery to avoid Drizzle table-qualification bug

### <!-- 10 -->💼 Other

- Add eff5c8 sidebar tooltip readability plan
## [v0.1.102] - 2026-06-05

### <!-- 0 -->🚀 Features

- Add optional model field to AgentRefSchema for per-agent default models _(api)_
- Add optional model field to AgentRefSchema for per-agent default models _(api)_

### <!-- 1 -->🐛 Bug Fixes

- Cap chat panel at viewport height and hide toggle when open _(web)_
- Remove Description column from agents table (no schema field)

### <!-- 10 -->💼 Other

- Add description field to agent form UI (percussionist-dev-plan-16a91d)
- Remove description column from agents table (percussionist-dev-plan-16a91d)
- Update implementation status for agents description removal (percussionist-dev-plan-16a91d)
- Approve BUILD task percussionist-dev-build-2e283f — per-agent default models for agents
## [v0.1.101] - 2026-06-05

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Remove dead tool_events pipeline (SSE events never emitted by OpenCode)
## [v0.1.100] - 2026-06-05

### <!-- 1 -->🐛 Bug Fixes

- Fix chat panel not stretching to full height _(web)_
## [v0.1.99] - 2026-06-05

### <!-- 0 -->🚀 Features

- Replace dead tool_events query with tool_calls + agent breakdown + token cost _(web)_
## [v0.1.98] - 2026-06-05

### <!-- 2 -->🚜 Refactor

- Convert manager chat from Sheet overlay to docked panel _(web)_
## [v0.1.96] - 2026-06-05

### <!-- 1 -->🐛 Bug Fixes

- Add n=1000 param to GHCR tags/list for pagination
## [v0.1.95] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Run task diff workspace exec via manager MCP _(web)_
## [v0.1.93] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Derive task diff refs from run spec fallback _(web)_
## [v0.1.92] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Replace while-read pipelines with for loops in init container
## [v0.1.91] - 2026-06-04

### <!-- 0 -->🚀 Features

- Expose missing project settings fields in CreateProjectForm _(web)_

### <!-- 1 -->🐛 Bug Fixes

- Use for loop instead of pipeline in init container re-sync
- Merge retry cycle and worktree fetch conflict
- Prefix MCP tool names for buildgen agent (create_task, complete_run)

### <!-- 10 -->💼 Other

- Expose missing project settings in web UI
## [v0.1.88] - 2026-06-04

### <!-- 0 -->🚀 Features

- Show task git diff in task detail panel _(web)_
## [v0.1.87] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Handle non-fast-forward merges in merge run prompt
## [v0.1.86] - 2026-06-04

### <!-- 0 -->🚀 Features

- Add progress indicators and child task links for awaiting phases
## [v0.1.85] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Re-sync refs/heads after stale worktree removal in merge runs
## [v0.1.84] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Make facilitator functions async for agent model resolution
## [v0.1.83] - 2026-06-04

### <!-- 0 -->🚀 Features

- Retry failed merges from review column via approve button
## [v0.1.82] - 2026-06-04

### <!-- 0 -->🚀 Features

- Hide old worker status during active run on task rows, show latest run output in task detail panel
## [v0.1.81] - 2026-06-04

### <!-- 3 -->📚 Documentation

- Add deployment discipline rules to AGENTS.md
## [v0.1.79] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Remove stale timeout from awaiting-children phase
## [v0.1.78] - 2026-06-04

### <!-- 0 -->🚀 Features

- Add awaiting-children and awaiting-feature-merge phases for plan integration
## [v0.1.77] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Phase-aware agent routing in MCP tools for generating-builds
## [v0.1.76] - 2026-06-04

### <!-- 0 -->🚀 Features

- Inject plan content into buildgen prompt, expose plan MCP tools from dispatcher, fix infinite loop
## [v0.1.75] - 2026-06-04

### <!-- 1 -->🐛 Bug Fixes

- Update migration journal and snapshot for tool_events table
- Avoid stale worktree blocking fetch, wire cleanup, correct merge workspace _(git-flow)_
## [v0.1.73] - 2026-06-03

### <!-- 1 -->🐛 Bug Fixes

- Handle empty conditions in tool-metrics and tool-events queries
## [v0.1.72] - 2026-06-03

### <!-- 0 -->🚀 Features

- Tool metrics dashboard + gap analysis schema
## [v0.1.71] - 2026-06-03

### <!-- 1 -->🐛 Bug Fixes

- Dispatcher RBAC for create_task and buildgen run name collision
## [v0.1.70] - 2026-06-03

### <!-- 0 -->🚀 Features

- Per-project runner packages with manager agent awareness
- Tool metrics infrastructure
- Structured code search via dispatcher MCP

### <!-- 3 -->📚 Documentation

- Runner packages documentation in AGENTS.md and README.md
- Add tagging instructions to AGENTS.md
## [v0.1.69] - 2026-06-03

### <!-- 0 -->🚀 Features

- Auto-inject vector memory context and auto-summarize sessions
## [v0.1.68] - 2026-05-31

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Regenerate CRD YAML to include embedding field
- Add memory service image to build pipeline
## [v0.1.67] - 2026-05-31

### <!-- 0 -->🚀 Features

- Add integrator agent with flow.merge.agent default
- Add per-project memory service with vector embeddings for agent context
## [v0.1.66] - 2026-05-31

### <!-- 1 -->🐛 Bug Fixes

- Strip redundant project prefix from auxiliary run names
## [v0.1.65] - 2026-05-31

### <!-- 1 -->🐛 Bug Fixes

- Wire merge run scheduling to unblock awaiting-merge tasks
## [v0.1.64] - 2026-05-30

### <!-- 0 -->🚀 Features

- Add Percussionist orientation context to agent prompts
- Align buildgen runtime prompt with create_task MCP tool workflow
## [v0.1.63] - 2026-05-30

### <!-- 0 -->🚀 Features

- Consolidate agent configs into flow schema
## [v0.1.62] - 2026-05-30

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Update lockfile for @percussionist/kube dependency
## [v0.1.60] - 2026-05-30

### <!-- 0 -->🚀 Features

- Add create_task MCP tool to dispatcher so buildgen agent can create BUILD Task CRs directly
## [v0.1.59] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Use retryCount as buildgen run suffix instead of hardcoded '0'
## [v0.1.58] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Ensure SQLite timestamps include timezone (use .toISOString() instead of relying on datetime('now'))
- Delete stale buildgen run before creating a fresh one
## [v0.1.57] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Don't bounce back to awaiting-human when buildgen run doesn't exist yet
## [v0.1.56] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Align board/taskview/plan font sizing with design system tokens

### <!-- 10 -->💼 Other

- Trace decideGeneratingBuilds branches
## [v0.1.55] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Use null instead of undefined to clear buildgen run ref (JSON.stringify drops undefined)
## [v0.1.54] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Drop task name suffix from answer annotation key

### <!-- 10 -->💼 Other

- Log manualActions in decideAwaitingHuman
## [v0.1.53] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Read task approvals from task annotations, not project annotations
## [v0.1.52] - 2026-05-30

### <!-- 1 -->🐛 Bug Fixes

- Use facilitator-buildgen as default agent name for buildgen runs
- Handle MCP tool isError flag in upgrade proxy routes
## [v0.1.51] - 2026-05-29

### <!-- 1 -->🐛 Bug Fixes

- Regenerate CRD YAML with model field for ClusterAgent
## [v0.1.50] - 2026-05-29

### <!-- 0 -->🚀 Features

- Add model field to ClusterAgent settings
## [v0.1.49] - 2026-05-29

### <!-- 0 -->🚀 Features

- Reorganize board task detail panel with runs and events tabs
## [v0.1.48] - 2026-05-29

### <!-- 1 -->🐛 Bug Fixes

- Remove legacy Project annotation writes and cleanup
- Use null values in merge-patch for annotation deletion
## [v0.1.46] - 2026-05-29

### <!-- 0 -->🚀 Features

- Strip gh pr and remote push from basic flow; fix plan task stuck in generating-builds

### <!-- 1 -->🐛 Bug Fixes

- Execute effects when generating-builds has no phase transition
## [v0.1.45] - 2026-05-29

### <!-- 0 -->🚀 Features

- Add create_task MCP tool for dynamic task creation from agents

### <!-- 1 -->🐛 Bug Fixes

- Phase badges inherit 14px from runs table due to tailwind-merge dropping custom text-label-md class
## [v0.1.44] - 2026-05-29

### <!-- 0 -->🚀 Features

- Apply Technical Precision design system to web UI

### <!-- 1 -->🐛 Bug Fixes

- Dequeue now splices from the queue array _(operator)_
- Add 1MB body size limit to readBody in manager MCP server
## [v0.1.43] - 2026-05-29

### <!-- 2 -->🚜 Refactor

- Replace phase handlers with decision engine and effect executor
## [v0.1.41] - 2026-05-29

### <!-- 1 -->🐛 Bug Fixes

- MaxParallel WIP limit not respected in reconcile cycle
## [v0.1.40] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Annotation keys exceeding 63-char K8s limit for long task names
## [v0.1.39] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Dispatcher abort detection broken for messages without time.completed
- Human approval of awaiting-human tasks has no effect
## [v0.1.38] - 2026-05-28

### <!-- 0 -->🚀 Features

- Add retryPolicy, reviewPolicy to project form and runTTLDays to settings
## [v0.1.37] - 2026-05-28

### <!-- 0 -->🚀 Features

- Add toleration to run pods for transient workload taint
## [v0.1.36] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Use isNotFound() for 404 checks in code-server reconciler
## [v0.1.35] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Dispatcher dies when you abort an assistant message
- Grant operator list/watch on projects and CRUD on deployments
## [v0.1.34] - 2026-05-28

### <!-- 0 -->🚀 Features

- Per-project code-server for interactive workspace access

### <!-- 10 -->💼 Other

- Strip dashes from TTS speech utterance
## [v0.1.33] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Use pnpm_config_store_dir env var for pnpm v11 store path
## [v0.1.32] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Use PNPM_STORE_DIR env var instead of npm_config_store_dir for pnpm v11 compatibility
## [v0.1.31] - 2026-05-28

### <!-- 1 -->🐛 Bug Fixes

- Propagate injectFiles from project to run spec in manager
## [v0.1.30] - 2026-05-27

### <!-- 1 -->🐛 Bug Fixes

- Break rework oscillation cycle and operator 404 re-enqueue
## [v0.1.29] - 2026-05-27

### <!-- 9 -->◀️ Revert

- Remove hardcoded pnpm pre-warm from init container; move to percussionist-dev initScript instead
## [v0.1.28] - 2026-05-27

### <!-- 10 -->💼 Other

- Xterm-based log viewer, beatctl auto-install, minor UI fixes
## [v0.1.27] - 2026-05-27

### <!-- 1 -->🐛 Bug Fixes

- Pre-warm pnpm store in init container, add timeout guidance to builder agent
## [v0.1.26] - 2026-05-27

### <!-- 1 -->🐛 Bug Fixes

- Filter disconnected providers from list_models and ModelSelector
## [v0.1.25] - 2026-05-27

### <!-- 1 -->🐛 Bug Fixes

- Normalize provider models to array and slim payload in list_models
## [v0.1.24] - 2026-05-27

### <!-- 1 -->🐛 Bug Fixes

- Providers route uses MCP port 4097 (list_models tool) not sidecar port 4096
## [v0.1.23] - 2026-05-27

### <!-- 0 -->🚀 Features

- Model selector with live provider list from opencode sidecar
## [v0.1.22] - 2026-05-27

### <!-- 10 -->💼 Other

- Inherit git+secrets from project in CreateRunForm
- Bump default memory 4Gi→8Gi; reset worktree to remote tip on reuse
## [v0.1.21] - 2026-05-27

### <!-- 10 -->💼 Other

- Show install loader until versions catch up, drop green text
- Run packages sequentially to reduce peak memory
- Incremental stats flush after each assistant turn
## [v0.1.20] - 2026-05-27

### <!-- 10 -->💼 Other

- Improve session snapshot coverage
## [v0.1.19] - 2026-05-27

### <!-- 10 -->💼 Other

- Strip local/stdio MCP servers from run pod opencode-config
## [v0.1.18] - 2026-05-27

### <!-- 10 -->💼 Other

- Set percussionist.dev/project label on UI-created runs
## [v0.1.17] - 2026-05-26

### <!-- 10 -->💼 Other

- Fix rules-of-hooks violation in BoardView
- Derive NODE_OPTIONS heap size from container memory limit
## [v0.1.15] - 2026-05-26

### <!-- 10 -->💼 Other

- Use null (not delete) to clear worker fields in merge patch
## [v0.1.14] - 2026-05-26

### <!-- 10 -->💼 Other

- Improve plan view md, settings updates tab UX
- Fix patchWorker clearing — undefined keys now delete the field
## [v0.1.13] - 2026-05-26

### <!-- 10 -->💼 Other

- Pass facilitator-buildgen agent name to buildgen runs
## [v0.1.12] - 2026-05-26

### <!-- 10 -->💼 Other

- Fix whitespace, mobile layout, and filter capitalisation
- Update decision agent prompt wording in agent-config
- Auto-inject dispatcher MCP stanza into opencode-config

### <!-- 3 -->📚 Documentation

- Add task-lifetime.md explaining board task phase state machine
## [v0.1.11] - 2026-05-26

### <!-- 1 -->🐛 Bug Fixes

- Pass ClusterSettings runner image to facilitator/buildgen runs
## [v0.1.10] - 2026-05-26

### <!-- 0 -->🚀 Features

- Add apply_upgrade MCP tool and one-click upgrade button
## [v0.1.9] - 2026-05-26

### <!-- 1 -->🐛 Bug Fixes

- Grant manager RBAC to read deployments for update check
## [v0.1.6] - 2026-05-26

### <!-- 1 -->🐛 Bug Fixes

- Operator owns agent-config via SSA; write even when spec.manager is nil
## [v0.1.5] - 2026-05-26

### <!-- 0 -->🚀 Features

- Add check_for_updates MCP tool and version check UI
## [v0.1.4] - 2026-05-26

### <!-- 1 -->🐛 Bug Fixes

- Treat MessageAbortedError as waiting-for-input instead of run failure
## [v0.1.3] - 2026-05-26

### <!-- 1 -->🐛 Bug Fixes

- Unset remote.origin.mirror in worktree so agents can git push
## [v0.1.2] - 2026-05-26

### <!-- 0 -->🚀 Features

- Point deploy manifests and CRD defaults to ghcr.io images

### <!-- 1 -->🐛 Bug Fixes

- Pass ClusterSettings runner image to worker builds
## [v0.1.1] - 2026-05-24

### <!-- 1 -->🐛 Bug Fixes

- Add composite + references to tsconfigs so typecheck works without a prior build
- Build before typecheck so workspace package types exist _(ci)_
- Opt into Node 24 actions runtime to silence deprecation warning _(ci)_
## [v0.1.0] - 2026-05-24

### <!-- 0 -->🚀 Features

- Unify deploy CLI, add minikube quickstart, fix runner locale, add caveman skill
- Add custom agent support (inline + ClusterAgent CRD), kanban board, and manager controller
- Add kanban UI — board listing, visual columns with task cards, worker status, and create form
- Async human-in-the-loop — WaitingForInput phase with pending questions UI
- Expand Projects section in sidebar to show direct links to each project's board _(web)_
- Add GitHub token support for gh CLI authentication in runners
- Per-project opencode config editor in project form
- Add retry button and collapsible escalation reason on board task cards _(web)_
- Add ManagerMetrics schema and instrument reconciler with per-cycle telemetry
- Add bootstrap runtime tooling and aggregated startup logs in web UI
- Wire sidecar propagation into reconciler and manager worker builder
- Add sidecar support for OpenCodeProject (e.g. test databases)
- Add facilitator-driven failure escalation for board workers
- Inject files into runner pods via K8s Secrets
- Warm amber/brown UI theme with drum favicon and sidebar logo
- Add complete_run MCP tool and success-review facilitation flow
- Automate build review-rework and squash merge flow
- Add RWX PVC-based caching for package managers and build artifacts
- Browser notifications and drum audio on run/task transitions
- Automatic HTTPS via self-signed wildcard TLS cert in beatctl deploy
- Top bar with notification bell and history dropdown
- Add SSE live updates across web dashboard
- Enforce complete_run git workflow checks
- Cluster metrics, session UI overhaul, and board controller improvements
- LLM-powered agent module for failure analysis and facilitation parsing
- Interactive chat with manager agent via CLI and web dashboard
- Agent-powered parsing for review and BUILD task generation fallbacks
- Enhance BoardView with icons and improved layout
- Add STT/TTS voice I/O to manager chat panel _(web)_
- Collapsible shadcn sidebar and PWA support _(web)_
- Cluster settings, MCP tools, session improvements, and UI overhaul
- Migrate board state to SQLite, add stats backfill and retry
- Git mirror cache, worktree workspace, and local git support
- Planner/builder agents, facilitator improvements, kube helpers, and agents deploy manifest
- Self-dev infrastructure and fix operator secret key defaults
- Add securityContext support for sidecars _(operator)_
- Implement feature branch worktree architecture
- Require PLAN artifacts, improve BUILD generation with durable findings _(manager)_
- Allow review facilitator and build-gen to read workspace files
- Configurable first-response timeout via ClusterSettings + UI (seconds) _(manager)_
- Merge agent, plan reading tool, stale run detection, OOM resilience
- Phase-driven reconciler refactor _(manager)_
- Add runTTLDays ClusterSettings and TTL controller for run retention

### <!-- 1 -->🐛 Bug Fixes

- Include manager-controller in shared node image build
- Include manager controller in deploy script, beatctl deploy, and README docs
- Add opencodekanbans list/get permission to web service account
- Add RBAC permission for Kanban status patching, Add Task endpoint
- Typecheck all packages, harden CRD codegen, deploy clean
- Add @percussionist/kube to all Dockerfiles and update lockfile
- Board task form now shows all ClusterAgents, not just board roster
- Grant web SA patch permission on opencodeprojects/status subresource
- Repair missing backlog entries on board GET, type board spec/status
- Lmstudio FFI crash, CRD record pruning, and orphan backlog cleanup
- Inject OPENCODE_CONFIG_CONTENT from opencode-config configmap into run pods
- Remove leading-5 from log viewer pre element
- Log-viewer line-height equal to font size
- Replace heredoc gh auth with pipe/redirect for POSIX sh compatibility
- Resolve type errors in web package
- Strip injectFiles from body before schema validation
- Grant web service account secrets create/update/patch/delete
- Add 5s timeout to waitForOpencodeWeb health check fetch
- Remove garbage JSON from agent-config ConfigMap
- Clean dist before Docker tsc build and fix minikube image load pitfalls
- Add /mcp path to MCP server URL in agent-config ConfigMap
- Pass branch name to reviewer prompt so it can actually find and inspect the builder's changes
- Deduplicate TTS speak() calls and improve mobile chat UX _(web)_
- Set lang=en-US on TTS utterance to prevent non-English accent
- Align sidebar and main header heights to h-14
- Unwrap nextId object in fetchNextTaskId
- Remove SidebarHeader default p-2 so header heights match exactly
- Resolve predecessorIndex to CR name instead of sequential chaining
- Avoid duplicate PVC volumes when workspace uses data PVC _(operator)_
- Preserve featureBranchingEnabled when updating projects _(web)_
- Add featureBranchingEnabled and dind privileged to project YAML _(self-dev)_
- Preserve sidecar securityContext on UI save; add maxParallel/timeoutSeconds/featureBranchingEnabled to form _(web)_
- Recover stale runs and worktrees _(manager)_
- Workspace-init bare mirror refs, stale worktree pruning, reconciler column guard
- Reconciliation storm, memory limits and OOM diagnostics
- Inject spec.manager.model into agent config, fall back to CM for provider/skills _(operator)_
- K8s ApiException statusCode→code, backlog column, facilitator hardening, chat cancel
- Use bun for dev script instead of tsx (bun:sqlite requires Bun runtime) _(web)_
- Correct clustersettings CRD YAML indentation for runner description
- Resolve run failures from K8s client API change, missing RBAC, and OOM limits

### <!-- 10 -->💼 Other

- Finish RunnerAdapter rename — remove deprecated aliases, fix duplicate runner key
- Fix desktop overlay from Sheet always opening on task select
- Add ideas lane task creation and promotion
- Move ideas + button to filter bar tab row
- Restore ideas + button in column header; show ideas on ideas tab filter
- Retry prompt POST on transient connection errors
- Rename opencode field to runnerConfig; fix settings save to preserve existing runnerConfig keys
- Make project param optional in listTasks to allow listing all tasks across projects
- Use node http for session POST to bypass undici headersTimeout; propagate abort signal; improve activity detection in waitForCompletion
- Add Task kind support to inspect_cr and list_crs tools; update patch_board description to reflect current schema
- Migrate from readSessionConfigMap to readAllSessionsFromConfigMap; fall back to plan artifact when session snapshot missing in generating-builds
- Add idempotency check for PLAN tasks on first run; interpolate project/task names in write_plan instruction
- Poll agent status every 10s instead of once on mount; show thinking indicator and inline cancel in chat; replace cancel button with drum logo while sending
- Parse double-encoded JSON from MCP tool result to extract plan content string
- Simplify workflow — skip branch checkout (agent already on branch); use git diff HEAD~5 for recent changes

### <!-- 2 -->🚜 Refactor

- Unified board in OpenCodeProject, drop OpenCodeKanban CRD, harden reconciler
- Decouple runner from opencode, rename CRD kinds to Run/Project/Task
- Finish rename of OpenCodeRun/Project/Task across all files

### <!-- 3 -->📚 Documentation

- Add AGENTS.md with project overview and agent guidance
- Add caching documentation to README
- Document manager agent architecture and interactive chat features
- Add mobile optimization plan for SettingsPage (#6)

### <!-- 7 -->⚙️ Miscellaneous Tasks

- Remove stats.db from git tracking and add to gitignore
- Update git ignore _(git)_
- Removes obsolete opencode/plans folder _(git)_
- Add CI and GHCR image publish workflows
- Uncommitted working changes (dispatcher, manager, kube, web, docs)

