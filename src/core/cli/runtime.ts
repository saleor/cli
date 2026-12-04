import {
  Cause,
  Console,
  Context,
  Effect,
  type Layer,
  Match,
  Option,
  Predicate,
} from "effect";
import {
  CliConfig,
  CliError,
  CliOutput,
  Command,
  GlobalFlag,
} from "effect/cli";
import { formatWithOptions } from "node:util";
import { renderFailure } from "./command.ts";
import { ExitCode, fail, internalFailure } from "./errors.ts";
import { helpFormatter } from "./help.ts";
import { isInteractive, NoInputFlag } from "./interaction.ts";
import { Invocation } from "./invocation.ts";
import { groupMenu, homeMenu } from "./menu.ts";
import {
  OutputFlag,
  outputFormatFromArgv,
  resolveOutputFormat,
  setProgressFormat,
  useColors,
  writeJson,
} from "./output.ts";

interface CliRuntimeOptions<Services> {
  readonly onboard?: (
    execute: (argv: readonly string[]) => Effect.Effect<void>,
    force: boolean
  ) => Effect.Effect<boolean>;
  readonly services: Layer.Layer<Services>;
  readonly version: string;
}

// The onboarding flow, as the runtime runs it: `saleor onboard` reruns it here, so it
// returns to the home menu like a first run does.
export const Onboarding = Context.Reference<Effect.Effect<void>>(
  "saleor/Onboarding",
  {
    defaultValue: () => Effect.void,
  }
);

// Effect's parser messages, reworded to read like the rest of the CLI's errors.
// "Expected: Schema validation failed: Expected a value …" → "a value …"
const NUMBER_EXPECTATION = /a string representing an? (finite number|integer)/;

const EXPECTED_PREFIX =
  /^(Expected:?\s*)?(Schema validation failed:\s*)?(Expected\s*)?/;

const describeUsageError = (error: CliError.CliError): string =>
  Match.value(error).pipe(
    Match.tag("UnrecognizedOption", (e) => `Unknown flag ${e.option}.`),
    Match.tag("MissingOption", (e) => `Missing required flag --${e.option}.`),
    Match.tag(
      "MissingArgument",
      (e) => `Missing required argument <${e.argument}>.`
    ),
    Match.tag(
      "UnexpectedArgument",
      (e) =>
        `Unexpected argument ${e.arguments.map((arg) => `"${arg}"`).join(", ")}.`
    ),
    Match.tag("InvalidValue", (e) => {
      const expected = e.expected.replace(EXPECTED_PREFIX, "");

      const name = e.kind === "flag" ? `--${e.option}` : `<${e.option}>`;

      const readable = expected.replace(NUMBER_EXPECTATION, "a whole number");

      return e.value.length === 0
        ? `${name} needs a value.`
        : `Invalid value "${e.value}" for ${name}: expected ${readable}.`;
    }),
    Match.tag(
      "UnknownSubcommand",
      (e) =>
        `Unknown command "${[...(e.parent ?? []), e.subcommand].join(" ")}".`
    ),
    Match.orElse((e) => e.message)
  );

const suggestionsOf = (error: CliError.CliError): readonly string[] =>
  Predicate.isTagged(error, "UnrecognizedOption") ||
  Predicate.isTagged(error, "UnknownSubcommand")
    ? error.suggestions
    : [];

const usageFailure = (error: CliError.CliError) => {
  const reasons = Predicate.isTagged(error, "ShowHelp")
    ? error.errors
    : [error];

  const commandPath = Predicate.isTagged(error, "ShowHelp")
    ? error.commandPath
    : ["saleor"];

  const [first = error] = reasons;
  const didYouMean = suggestionsOf(first);

  return fail("USAGE_ERROR", describeUsageError(first), {
    details:
      reasons.length > 1
        ? { errors: reasons.map(describeUsageError) }
        : undefined,
    suggestion:
      didYouMean.length > 0
        ? `Did you mean: ${[...commandPath, didYouMean[0]].join(" ")}\nSee all options with: ${commandPath.join(" ")} --help`
        : `See the usage with: ${commandPath.join(" ")} --help`,
  });
};

// `saleor help env remove` is `saleor env remove --help`; `--json` is `--output json`.
// When the output format is given more than once, the last one wins, as with any flag.
const normalizeOptions = (rawArgv: readonly string[]) => {
  const words =
    rawArgv[0] === "help" ? [...rawArgv.slice(1), "--help"] : [...rawArgv];

  const expanded = words.flatMap((arg) => {
    if (arg === "--agent" || arg === "--agent=true") {
      return ["--output", "json", "--no-input"];
    }

    return arg === "--json" ? ["--output", "json"] : [arg];
  });

  let last = -1;

  for (const [i, arg] of expanded.entries()) {
    if (arg === "--output" || arg.startsWith("--output=")) {
      last = i;
    }
  }

  return expanded.filter((arg, i) => {
    if (i === last || i === last + 1) {
      return true;
    }

    if (arg === "--output" || arg.startsWith("--output=")) {
      return false;
    }

    return expanded[i - 1] !== "--output";
  });
};

const beforeSeparator = (argv: readonly string[]) => {
  const separator = argv.indexOf("--");

  return separator === -1 ? argv : argv.slice(0, separator);
};

const normalizeArgv = (argv: readonly string[]) => {
  const options = beforeSeparator(argv);

  return [...normalizeOptions(options), ...argv.slice(options.length)];
};

// --wizard asks about every flag with Effect's fixed wording ("Set No browser?") and
// --log-level has nothing to show because the CLI does not log. Commands that need
// input prompt for it themselves.
export const builtIns = [
  GlobalFlag.Help,
  GlobalFlag.Version,
  GlobalFlag.Completions,
] as const;

const allowsQuestions = (argv: readonly string[]) =>
  argv.some((arg) =>
    ["--help", "-h", "--dry-run", "--dry-run=true"].includes(arg)
  )
    ? Effect.succeed(false)
    : isInteractive;

const navigate = ({
  command,
  onboard,
  path,
  rawArgv,
  argv,
  execute,
}: {
  readonly command: Command.Command.Any;
  readonly onboard: CliRuntimeOptions<never>["onboard"];
  readonly path: readonly string[];
  readonly rawArgv: readonly string[];
  readonly argv: readonly string[];
  readonly execute: (argv: readonly string[]) => Effect.Effect<void>;
}) =>
  Effect.gen(function* () {
    const home = path.length <= 1;

    if (
      onboard !== undefined &&
      home &&
      rawArgv.length === 0 &&
      !(yield* onboard(execute, false))
    ) {
      return;
    }

    yield* home
      ? homeMenu(command, execute)
      : groupMenu({ root: command, path, argv, execute });
  });

// Owns the process-facing CLI policy: argument aliases, output routing, parser
// failures, menus, interruption handling and the boundary around erased command types.
// Every command line, including the ones menus run, goes through the same runtime.
const runtime = <Services>(
  command: Command.Command.Any,
  options: CliRuntimeOptions<Services>,
  rawArgv: readonly string[]
): Effect.Effect<void> => {
  const nested = (next: readonly string[]) => runtime(command, options, next);

  const argv = normalizeArgv(rawArgv);
  const optionArgv = beforeSeparator(argv);

  const explicitFormat = outputFormatFromArgv(optionArgv);
  const format = resolveOutputFormat(explicitFormat);
  setProgressFormat(format);

  // `--version --json` answers like every other command in json mode. Without an
  // explicit --json the plain line stays, so `$(saleor --version)` keeps working.
  if (
    Option.contains(explicitFormat, "json") &&
    optionArgv.some((arg) => arg === "--version" || arg === "-v") &&
    !optionArgv.some((arg) => arg === "--help" || arg === "-h")
  ) {
    return writeJson({ data: { version: options.version }, ok: true });
  }

  // Effect writes help and the version through Console.log; nothing else does. It is
  // held back until the command finishes so a usage error can drop the help page and
  // print one error instead. Asked-for help and the version are the result of the
  // command, so they go to stdout like any other result.
  const parserOutput: string[] = [];
  let showParserOutput = true;

  const parserConsole = {
    ...globalThis.console,
    log: (...args: unknown[]) => {
      parserOutput.push(formatWithOptions({ colors: false }, ...args));
    },
  };

  const flushParserOutput = Effect.sync(() => {
    if (showParserOutput && parserOutput.length > 0) {
      process.stdout.write(`${parserOutput.join("\n")}\n`);
    }
  });

  // SAFETY: Command.Any erases module requirements. defineModule checks at compile time that each module's layer builds what its commands need, and the composition root merges those layers into `services`.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- defineModule checks requirements before registration erases them; services supplies every module layer.
  return Command.runWith(command, {
    renderErrors: false,
    version: options.version,
  })(argv).pipe(
    Effect.catchIf(CliError.isCliError, (error) =>
      Effect.gen(function* () {
        const help = Predicate.isTagged(error, "ShowHelp");
        const reasons = help ? error.errors : [error];

        // A bare group: its menu, in a terminal; its help page otherwise.
        if (help && reasons.length === 0) {
          if (!(yield* allowsQuestions(optionArgv))) {
            return;
          }

          showParserOutput = false;

          yield* navigate({
            command,
            onboard: options.onboard,
            path: error.commandPath,
            rawArgv,
            argv,
            execute: nested,
          });

          return;
        }

        showParserOutput = false;
        yield* renderFailure(usageFailure(error));
      }).pipe(
        Effect.provideService(OutputFlag, Option.some(format)),
        Effect.provideService(
          NoInputFlag,
          optionArgv.includes("--no-input") ||
            optionArgv.includes("--no-input=true")
        )
      )
    ),
    Effect.catchCause((cause) =>
      Cause.hasInterruptsOnly(cause)
        ? Effect.sync(() => {
            process.exitCode = ExitCode.Interrupted;
          })
        : renderFailure(internalFailure(cause)).pipe(
            Effect.provideService(OutputFlag, Option.some(format))
          )
    ),
    Effect.ensuring(flushParserOutput),
    Effect.provideService(Console.Console, parserConsole),
    Effect.provideService(
      CliOutput.Formatter,
      helpFormatter(format === "text" && useColors())
    ),
    Effect.provideService(
      Onboarding,
      Effect.gen(function* () {
        if (
          options.onboard !== undefined &&
          (yield* options.onboard(nested, true))
        ) {
          yield* homeMenu(command, nested);
        }
      })
    ),
    Effect.provideService(Invocation, rawArgv),
    Effect.provideService(CliConfig.CliConfig, CliConfig.make({ builtIns })),
    Effect.provide(options.services)
  ) as Effect.Effect<void>;
};

export const createCliRuntime =
  <Services>(
    command: Command.Command.Any,
    options: CliRuntimeOptions<Services>
  ) =>
  (rawArgv: readonly string[]): Effect.Effect<void> =>
    runtime(command, options, rawArgv);
