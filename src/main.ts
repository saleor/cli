import packageJson from "../package.json" with { type: "json" };
import { createCli } from "./core/app/root.ts";
import { apiModule } from "./modules/api/index.ts";
import { appModule } from "./modules/app/index.ts";
import { cloudModule } from "./modules/cloud/index.ts";
import { configModule } from "./modules/config/index.ts";
import { localModule } from "./modules/local/index.ts";
import { storefrontModule } from "./modules/storefront/index.ts";
import { webhookModule } from "./modules/webhook/index.ts";

// Configuration runs before the storefront during setup, so it sets the channel.
export const { main, root } = createCli(
  [
    configModule,
    storefrontModule,
    apiModule,
    appModule,
    webhookModule,
    cloudModule,
    localModule,
  ],
  { version: packageJson.version }
);
