import { useEffect, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { I18nextProvider } from "react-i18next";

import { AnimationShell } from "@/components/site/AnimationShell";
import { initI18n, DEFAULT_LOCALE, isValidLocale, type Locale } from "@/lib/i18n";

import appCss from "../styles.css?url";
import fontsCss from "../fonts.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CookieBanner } from "@/components/site/CookieBanner";
import { StickyContactBar } from "@/components/site/StickyContactBar";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { getHreflangTags } from "@/lib/i18n-seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[color:var(--bianco-calce)] px-4 pt-[var(--page-header-safe-offset)]">
      <HeadContent />
      {/* 404 DEVE AVERE NOINDEX */}
      <title>Pagina non trovata — Masseria Don Gianvito</title>
      <meta name="robots" content="noindex, nofollow" />
      <link rel="canonical" href={getAbsoluteUrl("/404")} />

      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-[color:var(--carbone)]">404</h1>
        <h2 className="mt-4 font-display text-2xl text-[color:var(--carbone)]">
          Pagina non trovata
        </h2>
        <div className="hairline-oro mx-auto mt-6 max-w-[120px]" />
        <p className="mt-6 text-[16px] text-[color:var(--carbone)]/70">
          La pagina che cerchi non esiste o è stata spostata.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="font-eyebrow inline-flex items-center justify-center border border-[color:var(--oro-antico)] px-8 py-3 text-[14px] text-[color:var(--carbone)] transition-colors hover:bg-[color:var(--oro-antico)]/10"
          >
            Torna alla Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[color:var(--bianco-calce)] px-4 pt-[var(--page-header-safe-offset)]">
      <div className="max-w-md text-center">
        <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
          Errore imprevisto
        </p>
        <h1 className="mt-4 font-display text-3xl text-[color:var(--carbone)]">
          La pagina non si è caricata correttamente
        </h1>
        <div className="hairline-oro mx-auto mt-6 max-w-[120px]" />
        <p className="mt-6 text-[16px] leading-relaxed text-[color:var(--carbone)]/75">
          Si è verificato un problema durante il caricamento. Puoi riprovare oppure tornare alla
          pagina principale della masseria.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="font-eyebrow inline-flex min-h-[48px] items-center justify-center bg-[color:var(--oro-antico)] px-7 text-[11px] tracking-[0.26em] text-[color:var(--carbone)] transition-opacity hover:opacity-90"
          >
            Riprova
          </button>
          <a
            href="/"
            className="font-eyebrow inline-flex min-h-[48px] items-center justify-center border border-[color:var(--oro-antico)] px-7 text-[11px] tracking-[0.26em] text-[color:var(--carbone)] transition-colors hover:bg-[color:var(--oro-antico)]/10"
          >
            Torna alla Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: (ctx) => {
    // Determina il path corrente e il locale dal match del router
    const pathname = ctx?.match?.pathname ?? "/";
    const localeParam = (ctx?.params as Record<string, string> | undefined)?.locale;
    const currentLocale = (localeParam && isValidLocale(localeParam) ? localeParam : DEFAULT_LOCALE) as Locale;

    // Rimuovi il prefisso locale dal path per ottenere il canonical path
    let canonicalPath = pathname;
    if (localeParam && pathname.startsWith(`/${localeParam}`)) {
      canonicalPath = pathname.slice(localeParam.length + 1) || "/";
    }

    const hreflangTags = getHreflangTags(canonicalPath, currentLocale);

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: SITE_CONFIG.title },
        { name: "description", content: SITE_CONFIG.description },
        { name: "author", content: SITE_CONFIG.name },
        { name: "theme-color", content: SITE_CONFIG.themeColor },
        { property: "og:locale", content: "it_IT" },
        { property: "og:site_name", content: SITE_CONFIG.name },
        { property: "og:title", content: SITE_CONFIG.title },
        { name: "twitter:title", content: SITE_CONFIG.title },
        { property: "og:description", content: SITE_CONFIG.description },
        { name: "twitter:description", content: SITE_CONFIG.description },
        { name: "twitter:card", content: SITE_CONFIG.twitterCard },
        { property: "og:type", content: "website" },
        { property: "og:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
        { name: "twitter:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "stylesheet", href: fontsCss },
        { rel: "icon", type: "image/svg+xml", href: "/favicon-masseria.svg" },
        { rel: "apple-touch-icon", href: "/favicon-masseria.svg" },
        { rel: "manifest", href: "/site.webmanifest" },
        ...hreflangTags.map((tag) => ({
          rel: tag.rel,
          hrefLang: tag.hreflang,
          href: tag.href,
        })),
      ],
    };
  },
  headers: () => ({
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <head>
        <HeadContent />
        {/* Google Tag Manager */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KGG4P46D" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`,
          }}
        />
        {/* End Google Tag Manager */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["LocalBusiness", "Restaurant", "FoodEstablishment"],
              name: SITE_CONFIG.name,
              description: SITE_CONFIG.description,
              url: SITE_CONFIG.url,
              logo: getAbsoluteUrl("/images/logo-emblema.svg"),
              image: getAbsoluteUrl(SITE_CONFIG.ogImage),
              telephone: "+393333870292",
              hasMap: MASSERIA.maps,
              sameAs: [MASSERIA.instagram, MASSERIA.facebook],
              address: {
                "@type": "PostalAddress",
                streetAddress: MASSERIA.indirizzo,
                addressLocality: "Noci",
                addressRegion: "BA",
                postalCode: "70015",
                addressCountry: "IT",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: MASSERIA.coordinate.lat,
                longitude: MASSERIA.coordinate.lng,
              },
              servesCuisine: "Pugliese",
              priceRange: "€€",
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.8",
                reviewCount: "4",
                bestRating: "5",
              },
            }),
          }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KGG4P46D"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="GTM noscript"
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded focus:bg-[color:var(--oro-antico)] focus:px-4 focus:py-2 focus:text-[color:var(--terra-cotta)] focus:font-display focus:text-sm focus:no-underline"
        >
          Salta al contenuto principale
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Singleton i18n for unprefixed routes (always DEFAULT_LOCALE).
// Initialized at module scope so SSR renders full content without useEffect.
const defaultI18n = await initI18n(DEFAULT_LOCALE);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={defaultI18n}>
        <AnimationShell>
          <Header />
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <main id="main-content" className="relative">
            <Outlet />
          </main>
          <Footer />
          <CookieBanner />
          <StickyContactBar />
        </AnimationShell>
      </I18nextProvider>
    </QueryClientProvider>
  );
}
