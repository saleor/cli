import type { GlobalInput } from "./catalog.ts";
import { NoInputFlag } from "../cli/interaction.ts";
import { AgentFlag, OutputFlag } from "../cli/output.ts";
import { builtIns } from "../cli/runtime.ts";

// The flags every command takes, with what the catalogue publishes about them.
const GLOBAL_INPUTS: readonly GlobalInput[] = [
  { global: OutputFlag, info: { env: "SALEOR_OUTPUT" } },
  { global: NoInputFlag, info: { default: false, env: "SALEOR_NO_INPUT" } },
  { global: AgentFlag, info: { default: false } },
];

// Every global flag the catalogue lists: the command framework's own, then the CLI's.
export const CATALOG_GLOBALS: readonly GlobalInput[] = [
  ...builtIns.map((global) => ({ global, info: {} })),
  ...GLOBAL_INPUTS,
];
