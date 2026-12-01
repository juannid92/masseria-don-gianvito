import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CaseificioHero } from "./heroes/CaseificioHero";
import { HeroOverlay } from "./heroes/shared/HeroOverlay";
import { chapterPath, JOURNEY } from "@/data/journey";
import { useJourneyMotion } from "./useJourneyMotion";
import { ChapterNavigation } from "./ChapterNavigation";

const CASEIFICIO = JOURNEY.find((c) => c.id === "caseificio")!;
const NEXT = "macelleria" as const;
const ROMAN = ["I", "II", "III", "IV", "V"];

const GALLERY_PHOTOS = [
  "/images/caseificio/caseificio-formaggi-freschi-01.jpeg",
  "/images/caseificio/caseificio-caciocavallo-provola-01.jpeg",
  "/images/caseificio/caseificio-vetrina-formaggi-01.jpeg",
  "/images/caseificio/caseificio-salumi-formaggi-01.jpeg",
  "/images/caseificio/caseificio-interno-negozio-01.jpeg",
  "/images/caseificio/caseificio-lavorazione-01.jpeg",
  "/images/caseificio/caseificio-banco-esposizione-01.jpeg",
  "/images/caseificio/caseificio-interno-completo-01.jpeg",
  "/images/caseificio/caseificio-panoramica-01.jpeg",
];

type MomentCopy = { label: string; title: string; body: string };

/** Capitolo Caseificio: hero 3D del latte, manifesto centrato, 5 gesti in scroll orizzontale. */
export function Caseificio() {
  const { t } = useTranslation("journey");
  const root = useRef<HTMLElement>(null);
  useJourneyMotion(root);

  const moments = t("chapters.caseificio.moments", { returnObjects: true }) as MomentCopy[];
  const galleryAlts = t("caseificio.galleryAlts", { returnObjects: true }) as string[];

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;

        // Manifesto: le parole si "accendono" dal grigio crema all'inchiostro.
        const words = gsap.utils.toArray<HTMLElement>(".caseificio-manifesto-word", el);
        gsap.fromTo(
          words,
          { opacity: 0.18 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: ".caseificio-manifesto",
              start: "top 75%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          },
        );

        // Filo d'oro che si disegna sotto il manifesto.
        const thread = el.querySelector<SVGPathElement>(".caseificio-thread path");
        if (thread) {
          const len = thread.getTotalLength();
          gsap.set(thread, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(thread, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".caseificio-thread",
              start: "top 85%",
              end: "bottom 50%",
              scrub: 0.8,
            },
          });
        }

        // 5 gesti in scroll orizzontale pinned.
        const section = el.querySelector<HTMLElement>(".caseificio-gesti");
        const track = el.querySelector<HTMLElement>(".caseificio-track");
        const fill = el.querySelector<HTMLElement>(".caseificio-progress-fill");
        const current = el.querySelector<HTMLElement>(".caseificio-current");
        if (section && track) {
          section.classList.add("is-horizontal");
          const panels = gsap.utils.toArray<HTMLElement>(".caseificio-panel", track);
          const distance = () => track.scrollWidth - window.innerWidth;
          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.7,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              snap: {
                snapTo: (value: number) => {
                  // Allinea ogni gesto al bordo sinistro del contenuto.
                  const first = panels[0].offsetLeft;
                  const points = panels.map((p) =>
                    Math.min(1, (p.offsetLeft - first) / Math.max(1, distance())),
                  );
                  return points.reduce((a, b) =>
                    Math.abs(b - value) < Math.abs(a - value) ? b : a,
                  );
                },
                duration: 0.5,
                ease: "power2.inOut",
                delay: 0.05,
              },
              onUpdate: (self) => {
                if (fill) fill.style.transform = `scaleX(${self.progress})`;
                const idx = Math.min(
                  panels.length - 1,
                  Math.round(self.progress * (panels.length - 1)),
                );
                if (current) current.textContent = ROMAN[idx];
              },
            },
          });
          panels.forEach((panel) => {
            const form = panel.querySelector(".caseificio-form");
            const text = panel.querySelectorAll(".caseificio-panel-text > *");
            gsap.fromTo(
              form,
              { scale: 0.7, rotate: -12 },
              {
                scale: 1,
                rotate: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: tween,
                  start: "left right",
                  end: "center center",
                  scrub: true,
                },
              },
            );
            gsap.from(text, {
              y: 30,
              autoAlpha: 0,
              stagger: 0.08,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: tween,
                start: "left 70%",
                toggleActions: "play none none reverse",
              },
            });
          });
          return () => section.classList.remove("is-horizontal");
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const manifesto = t("caseificio.manifesto");

  return (
    <article ref={root} className="journey-story journey-story--caseificio">
      <header className="journey-chapter-hero" data-tone="dark">
        <CaseificioHero />
        <HeroOverlay chapter={CASEIFICIO} next={NEXT} align="center" />
      </header>

      <section className="caseificio-manifesto" data-tone="light">
        <div className="journey-shell">
          <p className="caseificio-eyebrow">{t("caseificio.eyebrowProcess")}</p>
          <p className="caseificio-manifesto-text">
            {manifesto.split(" ").map((w, i) => (
              <span key={i} className="caseificio-manifesto-word">
                {w}{" "}
              </span>
            ))}
          </p>
          <svg
            className="caseificio-thread"
            viewBox="0 0 1200 80"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 40 C 200 0, 300 80, 500 40 S 800 0, 1000 40 S 1150 70, 1200 40"
              fill="none"
              stroke="#b2833a"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </section>

      <section
        className="caseificio-gesti"
        data-tone="light"
        aria-label={t("caseificio.gestiAria")}
      >
        <div className="caseificio-gesti-head journey-shell">
          <p className="caseificio-eyebrow">{t("caseificio.eyebrowGesti")}</p>
          <p className="caseificio-counter" aria-hidden="true">
            <span className="caseificio-current">I</span> — V
          </p>
        </div>
        <div className="caseificio-track">
          {moments.map((m, i) => (
            <article key={i} className="caseificio-panel">
              <div className="caseificio-form" aria-hidden="true">
                <span>{ROMAN[i]}</span>
                <small>
                  {m.label} · {t("caseificio.morningWork")}
                </small>
              </div>
              <div className="caseificio-panel-text">
                <p className="caseificio-panel-label">
                  {String(i + 1).padStart(2, "0")} · {m.label}
                </p>
                <h2>{m.title}</h2>
                <p>{m.body}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="caseificio-progress journey-shell" aria-hidden="true">
          <span className="caseificio-progress-fill" />
        </div>
      </section>

      {/* Galleria Caseificio */}
      <section className="caseificio-gallery" data-tone="light">
        <div className="journey-shell">
          <header className="caseificio-gallery-header">
            <p className="caseificio-eyebrow">{t("caseificio.eyebrowBanco")}</p>
            <h2>{t("caseificio.galleryTitle")}</h2>
            <div className="hairline-oro mx-auto mt-6 max-w-[100px]" />
          </header>
          <div className="caseificio-masonry">
            {GALLERY_PHOTOS.map((src, i) => (
              <figure key={i} className={`caseificio-masonry-card caseificio-masonry-card--${(i % 3) + 1}`}>
                <div className="caseificio-masonry-frame">
                  <img src={src} alt={galleryAlts[i] ?? ""} loading="lazy" decoding="async" />
                </div>
                <figcaption className="caseificio-masonry-caption">{galleryAlts[i] ?? ""}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section
        className="journey-next journey-next--caseificio"
        data-tone="light"
        data-journey-reveal
      >
        <div className="journey-shell">
          <p className="caseificio-eyebrow">{t("caseificio.nextEyebrow")}</p>
          <Link to={chapterPath(NEXT)} className="journey-next-link">
            <span className="journey-next-title">
              {t("caseificio.nextTitleBefore")} <em>{t("caseificio.nextTitleEm")}</em>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
          <p className="journey-next-body">{t("caseificio.nextBody")}</p>
        </div>
      </section>

      <ChapterNavigation current="caseificio" compact tone="light" />
    </article>
  );
}
