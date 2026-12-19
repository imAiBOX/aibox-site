# aibox-site — AiBOX.im website

Official website source for **AiBOX.im**. **Astro 5 + Tailwind CSS 4, static output, zero JS by default**;
build artifacts are uploaded straight to Cloudflare Pages: bilingual routes (`/en/`, `/zh/`),
brand-green VI, and the app catalog pulled from `aibox-registry` at build time.

**English | [简体中文](README.zh-CN.md)**

## Deployment (Cloudflare Pages)

- CI: `.github/workflows/deploy.yml`, **zero credentials in the repo** — secrets live in GitHub Secrets:
  `CF_API_TOKEN` (account-level token) and `CF_ACCOUNT_ID`.
- Triggers:
  1. `push main` → `pnpm install && pnpm build` → `npx --yes wrangler@4.62.0 pages deploy dist --project-name=aibox-site --branch=main`
  2. `repository_dispatch: registry-updated` → same deploy (fired when the registry repo pushes, so the
     site always rebuilds against fresh data)
  3. `schedule` daily (UTC 03:47) as a safety net — Pages build quota is 500/month, ~30/month used
  4. `workflow_dispatch` for manual runs
- Project name: **`aibox-site`**; reachable at **`https://aibox.im`** (custom domain connected) and
  **`https://aibox-site.pages.dev`** (preview).
- Local deploy (equivalent to CI; token only via environment variables, never committed):

  ```bash
  pnpm install && pnpm build
  CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… \
    npx --yes wrangler@4.62.0 pages deploy dist --project-name=aibox-site --branch=main
  ```

- **Download short-link Worker** (`workers/dl/`, separate Wrangler project `aibox-dl`,
  deployed manually — not part of the Pages pipeline): serves `https://dl.aibox.im`
  with 302 redirects to GitHub Releases plus a best-effort daily counter.
  See [`workers/dl/README.md`](workers/dl/README.md) for routes and deploy commands.

## Anonymous usage telemetry (`/api/telemetry`)

The desktop app reports a short anonymous usage record so the site can show real adoption
numbers (installs, weekly active devices, version share). No consent dialog: it is
**on by default, disclosed on the privacy page, and switchable off in the app's settings**.

| Endpoint | Behavior |
|---|---|
| `POST /api/telemetry` | whitelisted events `install` / `start` / `daily` / `uninstall`; strict field validation (unknown fields dropped, bad values → 400, nothing written); idempotent `INSERT OR REPLACE` keyed by `(day, installId, event)`; 20 req/min per device → 429 |
| `GET /api/telemetry/summary` | aggregate only: today / 7-day / 30-day active devices, total installed devices, version · OS · arch · device-model · managed-app tops (Top 10) |

**Privacy red lines** — the `telemetry` table has **no** IP, UA, referer, cookie, serial number,
host name, user name or file-content column. An IP is never persisted, not even for region stats.
`installId` is a random UUID generated on the device and can be reset in the app.

**Storage & budget** (free tier): details live in D1 (`aibox-telemetry`, binding `TELEMETRY_DB`),
90-day retention; the aggregated result is cached in the existing `stats` KV namespace and recomputed
on a tiered cadence driven by the device count — every 30 minutes below 500 active devices, every 2
hours below 3,000, then every 6 hours (a full 30-day re-aggregation costs ~0.9M row reads at 10k
devices; D1 allows 5M row reads/day). Rate limiting uses a D1 minute bucket instead of KV because KV allows only 1,000
writes/day, shared with `/api/stats`.

Creating the database (once per account):

```bash
npx wrangler@4.62.0 d1 create aibox-telemetry      # copy database_id → wrangler.toml
npx wrangler@4.62.0 d1 execute aibox-telemetry --remote --file=scripts/telemetry-schema.sql
```

The same two statements can be issued through the Cloudflare API
(`POST /accounts/:account/d1/database` and `POST /accounts/:account/d1/database/:id/query`).

## Licence activation codes (`/api/license/*`)

AiBOX is free to browse but needs a code to write (install / upgrade / uninstall / edit configs /
launch third-party apps). Codes are minted in the operator's private dashboard — never from this repo —
8 characters from a **32-symbol alphabet** (A–Z without `I`/`O`, digits `2–9`) — capacity 32⁸ ≈ 1.1×10¹².
One code binds one device; one device holds one code.

| Endpoint | Body | Response |
|---|---|---|
| `POST /api/license/activate` | `{code, deviceHash, os, appVersion}` | `{ok:true, code, deviceHash, activatedAt}` / `{ok:false, reason}` |
| `POST /api/license/restore` | `{deviceHash}` | `{ok:true, code, activatedAt}` / `{ok:false, reason}` |
| `POST /api/license/verify` | `{code, deviceHash}` | `{ok:true, status:"active"}` / `{ok:false, reason}` |

Rules that shape the code (read before changing it):

- **Failures are `200 {ok:false, reason}`** — never 5xx. A desktop client seeing 5xx retries in a loop;
  every failure here has a definite answer (`invalid-code` / `code-used` / `revoked` /
  `device-already-active` / `rate-limited` / `bad-request` / `not-bound` / `not-found` / `mismatch`).
  The one reason outside the design doc is `unavailable` (D1 outage): clients must treat unknown
  reasons as transient and **not** clear a locally activated state.
- `cache-control: no-store` on every response (a revoked code must not stay "valid" in a cache).
- Rate limiting is a **D1 hour bucket** (`license_rate`, 10/h per device, 30/h per IP hash), never KV
  (KV free tier is 1,000 writes/day). The IP itself is never stored — only `sha256(ip)`'s first 16 hex.
- No IP / UA / cookie column anywhere; `deviceHash` is the client-computed SHA-256 hex of the hardware
  UUID (the raw UUID never leaves the machine).

Creating the tables (same D1 database as telemetry):

```bash
npx wrangler@4.62.0 d1 execute aibox-telemetry --remote --file=scripts/license-schema.sql
```

Pure logic (code format, state machines, rate buckets) lives in `functions/_lib/license.ts` with
offline tests in `functions/_lib/license.test.mjs` (`node --test functions/_lib/license.test.mjs`).

## Download mirror (`/dl/<asset>`)

GitHub Releases stays the primary source; the site additionally serves the **same files** —
`https://aibox.im/dl/AiBOX-v<ver>-windows-x64.exe` and `…-macos-universal.dmg` — so users behind a
blocked or slow GitHub still have a working path (and the handler falls back automatically).

`scripts/fetch-release-assets.mjs` (run in CI before `pnpm build`) downloads both assets of
`src/data/verified-release.json`, **verifies size + SHA-256**, and writes them to `public/dl/`.
Those binaries are never committed: `public/dl/` is in `.gitignore` and `prepush-scan` fails on any
committed installer/archive path (`release-binary-committed`). Assets above the 24 MiB Pages upload
limit are skipped with a warning instead of breaking the deploy.

## Quality gates (CI `quality` job)

- **Bilingual route parity**: `node scripts/check-routes.mjs` — every `/en/…` page must have a `/zh/…`
  twin and vice versa.
- **Lighthouse** (desktop preset, official throttling, median of 3 runs): performance ≥ 0.95,
  accessibility ≥ 0.90, SEO ≥ 0.90 — assertions in `lighthouserc.json`.
- **Sanitization scan**: `scripts/prepush-scan.mjs --history` (credentials + internal-document patterns).

## i18n conventions

- **Prefixed routes**: `/en/`, `/zh/`, **English is the default** (Astro `prefixDefaultLocale: true`).
- **Root path `/`**: CF Pages Function `functions/index.ts` → 302 to `/en/` (English-first product
  policy; Chinese is opt-in via the header language switch). Static fallback `src/pages/index.astro`
  meta-refreshes to `/en/` (zero JS, never 404s).
- Copy dictionary: `src/i18n/dict.ts` (English baseline, all keys required; zh keeps key parity —
  enforced by CI). Page `lang` + hreflang (`en` / `zh` / `x-default`) emitted per locale; the language
  switch lives in the page header.
- Long term: locale packs move into the registry — adding a language becomes one PR, zero releases.

## Data flow from aibox-registry

```
aibox-registry (GitHub, single source of truth)
   │  push → Actions → repository_dispatch: registry-updated → this repo rebuilds
   ▼
build-time fetch of index.json + app detail (raw.githubusercontent, jsDelivr fallback;
   any failure → built-in placeholder data, the build never breaks — src/data/registry.ts)
   ▼
static HTML (catalog cards: name / difficulty / platforms / status) → Cloudflare Pages
```

- The page shows a source badge: `live · from registry` or `placeholder · registry unavailable`.

## VI (authoritative palette)

- Tokens in `src/styles/global.css` (`--aibox-*`): near-black `#0A0A0A`, brand green `#B6FB50`,
  cream `#FBF6E2` …; CTA = green background with black text.
- Type: Space Grotesk / Noto Sans SC (system fallback) / JetBrains Mono; pixel font Handjet **only
  for the brand wordmark**.
- Motif = rounded pixel squares (loading, bullets, section dividers, status dots).
- Anti-template rules: no gradient banners, no three-equal card grids, no glassmorphism, radius ≤ 4px;
  oversized type carries hierarchy; mood = “a reliable toolbox”.

## Development

```bash
pnpm install     # pnpm 11 (build-script allowlist lives in pnpm-workspace.yaml)
pnpm dev         # Astro dev server
pnpm build       # → dist/ (static) + dist/meta/* registry snapshots (aibox.im/meta channel)
node scripts/check-routes.mjs   # bilingual parity check
```

## TODO

- [ ] `www.aibox.im` → apex 301 redirect rule (created in the Cloudflare dashboard; token lacks Page-Rules permission)
- [ ] Email Routing: verify destination address + forward `hi@` / `support@` (dashboard; current catch-all drops mail)
- [ ] Download button island: runtime fetch of GitHub Releases latest (5-minute cache) — snapshot fallback is in place
- [ ] Content expansion: per-app tutorials, screenshots, blog


## Free code drop (`/api/free/*`)

Public giveaway page: `https://aibox.im/zh/free/` (and `/en/free/` + the other language routes).
Flow: Cloudflare Turnstile → click claim → only the winner receives the 8-character code (`POST /api/free/claim`).

- Campaigns/drops are configured in the private admin dashboard (`/giveaway`): daily count × days = total, first release time (Asia/Shanghai), optional public counts toggle (`show_counts`), pause/resume/end.
- Codes are ordinary `license_codes` rows in a dedicated `free-<campaignId>` batch; the public page only reads the campaign pool (`giveaway_codes`), never normal/paid batches.
- `GET /api/free/state` returns title/status/countdown/optional `{remaining, claimed, activated}` and latest claim/activation state — never any unclaimed code.
- Schedule is configured in Beijing time in the private admin; the public page converts every displayed time into the visitor's selected time zone (default **UTC**; 8 chips: UTC / Beijing / Tokyo / London / Berlin / New York / Los Angeles / Sydney).
- `POST /api/free/claim` verifies the Turnstile token server-side, enforces signed-cookie (1 claim per browser per campaign), hashed-IP cap (max 3 per campaign) and hourly rate buckets, then atomically claims one code with `UPDATE ... RETURNING`.
- Env needed on the Pages project: `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET` (plus existing `LICENSE_SIGNING_KEY` for signing the claim cookie). Missing config degrades to “temporarily unavailable”.
- Tables: `scripts/giveaway-schema.sql` (`giveaway_campaigns`, `giveaway_codes` in `aibox-telemetry`; only hashed cookie/IP identifiers are stored).
