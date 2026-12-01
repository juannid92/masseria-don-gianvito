import { apriPreferenze } from "@/lib/consent";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ANIME, ATTI, MASSERIA } from "@/data/masseria";
import { useHomeSectionNav } from "@/lib/nav";
import { GoogleReviewBadge } from "./GoogleReviewBadge";

const ATTO_KEY: Record<string, string> = {
  manifesto: "atti.manifesto",
  storia: "atti.storia",
  luogo: "atti.luogo",
  filiera: "atti.filiera",
  tavola: "atti.tavola",
  "la-voce": "atti.laVoce",
  prenota: "atti.prenota",
};

/**
 * FOOTER — fondo crema, composizione asimmetrica (non quattro colonne uguali).
 * Contiene tutti i dati reali: indirizzo, coordinate, Maps, telefoni, social, P.IVA.
 */
export function Footer() {
  const { t } = useTranslation("common");
  const goToSection = useHomeSectionNav();
  const anno = new Date().getFullYear();

  return (
    <footer
      data-tone="dark"
      className="relative bg-[color:var(--pietra-800)] text-[color:var(--bianco-calce)]"
    >
      {/* Continuità: filo oro al confine con la sezione precedente */}
      <div aria-hidden className="hairline-oro" />

      <div className="mx-auto max-w-[1600px] px-5 pb-14 pt-16 md:px-10 md:pb-16 md:pt-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Claim — colonna larga */}
          <div className="lg:col-span-5">
            <img
              src="/images/logo-completo.svg"
              alt="Masseria Don Gianvito"
              className="mb-10 h-28 w-auto md:h-36"
            />
            <p className="font-eyebrow text-[9px] tracking-[0.34em] text-[color:var(--oro-su-scuro)]/90">
              {t("footer.sopratitolo")}
            </p>
            <p className="mt-6 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[0.95]">
              {t("footer.claimLine1")}
              <br />
              <em className="not-italic text-[color:var(--oro-su-scuro)]">
                {t("footer.claimLine2")}
              </em>
            </p>
            <p className="mt-6 max-w-sm text-[16px] leading-relaxed text-[color:var(--bianco-calce)]/80">
              {t("footer.description")}
            </p>
          </div>

          {/* Esplora */}
          <nav className="lg:col-span-2" aria-label={t("footer.exploreAria")}>
            <p className="font-eyebrow mb-5 text-[9px] tracking-[0.34em] text-[color:var(--bianco-calce)]/55">
              {t("footer.exploreTitle")}
            </p>
            <ul className="space-y-2">
              {ATTI.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => goToSection(a.id)}
                    className="group flex items-baseline gap-2 text-left text-[15px] text-[color:var(--bianco-calce)]/80 transition-colors hover:text-[color:var(--oro-su-scuro)]"
                  >
                    <span className="font-eyebrow text-[9px] tracking-[0.2em] text-[color:var(--oro-su-scuro)]/85">
                      {a.numero}
                    </span>
                    {t(ATTO_KEY[a.id] ?? a.nome)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Le quattro anime */}
          <nav className="lg:col-span-2" aria-label={t("footer.fourSoulsAria")}>
            <p className="font-eyebrow mb-5 text-[9px] tracking-[0.34em] text-[color:var(--bianco-calce)]/55">
              {t("footer.fourSoulsTitle")}
            </p>
            <ul className="space-y-3">
              {ANIME.map((a) => (
                <li key={a.id}>
                  <Link
                    to={a.to}
                    className="block font-display text-[19px] leading-tight text-[color:var(--bianco-calce)] transition-colors hover:text-[color:var(--oro-su-scuro)]"
                  >
                    {t(`anime.${a.id}.nome`)}
                  </Link>
                  <span className="text-[13px] text-[color:var(--bianco-calce)]/55">
                    {t(`anime.${a.id}.claim`)}
                  </span>
                </li>
              ))}
              <li>
                <Link
                  to="/prodotti"
                  className="block font-display text-[19px] leading-tight text-[color:var(--bianco-calce)] transition-colors hover:text-[color:var(--oro-su-scuro)]"
                >
                  {t("footer.productsTitle")}
                </Link>
                <span className="text-[13px] text-[color:var(--bianco-calce)]/55">
                  {t("footer.productsSub")}
                </span>
              </li>
              <li>
                <Link
                  to="/market"
                  className="block font-display text-[19px] leading-tight text-[color:var(--bianco-calce)] transition-colors hover:text-[color:var(--oro-su-scuro)]"
                >
                  {t("footer.marketTitle")}
                </Link>
                <span className="text-[13px] text-[color:var(--bianco-calce)]/55">
                  {t("footer.marketSub")}
                </span>
              </li>
              <li>
                <Link
                  to="/eventi"
                  className="block font-display text-[19px] leading-tight text-[color:var(--bianco-calce)] transition-colors hover:text-[color:var(--oro-su-scuro)]"
                >
                  {t("footer.eventsTitle")}
                </Link>
                <span className="text-[13px] text-[color:var(--bianco-calce)]/55">
                  {t("footer.eventsSub")}
                </span>
              </li>
            </ul>
          </nav>

          {/* Visita + Contatti */}
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
            <div>
              <p className="font-eyebrow mb-5 text-[9px] tracking-[0.34em] text-[color:var(--bianco-calce)]/55">
                {t("footer.visitTitle")}
              </p>
              <address className="not-italic text-[15px] leading-relaxed text-[color:var(--bianco-calce)]/85">
                {MASSERIA.indirizzo}
              </address>
              <p className="mt-2 text-[13px] tabular-nums text-[color:var(--bianco-calce)]/55">
                {MASSERIA.coordinateLabel}
              </p>
              <a
                href={MASSERIA.maps}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block border-b border-[color:var(--oro-antico)] pb-px font-eyebrow text-[10px] tracking-[0.24em] text-[color:var(--oro-su-scuro)]"
              >
                {t("footer.openMaps")}
                <span className="sr-only">{t("footer.newTabSr")}</span>
              </a>
            </div>

            <div>
              <p className="font-eyebrow mb-5 text-[9px] tracking-[0.34em] text-[color:var(--bianco-calce)]/55">
                {t("footer.contatti")}
              </p>
              <div className="mb-4">
                <GoogleReviewBadge />
              </div>
              <ul className="space-y-2 text-[15px] text-[color:var(--bianco-calce)]/85">
                <li>
                  <a
                    href={MASSERIA.telefonoHref}
                    className="hover:text-[color:var(--oro-su-scuro)]"
                  >
                    {MASSERIA.telefono}
                  </a>
                </li>
                <li>
                  <a
                    href={MASSERIA.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[color:var(--oro-su-scuro)]"
                  >
                    WhatsApp
                    <span className="sr-only">{t("footer.newTabSr")}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={MASSERIA.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[color:var(--oro-su-scuro)]"
                  >
                    Instagram
                    <span className="sr-only">{t("footer.newTabSr")}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={MASSERIA.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[color:var(--oro-su-scuro)]"
                  >
                    Facebook
                    <span className="sr-only">{t("footer.newTabSr")}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-[color:var(--bianco-calce)]/10 pt-6 text-[12px] text-[color:var(--bianco-calce)]/50 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 md:flex-row md:gap-8">
            <span>
              © {anno} {MASSERIA.nome} — {t("footer.copyright")}
            </span>
            <span className="tabular-nums">P.IVA / CF {MASSERIA.piva}</span>
          </div>
          <div className="flex flex-wrap gap-6">
            <Link to="/chi-siamo" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("nav.chiSiamo")}
            </Link>
            <Link to="/dove-siamo" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("nav.doveSiamo")}
            </Link>
            <Link to="/contatti" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("nav.contatti")}
            </Link>
            <Link to="/faq" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("nav.faq")}
            </Link>
            <Link to="/recensioni" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("nav.recensioni")}
            </Link>
            <Link to="/legali/privacy" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("footer.legal.privacy")}
            </Link>
            <Link to="/legali/cookie" className="hover:text-[color:var(--oro-su-scuro)]">
              {t("footer.legal.cookie")}
            </Link>
            <button
              type="button"
              onClick={apriPreferenze}
              className="hover:text-[color:var(--oro-su-scuro)]"
            >
              {t("footer.legal.preferences")}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
