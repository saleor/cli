# How the CLI uses Effect

The CLI is written with [Effect](https://effect.website) 4. This page names the five patterns to read first, where each one lives, and what it guarantees. Most of the code is written by coding agents, so each pattern either makes a mistake fail to compile or fails the lint.

## 1. Modules and services

A module (`src/core/app/module.ts`) owns some command words and the layer that builds the services its commands use. `defineModule` checks at compile time that the layer provides every service the commands require. A command that needs a service nobody builds does not compile.

```ts
export const localLayer = Layer.mergeAll(DockerLive, SecretStoreLive, FetchHttpClient.layer);

export const localModule = defineModule<Layer.Success<typeof localLayer> | CoreServices>({
  layer: localLayer,
  // …
});
```

Services are `Context.Service` classes, such as `Docker`, `SecretStore`, `CloudApi` and `Session`. Tests replace them with `Layer.succeed`, not module mocks (`src/modules/local/lifecycle.test.ts`).

## 2. Failures

`ERRORS` in `src/core/cli/errors.ts` is the contract that scripts and agents branch on. It lists every error code with its exit code and retry semantics. `fail(code, message)` builds a failure tagged with that code. Where a type is inferred, or a service narrows it, the error type lists the codes an effect can fail with. Signatures typed with `CliFailure` allow all of them. Code that recovers from a failure names it:

```ts
session.credential.pipe(Effect.catchTag("AUTH_REQUIRED", () => Effect.succeedNone));
```

Once a code is caught, the compiler drops it from the error type. `CliFailureOf<…>` names a set of codes. For example, `Docker.run` fails only with `DOCKER_FAILED`, `DOCKER_MISSING`, `IMAGE_PULL_FAILED` or `PORT_IN_USE`. Failures have no `code` property, and the lint rejects `failure._tag === "…"`. Branch on a failure with `catchTag`, or with `Predicate.isTagged` where nothing is caught. `run` in `src/core/cli/command.ts` renders the one failure envelope and sets the exit code.

## 3. Waiting

Waits on things the CLI doesn't control go through `converge` (`src/core/cli/converge.ts`): Cloud tasks, starting local stores, app installations and device logins. The one exception is the wait for an app to reload its `.env` (`src/modules/app/docker-host.ts`). Each round:

1. `observe` reads the state.
2. A pure `decide` function returns one of four steps:
   - `Done`: finish with this result.
   - `Fail`: stop with this failure.
   - `Wait`: look again after the interval.
   - `Act`: do something, then look again.

The states are `Data.taggedEnum`s, so `decide` is an exhaustive `$match`:

```ts
export const decideTask = (label: string, taskId: string) =>
  TaskState.$match({
    Failed: ({ task }) => failWith(taskFailed(label, task, taskId)),
    Running: () => wait(`waiting for ${label.toLowerCase()}`),
    Succeeded: () => done(undefined),
  });
```

`converge` owns the pacing, the heartbeat lines and the deadline: `NOT_READY`, exit 75. Deciders are tested as plain tables (`src/modules/cloud/states.test.ts`).

## 4. Time

Effect code reads the time from `Clock` (or `DateTime.now`), never from `Date.now()`. Tests then move time with `TestClock` instead of waiting. In `src/core/cli/converge.test.ts`, a 60-second wait with a 5-second interval runs in milliseconds.

## 5. Command kinds

Every command is an action of one kind, declared with `defineActions` (`src/core/cli/action.ts`): `list`, `ensure`, `remove` or `session`. The kind sets which flags exist, whether `--dry-run` previews the command, when it asks for confirmation, and what `saleor commands --json` says about its safety. A command supplies only what is specific to it.

## Guardrails

- `pnpm lint:effect` runs the Effect language service. It fails on the suggestions listed under `diagnosticSeverity` in `tsconfig.json`, which include reading the wall clock in Effect code.
- `tools/oxlint/anti-slop/effect` adds lint rules for tagged values, such as no hand-written `_tag` comparisons or literals.
- `scripts/lint-policy.ts` holds broken examples that the lint config must reject, so turning a rule off fails CI.
- `src/boundaries.test.ts` keeps `core` independent of modules, and each module independent of the others. Inside `core`, every file sits in one layer, lowest first: `cli`, `store`, `project`, `env`, `commands`, `app`. A layer imports only from itself and the layers before it. `src/conventions.test.ts` checks every command against the command conventions.

## Not on Effect

- **Files, environment variables and two HTTP calls:** most file access and environment variables go through `node:fs` and `process.env` in plain functions. Skill downloads and webhook forwarding use `fetch`. Cloud and store requests go through Effect's HTTP client, and time through `Clock`.
- **The Configurator engine:** it's wrapped, not rewritten (`docs/design/configurator.md`).
- **Unstable modules:** `effect/cli` and `effect/http` are marked `@stability unstable`. `tsconfig.json` allows them explicitly. Pinned versions and the test suite catch breaking changes in minor releases.
