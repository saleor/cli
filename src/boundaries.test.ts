import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);

    return entry.isDirectory() ? files(file) : [file];
  });

const IMPORT = /(?:from\s+|import\s*\()\s*["']([^"']+)["']/g;

// Core's layers, lowest first. A layer imports from itself and the layers before it:
//   cli       the command framework and its runtime, which know nothing about Saleor
//   store     what a store is and how to talk to its API
//   project   the project folder and its saleor.yml
//   env       the `<env>` word every store command takes, resolved to a store
//   commands  the commands that belong to the CLI itself: init, env, backup, onboard
//   app       the module contract, the command catalog, and the root built from modules
const LAYERS = ["cli", "store", "project", "env", "commands", "app"];

const root = path.resolve("src");

// Every relative import in core and the modules, as [importer, imported], each split
// into its path segments under src.
const imports = [
  ...files(path.join(root, "core")),
  ...files(path.join(root, "modules")),
]
  .filter((file) => file.endsWith(".ts"))
  .flatMap((file) =>
    [...readFileSync(file, "utf-8").matchAll(IMPORT)].flatMap(([, specifier]) =>
      specifier?.startsWith(".") === true
        ? [
            {
              file,
              from: path.relative(root, file).split(path.sep),
              to: path
                .relative(root, path.resolve(path.dirname(file), specifier))
                .split(path.sep),
            },
          ]
        : []
    )
  );

it("keeps core independent of providers and modules independent of siblings", () => {
  for (const { file, from, to } of imports) {
    if (from[0] === "core") {
      expect(to[0], file).not.toBe("modules");
    }

    if (from[0] === "modules" && to[0] === "modules") {
      expect(to[1], file).toBe(from[1]);
    }
  }
});

it("keeps every core file in a layer that imports only from itself and below", () => {
  for (const { file, from, to } of imports.filter(
    (each) => each.from[0] === "core"
  )) {
    expect(LAYERS, file).toContain(from[1]);

    if (to[0] === "core") {
      expect(
        LAYERS.indexOf(to[1] ?? ""),
        `${file} imports ${to.join("/")}`
      ).toBeLessThanOrEqual(LAYERS.indexOf(from[1] ?? ""));
    }
  }
});
