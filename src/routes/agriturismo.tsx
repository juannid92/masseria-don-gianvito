import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AnimaPagina } from "@/components/anime/AnimaPagina";
import { getAbsoluteUrl } from "@/config/site";
import { DEFAULT_LOCALE, getI18n, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { AgriturismoCinema } from "@/components/agriturismo/AgriturismoCinema";
import { AgriturismoStoriaNuova } from "@/components/agriturismo/AgriturismoNuovaVeste";
import { AgriLaTavola } from "@/components/agriturismo/AgriLaTavola";
import {
  AgriLaCarta,
  AgriPrenota,
  AgriFineViaggio,
} from "@/components/agriturismo/AgriturismoRacconto";

export const Route = createFileRoute("/agriturismo")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "agriturismo");
    return {
      meta: [
        { title: t("meta.title") },
        { name: "description", content: t("meta.description") },
        { property: "og:title", content: t("meta.ogTitle") },
        { property: "og:url", content: getAbsoluteUrl("/agriturismo") },
        { property: "og:type", content: "restaurant" },
        {
          property: "og:image",
          content: getAbsoluteUrl("/images/agriturismo-tavola-ai.jpg"),
        },
      ],
      links: [{ rel: "canonical", href: getAbsoluteUrl("/agriturismo") }],
    };
  },
  component: AgriturismoPage,
});

function AgriturismoPage() {
  const { t } = useTranslation(["agriturismo", "common"]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Restaurant",
            name: "Agriturismo Masseria Don Gianvito",
            description:
              "La sera alla Masseria: un viaggio tra campagna, storia e sapori autentici nelle Murge di Noci.",
            url: getAbsoluteUrl("/agriturismo"),
            servesCuisine: "Pugliese",
            priceRange: "$$",
            acceptsReservations: true,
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
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.8",
              reviewCount: "4",
              bestRating: "5",
            },
          }),
        }}
      />
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("breadcrumb") }]}
      />
      <AnimaPagina>
        <AgriturismoCinema />
        <div id="next-section" className="agri-page">
          <AgriturismoStoriaNuova />
          <AgriLaTavola />
          <AgriLaCarta />
          <AgriPrenota />
          <AgriFineViaggio />
        </div>
      </AnimaPagina>
    </>
  );
}
