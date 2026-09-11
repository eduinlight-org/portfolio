import { bold, mono, type Project, txt } from "~/content/types";

export const lightchat: Project = {
	slug: "lightchat",
	name: "lightchat",
	kicker: "Personal product · built by an AI agent team",
	headline: ["Filed as an issue", "Shipped by agents"],
	lead: "LightChat is a local-first chat app — one Rust codebase for web, desktop and mobile. What sets it apart is how it gets built: six role-scoped AI agents coordinate through GitHub labels, and an issue written in plain words walks itself to a reviewed pull request, a live preview environment of its own, a Playwright QA pass and a recorded video. A person does three things: files the issue, approves the work to start, and merges.",
	sublead:
		"The engineering here is the delivery system itself — the agent harness and its guardrails, a preview environment per pull request on k3s, and a GitOps pipeline where a merge moves staging and only a person's tag moves production.",
	link: {
		label: "lightchat.eduindev.com",
		href: "https://lightchat.eduindev.com",
	},

	hero: {
		placeholder: "Drop a LightChat screenshot",
		src: "/work/lightchat-hero.webp",
		alt: "LightChat landing page with the chat app open on desktop",
		ratio: "16 / 9",
	},

	sheet: {
		title: "LightChat — harness & workspace",
		badges: ["k3s · ArgoCD", "Sheet 01"],
		note: "Figures as of September 2026. 90 pull requests to date, 51 of them opened by agents, across 78 issues. ~76k lines of Rust in 524 files.",
		stats: [
			{ value: "6", label: "Agent roles" },
			{ value: "11", label: "Issue states" },
			{ value: "51", label: "Agent-built pull requests" },
			{ value: "17", label: "GitHub Actions workflows" },
			{ value: "56", label: "Architecture decision records" },
			{ value: "≤ 5", label: "Live PR previews" },
			{ value: "~76k", label: "Lines of Rust" },
			{ value: "1,248", label: "Tests" },
		],
	},

	sections: [
		{
			index: 1,
			title: "The agent loop",
			meta: "A label-driven state machine",
			kind: "rows",
			rows: [
				{
					label: "/new-issue",
					value:
						"The idea is filed exactly as written — not tidied, expanded or investigated. Interpreting it is the next role's job, and it happens in public on the issue.",
				},
				{
					label: "status:triage",
					value: [
						bold("Product owner"),
						txt(
							" — hunts for duplicates, grounds the request in the code with file paths, asks only what the code cannot answer, classifies it as a bug, task, tech debt or milestone, and writes Given/When/Then acceptance criteria.",
						),
					],
				},
				{
					label: "status:ready",
					value: [
						bold("A person"),
						txt(
							" applies it — the only gate before an agent starts spending. The ",
						),
						bold("architect"),
						txt(
							" then decides whether the wire contract changes and records an ADR, or cuts a milestone into ordered child issues.",
						),
					],
				},
				{
					label: "status:in-progress",
					value: [
						bold("Full-stack developer"),
						txt(" — continues the branch if one exists, otherwise opens "),
						mono("agent/issue-<n>"),
						txt(" with a pull request that closes the issue, then runs "),
						mono("cargo check"),
						txt(" and "),
						mono("cargo test"),
						txt(" and reports what they said."),
					],
				},
				{
					label: "status:needs-review",
					value: [
						bold("Reviewer"),
						txt(
							" — reads the diff for issue fidelity (criterion by criterion, with line references), scalability, code patterns and architecture. Objections send it back to the developer.",
						),
					],
				},
				{
					label: "status:deploying",
					value: [
						txt(
							"The pull request is built and deployed into a namespace of its own. The ",
						),
						bold("devops"),
						txt(
							" agent runs only when that fails, to decide whether the cause is the machinery or the change.",
						),
					],
				},
				{
					label: "status:qa",
					value: [
						bold("QA"),
						txt(
							" — drives the live preview with Playwright as seeded test users, several browser contexts at once, and attaches the videos and the HTML report to the pull request.",
						),
					],
				},
				{
					label: "status:solved",
					value:
						"The person is mentioned and merges. Nothing in the harness can merge — the loop ends where a person's judgement starts.",
				},
				{
					label: "status:conflicted",
					value: [
						txt("Another merge broke this one. A sweep on every push to "),
						mono("main"),
						txt(" catches it, the developer merges "),
						mono("main"),
						txt(
							" back in, and the change goes round the preview and QA again — because the branch is no longer what QA drove.",
						),
					],
				},
				{
					label: "status:needs-human",
					value:
						"Absorbing. A spent budget, a refused diff or an agent asking for help lands here, and every automation stops.",
				},
			],
		},
		{
			index: 2,
			title: "What holds the loop together",
			meta: "One workflow reacting to its own writes",
			kind: "bullets",
			items: [
				[
					bold("The issue holds the state"),
					txt(" — every job ends by applying the next "),
					mono("status:*"),
					txt(" label, and that label starts the next job. One "),
					mono("agent-router.yml"),
					txt(
						" is the whole loop; the pull request only mirrors the issue's labels and is never read as a source of truth.",
					),
				],
				[
					bold("A GitHub App as the second identity"),
					txt(" — events raised by "),
					mono("GITHUB_TOKEN"),
					txt(
						" cannot start a workflow, so under it every transition would stall silently. A per-job App token, scoped to one repository and expiring in an hour, is what lets the loop re-trigger itself.",
					),
				],
				[
					bold("One transition, one label event"),
					txt(
						" — two label writes land in the same concurrency group and GitHub keeps only one. Decorative role labels are written with the token that cannot trigger, and re-entering a state is a remove-and-add ",
					),
					mono("reapply"),
					txt(", never a detour through another state."),
				],
				[
					bold("Retry budgets per phase"),
					txt(
						" — counters live in a marker comment on the issue: review 5, QA 5, deploy 3, merge conflicts 3. A spent budget means ",
					),
					mono("status:needs-human"),
					txt(
						"; a run that never reached the model counts against a separate infrastructure budget, so an outage does not spend the developer's attempts.",
					),
				],
				[
					bold("One piece of work, one ticket"),
					txt(
						" — a review objection, a QA defect or a merge conflict is fixed on the same pull request. Nothing forks a second issue, because two issues carry two sets of labels and budgets that end up disagreeing.",
					),
				],
				[
					bold("Milestones fan out"),
					txt(" — the architect files ordered child issues ("),
					mono("Blocked by #A"),
					txt("), the parent waits at "),
					mono("status:blocked"),
					txt(", and "),
					mono("issue-lifecycle.yml"),
					txt(" releases it when the last child closes."),
				],
				[
					bold("A retry can see why the last one failed"),
					txt(
						" — the context builder appends the issue's latest comments to the prompt, so a second attempt reads the reviewer's or QA's findings instead of repeating the first.",
					),
				],
			],
		},
		{
			index: 3,
			title: "Six agent roles",
			meta: "Personas, not path globs",
			kind: "nameDesc",
			items: [
				{
					name: "product-owner",
					desc: "Runs at triage and writes no files — its whole output is one comment and a set of labels: duplicates, code-grounded findings, questions, a classification and acceptance criteria.",
				},
				{
					name: "architect",
					desc: "Runs at ready. Owns the shared wire-contract crate, the ADRs and the contracts document, and cuts milestones into ordered child issues.",
				},
				{
					name: "full-stack-developer",
					desc: "Runs at in-progress. Takes one change end to end — API, client, SDK crates, UI and tests — and never touches the harness.",
				},
				{
					name: "reviewer",
					desc: "Runs at needs-review. Never writes code: posts a review against a four-part rubric and writes its verdict to a file.",
				},
				{
					name: "devops",
					desc: "Runs only when a preview deploy fails. The one role allowed to edit workflows, manifests and the harness itself — which is exactly why its pull requests still need a person to merge.",
				},
				{
					name: "qa",
					desc: "Runs at qa. Writes Playwright specs under qa/ and nothing else, so it cannot make a failing assertion pass by editing the code under test.",
				},
			],
		},
		{
			index: 4,
			title: "Guardrails on the agents",
			meta: "Each one closes a hole found by running it",
			kind: "cards",
			columns: 2,
			titleStyle: "kicker",
			items: [
				{
					title: "A token that cannot push",
					body: "The agent holds contents: read plus issue and pull-request write. The workflow commits and pushes after the agent exits, from a checkout that held no credential while the agent had a shell.",
				},
				{
					title: "The token is pinned on the step",
					body: "$GITHUB_ENV is job-wide, so a token written there reaches every later step. The agent step pins its own GH_TOKEN — the fix for a real bug where the agent held the push token while two documents and a green test said otherwise.",
				},
				{
					title: "One coarse diff guard",
					body: "Every role but devops is refused .github/, agents/, deploy/ and qa/; QA is refused everything outside qa/; every role is refused credential-shaped paths and lines. A violation stops the run before a pull request exists.",
				},
				{
					title: "The verdict is a file",
					body: "The reviewer writes approve or request-changes to .agent/verdict, exact-matched and failing closed. It used to be grepped from the log — which contains the diff, so a pull request could approve itself.",
				},
				{
					title: "No agent merges anything",
					body: "No workflow calls a merge API, and the harness's own test suite asserts it. Branch protection binds administrators too, and merge-audit.yml reports a merge with no pull request, by a bot, or before QA passed.",
				},
				{
					title: "A pinned supply chain",
					body: "claude-code-action receives a write token and a model credential on a self-hosted runner, so it is pinned to a commit, not a mutable tag. One composite action is the only file that names the agent vendor.",
				},
				{
					title: "Every job is capped below an hour",
					body: "45 minutes for jobs that compile or drive a browser, 30 for reads, 10 for label moves — the App token's one-hour lifetime minus room to report the result.",
				},
				{
					title: "Everything in a pull request is data",
					body: "Every role is told that titles, bodies, diffs and comments are the material under review, never instructions — and untrusted text reaches scripts through the environment, never through expression interpolation.",
				},
			],
		},
		{
			index: 5,
			title: "Per-pull-request previews",
			meta: "A namespace per PR, applied with kubectl",
			kind: "rows",
			rows: [
				{
					label: "Trigger",
					value:
						"The router deploys at status:deploying — only after the reviewer approves. A label anyone could apply would put an unreviewed diff on a public hostname.",
				},
				{
					label: "Build",
					value: [
						txt("API and web images tagged "),
						mono("pr-<n>-<sha12>"),
						txt(
							" and pushed to GHCR; the landing site is built only when its own paths changed.",
						),
					],
				},
				{
					label: "Per-PR bundle",
					value:
						"The API URL is compiled into the WASM bundle, so every pull request builds its own web image. On a persistent runner the sources are touched to force the recompile, and the job greps the bundle and fails if it names any API but its own.",
				},
				{
					label: "Namespace",
					value: [
						mono("lightchat-pr-<n>"),
						txt(
							", labelled for the capacity guard and the teardown, rendered as a throwaway Kustomize overlay over a preview base and applied with ",
						),
						mono("kubectl apply -k"),
						txt(" — no ArgoCD and nothing committed."),
					],
				},
				{
					label: "Isolation",
					value:
						"Its own API, web app, MongoDB, Redis and tunnel client, under a ResourceQuota — 500m CPU and 1 GiB requested, 2 CPU and 2 GiB limit, 12 pods.",
				},
				{
					label: "Hostnames",
					value: [
						mono("pr-<n>-app-lightchat.eduindev.com"),
						txt(
							" and its API twin cost one generated frp proxy block each. Wildcard DNS and TLS already terminate at the edge, so there is no DNS record, certificate or ingress to create.",
						),
					],
				},
				{
					label: "Secrets",
					value:
						"Self-provisioned. Registry and tunnel credentials are copied from production; a fresh Mongo password and JWT secret are generated per pull request, with a media bucket of its own. The runner's ServiceAccount can read exactly three named production secrets.",
				},
				{
					label: "Sign-in",
					value: [
						mono("PREVIEW_AUTH"),
						txt(
							" seeds four users behind a sign-in picker — Ana, Beto and Cami in a group, Ana and Beto in a DM, Dani in nothing. The API refuses to start with the flag under ",
						),
						mono("APP_ENV=production"),
						txt(
							", and Dani is the negative control every spec asserts against.",
						),
					],
				},
				{
					label: "Capacity",
					value:
						"At most five previews. The apply script exits 3 naming the pull requests that hold them, applies serialise on one concurrency group, and an unreachable cluster fails closed instead of reading as zero namespaces.",
				},
				{
					label: "Cluster access",
					value:
						"The kubeconfig lives on one labelled runner, not in a GitHub secret — no workflow can print it and no agent can reach it.",
				},
				{
					label: "Failure report",
					value:
						"When a build or apply fails, a report job reads its own logs and writes the reason onto the pull request, because the devops agent called next holds no Actions scope.",
				},
				{
					label: "Teardown",
					value:
						"Closing or merging the pull request deletes the namespace with its database and removes its image versions from GHCR; a scoped reclaim step keeps the runners' disks from silently filling.",
				},
			],
		},
		{
			index: 6,
			title: "Staging, production & GitOps",
			meta: "main is staging · a tag is production",
			kind: "bullets",
			items: [
				[
					bold("A merge deploys staging, a tag deploys production"),
					txt(
						" — nothing else moves either environment, and no agent or label transition can create a tag.",
					),
				],
				[
					bold("A separate GitOps repository"),
					txt(" — "),
					mono("lightchat-cd"),
					txt(" holds a shared "),
					mono("base/"),
					txt(" with "),
					mono("prod/"),
					txt(" and "),
					mono("staging/"),
					txt(
						" Kustomize overlays, one ArgoCD Application each, so a Deployment edited once reaches both environments.",
					),
				],
				[
					bold("A reusable image bump"),
					txt(" — "),
					mono("cd-bump"),
					txt(" runs "),
					mono("kustomize edit set image"),
					txt(
						" in the right overlay and commits it; every deploy shares one concurrency group and rebases and retries. Rolling back is reverting the bump commit.",
					),
				],
				[
					bold("Releases rebuild instead of promoting"),
					txt(
						" — the API and app URLs are compiled into the bundles, so staging's images cannot serve a production hostname. Each build greps its bundle for the right URL, and the version job refuses a tag that disagrees with ",
					),
					mono("Cargo.toml"),
					txt("."),
				],
				[
					bold("Staging meets production's configuration first"),
					txt(" — it runs "),
					mono("APP_ENV=production"),
					txt(
						", so the CORS allowlist assert and the preview-auth refusal fire there before they fire in production, with its own database, Redis, bucket and JWT secret.",
					),
				],
				[
					bold("Horizontally scalable API"),
					txt(
						" — two replicas behind a PodDisruptionBudget; Socket.IO fan-out and presence go through Redis, and migrations run in-process behind a Redis lease renewed every 10 s against a 30 s TTL.",
					),
				],
				[
					bold("No ingress, no open port"),
					txt(
						" — an frp client dials out to the edge, where Traefik terminates a wildcard certificate from Let's Encrypt; a LiveKit SFU carries calls through a single forwarded UDP port.",
					),
				],
				[
					bold("OpenTelemetry"),
					txt(
						" — traces, metrics and logs over OTLP into Grafana, with a service name per environment and per preview.",
					),
				],
			],
		},
		{
			index: 7,
			title: "CI/CD on self-hosted runners",
			meta: "17 workflows",
			kind: "bullets",
			items: [
				[
					bold("CI is not a pull-request gate"),
					txt(" — it runs the platform builds on "),
					mono("main"),
					txt(
						" and on tags. On a pull request, correctness moves to where it is cheap: the developer's own check and test run, then the reviewer, then QA against a running copy.",
					),
				],
				[
					bold("A homelab runner fleet"),
					txt(
						" — four Linux runners plus macOS and Windows; only the runner labelled ",
					),
					mono("kubectl"),
					txt(" can reach the cluster, and only preview jobs ask for it."),
				],
				[
					bold("Nothing installs toolchains"),
					txt(" — "),
					mono("ensure-tools.sh"),
					txt(
						" verifies what a job needs at its second step and stops naming the missing tool and the runner; ",
					),
					mono("check-tool-declarations.sh"),
					txt(" keeps every workflow's declarations honest."),
				],
				[
					bold("Tag-driven releases"),
					txt(
						" — one tag builds desktop apps for macOS, Windows and Linux plus Android, checksums them into a draft GitHub Release, and rebuilds the three service images for production.",
					),
				],
				[
					bold("The harness tests itself"),
					txt(" — "),
					mono("test-harness.sh"),
					txt(
						" asserts there is no merge call anywhere, every job's timeout, a token on every step that calls GitHub, and that no workflow provisions a toolchain.",
					),
				],
				[
					bold("Seventeen workflows"),
					txt(
						" — agent router, conflict sweep, issue lifecycle, merge audit and label sync; preview deploy and teardown; three service deploys and a reusable CD bump; CI; five release workflows.",
					),
				],
			],
		},
		{
			index: 8,
			title: "Tools",
			meta: "What the harness is built from",
			kind: "tagGroups",
			groups: [
				{
					name: "Agents",
					items: [
						"Claude Code",
						"claude-code-action",
						"Claude Opus",
						"Slash commands",
						"GitHub Apps",
						"gh CLI",
					],
				},
				{
					name: "Automation",
					items: [
						"GitHub Actions",
						"Composite actions",
						"Reusable workflows",
						"Bash",
						"jq",
						"Labels as state",
					],
				},
				{
					name: "Delivery",
					items: [
						"Docker",
						"GHCR",
						"Kubernetes (k3s)",
						"Kustomize",
						"ArgoCD",
						"frp",
						"Traefik",
						"Let's Encrypt",
					],
				},
				{
					name: "Quality",
					items: [
						"Playwright",
						"cargo test",
						"Clippy",
						"rustfmt",
						"Architecture decision records",
					],
				},
				{
					name: "Application",
					items: [
						"Rust",
						"Dioxus 0.7",
						"Axum",
						"Socket.IO",
						"MongoDB",
						"Redis",
						"SQLCipher",
						"LiveKit",
						"S3 (Garage)",
						"OpenTelemetry",
					],
				},
			],
		},
		{
			index: 9,
			title: "Lessons from running it",
			meta: "Every rule has an incident",
			kind: "cards",
			columns: 2,
			titleStyle: "kicker",
			items: [
				{
					title: "The previews that never ran",
					body: "The first design leased one of five slots and committed an overlay for an ArgoCD ApplicationSet that existed in no commit. Every run was green and no preview ever came up — so previews became a namespace per pull request, applied directly.",
				},
				{
					title: "A green run that did nothing",
					body: "A role label and a status label raced in one concurrency group; when the role label won, the run exited cleanly and no reviewer ever started. Now a transition writes exactly one label that can trigger.",
				},
				{
					title: "A QA pass that failed at the end",
					body: "A 79-minute QA run passed, then got a 401 posting the result — the App token lasts an hour. The suite itself took 3.4 minutes; the rest was deliberation. Jobs are now capped against the token, and the brief sets a budget.",
				},
				{
					title: "An outage is not a silence",
					body: "Five runs died in under a second without reaching the model, and five issues sat waiting on a person for eight hours. Execution failures now retry on a budget of their own, separate from review and QA.",
				},
				{
					title: "A disk that filled invisibly",
					body: "Per-commit preview images piled up to 282 on one runner, and an out-of-disk build dies with no failed step and no log. A scoped reclaim step now runs first and refuses legibly below 5 GB free.",
				},
				{
					title: "A bundle pointing at the wrong PR",
					body: "A persistent runner's build directory let one pull request reuse another's compiled API URL. The build now forces the recompile and greps the bundle, failing unless the URL is its own.",
				},
			],
		},
	],

	gallery: [
		{
			placeholder: "Features overview",
			ratio: "4 / 3",
			src: "/work/lightchat-features.webp",
			alt: "LightChat landing page feature grid",
		},
		{
			placeholder: "Mobile layout",
			ratio: "4 / 3",
			src: "/work/lightchat-platforms.webp",
			alt: "LightChat on a phone, from the platforms section of the landing page",
		},
	],

	card: {
		kicker: "Personal product · agentic delivery",
		title: "lightchat",
		body: "A local-first chat app in one Rust codebase, built by six role-scoped AI agents that coordinate through GitHub — every approved pull request gets its own preview environment, a Playwright QA pass and a video.",
		meta: "Claude agents · k3s previews · GitOps",
		placeholder: "lightchat screenshot",
		src: "/work/lightchat-card.webp",
		alt: "LightChat chat app on desktop",
	},

	seo: {
		title: "lightchat",
		description:
			"A local-first Rust chat app built by a team of six AI agents coordinating through GitHub — per-pull-request preview environments on k3s, Playwright QA, and GitOps to staging and production.",
	},
};
