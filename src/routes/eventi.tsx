import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageCircle, Phone } from "lucide-react";
import { getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import "@/styles/eventi.css";

export const Route = createFileRoute("/eventi")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "eventi");
    const title = t("meta.title");
    return {
      meta: [
        { title },
        { name: "description", content: t("meta.description") },
        { property: "og:title", content: title },
        { property: "og:description", content: t("meta.ogDescription") },
        { property: "og:url", content: getAbsoluteUrl("/eventi") },
        { property: "og:type", content: "website" },
        {
          property: "og:image",
          content: getAbsoluteUrl("/images/agriturismo-tavola-ai.jpg"),
        },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: t("meta.twitterDescription") },
        {
          name: "twitter:image",
          content: getAbsoluteUrl("/images/agriturismo-tavola-ai.jpg"),
        },
      ],
      links: [{ rel: "canonical", href: getAbsoluteUrl("/eventi") }],
    };
  },
  component: EventiPage,
});

type Portata = { titolo: string; testo: string };
type EventKey = "natale" | "santo-stefano" | "capodanno" | "domenica";

const EVENT_DEFS: { id: EventKey; prezzo: number }[] = [
  { id: "natale", prezzo: 60 },
  { id: "santo-stefano", prezzo: 50 },
  { id: "capodanno", prezzo: 60 },
  { id: "domenica", prezzo: 40 },
];

const ROMANI = ["I", "II", "III", "IV", "V", "VI", "VII"];

function EventiPage() {
  const { t, i18n } = useTranslation(["eventi", "common"]);
  const [activeId, setActiveId] = useState<EventKey>("natale");

  const appuntamenti = EVENT_DEFS.map((def) => {
    const item = t(`items.${def.id}`, { returnObjects: true }) as {
      nome: string;
      data: string;
      tipo: string;
      portate: Portata[];
    };
    return {
      id: def.id,
      prezzo: def.prezzo,
      ...item,
    };
  });

  const active = appuntamenti.find((a) => a.id === activeId) ?? appuntamenti[0];

  const whatsappFor = (a: typeof active) => {
    const msg = t("whatsapp.msg", { nome: a.nome, data: a.data });
    return `${MASSERIA.whatsapp.split("?")[0]}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <main className="ev-page" data-tone="light">
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("breadcrumb") }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Menu",
            name: "Menù degli Appuntamenti — Masseria Don Gianvito",
            url: getAbsoluteUrl("/eventi"),
            inLanguage: i18n.language || "it",
            provider: {
              "@type": "Restaurant",
              name: MASSERIA.nome,
              telephone: "+393333870292",
              url: getAbsoluteUrl("/"),
            },
            hasMenuSection: appuntamenti.map((a) => ({
              "@type": "MenuSection",
              name: `${a.tipo} ${a.nome} (${a.data})`,
              offers: {
                "@type": "Offer",
                price: String(a.prezzo),
                priceCurrency: "EUR",
                availability: "https://schema.org/InStock",
              },
              hasMenuItem: a.portate.map((p) => ({
                "@type": "MenuItem",
                name: p.titolo,
                description: p.testo,
              })),
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            appuntamenti
              .filter((a) => a.id !== "domenica")
              .map((a) => ({
                "@context": "https://schema.org",
                "@type": "Event",
                name: `${a.nome} — ${a.tipo}`,
                description: `Pranzo di ${a.nome} alla Masseria Don Gianvito di Noci. Menù completo a €${a.prezzo} a persona. Prenotazione obbligatoria.`,
                startDate:
                  a.id === "natale"
                    ? "2026-12-25T13:00:00+01:00"
                    : a.id === "santo-stefano"
                      ? "2026-12-26T13:00:00+01:00"
                      : "2027-01-01T13:00:00+01:00",
                eventStatus: "https://schema.org/EventScheduled",
                eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
                location: {
                  "@type": "Place",
                  name: MASSERIA.nome,
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: MASSERIA.indirizzo,
                    addressCountry: "IT",
                  },
                },
                organizer: {
                  "@type": "Restaurant",
                  name: MASSERIA.nome,
                  telephone: "+393333870292",
                  url: getAbsoluteUrl("/"),
                },
                offers: {
                  "@type": "Offer",
                  price: String(a.prezzo),
                  priceCurrency: "EUR",
                  availability: "https://schema.org/InStock",
                  url: getAbsoluteUrl("/eventi"),
                },
              })),
          ),
        }}
      />
      <header className="ev-intro">
        <p className="ev-kicker">{t("intro.kicker")}</p>
        <h1 className="ev-title">
          {t("intro.titleLine1")}
          <br />
          <em>{t("intro.titleLine2")}</em>
        </h1>
        <p className="ev-lead">{t("intro.lead")}</p>
      </header>

      <section className="ev-stage" aria-label={t("tabs.stageAria")}>
        <div className="ev-tabs" role="tablist" aria-label={t("tabs.tablistAria")}>
          {appuntamenti.map((a, i) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              id={`tab-${a.id}`}
              aria-selected={a.id === activeId}
              aria-controls="ev-poster"
              className="ev-tab"
              onClick={() => setActiveId(a.id)}
            >
              <span className="ev-tab-num">0{i + 1}</span>
              <span className="ev-tab-name">{a.nome}</span>
              <span className="ev-tab-date">
                {a.id === "domenica" ? t("tabs.weekly") : a.data}
              </span>
            </button>
          ))}
        </div>

        <div className="ev-poster-wrap">
          <article
            key={active.id}
            id="ev-poster"
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            className="ev-poster"
          >
            <div className="ev-poster-frame">
              <span className="ev-corner ev-corner--tl" />
              <span className="ev-corner ev-corner--tr" />
              <span className="ev-corner ev-corner--bl" />
              <span className="ev-corner ev-corner--br" />

              <p className="ev-poster-brand">{t("poster.brand")}</p>
              <div className="ev-poster-rule" />
              <p className="ev-poster-type">{active.tipo}</p>
              <h2 className="ev-poster-name">{active.nome}</h2>
              <p className="ev-poster-date">{active.data}</p>

              <ol className="ev-courses">
                {active.portate.map((p, i) => (
                  <li key={p.titolo} className="ev-course" style={{ ["--i" as string]: i }}>
                    <span className="ev-course-num">{ROMANI[i]}</span>
                    <span className="ev-course-title">{p.titolo}</span>
                    <span className="ev-course-text">{p.testo}</span>
                  </li>
                ))}
              </ol>

              <div className="ev-price">
                <span className="ev-price-value">€ {active.prezzo}</span>
                <span className="ev-price-unit">{t("poster.perPerson")}</span>
              </div>
              <p className="ev-poster-note">{t("poster.bookingRequired")}</p>
            </div>
          </article>
        </div>
      </section>

      <section className="ev-book" aria-labelledby="ev-book-title">
        <div className="ev-book-inner">
          <div>
            <h2 id="ev-book-title" className="ev-book-title">
              {t("book.titleBefore")} <em>{t("book.titleEm")}</em>
            </h2>
            <p className="ev-book-text">{t("book.text", { tel: MASSERIA.telefono })}</p>
          </div>
          <div className="ev-book-actions">
            <a
              href={whatsappFor(active)}
              target="_blank"
              rel="noopener noreferrer"
              className="ev-btn ev-btn--solid"
            >
              <MessageCircle size={16} aria-hidden="true" />
              {t("book.bookBtn", { nome: active.nome })}
            </a>
            <a href={MASSERIA.telefonoHref} className="ev-btn ev-btn--ghost">
              <Phone size={16} aria-hidden="true" />
              {t("book.callBtn")}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
