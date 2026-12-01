import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type SceneCopy = { title: string; desc: string; label: string };

export function AgriturismoCinema() {
  const { t } = useTranslation("agriturismo");
  const scenes = t("cinema.scenes", { returnObjects: true }) as SceneCopy[];
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const panels = gsap.utils.toArray<HTMLElement>(".journey-cinema-scene", root.current);
        gsap.set(panels.slice(1), { autoAlpha: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
          },
        });
        panels.forEach((panel, i) => {
          if (i > 0)
            tl.to(panels[i - 1], { autoAlpha: 0, duration: 0.35 }, i).to(
              panel,
              { autoAlpha: 1, duration: 0.35 },
              i,
            );
          tl.fromTo(
            panel.querySelector("img, .journey-cinema-depth"),
            { scale: 1.03 },
            { scale: 1.1, duration: 1.25, ease: "none" },
            i,
          );
        });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);
  return (
    <section
      ref={root}
      className="journey-cinema"
      data-tone="dark"
      aria-label={t("cinema.ariaLabel")}
    >
      <div className="journey-cinema-stage">
        {scenes.map((scene, i) => (
          <article key={i} className="journey-cinema-scene">
            <div className="journey-cinema-depth" aria-hidden="true">
              {scene.label}
            </div>
            <div className="journey-cinema-scrim" />
            <div className="journey-cinema-copy journey-shell">
              <p className="journey-kicker">{t("cinema.kickerPrefix", { label: scene.label })}</p>
              {i === 0 ? <h1>{scene.title}</h1> : <h2>{scene.title}</h2>}
              <p>{scene.desc}</p>
            </div>
            <div className="journey-cinema-number" aria-hidden="true">
              0{i + 1} / 04
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
