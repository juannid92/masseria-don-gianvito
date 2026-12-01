import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

interface RecensioneItem {
  autore: string;
  testo: string;
  luogo: string;
}

export const Route = createFileRoute("/recensioni")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("recensioni.metaTitle");
    const description = t("recensioni.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/recensioni", locale));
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
  component: RecensioniPage,
});

function RecensioniPage() {
  const { t } = useTranslation(["pages", "common"]);
  const rawItems = t("recensioni.items", { returnObjects: true });
  const recensioniItems: RecensioneItem[] = Array.isArray(rawItems)
    ? (rawItems as RecensioneItem[])
    : [];

  return (
    <div data-tone="light" className="bg-[color:var(--bianco-calce)] pt-[var(--page-header-safe-offset)]">
      <Breadcrumb
        items={[
          { label: t("common:breadcrumb.home"), href: "/" },
          { label: t("recensioni.breadcrumb") },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Masseria Don Gianvito",
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.8",
              reviewCount: String(recensioniItems.length),
              bestRating: "5",
            },
            review: recensioniItems.map((r) => ({
              "@type": "Review",
              author: { "@type": "Person", name: r.autore },
              reviewBody: r.testo,
            })),
          }),
        }}
      />
      <section className="mx-auto max-w-3xl px-6 py-24">
        <div className="text-center">
          <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
            {t("recensioni.eyebrow")}
          </p>
          <h1 className="mt-6 font-display text-4xl md:text-5xl text-[color:var(--carbone)]">
            {t("recensioni.title")}
          </h1>
          <div className="hairline-oro mx-auto mt-8 max-w-[120px]" />
        </div>

        <div className="mt-16 space-y-0">
          {recensioniItems.map((r, i) => (
            <div key={i} className="border-t border-[color:var(--carbone)]/10 py-8">
              <p className="text-lg leading-relaxed text-[color:var(--carbone)]/80 italic">
                "{r.testo}"
              </p>
              <p className="mt-4 font-eyebrow text-[11px] tracking-[0.26em] text-[color:var(--terra-cotta)]">
                {r.autore} — {r.luogo}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
