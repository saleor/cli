import { Effect, Option } from "effect";
import type { Planned } from "../../core/cli/action.ts";
import { result } from "../../core/cli/command.ts";
import { fail } from "../../core/cli/errors.ts";
import { option } from "../../core/cli/inputs.ts";
import { hasBinding } from "../../core/project/bindings.ts";
import { slugify } from "../../core/project/names.ts";
import { projectLocal } from "../../core/project/project.ts";
import { defineSetup } from "../../core/commands/setup.ts";
import { SALEOR_VERSION } from "./compose.ts";
import { type LocalUpOptions, localTarget, planUp, up } from "./lifecycle.ts";
import { readConfig } from "./state.ts";
import { named } from "../../core/cli/target.ts";
import { localStoreName } from "./targets.ts";

export const connection = (data: {
  readonly graphqlUrl: string;
  readonly dashboardUrl: string | null;
  readonly mailUrl: string | null;
  readonly admin: { readonly email: string; readonly password: string | null };
}) =>
  [
    `  GraphQL API: ${data.graphqlUrl}`,
    `  Dashboard:   ${data.dashboardUrl}`,
    data.mailUrl === null ? "" : `  Mail inbox:  ${data.mailUrl}`,
    `  Admin email: ${data.admin.email}`,
    data.admin.password === null ? "" : `  Password:    ${data.admin.password}`,
  ].filter(Boolean);

const newStore = localStoreName.input({ creates: true });

// Create a local store; an explicitly named store can resume an earlier setup.
export const localSetup = defineSetup({
  example: {
    command: "saleor init --local",
    description: "Create a local store with Docker",
  },
  flag: "local",
  hint: "Docker on this computer, no login needed",
  inputs: {
    name: newStore,
    newPorts: option.boolean(
      "new-ports",
      "Move a local store to new free ports, for when another program took one. Its URLs change; data is kept."
    ),
    saleorVersion: option.string("saleor-version", {
      description: "Saleor API version for a new local store.",
      metavar: "version",
    }),
    sampleData: option.boolean(
      "sample-data",
      "Load sample products and orders into a local store. Can be added to an existing one; never removed."
    ),
  },
  label: "Docker",
  name: "local",
  // Local names are shared by every project on this computer, so an environment's
  // store is named after its project too.
  onboarding: {
    hint: "Docker or self-hosted. No login needed",
    label: "Local / self-hosted",
    store:
      "Run a store in Docker on this computer, with a project folder for its configuration and storefront.",
  },
  naming: {
    input: "name",
    name: (project, environment) => {
      const slug = slugify(`${project}-${environment}`);

      return (/^[a-z]/.test(slug) ? slug : `saleor-${slug}`)
        .slice(0, 40)
        .replace(/-+$/, "");
    },
  },
  plan: (input) =>
    Effect.gen(function* () {
      // Inside a project, a store not named is this checkout's own.
      const context = named(input.name) ? Option.none() : projectLocal();

      const name = yield* newStore.resolve(input.name, {
        choices: Effect.succeed([]),
        create: {
          label: "Create a new store",
          prompt: "New local store name",
        },
        fallback: Effect.succeed(Option.map(context, (value) => value.name)),
      });

      if (
        Option.isSome(context) &&
        !hasBinding(context.value.project.root, context.value.environment) &&
        (yield* readConfig(name)) !== undefined
      ) {
        return yield* fail(
          "LOCAL_STATE_ERROR",
          `A store already occupies this checkout's generated name. Attach it explicitly with saleor init --local --name ${name}`
        );
      }

      const options: LocalUpOptions = {
        name,
        newPorts: input.newPorts,
        saleorVersion: Option.getOrElse(input.saleorVersion, () =>
          Option.isSome(context)
            ? context.value.definition.saleor
            : SALEOR_VERSION
        ),
        sampleData: input.sampleData,
        timeout: input.timeout,
      };

      const planned = yield* planUp(options);

      return {
        action: planned.action,
        apply: Effect.map(up(options), (data) => ({
          ...result(data, connection(data).join("\n")),
          brief: {
            rows: [
              ...(data.mailUrl === null
                ? []
                : [["Mail inbox", data.mailUrl] as const]),
              ["Admin", data.admin.email] as const,
              ...(data.admin.password === null
                ? []
                : [["Password", data.admin.password] as const]),
            ],
          },
        })),
        details: {
          saleorVersion: options.saleorVersion ?? SALEOR_VERSION,
          sampleData: options.sampleData,
        },
        risk: null,
        state: planned.state,
        target: localTarget(name),
      } satisfies Planned<unknown, unknown>;
    }),
});
