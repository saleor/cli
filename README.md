<div align="center">
  <img width="150" alt="Saleor CLI" src="https://user-images.githubusercontent.com/200613/221163557-797cf981-3c65-4a0b-afd3-304b6d7ac537.png">
  <h1>Saleor CLI</h1>
  <p>Create, configure and run Saleor stores from your terminal, or let your coding agent do it.</p>
</div>

The Saleor CLI sets up a whole Saleor project: the store, in Saleor Cloud or locally in Docker, its configuration, a storefront and your own apps. `saleor init` takes you from an empty folder to a running store with a connected storefront.

## What's new in 2.0

2.0 is a rewrite. 1.x managed Saleor Cloud resources one command at a time; 2.0 manages a project, and works as well for coding agents as for people.

- **Local stores.** Run Saleor in Docker on your computer with `saleor env start`.
- **Configuration as code.** `config pull` writes a store's configuration to `config.yml`. `config diff` shows how a store differs from it, and `config deploy` makes the store match, listing each change as a sentence first.
- **One project file.** `saleor.yml` names your stores and lists the storefront and apps, so commands take a store by name: `saleor config deploy staging`.
- **Built for coding agents.** `--agent` gives JSON results without questions, with documented exit and error codes. Inside a coding agent, the CLI stops asking questions on its own. The welcome installs Saleor skills in your coding agent, and `init` writes an `AGENTS.md` for the project.
- **Webhooks on your computer.** `webhook listen` prints a store's webhooks as they arrive and can forward them to your app.

Coming from 1.x? Log in again, and see the [docs](https://docs.saleor.io/cli) for which commands changed.

## Install

Requires Node.js 22.18 or newer.

```sh
npm i -g @saleor/cli
saleor
```

`saleor` shows a short welcome the first time, and a menu of commands after that. `saleor init` creates a store. Add `--help` to any command.

In scripts, pass `--agent` and set `SALEOR_CLOUD_TOKEN` for Cloud access without a browser login. `saleor commands --agent` lists every command.

## Resources

- [Saleor CLI on docs.saleor.io](https://docs.saleor.io/cli)
- [Command reference](docs/commands.md): every command, flag, exit code and error code, generated from the CLI
- [Development](DEVELOPMENT.md): building, testing and releasing the CLI
