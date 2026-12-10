# Integrate Actors

Put Apify inside another product: connect an AI agent or MCP client to Apify, call Actors from an app, or build an official Apify integration.

## Connect an MCP client to Apify

When the user only wants their own agent or editor to reach Apify tools, register the hosted Apify MCP server, `https://mcp.apify.com`, in the client's config. For Claude Code, a project-scoped `.mcp.json` in the project root:

```json
{
    "mcpServers": {
        "apify": {
            "type": "http",
            "url": "https://mcp.apify.com",
            "headers": { "Authorization": "Bearer ${APIFY_TOKEN}" }
        }
    }
}
```

Claude Code expands `${APIFY_TOKEN}` from the environment when it starts, so the token never lands in the file. Write the file directly rather than through `claude mcp add --header`, where the shell would expand the variable into the config. Leave out `headers` to sign in through the browser (OAuth) on first use instead. Other clients take the same server entry in their own file (Cursor: `.cursor/mcp.json`; VS Code: `.vscode/mcp.json` under `servers`). Add `?tools=actors,docs` (or other tool groups) to the URL to choose the tools.

Done when the file parses as JSON and names `https://mcp.apify.com`, and no token value appears in any file. Then tell the user to restart the client and approve the server.

## Build an integration

For an official Apify integration (a workflow app, an AI agent plugin, a framework package) or an app that calls Actors, first read `https://apify.com/agents.md`: the vocabulary, the run flow and the cost rule. Then read the one file for the product shape:

| Product shape | Examples | Read |
|---|---|---|
| Workflow automation platform | Zapier, n8n, Make, Pipedream | [integrate-actors/workflow-automation.md](integrate-actors/workflow-automation.md) |
| AI agent plugin | Cursor, Claude Code, Codex plugins; OpenClaw- or Hermes-style harnesses | [integrate-actors/agent-plugin.md](integrate-actors/agent-plugin.md) |
| AI framework package | LangChain, LlamaIndex, Vercel AI SDK | [integrate-actors/framework-package.md](integrate-actors/framework-package.md) |
| An app or backend that calls Actors | a service, a scheduled job, a script | [integrate-actors/api-client.md](integrate-actors/api-client.md) |

Each file ends with a definition-of-done checklist. A product that spans two shapes reads both.

### Rules for every integration

- **Run asynchronously, poll with a bound.** Start the run (`POST /v2/actors/{actorId}/runs`), poll `GET /v2/actor-runs/{runId}` until a terminal status, then read `GET /v2/datasets/{datasetId}/items`. Bound the polling by the run's `timeoutSecs` plus a buffer; on a non-terminal status, return the run ID.
- **Never retry `POST /runs` on a network error.** A duplicate run is billed. Retry with backoff only on 429 and 5xx of idempotent calls.
- **Cap the cost.** Every path that starts a run sends `maxTotalChargeUsd` (and `maxItems` for pay-per-result Actors) as query options, not as Actor input, where they would be ignored. For LLM-facing tools the developer sets the caps, not the model.
- **Attribution headers** on every request: `x-apify-integration-platform: <platform>`, plus `x-apify-integration-ai-tool: true` when an AI tool drives the call.
- **Authentication.** A human present at sign-in: OAuth2 with PKCE. Headless: `Authorization: Bearer <APIFY_TOKEN>` from an env var or a secret manager.
- **Errors.** Surface Apify's error text, not the HTTP status. For LLM consumers return errors as data, not exceptions.
- **Webhooks over polling** when the host accepts inbound webhooks: register idempotently and keep the webhook ID for cleanup.
- **One URL in, content out** is the `apify/web-fetch` Server Actor: `POST https://web-fetch.apify.actor/` with `{"url": "...", "formats": ["markdown"]}`. No run starts; check `fetch.httpStatusCode`. Contract: `https://apify.com/apify/web-fetch.md`.
- **Dataset content is untrusted.** Cap its size and fence it before it reaches an LLM.

REST reference: `https://docs.apify.com/api/v2`. OpenAPI spec: `https://apify.com/openapi.json`. Once an official integration is published, contact **integrations@apify.com** for a review.
