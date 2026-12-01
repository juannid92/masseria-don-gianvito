import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

export const Route = createFileRoute("/chi-siamo")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("chiSiamo.metaTitle");
    const description = t("chiSiamo.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/chi-siamo", locale));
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
  component: ChiSiamoPage,
});

function ChiSiamoPage() {
  const { t } = useTranslation(["pages", "common"]);
  return (
    <div data-tone="light" className="bg-[color:var(--bianco-calce)] pt-[var(--page-header-safe-offset)]">
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("chiSiamo.breadcrumb") }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            mainEntity: {
              "@type": "Organization",
              name: MASSERIA.nome,
              foundingDate: `${MASSERIA.cciaaDal}`,
              description:
                "Azienda agricola a filiera propria a Noci (BA): allevamento, caseificio, macelleria e agriturismo della Murgia.",
              address: {
                "@type": "PostalAddress",
                streetAddress: MASSERIA.indirizzo,
                addressLocality: "Noci",
                addressRegion: "BA",
                postalCode: "70015",
                addressCountry: "IT",
              },
              url: getAbsoluteUrl("/"),
            },
          }),
        }}
      />
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
          {t("chiSiamo.eyebrow")}
        </p>
        <h1 className="mt-6 font-display text-4xl md:text-5xl text-[color:var(--carbone)]">
          {t("chiSiamo.titleLine1")}
          <br />
          <em className="text-[color:var(--terra-cotta)]">{t("chiSiamo.titleLine2")}</em>
        </h1>
        <div className="hairline-oro mx-auto mt-8 max-w-[120px]" />
        <p className="mt-10 text-lg leading-relaxed text-[color:var(--carbone)]/80">
          {t("chiSiamo.p1")}
        </p>
        <p className="mt-6 text-lg leading-relaxed text-[color:var(--carbone)]/80">
          {t("chiSiamo.p2")}
        </p>
        <p className="mt-6 text-lg leading-relaxed text-[color:var(--carbone)]/80">
          {t("chiSiamo.p3", { year: MASSERIA.cciaaDal })}
        </p>
      </section>
    </div>
  );
}
