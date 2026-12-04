// The command reference in docs/commands.md, rendered from the same catalogue
// `saleor commands --json` prints. `pnpm docs:reference` writes it; a test fails
// when it is out of date.
import { writeFileSync } from "node:fs";
import path from "node:path";
import {
  buildCatalog,
  type Catalog,
  type CatalogEntry,
  type CatalogInput,
} from "../src/core/app/catalog.ts";
import { CATALOG_GLOBALS } from "../src/core/app/globals.ts";
import { root } from "../src/main.ts";

export const REFERENCE_FILE = path.resolve(
  import.meta.dirname,
  "../docs/commands.md"
);

export const catalog = (): Catalog =>
  buildCatalog(
    root.subcommands.flatMap((group) => group.commands),
    CATALOG_GLOBALS
  );

const cell = (text: string) =>
  text.replaceAll("|", "\\|").replaceAll("\n", " ");

const code = (text: string) => `\`${text}\``;

// Prose from help text names placeholders such as <project>, which Markdown would
// read as HTML tags and hide.
const prose = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const table = (head: readonly string[], rows: readonly string[][]) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ].join("\n");

const inputNotes = (input: CatalogInput) => {
  const description = input.description ?? "";
  const notes = [prose(description)];

  if (input.choices !== null) {
    notes.push(`One of: ${input.choices.map(code).join(", ")}.`);
  }

  if (
    input.default !== null &&
    input.type !== "boolean" &&
    !description.includes("(default")
  ) {
    notes.push(`Default: ${code(String(input.default))}.`);
  }

  if (input.env !== null && !description.includes(input.env)) {
    notes.push(`Also set by ${code(input.env)}.`);
  }

  return notes.filter(Boolean).join(" ");
};

const flagName = (input: CatalogInput) =>
  [...input.aliases, input.name].map(code).join(", ");

const usage = (entry: CatalogEntry) =>
  [
    entry.command,
    ...entry.arguments.map((argument) =>
      argument.required ? `<${argument.name}>` : `[<${argument.name}>]`
    ),
    ...(entry.flags.length > 0 ? ["[flags]"] : []),
  ].join(" ");

const commandSection = (entry: CatalogEntry) =>
  [
    `### ${code(entry.command)}`,
    prose(entry.description ?? ""),
    ...(entry.warning === null
      ? []
      : [`> Loses data: ${prose(entry.warning)}`]),
    ...(usage(entry) === entry.command
      ? []
      : [`\`\`\`sh\n${usage(entry)}\n\`\`\``]),
    ...(entry.arguments.length > 0
      ? [
          table(
            ["Argument", "Description"],
            entry.arguments.map((argument) => [
              code(`<${argument.name}>`),
              inputNotes(argument),
            ])
          ),
        ]
      : []),
    ...(entry.flags.length > 0
      ? [
          table(
            ["Flag", "Description"],
            entry.flags.map((flag) => [flagName(flag), inputNotes(flag)])
          ),
        ]
      : []),
    ...(entry.examples.length > 0
      ? [
          `\`\`\`sh\n${entry.examples
            .map((example) =>
              example.description === null
                ? example.command
                : `# ${example.description}\n${example.command}`
            )
            .join("\n\n")}\n\`\`\``,
        ]
      : []),
  ]
    .filter(Boolean)
    .join("\n\n");

// Commands grouped by their noun: `saleor env list` goes under `env`.
const groups = (commands: readonly CatalogEntry[]) => {
  const byNoun = new Map<string, CatalogEntry[]>();

  for (const entry of commands) {
    const noun = entry.command.split(" ")[1] ?? entry.command;
    byNoun.set(noun, [...(byNoun.get(noun) ?? []), entry]);
  }

  return [...byNoun.entries()];
};

export const render = (data: Catalog) =>
  `${[
    "# Command reference",
    "Generated from the CLI's command catalogue (`saleor commands --json`) by `pnpm docs:reference`. Do not edit it by hand. Run `saleor <command> --help` for the same text in a terminal.",
    ...groups(data.commands).map(
      ([noun, entries]) =>
        `## ${noun}\n\n${entries.map(commandSection).join("\n\n")}`
    ),
    `## Global flags\n\n${table(
      ["Flag", "Description"],
      data.globalFlags.map((flag) => [flagName(flag), inputNotes(flag)])
    )}`,
    `## Exit codes\n\n${table(
      ["Code", "Meaning"],
      data.exitCodes.map((exit) => [
        code(String(exit.code)),
        prose(exit.meaning),
      ])
    )}`,
    `## Error codes\n\nIn JSON output, a failure's \`error.code\`.\n\n${table(
      ["Code", "Exit code", "Retrying helps", "Meaning"],
      data.errorCodes.map((error) => [
        code(error.code),
        String(error.exitCode),
        error.retry ? "yes" : "no",
        prose(error.meaning),
      ])
    )}`,
    `## Store states\n\nA store's \`state\` in JSON output: ${data.instanceStates
      .map(code)
      .join(", ")}.`,
  ].join("\n\n")}\n`;

if (process.argv.includes("--write")) {
  writeFileSync(REFERENCE_FILE, render(catalog()));
}
