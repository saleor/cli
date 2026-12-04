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
- [CLI reference](docs/reference.md): output, exit codes, environment variables, local stores

## Development

```sh
pnpm install
pnpm saleor        # run from source
pnpm check         # lint, types, unit tests
pnpm test:e2e      # the built CLI against mock Cloud and Saleor servers
```

See [testing](docs/testing.md) and [how the CLI uses Effect](docs/effect.md).
