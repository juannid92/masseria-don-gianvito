import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aerial from "@/assets/masseria-aerial.asset.json";
import { PIN_ANIME } from "@/data/pin-anime";
import { HeroPin3D } from "./HeroPin3D";

/** Full-bleed photograph, overlaid title and direct links: no separate map/card. */
export function Hero() {
  const { t } = useTranslation(["home", "common"]);
  const root = useRef<HTMLElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(aerial.url);
  const [missing, setMissing] = useState(false);

  const failImage = () => {
    if (source === aerial.url) setSource("/images/masseria-aerial.jpg");
    else if (source === "/images/masseria-aerial.jpg") setSource("/images/storia-lavoro.jpg");
    else setMissing(true);
  };

  useEffect(() => {
    // The original request may fail before React hydrates the page.
    if (image.current?.complete && !image.current.naturalWidth) {
      if (source === aerial.url) setSource("/images/masseria-aerial.jpg");
      else if (source === "/images/masseria-aerial.jpg") setSource("/images/storia-lavoro.jpg");
      else setMissing(true);
    }
  }, [source]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        // Enhanced title reveal with stagger and character animation
        const titleChars = titleRef.current?.querySelectorAll("h1 span, h1 br");
        if (titleChars && titleChars.length > 0) {
          gsap.from(titleChars, {
            opacity: 0,
            y: 40,
            rotateX: -90,
            stagger: 0.08,
            duration: 1,
            ease: "power3.out",
          });
        } else {
          gsap.from(".fullscreen-hero-title > *", {
            opacity: 0,
            y: 30,
            stagger: 0.12,
            duration: 0.9,
            ease: "power3.out",
          });
        }

        // Enhanced parallax for the hero image with depth layers
        gsap.to(".fullscreen-hero-plane", {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        // Parallax for overlay gradient - moves at different speed
        if (overlayRef.current) {
          gsap.to(overlayRef.current, {
            yPercent: 15,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: 1.2,
            },
          });
        }

        // Floating animation for pins
        gsap.utils.toArray<HTMLElement>(".fullscreen-hero-pin").forEach((pin, i) => {
          gsap.to(pin, {
            y: -6,
            duration: 2 + i * 0.3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.2,
          });
        });

        // Hero entrance: overlay fade in
        gsap.from(".fullscreen-hero-shade", {
          opacity: 0,
          duration: 1.5,
          delay: 0.3,
          ease: "power2.out",
        });
      }, root);
      return () => context.revert();
    });

    media.add("(prefers-reduced-motion: reduce)", () => {
      // Static version for reduced motion
      gsap.set(".fullscreen-hero-title > *", { opacity: 1, y: 0 });
      gsap.set(".fullscreen-hero-shade", { opacity: 1 });
    });

    return () => media.revert();
  }, []);

  // Mouse parallax effect for the hero — respects reduced-motion and touch devices
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const rootEl = root.current;
    if (!rootEl) return;

    let rafId: number;
    let active = true;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 20;
      targetY = (e.clientY / window.innerHeight - 0.5) * 20;
    };

    const animate = () => {
      if (!active) return;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const plane = rootEl.querySelector(".fullscreen-hero-plane") as HTMLElement;
      if (plane) {
        plane.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    rafId = requestAnimationFrame(animate);

    return () => {
      active = false;
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="mappa"
      ref={root}
      className="fullscreen-hero"
      data-tone="dark"
      aria-label={t("hero.ariaLabel")}
    >
      <div className="fullscreen-hero-plane">
        {!missing && (
          <picture>
            {source === aerial.url || source === "/images/masseria-aerial.jpg" ? (
              <source
                type="image/webp"
                srcSet="/images/masseria-aerial-800w.webp 800w, /images/masseria-aerial-1200w.webp 1200w, /images/masseria-aerial-1920w.webp 1920w, /images/masseria-aerial-2560w.webp 2560w, /images/masseria-aerial-3840w.webp 3840w"
                sizes="100vw"
              />
            ) : null}
            <img
              key={source}
              ref={image}
              className="fullscreen-hero-photo"
              src={source}
              alt="Masseria Don Gianvito"
              fetchPriority="high"
              decoding="async"
              onError={failImage}
            />
          </picture>
        )}
        <div className="fullscreen-hero-shade" aria-hidden="true" />
        <nav className="fullscreen-hero-pins" aria-label={t("hero.pinsAriaLabel")}>
          {PIN_ANIME.map((pin) => {
            const pinNome = t(`common:anime.${pin.id}.nome`, { defaultValue: pin.nome });
            return (
              <Link
                key={pin.id}
                to={pin.to}
                className="fullscreen-hero-pin"
                aria-label={t("hero.pinAriaLabel", { nome: pinNome })}
                style={
                  {
                    "--pin-x": `${pin.d.x}%`,
                    "--pin-y": `${pin.d.y}%`,
                    "--pin-x-tablet": `${pin.t.x}%`,
                    "--pin-y-tablet": `${pin.t.y}%`,
                    "--pin-x-mobile": `${pin.m.x}%`,
                    "--pin-y-mobile": `${pin.m.y}%`,
                    "--pin-x-short": `${pin.s.x}%`,
                    "--pin-y-short": `${pin.s.y}%`,
                  } as CSSProperties
                }
              >
                <HeroPin3D id={pin.id} numero={pin.numero} nome={pinNome} />
                <span className="fullscreen-hero-pin-label">
                  {pinNome}
                  <span aria-hidden="true"> ↗</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="fullscreen-hero-title">
        <p className="fullscreen-hero-kicker">{t("hero.kicker")}</p>
        <h1>
          {t("hero.titleLine1")}
          <br />
          <em>{t("hero.titleLine2")}</em>
        </h1>
        <p className="fullscreen-hero-intro">
          {t("hero.introLine1")}
          <br />
          {t("hero.introLine2")}
        </p>
        <div className="fullscreen-hero-cta">
          <Link to="/eventi" className="fullscreen-hero-btn fullscreen-hero-btn--primary">
            {t("hero.ctaEvents")}
          </Link>
        </div>
      </div>

      <div className="fullscreen-hero-bottom">
        <p>{t("hero.bottomStory")}</p>
        <Link to="/" hash="manifesto" className="fullscreen-hero-scroll">
          {t("hero.scrollCta")} <span aria-hidden="true">↓</span>
        </Link>
      </div>
    </section>
  );
}
