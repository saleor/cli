import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { catalog, REFERENCE_FILE, render } from "../scripts/reference.ts";

it("keeps docs/commands.md in step with the commands", () => {
  expect(
    readFileSync(REFERENCE_FILE, "utf-8"),
    "docs/commands.md is out of date: run pnpm docs:reference."
  ).toBe(render(catalog()));
});
