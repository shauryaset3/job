# Public-feed discovery helper

A small, optional Node.js helper that reads four public job feeds, applies your filters, ranks the results, and writes a local review queue.

It does **not** sign in to any site, fill application forms, or submit applications. It only performs HTTP GET requests to public feeds and writes files on your computer.

## Requirements

- Node.js 20 or newer.
- No package installs. The helper has no runtime dependencies.

## Run it

From the repository root:

```bash
cd automation
cp config.example.json config.json
# edit config.json for your target
npm run discover
```

Windows PowerShell:

```powershell
cd automation
Copy-Item config.example.json config.json
# edit config.json for your target
npm run discover
```

You can also run it directly:

```bash
node automation/src/discover.mjs
```

If `automation/config.json` does not exist, the helper uses `automation/config.example.json` and prints a reminder. The example configuration targets remote roles open to India, focused on operations, customer success, partnerships, business development, and related work. Edit it for your own search.

Options:

| Option | Effect |
|---|---|
| `--config <file>` | Use a specific configuration file |
| `--refresh` | Ignore fresh cached feed responses and fetch again |
| `--help` | Show usage |

## What it writes

By default, the files are written to the repository root:

- `job-queue.csv` - one row per kept listing, with URLs, eligibility evidence, reasons for the score, and timestamps.
- `job-queue.md` - a reading list with clickable links.

Both files are ignored by Git. The helper also caches raw feed responses in `automation/.cache/` for six hours by default. That cache is ignored by Git too.

A typical run prints per-source counts:

```text
Remotive: 12 records, 6 eligible, 2 excluded, 3 without a target title, 0 below minimum score, 1 kept.
...
Review queue: 10 row(s).
```

The score is a keyword-based prioritization aid. A high score does not mean the job is real, current, or right for you. The output includes the matched reasons so you can judge the rule that produced the score.

## Configuration

`config.example.json` is fully commented by its structure. The main fields:

Missing keys fall back to the values in `config.example.json`. Set a value explicitly, including `false`, when you want to override the example.

| Field | Meaning | Default |
|---|---|---|
| `outputCsv` | CSV output path, relative to the config file's directory | `../job-queue.csv` |
| `outputMarkdown` | Markdown output path | `../job-queue.md` |
| `cacheDir` | Cache directory, relative to the config file | `.cache` |
| `cacheTtlMinutes` | How long a cached feed remains fresh | `360` |
| `requestTimeoutMs` | Per-request timeout | `30000` |
| `maxPerSource` | Maximum kept jobs per source | `100` |
| `maxQueueSize` | Maximum rows in the final queue | `200` |
| `minimumScore` | Minimum keyword score to keep | `4` |
| `requireTitleMatch` | Require at least one target role term in the job title | `true` in the example |
| `weights` | Points for role-in-title, role-in-text, and skill matches | `4`, `1`, `1` |
| `targetRoles` | Role terms to look for | Example list |
| `skills` | Skill/tool terms to look for | Example list |
| `excludeTitleTerms` | Terms that disqualify a title | Example list |
| `excludeTextTerms` | Terms that disqualify the description | Example list |
| `location.targetCountries` | Countries you can work from | `["India"]` |
| `location.acceptTerms` | Location strings that show target or global eligibility | Example list |
| `location.rejectTerms` | Location strings that disqualify a role | Example list |
| `location.himalayasCountryCode` | Two-letter country code used for the Himalayas search | `IN` |
| `sources` | Public feeds to enable | All four on |

### Matching rules

- Matching is case-insensitive and uses word boundaries. A term like `sop` also matches `SOPs`.
- Role terms are scored more heavily in the title than in the description.
- `requireTitleMatch: true` is useful when you want only roles whose title contains at least one target role. Set it to `false` to allow adjacent titles that match through the description.
- Exclusions are checked before scoring. A title or text term that matches an exclusion removes the listing from the queue.
- The location filter is a pre-filter only. It relies on text supplied by the feed (`Worldwide`, `India`, `US Only`, and so on). It can miss restrictions in the description or produce a false positive. Verify the full listing.

### Using it outside India

Change at least:

- `location.targetCountries`
- `location.acceptTerms` and `location.rejectTerms`
- `location.himalayasCountryCode`
- `targetRoles`, `skills`, and exclusions for your market and language

The feed search pages are public and may change. If a source changes its format, expect to update its adapter. Do not add scraping of logged-in pages or sites whose terms prohibit automated access.

### Using a config elsewhere

If you pass `--config` with a path outside `automation/`, its relative output paths and cache path are resolved against that config file's directory. This lets you keep your private configuration and results outside the repository.

## Sources and attribution

| Source | What the helper reads | Notes |
|---|---|---|
| Remotive | Public remote-jobs API | Preserves the original listing link |
| Remote OK | Public JSON feed | Preserves the source `apply_url` and listing link |
| We Work Remotely | Public RSS feed | Preserves the listing link and region |
| Himalayas | Public JSON search filtered by country | Preserves the exact `applicationLink` from the feed |

Do not remove the source column or original links when you share or use the results. Check each source's current terms and attribution requirements before integrating it into another product. The helper caches responses and runs on demand; keep request volume modest.

## Limitations

- Public feeds are a snapshot and may include filled, stale, or mislabelled roles.
- Keyword matching cannot judge fit, seniority, language fluency, or truthfulness.
- Location eligibility is often incomplete in feed data.
- The Himalayas search is filtered by the country code in the config, but its country-restriction field can still be empty or broad. The helper treats it as described in the output.
- The helper reads only one page from Himalayas and the current feed payloads from the other sources. Some sources limit or paginate their data.
- The adapter for a source may break when that source changes its response format.
- The helper does not check whether a listing is still live. That is a manual step.

## Privacy

- Do not put passwords, tokens, resumes, phone numbers, or application answers in `config.json`. The helper does not need them.
- `config.json`, `.cache/`, `job-queue.csv`, and `job-queue.md` are ignored by Git. Keep them local.
- Do not commit generated queues or cache files.
- Do not share a queue if the listing URLs or reasons contain something you want to keep private. Queue contents are generally public job data, but check before sharing.

## Development

Run the tests from the `automation` directory:

```bash
npm test
```

The test suite covers HTML text cleanup, term matching, location rules, scoring, exclusions, deduplication, CSV escaping, and each source adapter's parsing. Tests use fixtures and do not need network access.

To add a source:

1. Add an adapter function that maps the source response to the common record shape and sets `locationEligible` and `eligibility`.
2. Add it to `SOURCE_ADAPTERS` in `src/sources.mjs`.
3. Add fixture-based tests.
4. Add a disabled-by-default entry to `config.example.json` unless the source is appropriate for the default demo.
5. Document the source's terms, attribution, and rate limits in this file and in `docs/AUTOMATION.md`.

Keep source terms, rate limits, and attribution in mind. Do not submit pull requests that add login scraping, anti-bot evasion, credential collection, or automatic application submission.

## Design and roadmap

For the broader architecture, safety rules, and planned improvements, see:

- [Automation guide](../docs/AUTOMATION.md)
- [Repository roadmap](../docs/REPOSITORY-ROADMAP.md)
- [Security and privacy](../docs/SECURITY-AND-PRIVACY.md)
