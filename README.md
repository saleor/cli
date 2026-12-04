<div align="center">
  <img width="150" alt="Saleor CLI" src="https://user-images.githubusercontent.com/200613/221163557-797cf981-3c65-4a0b-afd3-304b6d7ac537.png">
  <h1>Saleor CLI</h1>
  <p>Create, configure, and run Saleor stores from your terminal.</p>
</div>

Saleor CLI takes you from an empty folder to a running Saleor project. Create stores in Saleor Cloud or locally with Docker, manage store configuration as code, and connect storefronts and apps.

## Getting started

Requires Node.js 22.18 or newer.

```sh
npm i -g @saleor/cli
saleor
```

Running `saleor` walks you through a short welcome the first time, and opens an interactive menu after that. Jump straight into a new project with `saleor init`, or add `--help` to any command.

## What you can do

- **Bootstrap a full project.** `saleor init` creates a store, sets up `saleor.yml` and `config.yml` (from a description, prompts, or another store), and can scaffold a storefront and apps.
- **Run stores locally or in Saleor Cloud.** Spin up local Docker stores alongside Saleor Cloud environments and target any of them by name (`env`).
- **Keep store configuration as code.** Pull a store's setup into `config.yml`, inspect diffs, and deploy changes across environments (`config`).
- **Build storefronts and apps.** Scaffold a storefront or custom app, switch which store your storefront points to, and install apps from manifest URLs or the Saleor App Store (`storefront`, `app`).
- **Debug webhooks locally.** Stream a store's webhooks straight to your terminal and forward them to your local app (`webhook listen`).
- **Query the API and manage backups.** Run GraphQL requests against any store (`api call`), and back up or restore both local and Cloud stores (`backup`).
- **Work with scripts and coding agents.** Pass `--agent` for JSON output without prompts (prompts also turn off automatically inside coding agents), set `SALEOR_CLOUD_TOKEN` to skip browser login, install Saleor skills during setup, and get an `AGENTS.md` in new projects.

## Resources

- [Documentation](https://docs.saleor.io/cli): guides, workflows, and moving from 1.x
- [Command reference](docs/commands.md): every command, flag, exit code, and error code
- [Development](docs/development.md): building, testing, and contributing to the CLI
