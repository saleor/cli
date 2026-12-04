# Developing the Saleor CLI

Requires Node.js 22.18 or newer and pnpm.

```sh
pnpm install
pnpm saleor <command>   # run from source
pnpm check              # lint, types, unit tests
pnpm test:e2e           # build, then run the built CLI against mock Cloud and Saleor servers
pnpm docs:reference     # regenerate docs/commands.md after changing a command
pnpm lint:fix           # apply lint fixes and formatting
```

`pnpm test:e2e` needs OpenSSL on `PATH`. `pnpm test:live --org <slug>` is a manual smoke test against real Saleor Cloud; add `--project <slug> --allow-create-delete` to create and delete a sandbox.

## CI and releases

Each pull request and push to `main` runs `pnpm check` and `pnpm test:e2e` on Linux with Node 24. Each pull request from this repository also builds an installable tarball and pushes it to a `preview/<branch>` branch. The Release workflow publishes the version in `package.json` to npm as `@saleor/cli`, `saleor` and `saleor-cli`, then tags the commit.

## Layout

- `src/core` is the framework and the commands that belong to the CLI itself (`init`, `env`, `backup`, `onboard`). It is split into layers, lowest first: `cli` (the command framework, which knows nothing about Saleor), `store`, `project`, `env`, `commands`, `app`. A layer imports only from itself and the layers before it.
- `src/modules` hold everything else: `cloud`, `local`, `config`, `storefront`, `app`, `api`, `webhook`. A module owns some command words and the services its commands need. Modules import core, never each other. Cloud and local plug into `init` as setup providers and into `env` and `backup` as store sources; the storefront and app modules extend `init`.
- `src/boundaries.test.ts` enforces both rules, and lint rejects import cycles.

## Words

The code, help text and docs use one word per concept.

| Word | Means | Not |
| --- | --- | --- |
| store | A running Saleor (API and Dashboard), wherever it runs | instance, stack |
| ref | A store's stable name: `local:<name>` or `cloud:<org>/<env key>` | id, key |
| project | A folder with `saleor.yml` | workspace |
| environment | A name in `saleor.yml` for one of the project's stores | alias |
| component | Something in the project connected to its stores: a storefront, an app | |
| store source | A module's adapter behind `env` and `backup` | instance source |
| login | Being logged in to Saleor Cloud | sign in |
| store token | A token for a store's own API | access |

## Commands

A command reads `saleor <noun> <verb> [<env>] [flags]`. `<env>` is the only way to name a store: a `saleor.yml` name or a ref. Verbs come from a closed list per kind and pair up (`add`/`remove`, `start`/`stop`, `pull`/`deploy`); adding one is a decision made in `src/conventions.test.ts`, which checks every command against these rules.

Every command is an action of one kind, declared with `defineActions` (`src/core/cli/action.ts`). The kind decides its flags, confirmation, `--dry-run` and result shape; a command supplies only what is specific to it.

| Kind | Examples | Adds |
| --- | --- | --- |
| `list` | `env list`, `config diff` | |
| `ensure` | `init`, `env add`, `config deploy` | `--dry-run`, `--timeout` if it waits |
| `remove` | `env stop`, `env remove` | `--dry-run`, `--force` if it can lose data, `--timeout` if it waits |
| `session` | `login`, `api call`, `webhook listen` | |

- **Targets.** Anything a command acts on (a store, an app) is declared with `target()` and resolved in one order: the flag or argument, its environment variable, the project context, a pick list in a terminal, then `CONTEXT_MISSING`. `remove` actions never read environment variables.
- **Plans.** `ensure` and `remove` actions return a plan before changing anything. `--dry-run` prints it. A plan that loses data needs `--force` or a "yes" in a terminal. Removing something absent succeeds.
- **Hints.** Commands written into messages are built with `command(...)` or `rerunCommand(...)`, so a pasted hint runs as shown.
- **Menus** are generated from the registered commands, never written by hand.

## Effect

The CLI is written with [Effect](https://effect.website) 4. Five patterns cover most of the code:

- **Services and layers.** A module's layer must provide every service its commands use, or it does not compile (`defineModule`, `src/core/app/module.ts`). Tests replace services with `Layer.succeed`, not module mocks.
- **Failures.** `ERRORS` in `src/core/cli/errors.ts` lists every error code with its exit code and whether retrying helps; scripts and agents branch on it. `fail(code, message)` makes a failure tagged with its code. Recover with `Effect.catchTag`; lint rejects comparing `_tag` by hand.
- **Waiting.** Waits on Cloud tasks, local stores, app installations and device login go through `converge` (`src/core/cli/converge.ts`): a pure `decide` function maps each observed state to done, fail, wait or act, and `converge` owns pacing and the deadline (`NOT_READY`, exit 75). Deciders are tested as plain tables.
- **Time.** Effect code reads the time from `Clock`, so tests move it with `TestClock`.
- **Command kinds**, above.

`pnpm lint:effect` runs the Effect language service and fails on the diagnostics listed in `tsconfig.json`. Plain functions using `node:fs` and `process.env` are fine where nothing needs a service. The Configurator engine is wrapped, not rewritten. `effect/cli` and `effect/http` are unstable APIs; versions are pinned, and `saleor commands` reads an internal Effect CLI API that a test watches.

## Lint

Oxlint runs type-aware with Ultracite's presets and the CLI's own Effect rules (`tools/oxlint`); Oxfmt formats. Limits: cognitive complexity 15, nesting depth 3, at most 3 parameters, files of 500 lines and functions of 100. Unsafe `any`, floating promises, focused or skipped tests and unused suppressions fail. `pnpm lint:policy` checks that the config still rejects a set of deliberately broken examples (`scripts/lint-policy.ts`), so turning a rule off fails CI.

## Tests

- `src/main.test.ts` and `src/store-commands.test.ts` run the real CLI as a separate process with an isolated config directory, a file credential store and an allowlist of environment variables, against loopback mock servers for Cloud, Saleor and the template downloads. They cover login, `init`, `env`, backups, apps, storefronts, `api call`, `webhook listen` and Cloud and local store tokens. Store readiness runs over HTTPS with a generated certificate, with TLS verification on.
- Local stores run against a fake Docker executable.
- The state machine behind each wait is tested without mocks (`*state*.test.ts`), and core suites cover actions, targets, `converge`, menus and template unpacking.
- `src/conventions.test.ts` checks every command against the grammar and the rules of its kind, and `src/reference.test.ts` fails when `docs/commands.md` is out of date.

None of these start real Saleor containers, approve a browser login, use the OS keychain, or prove that the live Cloud API still matches the mocks. Check those by hand, or with `pnpm test:live`.
