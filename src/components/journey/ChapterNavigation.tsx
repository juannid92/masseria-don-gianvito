import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { JOURNEY, chapterPath } from "@/data/journey";
import type { AnimaId } from "@/data/masseria";

/** compact: solo indice capitoli (quando la pagina ha già la sua "Prossima tappa"). */
export function ChapterNavigation({
  current,
  compact = false,
  tone = "dark",
}: {
  current: AnimaId;
  compact?: boolean;
  tone?: "dark" | "light";
}) {
  const { t } = useTranslation("journey");
  const index = JOURNEY.findIndex((c) => c.id === current);
  const next = JOURNEY[(index + 1) % JOURNEY.length];
  return (
    <section className={`journey-next${compact ? " journey-next--compact" : ""}`} data-tone={tone}>
      <div className="journey-shell">
        {!compact && (
          <>
            <p className="journey-kicker">
              {index === 3 ? t("chapterNav.restart") : t("chapterNav.continue")} · {next.number} / 04
            </p>
            <Link className="journey-next-link" to={chapterPath(next.id)}>
              <span>{t(`chapters.${next.id}.name`, { defaultValue: next.name })}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </>
        )}
        <nav aria-label={t("chapterNav.navAria")} className="journey-chapter-nav">
          {JOURNEY.map((c) => (
            <Link
              key={c.id}
              to={chapterPath(c.id)}
              aria-current={current === c.id ? "page" : undefined}
            >
              <span>{c.number}</span> {t(`chapters.${c.id}.name`, { defaultValue: c.name })}
            </Link>
          ))}
        </nav>
        <Link to="/" hash="mappa" className="journey-text-link">
          {t("chapterNav.backToMap")}
        </Link>
      </div>
    </section>
  );
}
