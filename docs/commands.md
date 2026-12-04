# Command reference

Generated from the CLI's command catalogue (`saleor commands --json`) by `pnpm docs:reference`. Do not edit it by hand. Run `saleor <command> --help` for the same text in a terminal.

## init

### `saleor init`

Create a Saleor store and print how to reach it. Pass --cloud for Saleor Cloud or --local for Docker; otherwise a terminal asks where the store should run, and scripts get Saleor Cloud. In a terminal, it asks for anything else missing. It also asks what the store should contain (or pass --describe &lt;words&gt;): a coding agent installed on this computer drafts the configuration, or a few questions pick building blocks; it is checked, reviewed and deployed, and kept in &lt;project&gt;/config.yml with saleor.yml naming the store. --copy-from &lt;ref&gt; copies another store's configuration instead. Agents running the CLI get the description back and write config.yml themselves. With --storefront (asked in a terminal), it also downloads the Saleor storefront template (saleor/storefront) into &lt;project&gt;/storefront, connects it to the store, makes the folder a git repository and installs dependencies. With --app &lt;name&gt; (asked in a terminal), it also downloads the Saleor app template (saleor/saleor-app-template) into &lt;project&gt;/apps/&lt;name&gt;, gives it a manifest id of its own and installs dependencies. An explicitly named store is reused so setup can be retried after an interruption.

```sh
saleor init [flags]
```

| Flag | Description |
| --- | --- |
| `--cloud` | Set up with Saleor Cloud (projects and environments in your organization), the default, without asking where in a terminal. |
| `--local` | Set up with Docker (Docker on this computer, no login needed) instead of Saleor Cloud. |
| `--domain-label` | Subdomain for a new environment (&lt;label&gt;.saleor.cloud). Without it, Saleor Cloud picks one and can hand out an already-running environment, which is much faster. |
| `--env` | Environment name or key. Created if it does not exist, reused if it does. Asked for in a terminal when missing. |
| `--org` | Organization slug. Defaults to SALEOR_ORG. Asked for in a terminal when missing. |
| `--project` | Project slug or name. Created if it does not exist, reused if it does. Defaults to SALEOR_PROJECT. Asked for in a terminal when missing. |
| `--region` | Region for a new project. Asked for in a terminal. (default us-east-1) |
| `--name` | Local store name. Created if it does not exist, reused if it does. Asked for in a terminal when missing. |
| `--new-ports` | Move a local store to new free ports, for when another program took one. Its URLs change; data is kept. |
| `--saleor-version` | Saleor API version for a new local store. |
| `--sample-data` | Load sample products and orders into a local store. Can be added to an existing one; never removed. |
| `--copy-from` | Start the store's configuration as a copy of another store's: a ref, cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. |
| `--describe` | What the store should contain, in plain words. Drafted by a coding agent installed here (in a terminal, or with --with); otherwise returned for the calling agent to write. |
| `--with` | The coding agent that drafts the configuration: claude or codex. |
| `--storefront` | Also create a storefront connected to the store, in a folder for the project. Asked in a terminal. |
| `--app` | App name; its folder and manifest id come from it. Created if it does not exist, reused if it does. Optional; in a terminal, it asks whether you want one. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Create a Cloud project and sandbox
saleor init --org acme --project my-store --env dev

# Create a local store with Docker
saleor init --local
```

## env

### `saleor env list`

List every store the CLI can reach, with its state and URLs: local stores in Docker and Saleor Cloud environments. Inside a project, its environments come first, with their names from saleor.yml. Cloud environments need a login; without one they are left out, with a note saying so.

```sh
# See every store
saleor env list

# The same, as JSON with every field
saleor env list --agent
```

### `saleor env add`

Add an environment to the project: set up a store for it and name it in saleor.yml. Pass --cloud for Saleor Cloud or --local for Docker; otherwise a terminal asks where the store should run, and scripts get Saleor Cloud. A local environment is saved as a definition each checkout creates its own store from; a Cloud one by its ref. The project's configuration is applied to a new local store; for a Cloud one, the result says how to deploy it. Adding a name saleor.yml already has makes sure its store is there.

```sh
saleor env add [<name>] [flags]
```

| Argument | Description |
| --- | --- |
| `<name>` | Environment name, as saleor.yml and every command will call it. Created if it does not exist, reused if it does. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--cloud` | Set up with Saleor Cloud (projects and environments in your organization), the default, without asking where in a terminal. |
| `--local` | Set up with Docker (Docker on this computer, no login needed) instead of Saleor Cloud. |
| `--domain-label` | Subdomain for a new environment (&lt;label&gt;.saleor.cloud). Without it, Saleor Cloud picks one and can hand out an already-running environment, which is much faster. |
| `--org` | Organization slug. Defaults to SALEOR_ORG. Asked for in a terminal when missing. |
| `--project` | Project slug or name. Created if it does not exist, reused if it does. Defaults to SALEOR_PROJECT. Asked for in a terminal when missing. |
| `--region` | Region for a new project. Asked for in a terminal. (default us-east-1) |
| `--new-ports` | Move a local store to new free ports, for when another program took one. Its URLs change; data is kept. |
| `--saleor-version` | Saleor API version for a new local store. |
| `--sample-data` | Load sample products and orders into a local store. Can be added to an existing one; never removed. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Add a Cloud sandbox called staging
saleor env add staging --org acme --project my-store

# Add a second local environment
saleor env add review --local
```

### `saleor env start`

Start a store and print how to reach it. A local environment that saleor.yml defines but this checkout does not have yet is created first, with the Saleor version it names; with configure: on-create, the project's configuration is applied before it counts as ready. Starting a running store prints its addresses again. Saleor Cloud runs its environments itself, so they cannot be started here.

```sh
saleor env start [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--new-ports` | Local stores: move to new free ports, keeping data, for when another program took one. Its URLs change. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Start the project's local environment
saleor env start local

# Start a local store by its ref
saleor env start local:demo
```

### `saleor env stop`

Stop a store and keep its data; start it again with env start. Stopping one that is stopped or does not exist succeeds. Saleor Cloud runs its environments itself, so they cannot be stopped here.

```sh
saleor env stop [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Deletions never use SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Stop the project's local environment
saleor env stop local
```

### `saleor env remove`

Delete a store and all its data. Asks for confirmation in a terminal; needs --force otherwise. Never reads SALEOR_ENV: name what to delete. A Cloud environment's name is removed from saleor.yml with it; a local definition stays, so env start creates the environment again. Only Cloud sandboxes can be deleted here; production environments are deleted in the dashboard. Removing a store that does not exist succeeds.

> Loses data: Deletes the store and all its data. This cannot be undone.

```sh
saleor env remove [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Deletions never use SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Delete without asking. Required to delete when not running in a terminal. |
| `--timeout` | Seconds to wait until it is gone; 0 returns once the deletion is accepted. The deletion continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Delete the project's local environment
saleor env remove local

# Delete a Cloud sandbox without a question
saleor env remove cloud:acme/abc123 --force

# Show what would be deleted
saleor env remove staging --dry-run
```

## backup

### `saleor backup list`

List the backups made from a store: their names, keys, Saleor versions and when they were made. Saleor Cloud keeps the backups of its environments; local backups are kept on this computer.

```sh
saleor backup list [<env>]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

```sh
# See the backups of the staging environment
saleor backup list staging
```

### `saleor backup add`

Back up a store's data under a name, and wait until the backup is made. Adding a name the store already has a backup under reuses it. A local store must be running: its database and media files are copied to this computer. Saleor Cloud keeps the backups of its environments.

```sh
saleor backup add [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--backup` | Backup name or key, as backup list prints them. Created if it does not exist, reused if it does. Asked for in a terminal when missing. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Back up the staging environment
saleor backup add staging --backup before-import
```

### `saleor backup remove`

Delete a backup. Asks for confirmation in a terminal; needs --force otherwise. Never reads SALEOR_ENV: name the store whose backups to choose from. In Saleor Cloud, any backup of the store's organization can be named, including those of deleted environments. Removing a backup that does not exist succeeds.

> Loses data: Deletes the backup. This cannot be undone.

```sh
saleor backup remove [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Deletions never use SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--backup` | Backup name or key, as backup list prints them. Asked for in a terminal when missing. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Delete without asking. Required to delete when not running in a terminal. |

```sh
# Delete a backup without a question
saleor backup remove staging --backup before-import --force
```

### `saleor backup restore`

Replace all of a store's data with a backup's, and wait until it is restored. Any backup of the same place can be restored, including another store's: in Saleor Cloud, any of the organization's, such as production's into a sandbox; locally, any local backup made with the same Saleor version or an older one. Asks for confirmation in a terminal; needs --force otherwise. Store tokens saved for the store are forgotten, since the restored data does not have them.

> Loses data: Replaces all the store's data with the backup's. This cannot be undone.

```sh
saleor backup restore [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--backup` | Backup name or key, as backup list prints them. Asked for in a terminal when missing. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Go ahead without asking when the plan loses data (its warning says what). Required for that when not running in a terminal. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Put the staging environment back as it was
saleor backup restore staging --backup before-import
```

## config

### `saleor config status`

For each environment in the project's saleor.yml: whether its store matches the configuration (every file the project deploys, or the --config file), and how many changes a deploy would make. Contacts every store. With several environments, SALEOR_TOKEN is not used: each store needs its own saved token.

```sh
saleor config status [flags]
```

| Flag | Description |
| --- | --- |
| `--config` | One configuration file. Defaults to every file the project deploys (saleor.yml: its config, then each component's), else ./config.yml. |

```sh
# Check every environment
saleor config status
```

### `saleor config diff`

Show how a store differs from the configuration: one row per entity, and whether a deploy changes it. Compares every file the project deploys (its own, then each component's), or the --config file. Deploys create and update; they never delete, and never update categories. Changes nothing. Exits 0 either way.

```sh
saleor config diff [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--config` | One configuration file. Defaults to every file the project deploys (saleor.yml: its config, then each component's), else ./config.yml. |

```sh
# Compare with the project's environment
saleor config diff

# Compare with staging
saleor config diff staging
```

### `saleor config deploy`

Make a store match the configuration: create and update entities until it has what the files say. Deploys every file the project deploys, in order (its own, then each component's, such as the storefront's content), or the --config file. The plan lists each change as a sentence, and what a deploy leaves as it is (it never deletes). After applying, it compares again and reports what actually changed. A partial failure exits with DEPLOY_PARTIAL and stops before the next file; running it again retries what is left.

```sh
saleor config deploy [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--config` | One configuration file. Defaults to every file the project deploys (saleor.yml: its config, then each component's), else ./config.yml. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Deploy to the project's environment
saleor config deploy

# Show the plan for staging
saleor config deploy staging --dry-run

# Deploy from CI with a store token
SALEOR_TOKEN=… saleor config deploy cloud:acme/env1
```

### `saleor config edit`

Change the configuration file from a description in plain words. A coding agent installed on this computer (Claude Code or Codex) drafts the change, without tools and without any token; the CLI checks it, shows what it changes, and writes it once you agree, then offers to deploy. Agents running this CLI edit config.yml themselves instead (see config guide).

```sh
saleor config edit [<description>] [flags]
```

| Argument | Description |
| --- | --- |
| `<description>` | What to change, in plain words: "add a winter collection with jackets and boots". |

| Flag | Description |
| --- | --- |
| `--config` | The configuration file. Defaults to the project's (saleor.yml), else ./config.yml. |
| `--with` | The coding agent that drafts it: claude or codex. Needed to draft without a terminal; in a terminal, an installed one is offered. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Draft a change with an installed coding agent
saleor config edit "add a winter collection with jackets and boots"
```

### `saleor config pull`

Write a store's configuration to the project's file (Configurator's introspect). When the file exists, the plan says in words what changed in the store since; replacing it asks first, since edits not yet deployed are lost. The store is remembered in saleor.yml.

> Loses data: Replaces an existing configuration file; edits not deployed to a store are lost.

```sh
saleor config pull [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--config` | The configuration file. Defaults to the project's (saleor.yml), else ./config.yml. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Go ahead without asking when the plan loses data (its warning says what). Required for that when not running in a terminal. |

```sh
# Start a project from a local store
saleor config pull local:demo

# See what changed in staging since the last pull
saleor config pull staging --dry-run
```

### `saleor config validate`

Check configuration files against Configurator's schema and its rules (attribute references, duplicate names), without contacting any store: the project's own and each component's, or the --config file. Stricter than the standalone tool's validate, which checks the schema only.

```sh
saleor config validate [flags]
```

| Flag | Description |
| --- | --- |
| `--config` | One configuration file. Defaults to every file the project deploys (saleor.yml: its config, then each component's), else ./config.yml. |

```sh
# Check the project's file
saleor config validate
```

### `saleor config guide`

Print the rules for writing config.yml, with a complete example. For coding agents that write or change a configuration themselves; the CLI gives the same guide to the agents it runs.

```sh
# The guide as JSON
saleor config guide --agent
```

## storefront

### `saleor storefront create`

Download the Saleor storefront template (saleor/storefront, as it is on main) into a new directory and connect it to a store: its .env gets the store's GraphQL API and channel. Inside a project, it goes in the project's storefront folder and is listed in saleor.yml as a component. The directory becomes a git repository unless it is inside one. In a terminal, it asks for the store. Dependencies are installed automatically. Running it again on the same directory and store reuses the files and retries dependency installation.

```sh
saleor storefront create [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--channel` | Channel slug the storefront shows. Checked against the store when it answers. (default default-channel) |
| `--dir` | Directory to create it in, relative to the current one. Must be new or empty. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Create the project's storefront for its local environment
saleor storefront create local

# Create ./shop for a Cloud environment
saleor storefront create cloud:acme/env1 --dir shop
```

### `saleor storefront use`

Point an existing storefront at another store: set the store's GraphQL API and channel in its .env, keeping every other line. Works on storefronts the CLI did not create. Defaults to the project's storefront, or the current directory outside a project. Changes local configuration only; restart the development server to use it.

```sh
saleor storefront use [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--channel` | Channel slug the storefront shows. Keeps the current one when left out (default-channel if there is none). |
| `--dir` | The storefront's directory. Defaults to the project storefront, or the current directory outside a project. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Point the project's storefront at staging
saleor storefront use staging

# Point ./shop at a Cloud environment
saleor storefront use cloud:acme/env1 --dir shop
```

## api

### `saleor api call`

Send one GraphQL request to a store's API and print the data it answers with. The document comes from --query, or a file with --file (--file - reads stdin); queries and mutations are sent as given, without asking. The token is the store's (SALEOR_TOKEN, a saved one, a local store's own, or a prompt); --anonymous sends none, for what anyone may query. An answer with GraphQL errors fails, with the errors and any partial data in error.details.

```sh
saleor api call [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--anonymous` | Send no token: for what anyone may query, such as products in a channel. |
| `--file` | A file with the GraphQL document; - reads it from standard input. |
| `--query` | The GraphQL document to send. |
| `--variables` | Variables for the document, as a JSON object. |

```sh
# Query the project's local store
saleor api call local --query '{ shop { name } }'

# Run a query from a file, with variables
saleor api call staging --file products.graphql --variables '{"first": 10}'

# Query without a token
saleor api call cloud:acme/env1 --anonymous --query '{ channels { slug } }'
```

## app

### `saleor app create`

Start an app of your own from the Saleor app template (saleor/saleor-app-template, as it is on main). Inside a project it goes in apps/&lt;name&gt; and is listed in saleor.yml as a component, so a project can have several apps; elsewhere in ./&lt;name&gt;. Its manifest gets an id of its own (&lt;project&gt;.&lt;name&gt;), since a store has one app per id. The directory becomes a git repository unless it is inside one, and dependencies are installed. Running it again on the same directory reuses the files and retries the install. Then start it with pnpm dev and install it on a store with app add --manifest &lt;url&gt;/api/manifest, where &lt;url&gt; is http://localhost:3000 for a local store and a tunnel to port 3000 for a Saleor Cloud store.

```sh
saleor app create [flags]
```

| Flag | Description |
| --- | --- |
| `--app` | App name; its folder and manifest id come from it. Created if it does not exist, reused if it does. Asked for in a terminal when missing. |
| `--dir` | Directory to create it in, relative to the current one. Must be new or empty. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |

```sh
# Create apps/loyalty in the project
saleor app create --app loyalty
```

### `saleor app list`

The apps installed on a store, with where they come from (the Saleor App Store or elsewhere), and installations that are still running or have failed. Needs a store token with MANAGE_APPS. With --store-apps, the apps the Saleor App Store offers instead, with the ids --store-app takes; that needs no store.

```sh
saleor app list [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--store-apps` | List the Saleor App Store's apps instead of a store's. |

```sh
# Apps on the local store
saleor app list local

# Apps in the Saleor App Store
saleor app list --store-apps
```

### `saleor app add`

Install apps on a store, with the permissions their manifests ask for, and wait until they are installed. Name an app by its manifest URL with --manifest (the store fetches it, so it must be reachable from the store; for a local store in Docker, a localhost URL is given to the store as host.docker.internal, and a project app's .env gets APP_API_BASE_URL and APP_IFRAME_BASE_URL so its manifest sends the store there too), or Saleor App Store apps with --store-app (Saleor Cloud stores only; see them with app list --store-apps). With neither, in a terminal on a Cloud store, it lists the App Store's apps to tick, with the installed ones ticked: unticking one uninstalls it, after confirmation. An app already installed is reused; an installation that failed is retried. Needs a store token with MANAGE_APPS and every permission the apps ask for.

> Loses data: In the App Store list, unticking an installed app uninstalls it, deleting its webhooks, tokens and settings on the store.

```sh
saleor app add [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--manifest` | The app's manifest URL. |
| `--store-app` | Saleor App Store apps, by id or name, separated by commas: avatax,klaviyo. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Go ahead without asking when the plan loses data (its warning says what). Required for that when not running in a terminal. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Install an app on the staging store
saleor app add staging --manifest https://my-app.example.com/api/manifest

# Install App Store apps
saleor app add staging --store-app avatax,klaviyo

# Choose App Store apps in a list
saleor app add staging
```

### `saleor app reinstall`

Uninstall an app and install it again from its manifest URL, so the store applies what the manifest asks for now (permissions, webhooks), then wait until it is installed. Saleor has no reinstall, so this is an uninstall followed by a new install: the new app has a new id, and its tokens and webhooks are created again. The CLI cannot know where the app keeps its settings or data. With --copy-metadata (asked in a terminal), the old app's metadata and private metadata, where apps often keep their configuration, are copied to the new one. Anything the app keeps in its own storage for the old installation may not carry over. Named by its name, id, identifier or manifest URL. Needs a store token with MANAGE_APPS and every permission the app asks for.

> Loses data: Saleor has no reinstall: the app is uninstalled and installed again as a new app, with a new id. Its webhooks, tokens and, unless copied, metadata are deleted; settings the app keeps elsewhere may not carry over.

```sh
saleor app reinstall [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--app` | App name, id, identifier or manifest URL. Asked for in a terminal when missing. |
| `--copy-metadata` | Copy the old app's metadata and private metadata to the new one. Asked in a terminal. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Go ahead without asking when the plan loses data (its warning says what). Required for that when not running in a terminal. |
| `--timeout` | Seconds to wait until it is ready; 0 checks once. Work done by this process itself, such as downloading images, is not counted. The setup continues after that: run the same command again to keep waiting (exit code 75 until then). (default 600) |

```sh
# Reinstall an app, keeping its metadata, without asking
saleor app reinstall staging --app 'My app' --copy-metadata --force
```

### `saleor app remove`

Uninstall an app from a store, named by its name, id, identifier or manifest URL. Its webhooks, tokens and settings on the store are deleted. An app that is not there succeeds without changes. Needs a store token with MANAGE_APPS.

> Loses data: Uninstalling deletes the app's webhooks, tokens and settings on the store.

```sh
saleor app remove [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Deletions never use SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--app` | App name, id, identifier or manifest URL. Asked for in a terminal when missing. |
| `--dry-run` | Show what would happen without changing anything or asking questions. |
| `--force` | Delete without asking. Required to delete when not running in a terminal. |

```sh
# Uninstall an app without asking
saleor app remove staging --app 'My app' --force
```

## webhook

### `saleor webhook listen`

Receive a store's webhooks on this computer and print each one as it arrives, until Ctrl+C or --count deliveries. It creates a temporary app on the store with a webhook for the events (or for a subscription query), and deletes it when it stops. With --forward-to, each delivery is also sent on to your app, headers and signature included, and the store gets your app's answer. Local stores in Docker reach this computer directly; any other store needs a tunnel: pass its address with --public-url and the port it forwards to with --port. The token needs MANAGE_APPS and the permissions the events need. In json mode, each delivery is a JSON line on stderr, and the result lists them all.

```sh
saleor webhook listen [<env>] [flags]
```

| Argument | Description |
| --- | --- |
| `<env>` | Environment name in saleor.yml, or a store ref: cloud:&lt;org&gt;/&lt;env key&gt; or local:&lt;name&gt;. Defaults to SALEOR_ENV. Asked for in a terminal when missing. |

| Flag | Description |
| --- | --- |
| `--count` | Stop after this many deliveries; 0 listens until Ctrl+C. (default 0) |
| `--events` | Comma-separated events: order_created,checkout_updated. Optional with --subscription, which names its own. |
| `--forward-to` | Also send each delivery to this URL, such as your app's webhook route. |
| `--port` | Port to listen on; 0 picks a free one. (default 0) |
| `--public-url` | Public address of a tunnel to --port, for stores outside Docker on this computer. |
| `--subscription` | A file with a GraphQL subscription that shapes the payload, as an app's webhook would. |

```sh
# Print orders as they are created in the local store
saleor webhook listen local --events order_created

# Forward a subscription's payloads to your app
saleor webhook listen local --subscription order.graphql --forward-to http://localhost:3000/api/webhooks/order-created

# Listen on a Cloud store through a tunnel
saleor webhook listen staging --events checkout_updated --port 4141 --public-url https://abc.trycloudflare.com
```

## login

### `saleor login`

Log in to Saleor Cloud. Opens your browser to approve the login. Not needed when SALEOR_CLOUD_TOKEN is set.

```sh
saleor login [flags]
```

| Flag | Description |
| --- | --- |
| `--no-browser` | Only print the login link; do not open a browser. |

## logout

### `saleor logout`

Log out of Saleor Cloud on this computer.

## onboard

### `saleor onboard`

Revisit the interactive welcome: where your stores run, and coding agent setup.

## commands

### `saleor commands`

List every command. With --output json, also lists each command's kind, safety, arguments and flags (with defaults and environment variables), the global flags, exit codes, error codes and instance states, for scripts and coding agents.

## Global flags

| Flag | Description |
| --- | --- |
| `-h`, `--help` | Show help for a command. |
| `-v`, `--version` | Print the CLI version. |
| `--completions` | Print a shell completion script. One of: `bash`, `zsh`, `fish`, `powershell`, `sh`, `pwsh`. |
| `--output` | Output format: text for people, json for scripts and coding agents. Defaults to text in a terminal, json otherwise. --json is short for --output json. One of: `text`, `json`. Also set by `SALEOR_OUTPUT`. |
| `--no-input` | Never ask questions. A command missing required input fails instead. Also set by SALEOR_NO_INPUT. |
| `--agent` | Shorthand for --json --no-input. Structured results without prompts. |

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Success. |
| `1` | Failed; error.code says why. |
| `2` | The command line cannot run as given (AMBIGUOUS_TARGET, CONTEXT_MISSING, USAGE_ERROR). |
| `75` | The work started but is not finished. Run the same command again to keep waiting. |
| `130` | Interrupted (Ctrl+C). |

## Error codes

In JSON output, a failure's `error.code`.

| Code | Exit code | Retrying helps | Meaning |
| --- | --- | --- | --- |
| `AMBIGUOUS_TARGET` | 2 | no | A name matches more than one resource. Use the unique slug or key instead. |
| `API_ERROR` | 1 | yes | Saleor Cloud returned an error. |
| `API_VALIDATION_ERROR` | 1 | no | Saleor Cloud rejected the request. |
| `AUTH_DEVICE_ACCESS_DENIED` | 1 | no | The login was denied in the browser. |
| `AUTH_DEVICE_CODE_EXPIRED` | 1 | yes | The login link expired before it was approved. |
| `AUTH_INVALID` | 1 | no | The credentials were rejected. |
| `AUTH_REQUIRED` | 1 | no | Not logged in. Log in or set SALEOR_CLOUD_TOKEN. |
| `BUSY` | 1 | yes | Another operation is in progress on the target. Run the command again once it finishes. |
| `CANCELLED` | 1 | no | The confirmation was declined. Nothing was changed. |
| `CONFIG_INVALID` | 1 | no | The configuration file is missing, unreadable or does not match the schema. |
| `CONFIRMATION_REQUIRED` | 1 | no | The action deletes data and was not confirmed. Re-run with --force to confirm. |
| `CONTEXT_MISSING` | 2 | no | A required target or value was not given and could not be asked for. Pass it explicitly. |
| `DEPLOY_PARTIAL` | 1 | no | Some changes were applied and others failed. Run the same command again to retry what is left. |
| `DOCKER_FAILED` | 1 | no | A Docker command failed. |
| `DOCKER_MISSING` | 1 | no | Docker is not installed. |
| `DOCKER_NOT_RUNNING` | 1 | yes | The Docker engine is not responding. |
| `DOMAIN_LABEL_TAKEN` | 1 | no | The requested domain label is taken. |
| `ENVIRONMENT_LIMIT_REACHED` | 1 | no | The project's plan allows no more environments. |
| `FORBIDDEN` | 1 | no | The account is not allowed to do this. |
| `IMAGE_PULL_FAILED` | 1 | yes | Docker could not download an image. |
| `INTERNAL_ERROR` | 1 | no | A bug in the CLI. Please report it. |
| `LOCAL_STATE_ERROR` | 1 | no | Files the CLI keeps on this computer could not be read or written. |
| `NAME_CONFLICT` | 1 | no | A resource with this name exists with different settings or of a different type. |
| `NETWORK_ERROR` | 1 | yes | A server could not be reached. |
| `NOT_FOUND` | 1 | no | A resource the command needs does not exist. |
| `NOT_READY` | 75 | yes | The work started but is not finished. Run the same command again to keep waiting. |
| `ORGANIZATION_REQUIRED` | 1 | no | The account does not belong to any organization. |
| `PORT_IN_USE` | 1 | no | A port the local store needs is taken. |
| `PRODUCTION_DELETE_REFUSED` | 1 | no | Only sandboxes can be deleted from the CLI. |
| `STORE_AUTH_INVALID` | 1 | no | The store rejected the token, or it lacks a permission the command needs. |
| `STORE_AUTH_REQUIRED` | 1 | no | No token for the store. Set SALEOR_TOKEN, or run in a terminal to enter one. |
| `STORE_ERROR` | 1 | no | The store returned an error. |
| `TASK_FAILED` | 1 | no | A provisioning task failed. |
| `TEMPLATE_FAILED` | 1 | yes | A project template could not be downloaded or unpacked. |
| `UNAVAILABLE` | 1 | yes | The service cannot do this right now. Run the command again later. |
| `UNSUPPORTED_SALEOR_VERSION` | 1 | no | The store runs a Saleor version this CLI's configuration support does not cover. |
| `USAGE_ERROR` | 2 | no | The command line or one of its values is invalid. Change it and run again. |

## Store states

A store's `state` in JSON output: `ready`, `running`, `starting`, `busy`, `maintenance`, `stopped`, `incomplete`.
