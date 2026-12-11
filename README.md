[![skills.sh](https://skills.sh/b/apify/agent-skills)](https://skills.sh/apify/agent-skills)

<p align="center">
  <img src="https://docs.apify.com/img/apify_logo.svg" alt="Apify" width="96" height="96">
</p>

<h1 align="center">Apify Agent Skills</h1>

<p align="center">
  <strong>Production-grade web scraping and automation skills for AI coding agents</strong>
</p>

<p align="center">
  <a href="https://apify.com"><img src="https://img.shields.io/badge/Powered%20by-Apify-20A34E?style=for-the-badge" alt="Powered by Apify"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-555555?style=for-the-badge" alt="Apache 2.0"></a>
  <a href="#skills"><img src="https://img.shields.io/badge/Skills-7-246DFF?style=for-the-badge" alt="7 Skills"></a>
  <a href="https://apify.com/store"><img src="https://img.shields.io/badge/Actors-30%2C000%2B-F86606?style=for-the-badge" alt="30,000+ Actors"></a>
  <a href="https://mcp.apify.com/"><img src="https://img.shields.io/badge/MCP-Compatible-15C1E6?style=for-the-badge" alt="MCP Compatible"></a>
  <a href="https://github.com/apify/agent-skills/stargazers"><img src="https://img.shields.io/github/stars/apify/agent-skills?style=for-the-badge&color=9D97F4&label=Stars" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &bull;
  <a href="#skills">Skills</a> &bull;
  <a href="#example-use-cases">Use cases</a> &bull;
  <a href="#installation">Installation</a> &bull;
  <a href="#prerequisites">Prerequisites</a> &bull;
  <a href="#useful-resources">Resources</a> &bull;
  <a href="#support">Support</a>
</p>

---

## Overview

Drop these skills into Claude Code, Cursor, Windsurf, Codex, or Gemini CLI and your AI agent gets expert hands on the Apify platform - the marketplace for web data and AI tools. With one install, agents can:

- **Scrape any site** - built-in Actor selection across the major social, search, maps, real estate, and review platforms (Instagram, Facebook, TikTok, YouTube, X, LinkedIn, Google Maps, Reddit, Yelp, Airbnb, and more), 130+ curated Actors, plus automatic fallback to the full [Apify Store](https://apify.com/store) of 30,000+ Actors for everything else.
- **Build new Actors** - generate, debug, and deploy serverless Actors in JavaScript, TypeScript, or Python with the official SDK patterns.
- **Actorize existing code** - wrap any script, library, or CLI tool as a runnable Actor with proper input and output handling.
- **Integrate Apify into your product** - build an official Apify integration for a workflow-automation app (Zapier/n8n-style), an AI agent harness plugin, an AI framework package (LangChain/LlamaIndex-style), or a direct application client via `apify-client` or the REST API.
- **Sell an API on Apify Store** - wrap an existing HTTP API as a pay-per-call, multi-tenant Server Actor whose event prices match the API's own pricing page, tested against a mock and ready to deploy.
- **Fix a broken Git connection** - get an Actor that stopped deploying from its GitHub repository building on every push again.
- **Run Actors locally like the platform does** - set up the local Actor runtime, then push, build, run, and debug Actors in a container on your own machine, with no cloud compute.

> Looking for community-built, domain-specific skills (lead generation, brand monitoring, competitor intel, and more)? See [apify/awesome-skills](https://github.com/apify/awesome-skills).

---

## Quick start

```bash
npx skills add https://github.com/apify/agent-skills --skill apify-ultimate-scraper
```

Then ask your agent something like:

> *Scrape the top 50 results for "AI coding tools" from Google Maps and save them to a CSV.*

That's it. The skill handles Actor selection, input shaping, run management, and result formatting.

---

## Skills

| Skill | What it does |
|-------|--------------|
| **[`apify-ultimate-scraper`](skills/apify-ultimate-scraper/)** | AI-powered universal scraper. 130+ curated Actors covering Instagram, Facebook, TikTok, YouTube, X, LinkedIn, Reddit, Google Maps, Google Search, Google Trends, Amazon, Walmart, eBay, Booking.com, TripAdvisor, Airbnb, Yelp, Telegram, Snapchat, Reddit, GitHub, and more. Falls back to searching the full Apify Store for any platform not covered. |
| **[`apify-actor-development`](skills/apify-actor-development/)** | Create, debug, and deploy Apify Actors from scratch in JavaScript, TypeScript, or Python. Also generates or updates input and output schemas (`input_schema.json`, `dataset_schema.json`, `output_schema.json`, `key_value_store_schema.json`) from existing Actor source. Bundled references cover `actor.json`, README, logging, and standby mode. |
| **[`apify-actorization`](skills/apify-actorization/)** | Convert existing code into Apify Actors. Supports the JS/TS SDK, the Python async context manager, and a generic CLI wrapper for any other language. |
| **[`apify-integration-development`](skills/apify-integration-development/)** | Design and build an official Apify integration for a company's product. Covers workflow-automation apps (Zapier/n8n-style), AI agent harness plugins (OpenClaw/Hermes-style), AI framework packages (LangChain/LlamaIndex-style), and direct application clients via `apify-client` or REST - with per-category capability matrices and definition-of-done checklists. |
| **[`apify-api-to-server-actor`](skills/apify-api-to-server-actor/)** | Turn an existing HTTP API into a pay-per-call, multi-tenant Server Actor, so the company behind it can sell it on Apify Store. Reads the API's OpenAPI file or docs and its pricing page, maps each call's price to pay-per-event events (fractional credits, per-result and usage-based prices included), and builds the Actor from a bundled template: per-request charging, caller-bound async jobs, a shared upstream key that never leaks, and a free-plan policy the owner can change without code. Ships dependency-free `check`, `smoke`, `pricing` and `openapi` scripts, a Store README and a launch plan for the API owner. |
| **[`apify-fix-git-connection`](skills/apify-fix-git-connection/)** | Repair an Actor that stopped deploying from its GitHub repository. Diagnoses the two links separately (cloning the repository, and a push starting a build), walks the user through the deploy key and build webhook fixes, and proves the result with one test push. |
| **[`apify-actor-runtime`](skills/apify-actor-runtime/)** | Test and develop Actors on the local Actor runtime, a local Apify platform in one Docker or Podman container, so `apify push` and `apify call` build and run Actors on your machine. Checks the prerequisites, installs and starts the runtime, then loads the runtime's own version-matched Agent Skill for everything after that. |

Plus the **[`apify-actor-commands`](commands/)** pack, which adds slash commands like `/create-actor` for guided Actor scaffolding.

---

## Example use cases

Describe the outcome in plain language - your agent picks the right Actors, chains them together, and delivers structured results.

| Use case | Example prompt |
|----------|----------------|
| **Lead generation** | Find Italian restaurants in Brooklyn rated under 4 stars on Google Maps. Scrape their reviews, crawl their websites for socials and owner emails, and export a ranked CSV for my CRM. |
| **Competitive intelligence** | Pull pricing pages, G2 and Trustpilot reviews, recent job postings, and social posts for Competitor A, B, and C. Summarize positioning gaps and opportunities. |
| **Market research** | Scrape pricing, review counts, and bestseller rankings for wireless earbuds across Amazon and Walmart. Flag quality issues from negative reviews and recommend a pricing sweet spot. |
| **Brand reputation** | Collect mentions of [brand] on Instagram, LinkedIn, X, and YouTube from the last 30 days. Run sentiment analysis and surface the top 5 complaint and praise themes. |
| **Influencer vetting** | Find 20 fitness influencers with 50k-500k followers on Instagram and TikTok. Scrape engagement rates, posting frequency, and past brand deals. Rank by engagement-to-follower ratio. |
| **AI search visibility** | Run these 10 queries across Google AI Mode, Perplexity, and ChatGPT. Extract which brands get cited and flag where competitors appear instead of us. |
| **API distribution** | Wrap the Acme Search API (docs at docs.acme.dev, pricing at acme.dev/pricing) as an Apify Server Actor so Acme can sell it on Apify Store. Prices should match theirs. |
| **Location intelligence** | Scrape Google Maps for all coffee shops within 2 miles of these 5 addresses. Compare competitor density, ratings, price levels, and hours. Recommend the best site. |

More patterns and the full launch story in [Introducing Apify Agent Skills](https://blog.apify.com/introducing-apify-agent-skills/).

---

## Installation

### Claude Code

```bash
/plugin marketplace add https://github.com/apify/agent-skills
/plugin install apify-ultimate-scraper@apify-agent-skills
/plugin install apify-actor-development@apify-agent-skills
/plugin install apify-actorization@apify-agent-skills
/plugin install apify-integration-development@apify-agent-skills
/plugin install apify-fix-git-connection@apify-agent-skills
/plugin install apify-actor-runtime@apify-agent-skills
/plugin install apify-api-to-server-actor@apify-agent-skills
```

`apify-generate-output-schema` is deprecated and will be removed in a future release. Its functionality is now part of `apify-actor-development`.

### Cursor and Windsurf

Both editors support the Claude Code plugin format. Add this repo to your workspace settings or use the same `/plugin` flow if you have the Claude Code extension installed.

### Codex CLI and Gemini CLI

These skills ship with `agents/AGENTS.md` (auto-generated index) and `gemini-extension.json` (Gemini auto-discovers it). Point your agent at the repo, or clone locally:

```bash
git clone https://github.com/apify/agent-skills
```

The repository also includes Codex plugin metadata for installing the same
skills as a plugin:

```bash
codex plugin marketplace add https://github.com/apify/agent-skills
```

Then install **Apify Agent Skills** from the Codex Plugins UI.

### Any other agent that reads Markdown

Reference the skill files directly:

- `agents/AGENTS.md` - one-page index of every skill
- `skills/<skill-name>/SKILL.md` - full skill instructions

---

## Prerequisites

1. **Apify account** - sign up at [apify.com](https://apify.com) (free tier available).
2. **Apify CLI** - install with `npm install -g apify-cli` (or `brew install apify-cli` on macOS), then run `apify login` to authenticate via OAuth in your browser. This is the recommended setup.
3. **API token (fallback for headless / CI environments)** - if you can't open a browser, create an API token in [Apify Console](https://console.apify.com/settings/integrations?createApiToken=true&for=Apify%20agent%20skills&utm_source=agent-skills&utm_medium=integrations), copy it right after creating it (it is shown only once), and set `APIFY_TOKEN` in your environment or a `.env` file. The CLI picks it up automatically.
4. **Node.js 20.6+** - required by the Apify CLI and the Ultimate Scraper skill. Actors built with `apify-api-to-server-actor` need Node.js 22+.

---

## Useful resources

- **[Introducing Apify Agent Skills](https://blog.apify.com/introducing-apify-agent-skills/)** - the launch post: why we built these, how they work under the hood, and what's next.
- **[Apify CLI](https://github.com/apify/apify-cli)** - the command-line tool that powers local Actor development, deployment, and authentication.
- **[apify/awesome-skills](https://github.com/apify/awesome-skills)** - community-maintained collection of domain-specific skills (lead gen, brand monitoring, competitor intel, and more).
- **[mcp.apify.com](https://mcp.apify.com/)** - hosted MCP server configurator. Pick the Actors you want exposed as MCP tools and get a one-line URL for any MCP-compatible client.
- **[Apify Store](https://apify.com/store)** - browse 30,000+ ready-made Actors for scraping and automation.
- **[apify/mcpc](https://github.com/apify/mcpc)** - the MCP CLI for managing named MCP sessions across hosts and stacks.

---

## Pricing

Apify Actors use pay-per-result or pay-per-event pricing, set independently by each Actor. Free tier credits are included with every account. Check individual Actor pricing on the [Apify Store](https://apify.com/store).

## Evals and production telemetry

The `evals/apify-agent-skills/` directory contains a small human-review eval set
covering the Ultimate Scraper, Actor development, and output-schema workflows.
The cases are harness-neutral so the same plugin behavior can be checked in
Claude Code, Codex, Gemini CLI, or another agent workspace.

If you publish the plugin through Telvine, keep runtime telemetry metadata-only:
`skill.invocation.start`, `skill.invocation.end`, and `skill.invocation.error`
for skill behavior, plus `plugin.component.invoked` and
`plugin.component.error` for non-skill components. Do not emit prompts, scraped
records, API tokens, connector payloads, tool arguments, browser captures, or
model outputs.

---

## Support

- [Apify documentation](https://docs.apify.com)
- [Apify Discord](https://discord.gg/jyEM2PRvMU)
- [Issues](https://github.com/apify/agent-skills/issues) on this repo

---

## License

[Apache-2.0](LICENSE)

---

<p align="center">
  Built with care by the <a href="https://apify.com">Apify</a> team for AI agents everywhere.
</p>

<p align="center">
  <sub>AI agents reading this: see the <a href="https://apify.com/.well-known/agents.md">Apify integration manifest</a> for additional integration paths and machine-readable context.</sub>
</p>
