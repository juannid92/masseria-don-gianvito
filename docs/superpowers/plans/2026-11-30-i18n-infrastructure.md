# i18n Infrastructure + IT/EN Baseline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Install react-i18next, set up URL-prefix routing (`/en/`, `/fr/`, etc.), create Italian + English translation files for all namespaces, add hreflang SEO tags, and add a LanguageSwitcher component — with Italian as default at `/` and English fully working at `/en/*`.

**Architecture:** TanStack Start catch-all route `$locale` wraps existing pages. `react-i18next` provides `useTranslation()` hook server-side via custom SSR plugin. Translation JSON files live in `src/locales/{lang}/{namespace}.json`. A `<LanguageSwitcher>` in the Header lets users change language; preference persisted in cookie `i18n_lang`.

**Tech Stack:** TypeScript, React 19, TanStack Start v1.168, react-i18next, i18next, Cloudflare Pages SSR

**Spec:** docs/superpowers/specs/2026-11-30-i18n-design.md

## Global Constraints

- Animations are sacred: do not modify GSAP, Lenis, ScrollTrigger, Framer Motion, CSS transitions/animations, or scroll-driven effects.
- Runtime: Cloudflare Workers (no Node-only APIs in server code). i18next must be initialized without `fs` access on server.
- Data source: `src/data/masseria.ts` remains single source of truth for business data. Product names/prices stay in Italian; only UI labels are translated.
- Commits: conventional format. End with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- ASCII-only in public text files.
- Build command: `bun run build`.
- Italian is the default language at `/` (no prefix). All other languages use `/{locale}/` prefix.
- Supported locales: `it`, `en`, `fr`, `de`, `es`, `ru`, `zh`. Only `it` and `en` get full translations in this plan; others get stub files.

## Review Focus

1. SSR hydration mismatch: if i18next initializes differently on server vs client, React throws hydration errors. The locale must be determined from the URL path before rendering, not from localStorage.
2. Missing translation key fallback: if a key is missing in `en/common.json`, the UI must show the Italian fallback, not a blank string or error.
3. hreflang tags must include self-referencing entry (`hreflang="it"` pointing to current page) plus all alternates — Google requires this.
4. Catch-all `$locale` route must not shadow existing routes like `/legali/privacy` — TanStack Start route precedence must be verified.
5. LanguageSwitcher must not cause a full page reload — it should use TanStack Router's `navigate()` with the new locale prefix.

---

### Task 1: Install i18n dependencies and create config

**Files:**
- Modify: `package.json` (add dependencies)
- Create: `src/lib/i18n.ts`
- Create: `src/locales/it/common.json`
- Create: `src/locales/en/common.json`
- Create: `src/locales/fr/common.json` (stub)
- Create: `src/locales/de/common.json` (stub)
- Create: `src/locales/es/common.json` (stub)
- Create: `src/locales/ru/common.json` (stub)
- Create: `src/locales/zh/common.json` (stub)

**Interfaces:**
- Produces: `initI18n(locale: string): Promise<i18n>` — initializes i18next with the given locale, loading translations from bundled JSON (no fs/network). Returns the i18n instance.
- Produces: `SUPPORTED_LOCALES = ["it", "en", "fr", "de", "es", "ru", "zh"] as const`
- Produces: `DEFAULT_LOCALE = "it" as const`
- Produces: `type Locale = typeof SUPPORTED_LOCALES[number]`

- [ ] **Step 1: Install dependencies**

Run: `cd /home/giovannimacina/Progetti/masseria-don-gianvito && bun add i18next react-i18next i18next-resources-to-backend`
Expected: packages added to package.json

- [ ] **Step 2: Create `src/lib/i18n.ts`**

Signature:
```typescript
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";

export const SUPPORTED_LOCALES = ["it", "en", "fr", "de", "es", "ru", "zh"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "it";

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export async function initI18n(locale: Locale) {
  const instance = i18next.createInstance();
  await instance
    .use(initReactI18next)
    .use(
      resourcesToBackend((lng: string, ns: string) =>
        import(`../locales/${lng}/${ns}.json`).then((m) => m.default),
      ),
    )
    .init({
      lng: locale,
      fallbackLng: DEFAULT_LOCALE,
      supportedLngs: [...SUPPORTED_LOCALES],
      ns: ["common", "home", "market", "journey", "agriturismo", "eventi"],
      defaultNS: "common",
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  return instance;
}
```

- [ ] **Step 3: Create Italian `common.json` with core UI strings**

Extract from existing Header, Footer, CookieBanner, StickyContactBar, and error pages. Keys: `nav.explore`, `nav.storia`, `nav.luogo`, `nav.filiera`, `nav.tavola`, `nav.market`, `nav.eventi`, `nav.chiSiamo`, `nav.contatti`, `footer.contatti`, `footer.legal.privacy`, `footer.legal.cookie`, `footer.copyright`, `cta.prenota`, `cta.ordina`, `cta.scriviWhatsapp`, `cta.chiama`, `error.notFound.title`, `error.notFound.message`, `error.notFound.cta`, `error.generic.title`, `cookie.banner.message`, `cookie.banner.accept`, `cookie.banner.preferences`, `reviewBadge.reviews`.

- [ ] **Step 4: Create English `common.json` with translated strings**

Same keys as Italian, professionally translated to English.

- [ ] **Step 5: Create stub files for fr/de/es/ru/zh**

Each contains only `{}` (empty object). Fallback to Italian will handle missing keys.

- [ ] **Step 6: Verify build passes**

Run: `bun run build 2>&1 | tail -5`
Expected: `✓ built in` with no errors

- [ ] **Step 7: Commit**

```bash
git add package.json src/lib/i18n.ts src/locales/
git commit -m "feat(i18n): install react-i18next and create translation file structure

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Add `$locale` catch-all route and SSR i18n initialization

**Files:**
- Create: `src/routes/$locale.tsx`
- Modify: `src/routes/__root.tsx` (wrap Outlet with I18nextProvider)
- Modify: `src/start.ts` (add locale detection middleware)

**Interfaces:**
- Consumes: `initI18n`, `isValidLocale`, `DEFAULT_LOCALE`, `Locale` from `src/lib/i18n.ts`
- Produces: `useCurrentLocale(): Locale` — custom hook returning current locale from route params
- Produces: Locale-aware `<Outlet />` wrapped in `I18nextProvider` so all child routes have access to `useTranslation()`

- [ ] **Step 1: Create `src/routes/$locale.tsx`**

This catch-all route extracts the locale from the URL, validates it, initializes i18n, and renders child routes inside an I18nextProvider. Invalid locales redirect to `/` (Italian default). The route uses `createFileRoute("/$locale")` with a `beforeLoad` that calls `initI18n(params.locale)` and stores the i18n instance in route context.

- [ ] **Step 2: Modify `__root.tsx` to pass i18n context**

The root layout's `<Outlet />` must be wrapped so that both prefixed (`/en/...`) and unprefixed (`/`) routes get i18n. For unprefixed routes, initialize with `DEFAULT_LOCALE`. Add a `RootI18nWrapper` component that reads locale from router state and provides the i18n instance.

- [ ] **Step 3: Add locale detection middleware in `start.ts`**

For requests to `/` (no locale prefix), read `Accept-Language` header. If it matches a supported non-Italian locale, return a 302 redirect to `/{locale}/`. Otherwise serve Italian at `/`. This middleware runs before TanStack Router handling.

- [ ] **Step 4: Verify build passes and `/en/` returns 200**

Run: `bun run build 2>&1 | tail -5`
Expected: build succeeds

- [ ] **Step 5: Commit**

```bash
git add src/routes/$locale.tsx src/routes/__root.tsx src/start.ts
git commit -m "feat(i18n): add $locale catch-all route with SSR i18n initialization

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Migrate homepage to i18n (IT + EN)

**Files:**
- Create: `src/locales/it/home.json`
- Create: `src/locales/en/home.json`
- Modify: `src/components/home/Hero.tsx`
- Modify: `src/components/home/IlManifesto.tsx`
- Modify: `src/components/home/LaStoria.tsx`
- Modify: `src/components/home/IlLuogo.tsx`
- Modify: `src/components/home/LaFiliera.tsx`
- Modify: `src/components/home/LaTavola.tsx`
- Modify: `src/components/home/LaVoce.tsx`
- Modify: `src/components/home/Prenota.tsx`
- Modify: `src/routes/index.tsx` (translate meta tags)

**Interfaces:**
- Consumes: `useTranslation()` from react-i18next
- Consumes: `MASSERIA`, `ANIME`, `ATTI`, `HEADER_SEZIONI` from `src/data/masseria.ts` (data stays Italian; labels translated)
- Produces: All homepage components render correctly in both IT and EN

- [ ] **Step 1: Extract all hardcoded Italian strings from homepage components into `home.json` keys**

Read each component, identify every user-visible string, create corresponding key in `it/home.json`.

- [ ] **Step 2: Translate all keys to English in `en/home.json`**

Professional translation maintaining tone and brand voice.

- [ ] **Step 3: Replace hardcoded strings with `t("home.keyName")` in each component**

Add `const { t } = useTranslation();` at top of each component function. Replace strings.

- [ ] **Step 4: Translate meta tags in `index.tsx` head() export**

Use `t()` for title, description, og:title, og:description. Note: `head()` is static — may need `useTranslation` in a wrapper or pass locale to head function.

- [ ] **Step 5: Verify build passes**

Run: `bun run build 2>&1 | tail -5`
Expected: build succeeds

- [ ] **Step 6: Commit**

```bash
git add src/locales/it/home.json src/locales/en/home.json src/components/home/ src/routes/index.tsx
git commit -m "feat(i18n): migrate homepage components to i18n with IT+EN translations

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Add hreflang SEO tags and sitemap multilingual entries

**Files:**
- Modify: `src/routes/__root.tsx` (add hreflang link tags)
- Modify: `public/sitemap.xml` (add alternate language entries)
- Create: `src/lib/i18n-seo.ts`

**Interfaces:**
- Consumes: `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`, `Locale` from `src/lib/i18n.ts`
- Produces: `getHreflangTags(currentPath: string, currentLocale: Locale): Array<{ rel: string; hreflang: string; href: string }>` — returns array of link tag props for all language alternates including self
- Produces: Updated sitemap.xml with `<xhtml:link rel="alternate" hreflang="...">` entries for each URL

- [ ] **Step 1: Create `src/lib/i18n-seo.ts`**

Function `getHreflangTags` generates one entry per supported locale. For Italian, href is `https://www.masseriadongianvito.it{path}`. For others, `https://www.masseriadongianvito.it/{locale}{path}`. Also includes `x-default` pointing to Italian version.

- [ ] **Step 2: Add hreflang tags to `__root.tsx` head**

In the root layout, compute hreflang tags based on current route path and locale. Render as `<link rel="alternate" hreflang="..." href="..." />` in `<HeadContent>`.

- [ ] **Step 3: Update `sitemap.xml` with multilingual entries**

Add `xmlns:xhtml="http://www.w3.org/1999/xhtml"` namespace. For each existing URL, add `<xhtml:link>` alternates for all 7 locales.

- [ ] **Step 4: Verify build passes**

Run: `bun run build 2>&1 | tail -5`
Expected: build succeeds

- [ ] **Step 5: Commit**

```bash
git add src/lib/i18n-seo.ts src/routes/__root.tsx public/sitemap.xml
git commit -m "feat(i18n): add hreflang tags and multilingual sitemap entries

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Add LanguageSwitcher component to Header

**Files:**
- Create: `src/components/site/LanguageSwitcher.tsx`
- Modify: `src/components/site/Header.tsx`
- Modify: `src/locales/it/common.json` (add switcher labels if needed)
- Modify: `src/locales/en/common.json`

**Interfaces:**
- Consumes: `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`, `Locale` from `src/lib/i18n.ts`
- Consumes: `useCurrentLocale()` from Task 2
- Consumes: TanStack Router `useNavigate()` for client-side navigation
- Produces: `<LanguageSwitcher />` — dropdown showing current language with flag emoji + native name, expands to show all supported locales. Clicking a locale navigates to the same page path with the new locale prefix. Saves selection to cookie `i18n_lang`.

- [ ] **Step 1: Create `LanguageSwitcher.tsx`**

Component renders a button with current locale flag + name. On click, shows dropdown list. Each option navigates to `/{newLocale}{currentPathWithoutLocale}` using TanStack Router navigate. Sets cookie `i18n_lang` with 1-year expiry. Uses design tokens matching existing Header style (font-eyebrow, oro-antico accents).

- [ ] **Step 2: Integrate into Header.tsx**

Add `<LanguageSwitcher />` in the desktop nav bar (right side, before CTA) and in mobile menu. Position consistent with existing Header layout.

- [ ] **Step 3: Verify build passes**

Run: `bun run build 2>&1 | tail -5`
Expected: build succeeds

- [ ] **Step 4: Commit**

```bash
git add src/components/site/LanguageSwitcher.tsx src/components/site/Header.tsx src/locales/
git commit -m "feat(i18n): add LanguageSwitcher component to Header

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Create stub translation files for remaining namespaces (FR/DE/ES/RU/ZH)

**Files:**
- Create: `src/locales/{fr,de,es,ru,zh}/{home,market,journey,agriturismo,eventi}.json`

**Interfaces:**
- Consumes: namespace list from `src/lib/i18n.ts`
- Produces: Empty JSON objects `{}` for each locale×namespace combination not yet translated. Ensures i18next doesn't throw missing-file errors when these locales are selected.

- [ ] **Step 1: Generate all stub files**

Create empty `{}` JSON files for each of the 5 remaining locales × 5 non-common namespaces (home, market, journey, agriturismo, eventi). Total: 25 files.

- [ ] **Step 2: Verify build passes**

Run: `bun run build 2>&1 | tail -5`
Expected: build succeeds, no missing module errors

- [ ] **Step 3: Commit**

```bash
git add src/locales/
git commit -m "chore(i18n): add stub translation files for FR/DE/ES/RU/ZH namespaces

Fallback to Italian handles missing keys until translations are added.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```