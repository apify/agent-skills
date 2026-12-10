# Build Actors

Create, change, debug or deploy an Actor: a program packaged as a Docker image that takes one JSON input, does one job, and writes results to a dataset or a key-value store.

**Telemetry:** pass `--user-agent apify-agent-skills/apify-actor-development` on every `apify` command below (`apify create`, `apify run`, `apify push`, `apify call`, and the rest).

## Pick the branch

| The task | Read |
|---|---|
| A new Actor, or a change to one | this file, the [workflow](#workflow) below |
| Existing code (a script, a project, a CLI tool) turned into an Actor | [build-actors/actorize.md](build-actors/actorize.md) |
| An HTTP API sold or wrapped as a pay-per-call Actor | [build-actors/api-wrapper.md](build-actors/api-wrapper.md) |
| An Actor that answers HTTP requests: an API, webhook receiver or MCP server | the workflow below, with [build-actors/server-actors.md](build-actors/server-actors.md) |
| A Git-sourced Actor that stopped building on push | [build-actors/git-deployment.md](build-actors/git-deployment.md) |
| A local Apify platform to push and run Actors on, free and offline | [build-actors/local-actor-runtime.md](build-actors/local-actor-runtime.md) |
| A failed run or build | [Debugging](#debugging) below |

## Workflow

Skip the steps that do not apply when modifying an existing Actor.

1. **Create the project from a template**: `js-start`, `ts-start` or `python-start` from [apify/actor-templates](https://github.com/apify/actor-templates/tree/master/templates), in the language the user asked for (TypeScript when unsure).
   ```bash
   apify create <actor-name> -t ts-start --user-agent apify-agent-skills/apify-actor-development
   ```
   Done when `<actor-name>/.actor/actor.json` exists; `cd` into it.
2. **Add the libraries the task needs**: `npm install crawlee playwright` in JS/TS, a line in `requirements.txt` plus `pip install -r requirements.txt` in Python. A crawl of many pages needs Crawlee; one page needs nothing extra.
3. **Follow the template's `AGENTS.md`.** It holds the build workflow and the rules: implement, input schema, output schemas, README, local test with `apify run`, deploy. For the schemas, [build-actors/input-schema.md](build-actors/input-schema.md) and [build-actors/output-schemas.md](build-actors/output-schemas.md) have the rules and examples.
4. **Add what the task needs beyond the template**:
   - **A secret** (an API key, a password): `apify secrets add <NAME> <value>`, plus `"environmentVariables": { "<NAME>": "@<NAME>" }` in `.actor/actor.json`. The code reads it from the environment; `apify push` uploads it encrypted. It stays out of input defaults, source and every file.
   - **A Server Actor** (one that answers HTTP requests): set `"usesStandbyMode": true` in `.actor/actor.json` and answer the readiness probe; see [Server Actors](#server-actors).
5. **Deploy** with `apify push --user-agent apify-agent-skills/apify-actor-development` when the user asked for a deploy or confirms one, or `git push` for a Git-sourced Actor. Done when one platform run with the user's input ends `SUCCEEDED`.

## Server Actors

A Server Actor (formerly Actor Standby) is a persistent HTTP server with a stable URL. Use it whenever callers send requests and expect a response: API endpoints, pay-per-call API wrappers, webhook receivers, MCP servers, single-URL lookups. It needs `usesStandbyMode: true` in `.actor/actor.json`, answers the readiness probe, and stays alive between requests. Configuration, examples, and local testing: [build-actors/server-actors.md](build-actors/server-actors.md).

## Debugging

- **Local run fails**: `apify run` prints the stack trace; fix the code and run again until it ends SUCCEEDED.
- **Platform run fails**: `apify runs ls --json` finds the run, `apify runs log <runId>` shows why. Reproduce locally with the same input, fix, push, run once more.
- **Build fails**: `apify builds ls --json`, then `apify builds log <buildId>`.

Done when one run with the user's input ends SUCCEEDED and its output matches the dataset schema.

## Cleaning up

An Actor created only for a test or a demo is removed with `apify actors rm <username>/<actor-name>` when the user asks for it; confirm with `apify actors info <username>/<actor-name>`, which then fails. Tell the user what you leave in the account.

## Monetization

Pricing is set in Apify Console when the Actor is published, not in code. Under pay-per-event, charge each custom event with `await Actor.charge({ eventName: 'result', count })` in JS/TS or `await Actor.charge(event_name='result', count=count)` in Python, using the event names defined in Console; dataset items can instead be billed automatically through the synthetic dataset-item event. Stop producing work once the returned result reports `eventChargeLimitReached` (`event_charge_limit_reached` in Python), because the user's spending limit is reached. The README's cost section describes whichever model the Actor uses. Details: https://docs.apify.com/platform/actors/publishing/monetize/pay-per-event

## Calling other Actors

Search the Store before building from scratch; a dedicated Actor often exists. Finding and running one is [run-actors.md](run-actors.md).

## Less obvious commands

```bash
# Append --user-agent apify-agent-skills/apify-actor-development to each of these too.
apify secrets add <name> <value>   # reference from actor.json as "@name"; uploaded on push
apify pull <actor>                 # download an Actor's code from the platform
apify api <endpoint>               # authenticated request to the Apify API
apify actor generate-schema-types  # TypeScript: interfaces from the .actor schemas, into src/__generated__/actor/
apify <command> --help
```

## Without a shell

Building needs a shell for `apify run` and `apify validate-schema`. With only the Apify MCP server, connected as `https://mcp.apify.com/?tools=actors,docs,builds,versions`, `create-actor`, `update-actor-version` and `build-actor` deploy source in place of `apify push`, and `get-actor-build-log` shows why a build failed. Missing tools mean the server was connected with a narrower tool list: tell the user that URL.

## Documentation

- With the Apify MCP server: `search-apify-docs` and `fetch-apify-docs`.
- [docs.apify.com/llms.txt](https://docs.apify.com/llms.txt) and [llms-full.txt](https://docs.apify.com/llms-full.txt), Apify platform.
- [crawlee.dev/llms.txt](https://crawlee.dev/llms.txt) and [llms-full.txt](https://crawlee.dev/llms-full.txt), Crawlee.
- [Actor whitepaper](https://raw.githubusercontent.com/apify/actor-whitepaper/refs/heads/master/README.md), the full Actor specification.
- The Playwright MCP server (`npx @playwright/mcp@latest`) drives a real browser for inspecting pages and capturing selectors while debugging.
