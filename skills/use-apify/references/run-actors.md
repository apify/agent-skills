# Run Actors

Get data from a website or platform by running an Actor from Apify Store, or answer a question about Store Actors: which one fits, what it costs, what input it takes.

**Telemetry:** pass `--user-agent apify-agent-skills/apify-ultimate-scraper` on every `apify` command below.

## 1. Pick the Actor

Read [run-actors/actor-index.md](run-actors/actor-index.md): Actors by platform. For a multi-step pipeline (leads, then emails; profiles, then posts), also read the matching guide:

| Task involves | Read |
|---|---|
| leads, contacts, emails, B2B | [lead-generation](run-actors/workflows/lead-generation.md) |
| competitors, ads, pricing | [competitive-intel](run-actors/workflows/competitive-intel.md) |
| influencers, creators | [influencer-vetting](run-actors/workflows/influencer-vetting.md) |
| brand mentions, sentiment | [brand-monitoring](run-actors/workflows/brand-monitoring.md) |
| reviews, ratings, reputation | [review-analysis](run-actors/workflows/review-analysis.md) |
| SEO, SERP, crawls, content | [content-and-seo](run-actors/workflows/content-and-seo.md) |
| engagement, performance | [social-media-analytics](run-actors/workflows/social-media-analytics.md) |
| trends, keywords, hashtags | [trend-research](run-actors/workflows/trend-research.md) |
| jobs, recruiting | [job-market-and-recruitment](run-actors/workflows/job-market-and-recruitment.md) |
| real estate, hotels | [real-estate-and-hospitality](run-actors/workflows/real-estate-and-hospitality.md) |
| product prices, e-commerce | [ecommerce-price-monitoring](run-actors/workflows/ecommerce-price-monitoring.md) |
| contact enrichment | [contact-enrichment](run-actors/workflows/contact-enrichment.md) |
| knowledge base, RAG | [knowledge-base-and-rag](run-actors/workflows/knowledge-base-and-rag.md) |
| company research | [company-research](run-actors/workflows/company-research.md) |

The guides name Actors and how results flow from step to step; input field names always come from the Actor's schema (step 2).

When the index has no match, or the user asks which Store Actor to use, search the Store:

```bash
apify actors search "google maps reviews" --json --limit 10 --user-agent apify-agent-skills/apify-ultimate-scraper
```

Search by platform and data type ("tiktok profile"), not by the user's goal. Each item has `username/name` (the Actor ID), `title`, `stats.totalUsers30Days`, `stats.actorReviewRating` and `currentPricingInfo` (pricing model and per-event prices). Prefer the Actor with the most monthly users among those built for the platform.

Done when you hold an Actor ID that the API returned in this session.

## 2. Read its input schema and price

```bash
apify actors info compass/crawler-google-places --input --user-agent apify-agent-skills/apify-ultimate-scraper
apify actors info compass/crawler-google-places --json --user-agent apify-agent-skills/apify-ultimate-scraper
```

- **Input**: use the field names exactly as the schema prints them. The platform ignores a field the schema does not have, so a misspelled limit means no limit and a run that crawls for hours. Set the field that limits results (its name differs per Actor: `maxItems`, `maxCrawledPlacesPerSearch`, `resultsLimit`, ...) to what the user asked for.
- **Status**: when `isDeprecated` is `true`, go back to step 1 and pick another Actor.
- **Price**: in `--json`, the last entry of `pricingInfos[]` is the current one. Read [run-actors/gotchas.md](run-actors/gotchas.md) for how to turn it into an estimate, and for platform pitfalls.

Done when every input field you will send is in the schema, and the result limit is set.

## 3. Run it

Write the input to a file, then call the Actor. The call waits for the run to end, which can take several minutes: give the shell command a timeout of 10 minutes or more, and let it finish rather than polling around it.

```bash
apify actors call compass/crawler-google-places --input-file input.json --json \
  --user-agent apify-agent-skills/apify-ultimate-scraper 2>apify-err.log
```

stdout is JSON: `run.id`, `run.status` and `storage.defaultDatasetId`. stderr (in `apify-err.log`) has the run's log and any CLI error. Leave out `--silent`: in CLI 1.14 it also drops the JSON. On `FAILED`, or when stdout is empty, read `apify-err.log`, fix the input and run again. Stop after three failed runs and report what failed.

**When the user does not want to wait**, start the run, report `run.id` right away, then wait for it in one command:

```bash
apify actors start apify/website-content-crawler --input-file input.json --json --user-agent apify-agent-skills/apify-ultimate-scraper
apify runs wait RUN_ID --timeout 900 --json --user-agent apify-agent-skills/apify-ultimate-scraper
```

**Cost and final state** of any run: `apify runs info RUN_ID --json` gives `status`, `usageTotalUsd` (what the run cost, in USD) and `defaultDatasetId`.

## 4. Deliver

```bash
apify datasets get-items DATASET_ID --format json --limit 100 --user-agent apify-agent-skills/apify-ultimate-scraper
```

`--format csv` gives CSV. Then:

- **A quick answer**: present the items the user asked for in chat.
- **A file**: save it under the name the user gave, or `YYYY-MM-DD_descriptive-name.csv`.

Report the result count, the run's cost, the file (if any) and the links `https://console.apify.com/actors/runs/RUN_ID` and `https://console.apify.com/storage/datasets/DATASET_ID`. For a pipeline, run the next step from its guide.

## Without a shell

With only the Apify MCP server, the default tools do the same job: `search-actors` (step 1), `fetch-actor-details` (step 2: input schema and pricing), `call-actor` (step 3; it returns the run and its dataset ID) and `get-dataset-items` (step 4). Missing tools mean the server was connected with a narrower tool list; the user reconnects with `https://mcp.apify.com`.
