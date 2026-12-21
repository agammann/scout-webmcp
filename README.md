# Scout

A free, browser-based **card comparison lab** for exploring exact card identity, price comparisons, seller evidence, and transparent scoring. People and browser agents use the same calculation engine through the interface and six WebMCP tools.

**All cards, marketplaces, sellers, listings, and sales are fictional sample data. Scout does not search real marketplaces, value real cards, authenticate cards, or support purchases.** The fixed sample is dated August 29, 2026; it does not refresh with today's prices.

Search [Scout](https://scout-webmcp-2026.alx21.chatgpt.site/) for **Ember Dragon ex** across all tiers. Four [fictional listings](src/providers/demo/data.ts#L212-L273) fit a $425 cap. Lower it by one cent and only three remain. The CGC 10 listing costs $421 plus $4 shipping.

Source **1.1.7** checks calendar dates before deduplicating sales. An impossible date such as June 31 can no longer hide a valid sale with the same transaction ID. [Stability and recovery](docs/STABILITY.md).

[Open Scout](https://scout-webmcp-2026.alx21.chatgpt.site/) · [Usage guide](docs/DEMO.md) · [Calculation methodology](docs/METHODOLOGY.md) · [Report a problem](https://github.com/agammann/scout-webmcp/issues)

## What you can learn

- Keep card identity and raw/graded market tiers separate before comparing prices.
- Explain how a score was calculated, and withhold it when evidence is insufficient.
- Give people and browser agents the same service, validation, and visible results.

To adapt the lab, start with the fictional records in [src/providers/demo/data.ts](src/providers/demo/data.ts), then run the checks below. Preserve exact identity, provenance, and the visible synthetic-data boundary. Adding a real provider requires a separate integration with permitted access; credentials alone do not enable one.

![Scout comparison workspace](docs/scout-desktop.png)

## Try it

1. Open the site in a modern browser. No account or API key is needed.
2. Search `Ember Dragon ex`, `Volt Lynx`, or `Tide Oracle`. Search uses keywords, not natural-language instructions; an empty query browses the sample cards.
3. Choose a tier and optionally enter a maximum total in USD, minimum Seller Trust, or minimum percent below the median. Click **Search market**. The applied-filter summary and matching listing cards show the active result set.
4. Use **Inspect evidence** to select a listing. Open **Score breakdown and seller evidence** for component scores, weights, and explanations. The history chart retains flagged anomalies; cleaned medians exclude them.
5. Add two to five listings with **Compare**, then open the comparison. Remove a row to free a slot. Each score uses that listing's own exact market tier; different tiers are not a single price market.
6. Read the **Raw versus graded** section to see every tier for the selected card, regardless of search filters. **How it works** and **Data sources** explain the evidence and limitations.

Scout contains three fictional cards, ten deduplicated listings, and nine exact market tiers. Search and comparison selections last only for the current page session; reloading resets the workspace. There are no saved watchlists, price alerts, imports, checkout, or live-data credentials to configure.

## WebMCP

A compatible browser/agent host can discover the page's tools through `document.modelContext.registerTool`. The status line reports **6 agent tools ready**, manual mode, or a registration failure. Ordinary browsers can use every manual workflow without WebMCP. This is a page-side integration, not a remote MCP server.

| Tool                    | Task                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `search_cards`          | Keyword search with budget, raw/graded, exact company/grade, trust, and discount filters; returns matching listing IDs grouped by card. |
| `get_card_market_state` | Inspect every sample listing and exact-tier statistic for a canonical card.                                                             |
| `assess_listing`        | Inspect one listing's cost, comparable sales, score components, seller evidence, and risks.                                             |
| `compare_listings`      | Compare 2–5 unique listing IDs; no winner is selected when every overall score is withheld.                                             |
| `find_deals`            | Return matching listings using the same filters as search. Omitting `query` browses all cards.                                          |
| `compare_raw_vs_graded` | Show raw conditions and exact company/grade markets separately.                                                                         |

Example `find_deals` input:

```json
{
  "query": "Ember Dragon ex",
  "raw_or_graded": "GRADED",
  "grading_company": "CGC",
  "grade": 10,
  "max_total_cents": 50000,
  "minimum_seller_trust": 90,
  "minimum_percent_below_market": 5
}
```

The fixed sample returns `listing-hf-1042`, with $425.00 item-plus-shipping total. Use returned IDs for later calls, such as `assess_listing` with `{"listing_id":"listing-hf-1042"}` or `compare_raw_vs_graded` with `{"card_id":"card-ember-dragon-ex"}`. Tools that accept a card ID or query require exactly one; ambiguous card queries require an ID from search.

Every successful tool result includes `SYNTHETIC` provenance, the fixed `asOf` date, source capabilities, limitations, a methodology version, and UI-state metadata. Successful calls update the visible workspace; invalid inputs raise a tool error without changing it. `uiState.route` describes the result and is not a persisted permalink. Agent search criteria are shown in **Applied filters**; the next manual Search applies the visible input controls.

Tools are read-only over the sample data. Registration waits briefly for a late browser API, aborts on page teardown, and resumes after a browser back/forward cache restore. If registration fails, reload to retry; manual use remains available.

### Native browser checks

On September 30, 2026, the three native integration tests passed against the production Worker in **Chrome 154.0.8037.93** and **Edge 154.0.4258.48** on Windows with WebMCP testing enabled. They discover and execute all six tools, check synthetic provenance and visible results, reject invalid requests including repeated comparison IDs, and verify abort cleanup, actual back/forward cache restoration, and workspace reset after reload.

For Chrome, enable `chrome://flags/#enable-webmcp-testing`, relaunch, and reload Scout. The page should report **6 agent tools ready**. See [Chrome's WebMCP setup guide](https://developer.chrome.com/docs/ai/webmcp) for current requirements. Other browser and agent combinations require their own verification. Chrome 154 takes JSON-stringified arguments in its native execution API; the test helper accounts for the [object-argument change in Chrome 155](https://developer.chrome.com/docs/ai/webmcp/imperative-api).

## Run and verify locally

Use Git, Node.js 24.15 or newer within the 24.x series (or Node.js 26+), and pnpm 11.19.0, pinned in `package.json`. There is no required `.env` file, database, or provider subscription.

For the pinned source, download `scout_1.1.7_source.zip` and its checksums from the [1.1.7 release](https://github.com/agammann/scout-webmcp/releases/tag/v1.1.7). Verify SHA256 before extraction with PowerShell `Get-FileHash scout_1.1.7_source.zip -Algorithm SHA256` or Linux `sha256sum -c SHA256SUMS`. Enter `scout-1.1.7` and run the installation commands below.

```sh
git clone https://github.com/agammann/scout-webmcp.git
cd scout-webmcp
git checkout v1.1.7
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. To inspect the production worker locally:

```sh
pnpm build
pnpm serve:build
```

Open `http://127.0.0.1:3017`. Stop that server before running browser tests, which start their own copy on port 3017.

```sh
pnpm test
pnpm lint
pnpm typecheck
pnpm build
pnpm security:audit
pnpm exec playwright install chromium
pnpm test:e2e
pnpm exec playwright install chrome
pnpm test:webmcp
```

CI runs these checks and installs Chromium and Chrome with their Linux system dependencies. Unit tests cover exact identity, deduplication, statistical windows, anomalies, score withholding, filters, provenance, and tool validation/lifecycle. Browser tests exercise search, empty results, comparisons, mobile navigation, and the six tool contracts with an injected API. The separate native suite calls the browser's actual `getTools` and `executeTool` methods without injecting a registration API; unavailable native support fails the check. Browser versions and navigation-restoration results are attached to its results and retained in CI artifacts. Production build checks also exercise the generated Sites worker, discovery files, headers, missing assets, and rejected writes.

Set `SCOUT_WEBMCP_URL` in your shell to test an existing deployment with `pnpm test:webmcp`; this skips the local server. Tests use isolated browser contexts. Set `SCOUT_WEBMCP_CHANNEL=msedge` to use installed Edge. The deployment run records whether back/forward cache restoration occurred; the local Worker run requires it.

## Data, privacy, and limitations

- Computation happens in the browser using bundled fictional records. No user account, marketplace request, analytics script, API key, or application-level storage is used. Hosting infrastructure still handles normal page requests.
- Only known shipping is included; taxes and unknown shipping are excluded. All bundled sample prices are USD. Currency conversion is not implemented.
- Medians require at least three non-anomalous exact sales within the selected window. The latest exact sale can still be shown when a median is unavailable. Future sales are excluded relative to the fixed snapshot date.
- Seller Trust is withheld below 55% evidence coverage. Overall Deal Score is withheld when the market median or Seller Trust is unavailable. Scores and labels are illustrative methodology, not verified real-world predictions.
- Provider interfaces, disabled eBay configuration, and a draft Prisma schema are development scaffolding. Adding credentials does not turn on live data. See [data sources](docs/DATA_SOURCES.md), [architecture](docs/ARCHITECTURE.md), and [future work](docs/PHASE_2.md).

Scout uses no real card artwork, marketplace data, seller identities, or completed sales. It is not affiliated with Nintendo, The Pokémon Company, Game Freak, any grading company, or any marketplace.

## Repository map

`src/domain` holds canonical types; `src/engine` contains calculations; `src/services` is the shared UI/tool service; `src/providers` holds sample data and interfaces; `src/webmcp` defines the six tools. `components` contains the responsive interface. `scripts` builds and verifies the Sites worker; `tests` and `e2e` cover behavior.

## Release and contributions

MIT. See [LICENSE](LICENSE). [CONTRIBUTING.md](CONTRIBUTING.md) explains the development and release checks. CI retains the complete dependency audit and tests an actual source ZIP after frozen installation and production build. A source release and a hosted deployment require separate verification.
