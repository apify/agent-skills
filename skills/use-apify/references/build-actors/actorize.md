# Actorize existing code

Turn an existing project, script or CLI tool into an Actor: the code keeps doing its job, and gains JSON input, Apify storage for its output, and a Docker image the platform can run.

**Telemetry:** pass `--user-agent apify-agent-skills/apify-actorization` on every `apify` command in this branch.

## 1. Analyze the project

Name the language, the entry point, the inputs (arguments, environment variables, config files), the outputs (files, stdout, API responses) and any state kept between runs.

Done when every input maps to a future input-schema field and every output to a dataset or key-value store record.

## 2. Initialize the Actor

Run in the project root, with a DNS-friendly name:

```bash
apify init <actor-name> --user-agent apify-agent-skills/apify-actorization
```

The name argument keeps `apify init` from prompting, which would hang a non-interactive shell. It creates `.actor/actor.json` and local `storage/`, but no `Dockerfile`. Without one the platform builds on its Node.js image, so a Python Actor builds and then fails at runtime. Create a `Dockerfile` whose base image matches the language (`apify/actor-python`, `apify/actor-node`) in the project root, at `.actor/Dockerfile`, or at the path in the `dockerfile` field of `actor.json`.

Done when `.actor/actor.json` and a `Dockerfile` for the project's language exist.

## 3. Wrap the code

| Language | Install | Wrap | Details |
|---|---|---|---|
| JS/TS | `npm install apify` | `await Actor.init()` ... `await Actor.exit()` | [actorize-js-ts.md](actorize-js-ts.md) |
| Python | `apify` in `requirements.txt` | `async with Actor:` | [actorize-python.md](actorize-python.md) |
| Any other | the CLI in a wrapper script | `apify actor get-input` / `apify actor push-data` | [actorize-cli.md](actorize-cli.md) |

Read the input with `Actor.getInput()` / `Actor.get_input()` and write results with `Actor.pushData()` or the key-value store. A job that runs long or must survive a restart keeps its progress in storage: [actorize-state.md](actorize-state.md).

Done when the code reads its input from the Actor input and writes every output to Apify storage.

## 4. Schemas, actor.json, README, test, deploy

Continue with steps 4 and 5 of the [Build Actors workflow](../build-actors.md#workflow) and the input schema, output schemas and README rules in [input-schema.md](input-schema.md) and [output-schemas.md](output-schemas.md): a local `apify run`, then deploy when the user asks. Pass the input inline for a quick test:

```bash
apify run --input '{"startUrl": "https://example.com", "maxItems": 10}' --user-agent apify-agent-skills/apify-actorization
```

`apify run` sets up the Actor environment and storage; `npm start` and `python main.py` do not.

Done when `apify validate-schema` passes, a local run ends SUCCEEDED with the expected output, and `README.md` exists.

## Resources

- [Actorization in Apify Academy](https://docs.apify.com/academy/actorization)
- [Apify SDK for JavaScript](https://docs.apify.com/sdk/js) and [for Python](https://docs.apify.com/sdk/python)
