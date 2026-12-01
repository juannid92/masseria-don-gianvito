import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { GalleriaProdotti } from "@/components/galleria/GalleriaProdotti";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";

export const Route = createFileRoute("/prodotti")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("prodotti.metaTitle");
    const description = t("prodotti.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/prodotti", locale));
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: t("prodotti.metaOgDesc") },
        { property: "og:url", content: canonical },
        { property: "og:image", content: getAbsoluteUrl("/images/caseificio-mozzarelle-ai.jpg") },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: ProdottiPage,
});

function ProdottiPage() {
  const { t } = useTranslation(["pages", "common"]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Prodotti Masseria Don Gianvito",
            description:
              "Mozzarelle, nodini, primo sale, ricotta, formaggi stagionati, tagli bovini aziendali Pezzata Rossa × Frisona, salumi, focaccia di grano tenero e ortaggi dei campi a Noci.",
            url: getAbsoluteUrl("/prodotti"),
            numberOfItems: 8,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Mozzarella artigianale" },
              { "@type": "ListItem", position: 2, name: "Nodini" },
              { "@type": "ListItem", position: 3, name: "Primo sale" },
              { "@type": "ListItem", position: 4, name: "Ricotta fresca" },
              { "@type": "ListItem", position: 5, name: "Formaggi stagionati" },
              { "@type": "ListItem", position: 6, name: "Tagli bovini Pezzata Rossa × Frisona" },
              { "@type": "ListItem", position: 7, name: "Salumi della masseria" },
              { "@type": "ListItem", position: 8, name: "Focaccia e ortaggi dei campi" },
            ],
          }),
        }}
      />
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("prodotti.breadcrumb") }]}
      />
      {/* Hero della pagina */}
      <section
        data-tone="dark"
        className="relative py-24 md:py-32 px-5 md:px-10 overflow-hidden"
        style={{
          backgroundColor: "var(--biscotto-scuro)",
          paddingTop: "calc(var(--page-header-safe-offset) + 4rem)",
        }}
      >
        <div className="max-w-[1400px] mx-auto relative z-10">
          <p
            className="font-eyebrow text-[11px] tracking-[0.34em] uppercase mb-4"
            style={{ color: "var(--oro-su-scuro)" }}
          >
            {t("prodotti.heroEyebrow")}
          </p>
          <h1
            className="font-display text-[clamp(2.6rem,6vw,4.8rem)] font-light leading-[0.95] tracking-tight max-w-3xl mb-6"
            style={{ color: "var(--bianco-calce)" }}
          >
            {t("prodotti.heroTitleBefore")}{" "}
            <em style={{ color: "var(--oro-su-scuro)", fontStyle: "italic" }}>
              {t("prodotti.heroTitleEm")}
            </em>
          </h1>
          <p
            className="text-[17px] md:text-[19px] max-w-2xl leading-relaxed"
            style={{ color: "var(--pietra-200)" }}
          >
            {t("prodotti.heroDesc")}
          </p>
        </div>
        {/* Decorazione geometrica */}
        <div
          aria-hidden="true"
          className="absolute right-0 top-0 w-1/3 h-full opacity-10 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 70% 30%, var(--oro-su-scuro), transparent 60%)",
          }}
        />
      </section>

      {/* Filo decorativo */}
      <div className="hairline-oro" />

      {/* Galleria Prodotti */}
      <GalleriaProdotti />

      {/* Sezione contatti */}
      <section
        data-tone="light"
        className="py-20 px-5 md:px-10 border-t border-[color:var(--pietra-200)]"
        style={{ backgroundColor: "var(--bianco-calce)" }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <p
            className="font-eyebrow text-[11px] tracking-[0.32em] uppercase mb-4"
            style={{ color: "var(--oro-antico)" }}
          >
            {t("prodotti.ctaEyebrow")}
          </p>
          <h2
            className="font-display text-3xl md:text-4xl font-light tracking-tight mb-4"
            style={{ color: "var(--carbone)" }}
          >
            {t("prodotti.ctaTitle")}
          </h2>
          <p
            className="text-[16px] md:text-[17px] max-w-xl mx-auto mb-10 leading-relaxed"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("prodotti.ctaDesc")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={MASSERIA.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center bg-[color:var(--oro-antico)] px-8 font-eyebrow text-[11px] tracking-[0.26em] uppercase text-[color:var(--carbone)] transition-opacity hover:opacity-90"
            >
              {t("prodotti.ctaWhatsapp")}
            </a>
            <a
              href={MASSERIA.telefonoHref}
              className="inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center border border-[color:var(--oro-antico)] px-8 font-eyebrow text-[11px] tracking-[0.26em] uppercase text-[color:var(--carbone)] transition-colors hover:bg-[color:var(--oro-antico)]/10"
            >
              {t("prodotti.ctaCall", { tel: MASSERIA.telefono })}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
