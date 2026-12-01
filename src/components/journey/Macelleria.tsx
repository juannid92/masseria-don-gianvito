import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MacelleriaHero } from "./heroes/MacelleriaHero";
import { HeroOverlay } from "./heroes/shared/HeroOverlay";
import { chapterPath, JOURNEY } from "@/data/journey";
import { useJourneyMotion } from "./useJourneyMotion";
import { ChapterNavigation } from "./ChapterNavigation";

const MACELLERIA = JOURNEY.find((c) => c.id === "macelleria")!;
const NEXT = "agriturismo" as const;

const STATION_PHOTOS = [
  "/images/macelleria/macelleria-banco-esposizione-01.webp",
  "/images/macelleria/macelleria-brace-cottura-01.webp",
  "/images/macelleria/macelleria-tagli-freschi-01.webp",
  "/images/macelleria/macelleria-banco-lavorazione-01.webp",
  "/images/macelleria/macelleria-banco-sala-01.webp",
];

/** Foto dei tagli di carne già presenti nel Market (stesse immagini, stesso ordine di importanza). */
const GALLERY_PHOTOS: { src: string; alt: string }[] = [
  { src: "/images/market/filetto.webp", alt: "Filetto di bovino" },
  { src: "/images/market/costata-di-vitello.webp", alt: "Costata di vitello" },
  { src: "/images/market/bistecca-costata.webp", alt: "Bistecca / Costata" },
  { src: "/images/market/bombetta-classica.webp", alt: "Bombette della Masseria" },
  { src: "/images/market/salsiccia-maiale-nero.webp", alt: "Salsiccia di maiale nero" },
  { src: "/images/market/salsiccia-vitello.webp", alt: "Salsiccia di vitello" },
  { src: "/images/market/spiedino-misto.webp", alt: "Spiedino misto" },
  { src: "/images/market/filetti-lardati.webp", alt: "Filetti lardati" },
  { src: "/images/market/braciole.webp", alt: "Braciole" },
  { src: "/images/market/agnello.webp", alt: "Agnello" },
  { src: "/images/market/hamburger.webp", alt: "Hamburger" },
  { src: "/images/market/capocollo-maiale.webp", alt: "Capocollo" },
];

type MomentCopy = { label: string; title: string; body: string };

/** Capitolo Macelleria: hero 3D della brace, nastro di parole, stazioni con numero sticky e tagli. */
export function Macelleria() {
  const { t } = useTranslation("journey");
  const root = useRef<HTMLElement>(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const goPhoto = (dir: 1 | -1) =>
    setActivePhoto((i) => (i + dir + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length);
  const words = t("macelleria.words", { returnObjects: true }) as string[];
  const moments = t("chapters.macelleria.moments", { returnObjects: true }) as MomentCopy[];
  const photoAlts = t("macelleria.photoAlts", { returnObjects: true }) as string[];
  const galleryAlts = t("macelleria.galleryAlts", { returnObjects: true }) as string[];
  const momentsRef = useRef(moments);
  momentsRef.current = moments;
  useJourneyMotion(root);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;

        // Nastro di parole: due righe che scorrono in direzioni opposte con lo scroll.
        el.querySelectorAll<HTMLElement>(".macelleria-ribbon-row").forEach((row, i) => {
          gsap.fromTo(
            row,
            { xPercent: i % 2 ? -30 : 0 },
            {
              xPercent: i % 2 ? 0 : -30,
              ease: "none",
              scrollTrigger: {
                trigger: ".macelleria-ribbon",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        });

        // Stazioni: ogni blocco viene "tagliato" in diagonale e aggiorna il numero sticky.
        const big = el.querySelector<HTMLElement>(".macelleria-bignum-value");
        const label = el.querySelector<HTMLElement>(".macelleria-bignum-label");
        el.querySelectorAll<HTMLElement>(".macelleria-station").forEach((st, i) => {
          gsap.fromTo(
            st.querySelector(".macelleria-station-cut"),
            { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
            {
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
              ease: "power3.inOut",
              duration: 1.1,
              scrollTrigger: {
                trigger: st,
                start: "top 78%",
                toggleActions: "play none none reverse",
              },
            },
          );
          gsap.from(st.querySelectorAll(".macelleria-station-text > *"), {
            y: 40,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: st,
              start: "top 72%",
              toggleActions: "play none none reverse",
            },
          });
          ScrollTrigger.create({
            trigger: st,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
              if (!self.isActive || !big) return;
              const n = String(i + 1).padStart(2, "0");
              gsap.fromTo(
                big,
                { yPercent: self.direction > 0 ? 60 : -60, autoAlpha: 0 },
                {
                  yPercent: 0,
                  autoAlpha: 1,
                  duration: 0.5,
                  ease: "power3.out",
                  onStart: () => void (big.textContent = n),
                },
              );
              if (label) label.textContent = momentsRef.current[i]?.label ?? "";
            },
          });
        });

        // Linea di sangue verticale che cresce lungo le stazioni.
        gsap.fromTo(
          ".macelleria-vein-fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".macelleria-stations",
              start: "top center",
              end: "bottom center",
              scrub: 0.6,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <article ref={root} className="journey-story journey-story--macelleria">
      <header className="journey-chapter-hero" data-tone="dark">
        <MacelleriaHero />
        <HeroOverlay chapter={MACELLERIA} next={NEXT} align="right" />
      </header>

      <section className="macelleria-ribbon" data-tone="light" aria-hidden="true">
        {[0, 1].map((r) => (
          <div key={r} className="macelleria-ribbon-row">
            {[...words, ...words].map((w, i) => (
              <span key={i}>
                {w}
                <i>✕</i>
              </span>
            ))}
          </div>
        ))}
      </section>

      <section className="macelleria-stations" data-tone="dark">
        <div className="journey-shell macelleria-stations-grid">
          <aside className="macelleria-bignum" aria-hidden="true">
            <p className="macelleria-eyebrow">{t("macelleria.eyebrowStations")}</p>
            <div className="macelleria-bignum-window">
              <span className="macelleria-bignum-value">01</span>
            </div>
            <p className="macelleria-bignum-label">{moments[0]?.label}</p>
            <div className="macelleria-vein">
              <span className="macelleria-vein-fill" />
            </div>
          </aside>
          <div className="macelleria-station-list">
            <header className="macelleria-stations-intro">
              <h2>{t("macelleria.stationsTitle")}</h2>
              <p>{t("macelleria.stationsIntro")}</p>
            </header>
            {moments.map((m, i) => {
              const photoSrc = STATION_PHOTOS[i];
              return (
                <article key={i} className="macelleria-station">
                  <div
                    className={
                      "macelleria-station-cut" +
                      (photoSrc ? " macelleria-station-cut--photo journey-photo" : "")
                    }
                    aria-hidden={photoSrc ? undefined : true}
                  >
                    {photoSrc ? (
                      <>
                        <img
                          src={photoSrc}
                          alt={photoAlts[i] ?? m.label}
                          width={1264}
                          height={848}
                          loading="lazy"
                          decoding="async"
                        />
                        <small className="journey-photo-credit">
                          {m.label} · Masseria Don Gianvito
                        </small>
                      </>
                    ) : (
                      <>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        <small>{m.label} · Masseria Don Gianvito</small>
                      </>
                    )}
                  </div>
                  <div className="macelleria-station-text">
                    <p className="macelleria-eyebrow">{m.label}</p>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="macelleria-gallery-pinned" data-tone="dark">
        <div className="journey-shell macelleria-gallery-pinned-head">
          <p className="macelleria-eyebrow">{t("macelleria.galleryEyebrow")}</p>
          <h2>{t("macelleria.galleryTitle")}</h2>
        </div>
        <div className="macelleria-viewer journey-shell">
          <figure className="macelleria-viewer-stage">
            <img
              key={GALLERY_PHOTOS[activePhoto].src}
              src={GALLERY_PHOTOS[activePhoto].src}
              alt={galleryAlts[activePhoto] ?? GALLERY_PHOTOS[activePhoto].alt}
              width={1200}
              height={900}
              decoding="async"
            />
            <button
              type="button"
              className="macelleria-viewer-btn macelleria-viewer-btn--prev"
              onClick={() => goPhoto(-1)}
              aria-label={t("macelleria.galleryPrev")}
            >
              ←
            </button>
            <button
              type="button"
              className="macelleria-viewer-btn macelleria-viewer-btn--next"
              onClick={() => goPhoto(1)}
              aria-label={t("macelleria.galleryNext")}
            >
              →
            </button>
          </figure>
          <div className="macelleria-viewer-aside">
            <div className="macelleria-viewer-meta">
              <span className="macelleria-viewer-count">
                {String(activePhoto + 1).padStart(2, "0")} /{" "}
                {String(GALLERY_PHOTOS.length).padStart(2, "0")}
              </span>
              <h3 className="macelleria-viewer-active-title">
                {galleryAlts[activePhoto] ?? GALLERY_PHOTOS[activePhoto].alt}
              </h3>
            </div>
            <ul className="macelleria-viewer-thumbs">
              {GALLERY_PHOTOS.map((photo, i) => {
                const label = galleryAlts[i] ?? photo.alt;
                return (
                  <li key={photo.src}>
                    <button
                      type="button"
                      onClick={() => setActivePhoto(i)}
                      aria-label={label}
                      aria-current={i === activePhoto}
                      className="macelleria-viewer-thumb"
                    >
                      <img src={photo.src} alt="" width={120} height={120} loading="lazy" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section
        className="journey-next journey-next--macelleria"
        data-tone="dark"
        data-journey-reveal
      >
        <div className="journey-shell">
          <p className="macelleria-eyebrow">{t("macelleria.nextEyebrow")}</p>
          <Link to={chapterPath(NEXT)} className="journey-next-link">
            <span className="journey-next-title">
              {t("macelleria.nextTitleBefore")} <em>{t("macelleria.nextTitleEm")}</em>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
          <p className="journey-next-body">{t("macelleria.nextBody")}</p>
        </div>
      </section>

      <ChapterNavigation current="macelleria" compact />
    </article>
  );
}
