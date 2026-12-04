# Saleor CLI

Create and run Saleor stores in Saleor Cloud or locally with Docker, and connect storefronts, apps and configuration to them.

## Install

Requires Node.js 22.18 or newer.

```sh
npm i -g @saleor/cli
saleor
```

`saleor` shows a short welcome the first time, and a menu of commands after that. `saleor init` creates a store. Add `--help` to any command.

## Scripts and coding agents

Pass `--agent` for JSON output without prompts, and list every command with `saleor commands --agent`. Set `SALEOR_CLOUD_TOKEN` for Cloud access without a browser login.

## Documentation

- [Saleor CLI on docs.saleor.io](https://docs.saleor.io/cli), including moving from 1.x
- [Command reference](docs/commands.md): every command, flag, exit code and error code, generated from the CLI

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md).
