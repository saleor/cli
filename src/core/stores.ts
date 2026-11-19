import { Effect, Option } from "effect";
import { type CliFailure, fail } from "./errors.ts";
import {
  type Store,
  type StoreSource,
  StoreSources,
  type Capability,
} from "./store.ts";
import { askConfirm, type Choice, isInteractive } from "./interaction.ts";
import { command } from "./invocation.ts";
import { notice } from "./output.ts";
import { type Given, target } from "./target.ts";
import {
  ENV_VARIABLE,
  envWord,
  projectEnvironment,
  toRef,
} from "./env-word.ts";
import { idOf, kindOf } from "./ref.ts";

// Every command that acts on a store takes it as `<env>`: a name from saleor.yml or a
// ref, `cloud:<org>/<env key>` or `local:<name>`, the same `ref` every command prints.
// In a terminal, a person picks from the project's environments, else from the stores
// of every source; one that needs a login is offered as "Log in to …" instead of
// failing the whole list.

const LOGIN = "\0login:";

// A word that is neither a name in saleor.yml nor a ref fails in `toRef`, which says
// which names the project has.
export const envTarget = target({
  env: ENV_VARIABLE,
  identifiedBy:
    "name in saleor.yml, or a store ref: cloud:<org>/<env key> or local:<name>",
  metavar: "env",
  name: "env",
  noun: "environment",
});

export const envInput = envTarget.input({ positional: true });

const VERBS: Record<Capability, string> = {
  backups: "backed up",
  remove: "deleted",
  start: "started",
  stop: "stopped",
};

// The source that runs the store with this ref.
export const sourceFor = (ref: string) =>
  Effect.gen(function* () {
    const all = yield* StoreSources;
    const kind = kindOf(ref);
    const source = all.find((candidate) => candidate.kind === kind);

    if (source === undefined) {
      return yield* fail(
        "USAGE_ERROR",
        `"${ref}" is not a store ref: stores are ${all.map((each) => `${each.kind}:…`).join(" or ")}.`
      );
    }

    return source;
  });

// Runs `effect` against a source; when it needs a login and a person is at a
// terminal, offers one and runs it again.
export const withLogin = <A, R>(
  source: StoreSource<never>,
  effect: Effect.Effect<A, CliFailure, R>
) =>
  effect.pipe(
    Effect.catchTag("AUTH_REQUIRED", (failure) =>
      Effect.gen(function* () {
        const { login } = source;

        if (login === undefined || !(yield* isInteractive)) {
          return yield* failure;
        }

        yield* notice(`You are not logged in to ${source.label}.`);

        if (!(yield* askConfirm("Log in now in your browser?"))) {
          return yield* failure;
        }

        yield* login;

        return yield* effect;
      })
    )
  );

const choicesOf = (source: StoreSource<never>) =>
  source.list.pipe(
    Effect.map((stores) =>
      stores.map((found): Choice<string> => ({
        hint: `${found.ref} · ${found.state}`,
        label: `${source.label} · ${found.name}`,
        value: found.ref,
      }))
    ),
    Effect.catchTag("AUTH_REQUIRED", (failure) =>
      source.login === undefined
        ? Effect.fail(failure)
        : Effect.succeed([
            {
              label: `Log in to ${source.label} to see its stores`,
              value: `${LOGIN}${source.kind}`,
            },
          ])
    ),
    // One source failing (Cloud unreachable) still leaves the others to pick from.
    // oxlint-disable-next-line promise/prefer-await-to-then -- Effect.catch recovers from any failure of an Effect; there is no Promise here.
    Effect.catch((error) =>
      Effect.as(
        notice(`Could not list ${source.label} stores: ${error.message}`),
        []
      )
    )
  );

export interface ResolvedRef {
  // The part of the ref after `<kind>:`, which the source knows it by.
  readonly id: string;
  readonly ref: string;
  readonly source: StoreSource<never>;
}

export interface ResolvedStore {
  readonly store: Store;
  readonly source: StoreSource<never>;
}

export interface ResolveOptions {
  // Skips the project's environments, for questions about some other store (which
  // one to copy from), so every store is offered.
  readonly anyStore?: boolean;
  // Only stores whose source can do this; the others are refused with a usage error.
  readonly can?: Capability;
}

// The store a command was given, or picked at a prompt, as a ref and the source that
// runs it. Does not look the store up, so it can name one that does not exist yet
// (an environment saleor.yml defines, which `env start` creates).
export const resolveStoreRef = (
  supplied: Given,
  { anyStore = false, can }: ResolveOptions = {}
) =>
  Effect.gen(function* () {
    const all = yield* StoreSources;

    const sources =
      can === undefined ? all : all.filter((each) => each[can] !== undefined);

    const word = yield* envInput.resolve(supplied, {
      // Stores first; logins after them, so the first row is something to pick.
      choices: Effect.map(Effect.forEach(sources, choicesOf), (lists) => {
        const rows = lists.flat();

        return [
          ...rows.filter((row) => !row.value.startsWith(LOGIN)),
          ...rows.filter((row) => row.value.startsWith(LOGIN)),
        ];
      }),
      detours: Object.fromEntries(
        sources.flatMap((each) =>
          each.login === undefined ? [] : [[`${LOGIN}${each.kind}`, each.login]]
        )
      ),
      emptyHint: `Create one with: ${command("init")}`,
      fallback: anyStore
        ? Effect.succeedNone
        : projectEnvironment({ kinds: sources.map((each) => each.kind) }),
    });

    const ref = yield* toRef(word);
    const source = yield* sourceFor(ref);

    if (can !== undefined && source[can] === undefined) {
      return yield* fail(
        "USAGE_ERROR",
        `${source.label} stores cannot be ${VERBS[can]} with the CLI.`,
        sources.length > 0
          ? {
              suggestion: `Only ${sources.map((each) => each.label).join(" and ")} stores can be.`,
            }
          : {}
      );
    }

    return {
      id: idOf(ref),
      ref,
      source,
    } satisfies ResolvedRef;
  });

// The store a command was given, or picked at a prompt, with the source it came from.
export const resolveStore = (supplied: Given, options: ResolveOptions = {}) =>
  Effect.gen(function* () {
    const { id, ref, source } = yield* resolveStoreRef(supplied, options);
    const found = yield* withLogin(source, source.find(id));

    if (Option.isNone(found)) {
      return yield* fail(
        "NOT_FOUND",
        `Store "${envWord(ref)}" does not exist.`,
        {
          suggestion: `See every store with: ${command("env", "list")}`,
        }
      );
    }

    return { source, store: found.value } satisfies ResolvedStore;
  });
