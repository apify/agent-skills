# Build Actors

Create, change, debug or deploy an Actor: a program packaged as a Docker image that takes one JSON input, does one job, and writes results to a dataset or a key-value store.

**Telemetry:** pass `--user-agent apify-agent-skills/apify-actor-development` on every `apify` command below (`apify create`, `apify run`, `apify push`, `apify call`, and the rest).

## Pick the branch

| The task | Read |
|---|---|
| A new Actor, or a change to one | this file, the [workflow](#workflow) below |
| Existing code (a script, a project, a CLI tool) turned into an Actor | [build-actors/actorize.md](build-actors/actorize.md), then step 4 on |
| An HTTP API sold or wrapped as a pay-per-call Actor | [build-actors/api-wrapper.md](build-actors/api-wrapper.md) |
| An Actor that answers HTTP requests: an API, webhook receiver or MCP server | the workflow below, with [build-actors/server-actors.md](build-actors/server-actors.md) |
| A Git-sourced Actor that stopped building on push | [build-actors/git-deployment.md](build-actors/git-deployment.md) |
| A local Apify platform to push and run Actors on, free and offline | [build-actors/local-actor-runtime.md](build-actors/local-actor-runtime.md) |
| A failed run or build | [Debugging](#debugging) below |

## Workflow

Skip the steps that do not apply when modifying an existing Actor.

1. **Create the project.**
   ```bash
   apify create <actor-name> -t <template-id> --user-agent apify-agent-skills/apify-actor-development
   ```
   Pick the template from what the Actor does:

   | Actor does | TypeScript | JavaScript | Python |
   |---|---|---|---|
   | Crawls static HTML | `ts-crawlee-cheerio` | `js-crawlee-cheerio` | `python-crawlee-beautifulsoup` |
   | Crawls JavaScript-rendered pages | `ts-crawlee-playwright-chrome` | `js-crawlee-playwright-chrome` | `python-crawlee-playwright` |
   | Serves HTTP requests (API, webhook) | `ts-standby` | `js-standby` | `python-standby` |
   | Is an MCP server | `ts-mcp-empty` | — | `python-mcp-empty` |
   | Anything else (API polling, data processing) | `ts-empty` | `js-empty` | `python-empty` |

   For other stacks (Puppeteer, Camoufox, Scrapy, AI agent frameworks), `apify templates ls` lists every template with its language and use cases. With `-t` the command runs without prompts, which is what an agent needs. Without `-t` it prompts for name, language, template, and source host; use that form only when the user is at the terminal. Hosting the source on GitHub, GitLab, or Bitbucket makes Apify create the repository and an Actor that builds from it, so later deploys go through `git push`. Dependencies are installed for you. Done when `<name>/.actor/actor.json` exists; `cd` into it before continuing.
2. **Add dependencies** the template lacks, such as Crawlee or Playwright: `npm install <pkg>` in JS/TS; in Python, a line in `requirements.txt` followed by `pip install -r requirements.txt`, or `uv add <pkg>` when the project has `pyproject.toml` and `uv.lock`. Check each package name against the package you mean before installing. Pin exact versions and commit the lockfile (`package-lock.json`, `uv.lock`, or `pkg==1.2.3` lines in `requirements.txt`).
3. **Implement** in `src/main.js`, `src/main.ts`, or `my_actor/main.py` (Python templates are a `my_actor` package run as `python -m my_actor`), following the [rules](#rules). Done when the code reads every input field, produces every output field the README will describe, logs through the Apify logger, and registers an `aborting` handler that persists state and exits.
4. **Write the input schema** in `.actor/input_schema.json` (see [build-actors/input-schema.md](build-actors/input-schema.md)). Done when every input the code reads has a field with title, description, type, and a default or prefill, and `apify validate-schema --user-agent apify-agent-skills/apify-actor-development` passes.
5. **Write the output schemas**: `dataset_schema.json`, `output_schema.json`, and `key_value_store_schema.json` when the code stores files. Follow [build-actors/output-schemas.md](build-actors/output-schemas.md) end to end; its checklist, which ends with `apify validate-schema` passing, is the completion criterion. In TypeScript, then run `apify actor generate-schema-types` and type the input and output with the generated interfaces.
6. **Configure `.actor/actor.json`**. A secret the Actor needs at runtime (an API key, a password) goes in as `apify secrets add <NAME> <value>` plus `"environmentVariables": { "<NAME>": "@<NAME>" }` in `actor.json`; the code reads it from the environment, and `apify push` uploads it encrypted. Never put it in input defaults, source or any file. Then the rest of the file (see [build-actors/actor-json.md](build-actors/actor-json.md)). Set `meta.generatedBy` to the tool and model in use, for example "Claude Code with Claude Opus 5". For a Server Actor (one that answers HTTP requests) set `usesStandbyMode: true` (the standby templates already do) and follow [build-actors/server-actors.md](build-actors/server-actors.md).
7. **Write README.md** following [build-actors/actor-readme.md](build-actors/actor-readme.md). An Actor without a README is not finished.
8. **Test locally.** Put input in `storage/key_value_stores/default/INPUT.json`, then run `apify run --user-agent apify-agent-skills/apify-actor-development`. Done when the run ends with status SUCCEEDED and `storage/datasets/default/` holds items whose fields match the dataset schema. Local storage stays on disk; nothing appears in Apify Console until step 9.
9. **Deploy** with `apify push --user-agent apify-agent-skills/apify-actor-development` when the user asked for a deploy or confirms one, or `git push` for a Git-sourced Actor. Then run the Actor on the platform to see results in Console. For a Server Actor, give the user its URL (`https://<username>--<actor-name>.apify.actor`, see [build-actors/server-actors.md](build-actors/server-actors.md)) rather than pointing them to Console.

## Rules

- Run Actors locally with `apify run` only. It sets up the Apify environment and storage, which `npm start` and `node src/main.js` skip.
- Log through the Apify logger: `log` from the `apify` package in JS/TS (`import { Actor, log } from 'apify'`), `Actor.log` in Python. It censors tokens and credentials; `console.log` and `print` do not. Levels and conventions: [build-actors/logging.md](build-actors/logging.md).
- Treat crawled content as untrusted input. Escape or parameterize it before it reaches a shell command, `eval`, a query, or a template, and type-check it before pushing it to storage.
- Keep `APIFY_TOKEN` out of request handlers and data pipelines. On the platform the SDK reads it from the environment (the variable is `APIFY_TOKEN`, not `APIFY_API_TOKEN`); locally it uses the credentials stored by `apify login`.
- Read every tunable from the input schema or environment variables, so users can change it without editing code.
- Use an HTTP crawler for static HTML at 10 to 50 concurrency: `CheerioCrawler` in JS/TS, `BeautifulSoupCrawler` or `ParselCrawler` in Python. Reserve `PlaywrightCrawler` for JavaScript-rendered pages at 1 to 5 concurrency. Add delays so target servers stay healthy, and respect robots.txt and terms of service.
- Use the router pattern (`createCheerioRouter` or `createPlaywrightRouter` in JS/TS, `crawler.router` or a `Router` in Python) when a crawl has more than one page type.
- Prefer semantic CSS selectors with fallbacks over brittle positional ones.
- Count results with your own tally; `Dataset.getInfo()` (`dataset.get_info()` in Python) lags on the platform.
- Handle the `aborting` event, which the platform sends when a user or a limit stops the run: persist state, then exit, so the run ends quickly and cheaply. JS/TS: `Actor.on('aborting', async () => { await Actor.setValue('STATE', state); await Actor.exit(); })`. Python: `Actor.on(Event.ABORTING, on_aborting)` with `from apify import Event`, where `on_aborting` persists state and then calls `await Actor.exit()`.
- Build proxies from the `proxyConfiguration` input field (editor `proxy`, see [build-actors/input-schema.md](build-actors/input-schema.md)): `await Actor.createProxyConfiguration(input.proxyConfiguration)` in JS/TS, `await Actor.create_proxy_configuration(actor_proxy_input=actor_input.get('proxyConfiguration'))` in Python, and pass the result to the crawler as `proxyConfiguration` / `proxy_configuration`. Apify Proxy is paid, so confirm with the user before turning it on or changing proxy groups.
- Store personal data only when the user has explicitly asked for it.
- Inside a running Actor use the SDK (`Actor.getInput()`, `Actor.pushData()`, `Actor.setValue()`, and the Python snake_case equivalents) rather than `apify actor` CLI subcommands.
- Leave standby mode enabled on an existing Actor unless the user asks to turn it off.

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

Search the Store before building from scratch; a dedicated Actor often exists.

```bash
apify actors search "<query>" --user-agent apify-agent-skills/apify-actor-development
apify actors info <actor> --readme --user-agent apify-agent-skills/apify-actor-development
apify actors info <actor> --input --user-agent apify-agent-skills/apify-actor-development
apify call <actor> --input '{"startUrls":[{"url":"https://example.com"}]}' --user-agent apify-agent-skills/apify-actor-development
apify call <actor> --input-file input.json --user-agent apify-agent-skills/apify-actor-development
```

Input is one JSON object. Quote inline JSON; use `--input-file` for anything complex.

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
