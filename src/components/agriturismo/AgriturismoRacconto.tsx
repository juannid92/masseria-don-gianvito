import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MASSERIA, ORARI } from "@/data/masseria";

/* ──────────────────────────────────────────────────────────────────────────
   AGRITURISMO — La Carta, Prenota e Fine del Viaggio.
   - La carta: menù come carta stampata, ogni piatto indica da quale anima
     della masseria arriva.
   - Prenota: orari reali, contatti reali, bottone magnetico.
   - Fine del viaggio: le altre tre anime, con ritorno alla mappa.
   ────────────────────────────────────────────────────────────────────────── */

function useMotion(
  root: React.RefObject<HTMLElement | null>,
  build: (el: HTMLElement) => void | (() => void),
) {
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => build(root.current!));
      return () => mm.revert();
    },
    { scope: root },
  );
}

type Origine = "allevamento" | "caseificio" | "macelleria" | "campi";
type CartaSection = { id: string; title: string; items: { nome: string; nota: string; da: Origine }[] };

export function AgriLaCarta() {
  const { t } = useTranslation("agriturismo");
  const carta = t("carta.sections", { returnObjects: true }) as CartaSection[];
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useMotion(root, (el) => {
    gsap.from(el.querySelectorAll(".agri-carta-head .agri-reveal"), {
      y: 40,
      autoAlpha: 0,
      stagger: 0.1,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 70%" },
    });
    gsap.fromTo(
      ".agri-carta-sheet",
      { rotate: -1.5, y: 60 },
      {
        rotate: 0,
        y: 0,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 0.8 },
      },
    );
  });

  useEffect(() => {
    const rows = root.current?.querySelectorAll(".agri-carta-row");
    if (!rows?.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      rows,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, stagger: 0.07, duration: 0.6, ease: "power3.out" },
    );
  }, [active]);

  const section = carta[active] ?? carta[0];
  return (
    <section ref={root} id="menu" className="agri-carta" data-tone="light">
      <div className="agri-shell">
        <header className="agri-carta-head">
          <p className="agri-eyebrow agri-reveal">{t("carta.eyebrow")}</p>
          <h2 className="agri-reveal">
            {t("carta.titleLine1")}
            <br />
            <em>{t("carta.titleLine2")}</em>
          </h2>
        </header>
        <div className="agri-carta-sheet">
          <div className="agri-carta-tabs" role="tablist" aria-label={t("carta.tabsAria")}>
            {carta.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`carta-${c.id}`}
                onClick={() => setActive(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {c.title}
              </button>
            ))}
          </div>
          <ul id={`carta-${section.id}`} role="tabpanel" className="agri-carta-list">
            {section.items.map((it) => (
              <li key={it.nome} className="agri-carta-row">
                <div>
                  <p className="agri-carta-name">{it.nome}</p>
                  <p className="agri-carta-note">{it.nota}</p>
                </div>
                <span className="agri-carta-dots" aria-hidden="true" />
                <span className={`agri-origine agri-origine--${it.da}`}>
                  {t(`carta.origines.${it.da}`)}
                </span>
              </li>
            ))}
          </ul>
          <p className="agri-carta-foot">{t("carta.foot")}</p>
        </div>
      </div>
    </section>
  );
}

const GIORNO_KEY: Record<string, string> = {
  Lunedì: "common:orari.lunedi",
  Martedì: "common:orari.martedi",
  Mercoledì: "common:orari.mercoledi",
  Giovedì: "common:orari.giovedi",
  Venerdì: "common:orari.venerdi",
  Sabato: "common:orari.sabato",
  "Domenica e festivi": "common:orari.domenica",
};
const SERVIZIO_KEY: Record<string, string> = {
  Chiuso: "common:orari.chiuso",
  Cena: "common:orari.cena",
  Pranzo: "common:orari.pranzo",
};

/* 2 ─ PRENOTA ───────────────────────────────────────────────────────────── */
export function AgriPrenota() {
  const { t } = useTranslation(["agriturismo", "common"]);
  const root = useRef<HTMLElement>(null);
  const btn = useRef<HTMLAnchorElement>(null);

  useMotion(root, (el) => {
    gsap.from(el.querySelectorAll(".agri-line > span"), {
      yPercent: 110,
      stagger: 0.1,
      duration: 1.1,
      ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 70%" },
    });
    gsap.from(el.querySelectorAll(".agri-orari li"), {
      x: -20,
      autoAlpha: 0,
      stagger: 0.06,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: { trigger: ".agri-orari", start: "top 85%" },
    });
    // Bottone magnetico.
    const b = btn.current;
    if (!b || window.matchMedia("(hover: none)").matches) return;
    const move = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, {
        x: (e.clientX - r.left - r.width / 2) * 0.3,
        y: (e.clientY - r.top - r.height / 2) * 0.4,
        duration: 0.4,
        ease: "power3.out",
      });
    };
    const leave = () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerleave", leave);
    return () => {
      b.removeEventListener("pointermove", move);
      b.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <section ref={root} id="prenota-agriturismo" className="agri-prenota" data-tone="dark">
      <div className="agri-shell agri-prenota-grid">
        <div>
          <p className="agri-eyebrow">{t("prenota.eyebrow")}</p>
          <h2 className="agri-prenota-title">
            <span className="agri-line">
              <span>{t("prenota.titleLine1")}</span>
            </span>
            <span className="agri-line">
              <span>
                <em>{t("prenota.titleLine2")}</em>
              </span>
            </span>
          </h2>
          <div className="agri-prenota-actions">
            <a
              ref={btn}
              href={MASSERIA.whatsappPrenota}
              target="_blank"
              rel="noopener noreferrer"
              className="agri-magnet"
            >
              <span>{t("prenota.whatsappCta")}</span>
            </a>
            <a href={MASSERIA.telefonoHref} className="agri-prenota-phone">
              {t("prenota.orCall", { tel: MASSERIA.telefono })}
            </a>
          </div>
        </div>
        <div className="agri-prenota-side">
          <p className="agri-eyebrow">{t("prenota.openWhenEyebrow")}</p>
          <ul className="agri-orari">
            {ORARI.map((o) => (
              <li key={o.giorno} className={o.servizio === "Chiuso" ? "is-closed" : undefined}>
                <span>{t(GIORNO_KEY[o.giorno] ?? o.giorno)}</span>
                <span>{t(SERVIZIO_KEY[o.servizio] ?? o.servizio)}</span>
              </li>
            ))}
          </ul>
          <p className="agri-prenota-address">
            {MASSERIA.indirizzo}
            <br />
            <a href={MASSERIA.maps} target="_blank" rel="noopener noreferrer">
              {t("prenota.openMaps")}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

/* 3 ─ FINE DEL VIAGGIO ──────────────────────────────────────────────────── */
const ANIME_FINE = [
  { n: "01", id: "allevamento" as const, to: "/allevamento" as const, tone: "allevamento" },
  { n: "02", id: "caseificio" as const, to: "/caseificio" as const, tone: "caseificio" },
  { n: "03", id: "macelleria" as const, to: "/macelleria" as const, tone: "macelleria" },
];

export function AgriFineViaggio() {
  const { t } = useTranslation(["agriturismo", "common"]);
  const root = useRef<HTMLElement>(null);
  useMotion(root, (el) => {
    gsap.from(el.querySelectorAll(".agri-fine-row"), {
      yPercent: 40,
      autoAlpha: 0,
      stagger: 0.12,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 70%" },
    });
  });
  return (
    <section ref={root} className="agri-fine" data-tone="light">
      <div className="agri-shell">
        <p className="agri-eyebrow">{t("fine.eyebrow")}</p>
        <h2 className="agri-fine-title">
          {t("fine.titleBefore")} <em>{t("fine.titleEm")}</em>
        </h2>
        <nav className="agri-fine-list" aria-label={t("fine.navAria")}>
          {ANIME_FINE.map((a) => (
            <Link key={a.to} to={a.to} className={`agri-fine-row agri-fine-row--${a.tone}`}>
              <span className="agri-fine-n">{a.n}</span>
              <span className="agri-fine-name">{t(`common:anime.${a.id}.nome`)}</span>
              <span className="agri-fine-claim">{t(`common:anime.${a.id}.claim`)}</span>
              <span className="agri-fine-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
        <Link to="/" hash="mappa" className="agri-fine-restart">
          {t("fine.restart")}
        </Link>
      </div>
    </section>
  );
}
