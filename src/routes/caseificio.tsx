import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Caseificio } from "@/components/journey/Caseificio";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { DEFAULT_LOCALE, getI18n, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

export const Route = createFileRoute("/caseificio")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "journey");
    return {
      meta: [
        { title: t("caseificio.meta.title") },
        { name: "description", content: t("caseificio.meta.description") },
        { property: "og:title", content: t("caseificio.meta.title") },
        { property: "og:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
        { property: "og:url", content: getAbsoluteUrl("/caseificio") },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: getAbsoluteUrl("/caseificio") }],
    };
  },
  component: CaseificioPage,
});

function CaseificioPage() {
  const { t } = useTranslation(["journey", "common"]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Caseificio Masseria Don Gianvito",
            description:
              "Caseificio artigianale a Noci: il latte lavorato ogni mattina a pochi metri dalle stalle.",
            url: getAbsoluteUrl("/caseificio"),
            address: {
              "@type": "PostalAddress",
              streetAddress: "SP237 ex SS377 per Mottola km 6,5, Zona C 76",
              addressLocality: "Noci",
              addressRegion: "BA",
              postalCode: "70015",
              addressCountry: "IT",
            },
            geo: {
              "@type": "GeoCoordinates",
              latitude: 40.642739,
              longitude: 17.0426,
            },
            telephone: "+393333870292",
            additionalType: "DairyStore",
          }),
        }}
      />
      <Breadcrumb
        items={[
          { label: t("common:breadcrumb.home"), href: "/" },
          { label: t("caseificio.breadcrumb") },
        ]}
      />
      <Caseificio />
    </>
  );
}
