import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { AllevamentoHero } from "./heroes/AllevamentoHero";
import { HeroOverlay } from "./heroes/shared/HeroOverlay";
import { chapterPath, JOURNEY, type JourneyChapter } from "@/data/journey";
import { useJourneyMotion } from "./useJourneyMotion";
import { ChapterNavigation } from "./ChapterNavigation";
import { PinnedCardStack } from "./PinnedCardStack";

const ALLEVAMENTO = JOURNEY.find((c) => c.id === "allevamento")!;
const NEXT = "caseificio" as const;

const MOMENT_PHOTOS = [
  "/images/masseria/allevamento-terreni-masseria-01.jpeg",
  "/images/masseria/allevamento-bovini-recinti-01.jpeg",
  "/images/masseria/allevamento-campi-stagioni-01.jpeg",
  "/images/masseria/allevamento-cura-animali-01.jpeg",
  "/images/masseria/allevamento-filiera-integrata-01.jpeg",
];

const GALLERY_PHOTOS: { src: string; wide?: boolean }[] = [
  { src: "/images/masseria/allevamento-campi-coltivati-01.jpeg", wide: true },
  { src: "/images/masseria/allevamento-animali-recinti-01.jpeg" },
  { src: "/images/masseria/allevamento-lavoro-campi-01.jpeg" },
  { src: "/images/masseria/allevamento-vita-allevamento-01.jpeg" },
  { src: "/images/masseria/allevamento-paesaggio-murge-02.jpeg" },
  { src: "/images/masseria/allevamento-dettagli-campagna-03.jpeg", wide: true },
  { src: "/images/masseria/allevamento-luce-mattino-02.jpeg" },
];

type MomentCopy = { label: string; title: string; body: string };

/** Capitolo Allevamento: hero 3D, contatori, card pinned, prossima tappa. */
export function Allevamento() {
  const { t } = useTranslation("journey");
  const root = useRef<HTMLElement>(null);
  useJourneyMotion(root);

  const momentsCopy = t("chapters.allevamento.moments", { returnObjects: true }) as MomentCopy[];
  const stats = t("allevamento.stats", { returnObjects: true }) as string[];
  const photoAlts = t("allevamento.photoAlts", { returnObjects: true }) as string[];
  const galleryAlts = t("allevamento.galleryAlts", { returnObjects: true }) as string[];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const counters = gsap.utils.toArray<HTMLElement>(".allevamento-counter-num");
        counters.forEach((c) => {
          const target = Number(c.dataset.count || "0");
          const obj = { n: 0 };
          c.textContent = "0";
          gsap.to(obj, {
            n: target,
            duration: 2,
            ease: "power2.out",
            scrollTrigger: { trigger: c, start: "top 85%", once: true },
            onUpdate: () => {
              c.textContent = String(Math.round(obj.n));
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <article ref={root} className="journey-story journey-story--allevamento">
      <header className="journey-chapter-hero" data-tone="dark">
        <AllevamentoHero />
        <HeroOverlay chapter={ALLEVAMENTO} next={NEXT} />
      </header>

      {/* Contatore scroll-driven in un band largo, full-bleed. */}
      <section className="allevamento-counter-band" data-tone="dark" data-journey-parallax>
        <div className="journey-shell allevamento-counter-grid">
          <div className="allevamento-counter-cell">
            <span className="allevamento-counter-num" data-count="60">
              60
            </span>
            <span className="allevamento-counter-label">{stats[0]}</span>
          </div>
          <div className="allevamento-counter-cell">
            <span className="allevamento-counter-num" data-count="120">
              120
            </span>
            <span className="allevamento-counter-label">{stats[1]}</span>
          </div>
          <div className="allevamento-counter-cell">
            <span className="allevamento-counter-num" data-count="2002">
              2002
            </span>
            <span className="allevamento-counter-label">{stats[2]}</span>
          </div>
        </div>
      </section>

      {/* 5 momenti: card impilate in scroll pinned. */}
      <PinnedCardStack
        moments={momentsCopy.map((m, i) => ({
          ...m,
          image: MOMENT_PHOTOS[i],
          imageAlt: photoAlts[i] ?? m.label,
        }))}
        kicker={t("allevamento.stackKicker")}
      />

      {/* Galleria fotografica Allevamento */}
      <section className="allevamento-gallery" data-tone="dark" data-journey-reveal>
        <div className="journey-shell">
          <header className="allevamento-gallery-header">
            <p className="journey-kicker">{t("allevamento.galleryKicker")}</p>
            <h2>{t("allevamento.galleryTitle")}</h2>
          </header>
          <div className="allevamento-bento">
            {GALLERY_PHOTOS.map((foto, i) => (
              <figure key={i} className={`allevamento-bento-item allevamento-bento-item--${i + 1}`}>
                <span className="allevamento-bento-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <img src={foto.src} alt={galleryAlts[i] ?? ""} loading="lazy" decoding="async" />
                <figcaption className="allevamento-bento-caption">{galleryAlts[i] ?? ""}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA verso il prossimo capitolo. */}
      <section className="journey-next journey-next--allevamento" data-journey-reveal>
        <div className="journey-shell">
          <p className="journey-kicker">{t("allevamento.nextEyebrow")}</p>
          <Link to={chapterPath(NEXT)} className="journey-next-link">
            <span className="journey-next-title">
              {t("allevamento.nextTitleBefore")} <em>{t("allevamento.nextTitleEm")}</em>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
          <p className="journey-next-body">{t("allevamento.nextBody")}</p>
        </div>
      </section>

      <ChapterNavigation current="allevamento" compact />
    </article>
  );
}

export type { JourneyChapter };
