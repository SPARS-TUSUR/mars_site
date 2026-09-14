# MARS Website and CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a modern animated website for the MARS engineering simulation environment with an editor-friendly CMS, automatic content layouts, gated distribution downloads, and Yandex Metrica.

**Architecture:** A single Next.js App Router application embeds Payload CMS and serves both public SSR pages and `/admin`. PostgreSQL stores content, users, release metadata, and download requests; private distribution files are streamed through signed server routes. Docker Compose runs the application and database behind Nginx on `141.8.192.217`.

**Tech Stack:** Node.js 24, Next.js 16.3.5, React 19.3.0, TypeScript, Payload CMS 3.89.0, PostgreSQL 17, Tailwind CSS 4.3.3, Motion 13.3.0, Zod 4.6.5, Vitest, Playwright, Docker Compose, Nginx.

**Spec:** `docs/superpowers/specs/2026-09-14-mars-site-redesign-design.md`

## Global Constraints

- The visual language represents engineering simulation, component diagrams, signal flow, oscilloscopes, and HIL; it contains no planet or space imagery.
- Editors manage content in `/admin`; published content must lay itself out without manual CSS or coordinates.
- Public content is server-rendered and remains readable before client JavaScript loads.
- Distribution binaries are never stored under `public/` and cannot be downloaded without a valid short-lived signed grant.
- Yandex Metrica never receives form values or other personal data and loads only after analytics consent.
- Existing public URLs must continue to resolve or permanently redirect.
- Motion respects `prefers-reduced-motion`, and expensive parallax is disabled on small screens.
- The application must remain functional when optional images, analytics configuration, or CMS content are absent.

---

### Task 1: Application foundation and repeatable local environment

**Files:**
- Create: `web/package.json`
- Create: `web/tsconfig.json`
- Create: `web/next.config.mjs`
- Create: `web/postcss.config.mjs`
- Create: `web/src/app/(frontend)/layout.tsx`
- Create: `web/src/app/(frontend)/page.tsx`
- Create: `web/src/app/(payload)/layout.tsx`
- Create: `web/src/app/(payload)/admin/[[...segments]]/page.tsx`
- Create: `web/src/app/(payload)/api/[...slug]/route.ts`
- Create: `web/src/payload.config.ts`
- Create: `web/src/lib/env.ts`
- Create: `web/vitest.config.ts`
- Create: `web/src/lib/env.test.ts`
- Create: `web/.env.example`
- Create: `web/Dockerfile`
- Create: `docker-compose.yml`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `env` with `DATABASE_URI`, `PAYLOAD_SECRET`, `DOWNLOAD_TOKEN_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_YANDEX_METRICA_ID`.
- Produces: Payload local API through `getPayload({ config })` and public Next.js routes.

- [ ] **Step 1: Write the environment validation test**

```ts
import { describe, expect, it } from 'vitest'
import { parseServerEnv } from './env'

describe('parseServerEnv', () => {
  it('rejects missing secrets and accepts a complete server configuration', () => {
    expect(() => parseServerEnv({ DATABASE_URI: 'postgres://db' })).toThrow()
    expect(parseServerEnv({
      DATABASE_URI: 'postgres://db',
      PAYLOAD_SECRET: 'p'.repeat(32),
      DOWNLOAD_TOKEN_SECRET: 'd'.repeat(32),
      NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000',
    }).NEXT_PUBLIC_SERVER_URL).toBe('http://localhost:3000')
  })
})
```

- [ ] **Step 2: Run the focused test and confirm it fails because `parseServerEnv` is absent**

Run: `cd web && npm test -- src/lib/env.test.ts`

- [ ] **Step 3: Create the Next/Payload package, route groups, Payload config, Zod environment parser, and Docker files**

`parseServerEnv(input: Record<string, string | undefined>): ServerEnv` must validate both secrets at 32 or more characters, use PostgreSQL through `@payloadcms/db-postgres`, use the Lexical editor, and expose media from a persistent `/app/media` volume. `docker-compose.yml` must define `app`, `db`, and named `postgres_data`/`media_data` volumes with health checks and no public PostgreSQL port.

- [ ] **Step 4: Install dependencies and run foundation checks**

Run: `cd web && npm install && npm test -- src/lib/env.test.ts && npm run typecheck && npm run build`

Expected: one passing environment suite, TypeScript exit 0, Next.js production build exit 0.

- [ ] **Step 5: Commit the foundation**

```bash
git add .gitignore docker-compose.yml web
git commit -m "feat: scaffold MARS website and Payload CMS"
```

### Task 2: CMS schema, roles, drafts, and automatic presentation metadata

**Files:**
- Create: `web/src/collections/Users.ts`
- Create: `web/src/collections/Media.ts`
- Create: `web/src/collections/ContentItems.ts`
- Create: `web/src/collections/Releases.ts`
- Create: `web/src/collections/DownloadRequests.ts`
- Create: `web/src/globals/SiteSettings.ts`
- Create: `web/src/lib/access.ts`
- Create: `web/src/lib/content.ts`
- Create: `web/src/lib/content.test.ts`
- Modify: `web/src/payload.config.ts`

**Interfaces:**
- Produces: `ContentKind = 'news' | 'project' | 'publication' | 'help' | 'example' | 'video'`.
- Produces: `CardVariant = 'standard' | 'wide' | 'featured'`.
- Produces: `normalizeCardPresentation(item): { variant: CardVariant; hasCover: boolean; fileKind?: string }`.
- Produces: Payload slugs `users`, `media`, `content-items`, `releases`, `download-requests`, and global `site-settings`.

- [ ] **Step 1: Write tests for safe automatic card presentation**

```ts
import { describe, expect, it } from 'vitest'
import { normalizeCardPresentation } from './content'

describe('normalizeCardPresentation', () => {
  it('falls back safely when an editor omits a cover or variant', () => {
    expect(normalizeCardPresentation({ title: 'Материал', cover: null })).toEqual({
      variant: 'standard',
      hasCover: false,
    })
  })
  it('preserves only supported variants', () => {
    expect(normalizeCardPresentation({ title: 'Проект', variant: 'featured', cover: 1 }).variant).toBe('featured')
  })
})
```

- [ ] **Step 2: Run the focused tests and confirm the missing module failure**

Run: `cd web && npm test -- src/lib/content.test.ts`

- [ ] **Step 3: Implement collections and access rules**

`Users` must use Payload auth and a required `role` field (`admin` or `editor`). Public read access is limited to published `ContentItems`, published `Releases`, and media referenced by published documents. Only admins can read `DownloadRequests` and manage users. Editors can create and publish editorial content and releases. Enable drafts and versions for content and releases. `SiteSettings` stores navigation, contacts, hero copy, footer copy, and the Metrica counter ID.

- [ ] **Step 4: Generate Payload types and verify schema tests**

Run: `cd web && npm run payload generate:types && npm test -- src/lib/content.test.ts && npm run typecheck`

- [ ] **Step 5: Commit the CMS schema**

```bash
git add web/src/collections web/src/globals web/src/lib web/src/payload-types.ts web/src/payload.config.ts
git commit -m "feat: add editorial CMS schema"
```

### Task 3: Design system, navigation, and accessible motion primitives

**Files:**
- Create: `web/src/app/(frontend)/globals.css`
- Create: `web/src/components/brand/Logo.tsx`
- Create: `web/src/components/layout/SiteHeader.tsx`
- Create: `web/src/components/layout/SiteFooter.tsx`
- Create: `web/src/components/layout/MobileMenu.tsx`
- Create: `web/src/components/ui/Button.tsx`
- Create: `web/src/components/ui/Reveal.tsx`
- Create: `web/src/components/ui/SignalGrid.tsx`
- Create: `web/src/components/layout/SiteHeader.test.tsx`
- Modify: `web/src/app/(frontend)/layout.tsx`

**Interfaces:**
- Produces: `<SiteHeader settings={SiteSettingsData} />`, `<SiteFooter settings={SiteSettingsData} />`, `<Reveal delay?: number>`, `<SignalGrid />`.
- Consumes: `SiteSettings` from Task 2.

- [ ] **Step 1: Write an accessibility test for desktop and mobile navigation**

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { SiteHeader } from './SiteHeader'

it('opens the mobile menu and exposes named navigation links', async () => {
  render(<SiteHeader settings={{ navigation: [{ label: 'Возможности', href: '/capabilities' }] }} />)
  await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
  expect(screen.getByRole('navigation', { name: 'Мобильная навигация' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Возможности' })).toHaveAttribute('href', '/capabilities')
})
```

- [ ] **Step 2: Run the test and confirm the missing component failure**

Run: `cd web && npm test -- src/components/layout/SiteHeader.test.tsx`

- [ ] **Step 3: Implement the shared visual system**

Define color, spacing, radius, shadow, and type tokens in CSS. Build a sticky translucent header, keyboard-operable mobile dialog, footer, logo based on an M node connection, button variants, reveal wrapper using Motion, and SVG signal grid. Use `motion-reduce` styles and keep all navigation links server-rendered.

- [ ] **Step 4: Verify the component suite and types**

Run: `cd web && npm test -- src/components/layout/SiteHeader.test.tsx && npm run typecheck`

- [ ] **Step 5: Commit the design system**

```bash
git add web/src/app web/src/components
git commit -m "feat: add MARS design system and navigation"
```

### Task 4: Product imagery and animated home page

**Files:**
- Create: `web/public/images/mars-schematic.webp`
- Create: `web/public/images/mars-oscilloscope.webp`
- Create: `web/public/images/mars-interface.webp`
- Create: `web/src/components/home/Hero.tsx`
- Create: `web/src/components/home/Capabilities.tsx`
- Create: `web/src/components/home/Workflow.tsx`
- Create: `web/src/components/home/UseCases.tsx`
- Create: `web/src/components/home/ProductGallery.tsx`
- Create: `web/src/components/home/ResourceHighlights.tsx`
- Create: `web/src/components/home/Hero.test.tsx`
- Modify: `web/src/app/(frontend)/page.tsx`

**Interfaces:**
- Produces: home sections that accept plain serializable content and published `ContentItems`.
- Consumes: `<Reveal>`, `<SignalGrid>`, `Button`, and CMS data from Tasks 2-3.

- [ ] **Step 1: Write the hero semantic and CTA test**

```tsx
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Hero } from './Hero'

it('describes engineering simulation and links to the gated download flow', () => {
  render(<Hero />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('моделирования')
  expect(screen.getByRole('link', { name: /скачать/i })).toHaveAttribute('href', '/download')
  expect(screen.getByAltText(/интерфейс СМ МАРС/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the hero test and confirm failure**

Run: `cd web && npm test -- src/components/home/Hero.test.tsx`

- [ ] **Step 3: Optimize real `mars_alt` screenshots and implement home sections**

Use the real screenshots from `D:\work_project\mars_alt\screen` and `D:\work_project\mars_alt\screenshots`. Crop only application chrome that does not identify the product, preserve UI text, export WebP with useful intrinsic dimensions, and add descriptive alt text. Hero animation draws SVG connections and waveform paths; pointer parallax is capped at 8px and disabled below 768px or when reduced motion is requested.

- [ ] **Step 4: Verify home page tests and production build**

Run: `cd web && npm test -- src/components/home/Hero.test.tsx && npm run build`

- [ ] **Step 5: Commit the home page**

```bash
git add web/public/images web/src/components/home web/src/app
git commit -m "feat: build animated MARS product home page"
```

### Task 5: Automatic content listings, detail pages, filters, and legacy URLs

**Files:**
- Create: `web/src/components/content/ContentCard.tsx`
- Create: `web/src/components/content/ContentGrid.tsx`
- Create: `web/src/components/content/ContentFilters.tsx`
- Create: `web/src/components/content/DocumentLink.tsx`
- Create: `web/src/components/content/VideoEmbed.tsx`
- Create: `web/src/components/content/ContentGrid.test.tsx`
- Create: `web/src/app/(frontend)/materials/page.tsx`
- Create: `web/src/app/(frontend)/materials/[slug]/page.tsx`
- Create: `web/src/app/(frontend)/projects/page.tsx`
- Create: `web/src/app/(frontend)/news/page.tsx`
- Create: `web/src/app/(frontend)/help/[[...slug]]/page.tsx`
- Create: `web/src/app/(frontend)/examples/page.tsx`
- Modify: `web/next.config.mjs`

**Interfaces:**
- Produces: `<ContentGrid items: ContentItemData[]>` with deterministic standard/wide/featured placement.
- Produces: `getPublishedContent(kind, filters)` and `getContentBySlug(slug)` server queries.
- Consumes: `normalizeCardPresentation` from Task 2.

- [ ] **Step 1: Write grid behavior tests for varying content counts and missing media**

```tsx
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ContentGrid } from './ContentGrid'

it.each([1, 2, 3, 7])('renders %i items without requiring editor coordinates', (count) => {
  const items = Array.from({ length: count }, (_, index) => ({
    id: String(index), kind: 'publication', title: `Очень длинный заголовок материала ${index}`, slug: `item-${index}`,
  }))
  render(<ContentGrid items={items} />)
  expect(screen.getAllByRole('article')).toHaveLength(count)
  expect(screen.getAllByTestId('cover-fallback')).toHaveLength(count)
})
```

- [ ] **Step 2: Run the grid test and confirm failure**

Run: `cd web && npm test -- src/components/content/ContentGrid.test.tsx`

- [ ] **Step 3: Implement content components, routes, pagination, filters, and redirects**

Cards use CSS Grid and `data-variant`, clamp titles/descriptions, provide a generated fallback, and never require editor-entered dimensions. Add permanent redirects for `/publications.html`, `/projects.html`, `/news.html`, `/instructions.html`, `/examples.html`, `/vozmoznosti.html`, `/contacts.html`, and `/forum.html` to their new equivalents.

- [ ] **Step 4: Verify content tests and route build**

Run: `cd web && npm test -- src/components/content/ContentGrid.test.tsx && npm run build`

- [ ] **Step 5: Commit public content routes**

```bash
git add web/src/components/content web/src/app web/next.config.mjs
git commit -m "feat: add automatic CMS content pages"
```

### Task 6: Gated questionnaire and signed distribution delivery

**Files:**
- Create: `web/src/lib/download/schema.ts`
- Create: `web/src/lib/download/token.ts`
- Create: `web/src/lib/download/token.test.ts`
- Create: `web/src/app/(frontend)/download/page.tsx`
- Create: `web/src/components/download/DownloadForm.tsx`
- Create: `web/src/app/api/download-access/route.ts`
- Create: `web/src/app/api/download/[token]/route.ts`
- Create: `web/src/app/api/admin/download-requests.csv/route.ts`
- Create: `web/src/components/download/DownloadForm.test.tsx`

**Interfaces:**
- Produces: `DownloadQuestionnaire` Zod schema.
- Produces: `signDownloadGrant({ requestId, releaseId, expiresAt }): string`.
- Produces: `verifyDownloadGrant(token): { requestId: string; releaseId: string; expiresAt: number }` or throws.
- Produces: `POST /api/download-access` returning `{ downloadUrl: string }` after persistence.
- Produces: `GET /api/download/:token` streaming the private release.

- [ ] **Step 1: Write token and form behavior tests**

```ts
import { expect, it } from 'vitest'
import { signDownloadGrant, verifyDownloadGrant } from './token'

it('rejects tampered and expired download grants', () => {
  const token = signDownloadGrant({ requestId: 'r1', releaseId: 'v1', expiresAt: Date.now() + 60_000 })
  expect(verifyDownloadGrant(token).releaseId).toBe('v1')
  expect(() => verifyDownloadGrant(`${token}x`)).toThrow('Invalid download grant')
  const expired = signDownloadGrant({ requestId: 'r1', releaseId: 'v1', expiresAt: Date.now() - 1 })
  expect(() => verifyDownloadGrant(expired)).toThrow('Download grant expired')
})
```

The component test must choose `individual` and assert that organization fields disappear, choose `company` and assert that organization name becomes required, and assert that submission is disabled until consent is checked.

- [ ] **Step 2: Run focused tests and confirm missing implementation failures**

Run: `cd web && npm test -- src/lib/download/token.test.ts src/components/download/DownloadForm.test.tsx`

- [ ] **Step 3: Implement the conditional form, server validation, request persistence, signing, CSV export, and private streaming**

Use HMAC-SHA256 with `DOWNLOAD_TOKEN_SECRET`, a 10-minute expiry, constant-time signature comparison, and a recorded `downloadedAt` value. Normalize names without changing letters, lowercase email, never include questionnaire values in the token, logs, URL, or analytics. Stream only the active published release resolved by server-side ID and set `Content-Disposition`, `Content-Length`, `Accept-Ranges`, and `X-Content-Type-Options: nosniff`.

- [ ] **Step 4: Run focused and integration tests**

Run: `cd web && npm test -- src/lib/download/token.test.ts src/components/download/DownloadForm.test.tsx && npm run typecheck`

- [ ] **Step 5: Commit gated downloads**

```bash
git add web/src/lib/download web/src/components/download web/src/app
git commit -m "feat: gate distribution downloads behind questionnaire"
```

### Task 7: Consent-aware Yandex Metrica and conversion goals

**Files:**
- Create: `web/src/lib/analytics/consent.ts`
- Create: `web/src/lib/analytics/events.ts`
- Create: `web/src/lib/analytics/consent.test.ts`
- Create: `web/src/components/analytics/ConsentBanner.tsx`
- Create: `web/src/components/analytics/YandexMetrica.tsx`
- Modify: `web/src/app/(frontend)/layout.tsx`
- Modify: `web/src/components/download/DownloadForm.tsx`
- Modify: `web/src/components/content/DocumentLink.tsx`
- Modify: `web/src/components/content/VideoEmbed.tsx`

**Interfaces:**
- Produces: `ConsentState = 'unknown' | 'accepted' | 'rejected'`.
- Produces: `readAnalyticsConsent()`, `writeAnalyticsConsent(state)`, `trackGoal(goal)`.
- Produces goals: `download_form_open`, `download_form_submit`, `distribution_download`, `document_download`, `video_start`, `contact_open`, `content_filter`.

- [ ] **Step 1: Write consent persistence tests**

```ts
import { beforeEach, expect, it } from 'vitest'
import { readAnalyticsConsent, writeAnalyticsConsent } from './consent'

beforeEach(() => localStorage.clear())
it('defaults to unknown and persists explicit choices', () => {
  expect(readAnalyticsConsent()).toBe('unknown')
  writeAnalyticsConsent('rejected')
  expect(readAnalyticsConsent()).toBe('rejected')
})
```

- [ ] **Step 2: Run the focused test and confirm failure**

Run: `cd web && npm test -- src/lib/analytics/consent.test.ts`

- [ ] **Step 3: Implement consent and conditional script loading**

Load `https://mc.yandex.ru/metrika/tag.js` only for `accepted` consent and a numeric configured counter ID. Initialize with `clickmap`, `trackLinks`, and `accurateTrackBounce`; leave `webvisor` disabled. `trackGoal` must no-op before consent and pass only the fixed goal name without questionnaire data.

- [ ] **Step 4: Run analytics tests and type checking**

Run: `cd web && npm test -- src/lib/analytics/consent.test.ts && npm run typecheck`

- [ ] **Step 5: Commit analytics**

```bash
git add web/src/lib/analytics web/src/components/analytics web/src/app web/src/components
git commit -m "feat: add consent-aware Yandex Metrica"
```

### Task 8: Content migration, initial settings, and release import

**Files:**
- Create: `web/scripts/seed.ts`
- Create: `web/scripts/extract-legacy-content.ts`
- Create: `web/scripts/extract-legacy-content.test.ts`
- Create: `web/seed-data/content.json`
- Create: `web/seed-data/site-settings.json`
- Create: `web/public/legacy/README.md`
- Modify: `web/package.json`

**Interfaces:**
- Produces: `extractLegacyPage(html, sourcePath): SeedContentItem`.
- Produces: `npm run seed` idempotently upserting settings, content, media, and the current release.
- Consumes: original root HTML files, `local/` assets, and `local/exe/mars-setup.exe`.

- [ ] **Step 1: Write a fixture-based extraction test**

```ts
import { expect, it } from 'vitest'
import { extractLegacyPage } from './extract-legacy-content'

it('extracts title and body while dropping legacy navigation and scripts', () => {
  const result = extractLegacyPage('<header>old</header><main><h1>Справка</h1><p>Текст</p></main><script>alert(1)</script>', 'instructions.html')
  expect(result.title).toBe('Справка')
  expect(result.html).toContain('<p>Текст</p>')
  expect(result.html).not.toContain('<script')
})
```

- [ ] **Step 2: Run extraction test and confirm failure**

Run: `cd web && npm test -- scripts/extract-legacy-content.test.ts`

- [ ] **Step 3: Implement sanitized extraction and idempotent seeding**

Extract meaningful main/article content with Cheerio, remove scripts, forms, inline event handlers, old headers/footers, and unsafe URLs. Seed settings and editorial entries with stable slugs; copy the existing installer into the private media volume during the seed run and create its release record without exposing it under `public/`.

- [ ] **Step 4: Run extraction and dry-run seed validation**

Run: `cd web && npm test -- scripts/extract-legacy-content.test.ts && npm run seed:dry`

- [ ] **Step 5: Commit migration tooling and seed data**

```bash
git add web/scripts web/seed-data web/public/legacy web/package.json
git commit -m "feat: migrate legacy MARS site content"
```

### Task 9: End-to-end, responsive, accessibility, and failure-state verification

**Files:**
- Create: `web/playwright.config.ts`
- Create: `web/e2e/public-site.spec.ts`
- Create: `web/e2e/download-flow.spec.ts`
- Create: `web/e2e/admin-release.spec.ts`
- Create: `web/e2e/analytics-consent.spec.ts`
- Create: `web/e2e/responsive-layout.spec.ts`
- Modify: `web/package.json`

**Interfaces:**
- Consumes all public, CMS, download, and analytics interfaces from Tasks 1-8.
- Produces repeatable `npm run test:e2e` acceptance evidence.

- [ ] **Step 1: Write Playwright acceptance scenarios**

Tests must verify desktop and 390px mobile navigation, no horizontal overflow, one/two/three/seven-card layouts, missing-cover fallback, reduced-motion computed styles, CMS login, draft/publish workflow, release activation, conditional questionnaire fields, rejection of direct private media access, signed download response headers, analytics script absence before consent, and fixed goal calls after consent.

- [ ] **Step 2: Run end-to-end tests and record the initial failures**

Run: `cd web && npm run test:e2e`

- [ ] **Step 3: Fix only defects exposed by the acceptance scenarios**

Apply focused changes in the owning components and routes. Do not loosen assertions that reflect the approved spec.

- [ ] **Step 4: Run the complete local verification suite**

Run: `cd web && npm test && npm run typecheck && npm run lint && npm run build && npm run test:e2e`

Expected: all commands exit 0 with no failed test.

- [ ] **Step 5: Commit acceptance coverage and fixes**

```bash
git add web
git commit -m "test: verify MARS website user journeys"
```

### Task 10: Production deployment, backups, DNS-ready TLS, and smoke tests

**Files:**
- Create: `deploy/nginx/se-mars.ru.conf`
- Create: `deploy/scripts/deploy.ps1`
- Create: `deploy/scripts/backup.sh`
- Create: `deploy/scripts/restore.md`
- Create: `deploy/systemd/mars-site-backup.service`
- Create: `deploy/systemd/mars-site-backup.timer`
- Create: `deploy/README.md`

**Interfaces:**
- Produces: Nginx virtual host proxying to `127.0.0.1:3000` with upload limits, range requests, cache headers, and security headers.
- Produces: daily PostgreSQL/media backups with 14-day retention.
- Consumes: Docker Compose stack and environment variables from Task 1.

- [ ] **Step 1: Write local deployment configuration checks**

`deploy/README.md` must list exact environment variables, initial admin creation, DNS records (`@` and `www` to `141.8.192.217`), backup location, restore steps, counter ID configuration, and certificate issuance conditions.

- [ ] **Step 2: Build the production image locally**

Run: `docker compose config && docker compose build`

Expected: Compose config renders successfully and application image builds.

- [ ] **Step 3: Inspect server, back up existing state, upload release, and start containers**

Use read-only commands first to identify OS, available disk/RAM, Docker, Nginx, current virtual hosts, and existing web roots. Create timestamped backups before changing existing files. Upload the repository release, create server-only secrets with restrictive permissions, run database migration/seed, start containers, validate `docker compose ps`, and test the app at `127.0.0.1:3000`.

- [ ] **Step 4: Install and validate Nginx and backup timer**

Install the site config, run `nginx -t`, reload only after a successful check, enable the backup timer, run one manual backup, and verify that both database and media archives exist and are non-empty.

- [ ] **Step 5: Configure TLS when DNS resolves and run public smoke tests**

Confirm `se-mars.ru` and `www.se-mars.ru` resolve to `141.8.192.217` before requesting certificates. Then issue Let's Encrypt certificates, enable HTTP-to-HTTPS redirect, and verify `/`, `/materials`, `/download`, `/admin`, a published detail page, questionnaire submission, signed download, consent-controlled Metrica request, and security/cache headers. If DNS remains unavailable, leave the validated HTTP virtual host ready and report the exact records the user must create.

- [ ] **Step 6: Commit deployment assets and record deployment evidence**

```bash
git add deploy
git commit -m "ops: add production deployment and backups"
```

Run before declaring completion: `cd web && npm test && npm run typecheck && npm run lint && npm run build && npm run test:e2e`, followed by server-side `docker compose ps`, Nginx config test, backup artifact checks, and HTTP/HTTPS smoke tests.
