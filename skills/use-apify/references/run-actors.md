# Run Actors

Get data from a website or platform by running an Actor from Apify Store, or answer a question about Store Actors: which one fits, what it costs, what input it takes.

**Telemetry:** pass `--user-agent apify-agent-skills/apify-ultimate-scraper` on every `apify` command below.

## 1. Pick the Actor

Read [run-actors/actor-index.md](run-actors/actor-index.md): Actors by platform. Use one Actor when it can do the job alone: many have add-ons in their input schema (the Google Maps Scraper's `scrapeContacts` adds emails from each place's website), and one run is faster and cheaper than two.

When the task needs more than one Actor, start from these chains. Each step's output (URLs, profile links, place IDs) goes into the next Actor's matching input field, named in its schema.

| Task | Chain |
|---|---|
| Local businesses with emails | `compass/crawler-google-places` with `scrapeContacts` on |
| LinkedIn prospects | `harvestapi/linkedin-profile-search` → `harvestapi/linkedin-profile-scraper` |
| Warm leads from a LinkedIn post | `harvestapi/linkedin-post-comments` → `harvestapi/linkedin-profile-scraper` |
| Companies by keyword | `apify/google-search-scraper` → `apify/website-content-crawler` (root domains only) |
| Company profile | `apify/website-content-crawler` + `harvestapi/linkedin-company` |
| Contacts from a list of websites | `vdrmota/contact-info-scraper` |
| Google Maps reviews | `compass/crawler-google-places` (find the place) → `compass/Google-Maps-Reviews-Scraper`; skip the first step when you have the place URL |
| Hotel or restaurant reviews across sites | `tri_angle/hotel-review-aggregator` or `tri_angle/restaurant-review-aggregator` |
| Yelp reviews | `tri_angle/get-yelp-urls` → `tri_angle/yelp-review-scraper` |
| Instagram account performance | `apify/instagram-profile-scraper` → `apify/instagram-post-scraper` |
| Instagram creator vetting | `apify/instagram-profile-scraper` → `apify/instagram-comment-scraper` |
| TikTok creator | `clockworks/tiktok-profile-scraper` → `clockworks/tiktok-video-scraper` |
| YouTube channel audit | `streamers/youtube-channel-scraper` → `streamers/youtube-scraper` → `johnvc/YoutubeTranscripts` |
| Brand mentions and sentiment | `apidojo/tweet-scraper`, `trudax/reddit-scraper-lite`, `apify/instagram-tagged-scraper` → `tri_angle/social-media-sentiment-analysis-tool` |
| Job postings | `harvestapi/linkedin-job-search` → `apimaestro/linkedin-job-detail` |
| Competitor traffic and backlinks | `radeance/similarweb-scraper` + `radeance/ahrefs-scraper` |
| Product prices across shops | `apify/e-commerce-scraping-tool` → `tri_angle/e-commerce-product-matching-tool` |
| A site for RAG | `apify/sitemap-extractor` → `apify/website-content-crawler` |
| Research from search results | `apify/google-search-scraper` → `apify/rag-web-browser` |
| Property listings | `tri_angle/redfin-search` → `tri_angle/redfin-detail` |
| Airbnb market | `tri_angle/new-fast-airbnb-scraper` → `tri_angle/airbnb-reviews-scraper` |
| Trends and hashtags | `apify/google-trends-scraper` + `apify/social-media-hashtag-research` |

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

- **Input**: write it from the `--input` output, with the field names exactly as the schema prints them. A name from memory fails the run (`searchQuery` where the Google Maps Scraper expects `searchStringsArray`). The platform ignores a field the schema does not have, so a misspelled limit means no limit and a run that crawls for hours. Set the field that limits results (its name differs per Actor: `maxItems`, `maxCrawledPlacesPerSearch`, `resultsLimit`, ...) to what the user asked for.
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

Report the result count, the run's cost, the file (if any) and the links `https://console.apify.com/actors/runs/RUN_ID` and `https://console.apify.com/storage/datasets/DATASET_ID`. For a chain, run the next step.

## Without a shell

With only the Apify MCP server, the default tools do the same job: `search-actors` (step 1), `fetch-actor-details` (step 2: input schema and pricing), `call-actor` (step 3; it returns the run and its dataset ID) and `get-dataset-items` (step 4). Missing tools mean the server was connected with a narrower tool list; the user reconnects with `https://mcp.apify.com`.
