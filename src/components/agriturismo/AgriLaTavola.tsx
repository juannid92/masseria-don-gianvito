import { useState } from "react";
import { useTranslation } from "react-i18next";

const TEMPI_IMGS = [
  "/images/agriturismo/tavola-si-apparecchia-01.jpeg",
  "/images/agriturismo/tavola-antipasti-01.jpeg",
  "/images/agriturismo/tavola-primi-01.jpeg",
  "/images/agriturismo/tavola-secondi-01.jpeg",
  "/images/agriturismo/tavola-dolci-01.jpeg",
];

const GALLERY_IMGS = [
  "/images/agriturismo/agriturismo-antipasti-cortile-01.jpeg",
  "/images/agriturismo/agriturismo-primi-piatti-03.jpeg",
  "/images/agriturismo/agriturismo-primi-piatti-04.jpeg",
  "/images/agriturismo/agriturismo-carne-brace-01.jpeg",
  "/images/agriturismo/agriturismo-dessert-03.jpeg",
  "/images/agriturismo/agriturismo-convivialita-01.jpeg",
];

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

type TempoCopy = { n: string; t: string; d: string; caption: string; alt: string };

export function AgriLaTavola() {
  const { t } = useTranslation("agriturismo");
  const [activeIndex, setActiveIndex] = useState(0);
  const rawTempi = t("tavola.tempi", { returnObjects: true }) as TempoCopy[];
  const tempi = rawTempi.map((item, idx) => ({
    ...item,
    img: TEMPI_IMGS[idx] ?? TEMPI_IMGS[0],
  }));
  const galleryAlts = t("tavola.galleryAlts", { returnObjects: true }) as string[];
  const active = tempi[activeIndex] ?? tempi[0];

  return (
    <section className="agri-tav" data-tone="dark" id="la-tavola">
      <div className="agri-tav-pin">
        <div className="agri-tav-text">
          <p className="agri-tav-eyebrow">{t("tavola.eyebrow")}</p>
          <h2>
            {t("tavola.titleLine1")}
            <br />
            <em>{t("tavola.titleLine2")}</em>
          </h2>
          <ol>
            {tempi.map((s, i) => (
              <li
                key={s.n}
                className={"agri-tav-step" + (i === activeIndex ? " is-on" : "")}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
                onFocus={() => setActiveIndex(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex(i);
                  }
                }}
              >
                <span>{s.n}</span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <figure className="agri-tav-photo">
          <div className="agri-tav-photo-frame">
            <img
              key={active.n}
              src={active.img}
              alt={active.alt}
              width={1264}
              height={848}
              loading="eager"
              decoding="async"
              style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <figcaption>
            {t("tavola.captionPrefix")} <span>{active.caption}</span>
          </figcaption>
        </figure>
      </div>
      {/* Galleria Piatti Agriturismo */}
      <section className="agri-tav-gallery" data-tone="light">
        <div className="journey-shell">
          <header className="agri-tav-gallery-header">
            <p className="agri-tav-eyebrow">{t("tavola.galleryEyebrow")}</p>
            <h2>{t("tavola.galleryTitle")}</h2>
            <div className="hairline-oro mx-auto mt-6 max-w-[100px]" />
          </header>
          <div className="agri-tav-lookbook">
            {GALLERY_IMGS.map((src, i) => (
              <figure key={i} className={`agri-tav-lookbook-item agri-tav-lookbook-item--${i + 1}`}>
                <div className="agri-tav-lookbook-frame">
                  <img src={src} alt={galleryAlts[i] ?? ""} loading="lazy" decoding="async" />
                </div>
                <figcaption className="agri-tav-lookbook-caption">
                  <span className="agri-tav-lookbook-roman" aria-hidden="true">
                    {ROMAN[i] ?? String(i + 1)}
                  </span>
                  <span>{galleryAlts[i] ?? ""}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}
