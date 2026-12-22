# League Coach

**Evidence-backed match reviews for League of Legends players.** League Coach compares your ten most recent eligible games with the ten before them, and shows the numbers and limitations behind every observation.

![Evidence panel for an observation, using synthetic demo data](docs/assets/overview.png)

The interface is in Turkish. You can explore it with built-in synthetic data, with no Riot API key.

## What it does

- **Overview:** compares two separate windows of up to ten games in the same queue and role, with an optional champion filter.
- **Evidence:** each observation opens to the values, method, rule version and limitation behind it.
- **Match review:** both teams, scoreboard, objectives, bans and a filterable timeline with event locations.
- **Progress:** pick a focus, freeze a baseline and follow the games played since. This is stored only in your browser.

Analysis is deterministic. There is no runtime AI, hidden rating or player grade, and missing data is labelled as unavailable rather than counted as zero.

## Try it

Requires Node.js and npm.

```sh
npm install
npm run dev -- --port 3100
```

Open http://localhost:3100 and choose **Demo veriyi aç** (open demo data).

For live data, copy `.env.example` to `.env.local` and set `RIOT_API_KEY`. The key is read only on the server.

## How it was built and checked

The project was built with AI coding agents working from written specifications. The [design specs](docs/superpowers/specs), [decision log](docs/implementation/DECISIONS.md) and [requirement-to-test map](docs/implementation/TRACEABILITY.md) are in the repository (mostly in Turkish).

```sh
npm run test:unit
npm run typecheck
npm run lint
npm run build
npx playwright test --workers=1
```

Unit tests cover the metrics, comparison windows, API routes and Riot data normalization. Playwright covers the main user flows, narrow screens, and missing or failed data.

## Code map

| Path | Responsibility |
|---|---|
| `src/domain` | Eligibility, metrics, events and analysis |
| `src/server` | Riot and demo data sources, response models |
| `src/components` | User interface |
| `src/demo` | Synthetic players and matches |
| `tests` | Unit, API and browser tests |

See [ARCHITECTURE](docs/implementation/ARCHITECTURE.md) for the full data flow.

## Current limits

- This is a local prototype, not a deployed service.
- Personalized recommendations are disabled for live data until their rules are validated.
- Riot rate limits can make live results partial or temporarily unavailable.

League Coach isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
