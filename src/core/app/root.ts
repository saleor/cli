import { NodeServices } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import { Command } from "effect/cli";
import { backupCommand } from "../commands/backups.ts";
import { catalogCommand } from "./catalog.ts";
import { environmentCommand } from "../commands/environments.ts";
import { GLOBAL_INPUTS } from "./globals.ts";
import { NoInputFlag } from "../cli/interaction.ts";
import { HideFromMenu, MenuStatus } from "../cli/menu.ts";
import { type CliModule, collectCommands } from "./module.ts";
import { onboard, onboardCommand } from "../commands/onboarding.ts";
import { AgentFlag, OutputFlag } from "../cli/output.ts";
import { builtIns, createCliRuntime } from "../cli/runtime.ts";
import { setupCommand } from "../commands/setup.ts";
import { StoreSources } from "../store/store.ts";

// The `saleor` command built from its modules: the commands core owns, each module's
// commands, the global flags, and the services every command runs with.
export const createCli = (
  modules: readonly CliModule[],
  options: { readonly version: string }
) => {
  const providers = modules.flatMap((module) => module.setup ?? []);

  // The grammar is `saleor <noun> <verb> [<env>]`. `init` comes first: getting a store
  // is what most people come for. `env` is core, like `init`: every module that runs
  // stores is an adapter behind it, not a command group of its own.
  const commands = [
    setupCommand(
      providers,
      modules.flatMap((module) => module.setupExtension ?? [])
    ),
    environmentCommand(providers),
    backupCommand,
    ...collectCommands(modules),
    onboardCommand.pipe(Command.annotate(HideFromMenu, true)),
  ];

  const root = Command.make("saleor").pipe(
    Command.withDescription(
      "Set up and manage Saleor stores in Cloud or locally with Docker, and storefronts connected to them."
    ),
    Command.withSubcommands([
      ...commands,
      catalogCommand(
        () => commands,
        [...builtIns.map((global) => ({ global, info: {} })), ...GLOBAL_INPUTS]
      ),
    ]),
    Command.withGlobalFlags([OutputFlag, NoInputFlag, AgentFlag]),
    Command.annotate(
      MenuStatus,
      Effect.map(
        Effect.all(modules.flatMap((module) => module.status ?? [])),
        (lines) => {
          const shown = lines.filter((line) => line !== undefined);

          return shown.length > 0 ? shown.join("\n") : undefined;
        }
      )
    )
  );

  const main = createCliRuntime(root, {
    onboard: (execute, force) => onboard(execute, force, providers),
    services: Layer.mergeAll(
      NodeServices.layer,
      Layer.succeed(
        StoreSources,
        modules.flatMap((module) => module.stores ?? [])
      ),
      ...modules.flatMap((module) => module.provides ?? []),
      ...modules.map((module) => module.layer)
    ),
    version: options.version,
  });

  return { main, root };
};
