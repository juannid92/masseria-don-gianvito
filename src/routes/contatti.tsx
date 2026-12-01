import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { MASSERIA, ORARI } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

const GIORNO_KEY: Record<(typeof ORARI)[number]["giorno"], string> = {
  Lunedì: "lunedi",
  Martedì: "martedi",
  Mercoledì: "mercoledi",
  Giovedì: "giovedi",
  Venerdì: "venerdi",
  Sabato: "sabato",
  "Domenica e festivi": "domenica",
};

const SERVIZIO_KEY: Record<(typeof ORARI)[number]["servizio"], string> = {
  Chiuso: "chiuso",
  Cena: "cena",
  Pranzo: "pranzo",
};

export const Route = createFileRoute("/contatti")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("contatti.metaTitle");
    const description = t("contatti.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/contatti", locale));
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
  component: ContattiPage,
});

function ContattiPage() {
  const { t } = useTranslation(["pages", "common"]);
  return (
    <div data-tone="light" className="bg-[color:var(--bianco-calce)] pt-[var(--page-header-safe-offset)]">
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("contatti.breadcrumb") }]}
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
              telephone: "+393333870292",
              url: getAbsoluteUrl("/"),
              address: {
                "@type": "PostalAddress",
                streetAddress: MASSERIA.indirizzo,
                addressLocality: "Noci",
                addressRegion: "BA",
                postalCode: "70015",
                addressCountry: "IT",
              },
              openingHoursSpecification: ORARI.map((o) => ({
                "@type": "OpeningHoursSpecification",
                dayOfWeek: o.giorno === "Domenica e festivi" ? "Sunday" : o.giorno,
                opens: o.servizio === "Chiuso" ? undefined : "12:00",
                closes: o.servizio === "Chiuso" ? undefined : "23:00",
              })).filter((o) => o.opens),
            },
          }),
        }}
      />
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
          {t("contatti.eyebrow")}
        </p>
        <h1 className="mt-6 font-display text-4xl md:text-5xl text-[color:var(--carbone)]">
          {t("contatti.title")}
        </h1>
        <div className="hairline-oro mx-auto mt-8 max-w-[120px]" />

        <div className="mt-12 grid gap-8 text-left md:grid-cols-2">
          <div className="rounded-lg bg-[color:var(--pietra-100)] p-8">
            <h2 className="font-display text-2xl text-[color:var(--carbone)]">
              {t("contatti.phoneTitle")}
            </h2>
            <p className="mt-3 text-lg text-[color:var(--carbone)]/80">{MASSERIA.telefono}</p>
            <a
              href={MASSERIA.telefonoHref}
              className="mt-4 inline-block font-eyebrow text-[11px] tracking-[0.26em] text-[color:var(--terra-cotta)] underline decoration-[color:var(--oro-antico)] underline-offset-4 hover:text-[color:var(--carbone)]"
            >
              {t("contatti.callNow")}
            </a>
          </div>

          <div className="rounded-lg bg-[color:var(--pietra-100)] p-8">
            <h2 className="font-display text-2xl text-[color:var(--carbone)]">WhatsApp</h2>
            <p className="mt-3 text-lg text-[color:var(--carbone)]/80">
              {t("contatti.whatsappDesc")}
            </p>
            <a
              href={MASSERIA.whatsappPrenota}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[48px] items-center justify-center bg-[color:var(--oro-antico)] px-7 font-eyebrow text-[11px] tracking-[0.26em] text-[color:var(--carbone)] transition-opacity hover:opacity-90"
            >
              {t("contatti.whatsappBtn")}
            </a>
          </div>

          <div className="rounded-lg bg-[color:var(--pietra-100)] p-8">
            <h2 className="font-display text-2xl text-[color:var(--carbone)]">
              {t("contatti.socialTitle")}
            </h2>
            <div className="mt-3 flex flex-col gap-3">
              <a
                href={MASSERIA.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg text-[color:var(--carbone)]/80 underline decoration-[color:var(--oro-antico)] underline-offset-4 hover:text-[color:var(--carbone)]"
              >
                Instagram
              </a>
              <a
                href={MASSERIA.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg text-[color:var(--carbone)]/80 underline decoration-[color:var(--oro-antico)] underline-offset-4 hover:text-[color:var(--carbone)]"
              >
                Facebook
              </a>
            </div>
          </div>

          <div className="rounded-lg bg-[color:var(--pietra-100)] p-8">
            <h2 className="font-display text-2xl text-[color:var(--carbone)]">
              {t("contatti.hoursTitle")}
            </h2>
            <ul className="mt-3 space-y-2">
              {ORARI.map((o) => (
                <li key={o.giorno} className="flex justify-between text-[color:var(--carbone)]/80">
                  <span>{t(`common:orari.${GIORNO_KEY[o.giorno]}`)}</span>
                  <span className="font-medium">{t(`common:orari.${SERVIZIO_KEY[o.servizio]}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
