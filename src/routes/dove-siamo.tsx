import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

export const Route = createFileRoute("/dove-siamo")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("doveSiamo.metaTitle");
    const description = t("doveSiamo.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/dove-siamo", locale));
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
        { property: "og:url", content: canonical },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: DoveSiamoPage,
});

function DoveSiamoPage() {
  const { t } = useTranslation(["pages", "common"]);
  return (
    <div
      data-tone="light"
      className="bg-[color:var(--bianco-calce)] pt-[var(--page-header-safe-offset)]"
    >
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("doveSiamo.breadcrumb") }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            mainEntity: {
              "@type": "LocalBusiness",
              name: MASSERIA.nome,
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
              hasMap: MASSERIA.maps,
              telephone: MASSERIA.telefonoHref,
            },
          }),
        }}
      />
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
          {t("doveSiamo.eyebrow")}
        </p>
        <h1 className="mt-6 font-display text-4xl md:text-5xl text-[color:var(--carbone)]">
          {t("doveSiamo.title")}
        </h1>
        <div className="hairline-oro mx-auto mt-8 max-w-[120px]" />
        <p className="mt-10 text-lg leading-relaxed text-[color:var(--carbone)]/80">
          {t("doveSiamo.p1")}
        </p>
        <div className="mt-12 rounded-lg bg-[color:var(--pietra-100)] p-8 text-left">
          <h2 className="font-display text-2xl text-[color:var(--carbone)]">
            {t("doveSiamo.addressTitle")}
          </h2>
          <p className="mt-3 text-lg text-[color:var(--carbone)]/80">{MASSERIA.indirizzo}</p>
          <p className="mt-2 text-sm text-[color:var(--carbone)]/60">
            {t("doveSiamo.coordinatesLabel")}: {MASSERIA.coordinateLabel}
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href={MASSERIA.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="font-eyebrow inline-flex min-h-[48px] items-center justify-center bg-[color:var(--oro-antico)] px-7 text-[11px] tracking-[0.26em] text-[color:var(--carbone)] transition-opacity hover:opacity-90"
            >
              {t("doveSiamo.openMaps")}
            </a>
            <a
              href={MASSERIA.telefonoHref}
              className="font-eyebrow inline-flex min-h-[48px] items-center justify-center border border-[color:var(--oro-antico)] px-7 text-[11px] tracking-[0.26em] text-[color:var(--carbone)] transition-colors hover:bg-[color:var(--oro-antico)]/10"
            >
              {t("doveSiamo.callDirections")}
            </a>
          </div>
        </div>
        <div className="mt-12 aspect-video w-full overflow-hidden rounded-lg bg-[color:var(--pietra-200)]">
          <iframe
            src={MASSERIA.mapsEmbed}
            title={t("doveSiamo.mapTitle")}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
