import { useRef, useState, useEffect } from "react";
import { useLocation, useRouter, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  extractLocaleFromPathname,
  localizePathname,
  type Locale,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  const location = useLocation();
  const publicHref = useRouterState({ select: (s) => s.location.publicHref });
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const { locale: current, pathnameWithoutLocale } = extractLocaleFromPathname(
    publicHref || location.pathname,
  );

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const switchTo = async (lng: Locale) => {
    setOpen(false);
    if (typeof document !== "undefined") {
      document.cookie = `i18n_lang=${lng}; path=/; max-age=31536000; SameSite=Lax`;
    }
    if (lng === current) return;

    const targetPath = localizePathname(pathnameWithoutLocale, lng);
    const hashStr = location.hash ? `#${location.hash}` : "";
    const nextHref = `${targetPath}${location.searchStr}${hashStr}`;
    // Il percorso IT (senza prefisso) coincide con la rotta interna già attiva: il router lo
    // considera invariato e non aggiorna la lingua. Qui serve un caricamento completo.
    if (lng === "it" && typeof window !== "undefined") {
      window.location.assign(nextHref);
      return;
    }
    await router.navigate({ href: nextHref, replace: true, resetScroll: false });
  };

  return (
    <div ref={panelRef} className={cn("relative inline-flex items-center", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("switcher.ariaLabel")}
        onClick={() => setOpen((v) => !v)}
        className="font-eyebrow inline-flex min-h-9 items-center gap-1.5 text-[10px] tracking-[0.2em] transition-colors hover:text-[color:var(--oro-antico)]"
      >
        <span>{LOCALE_LABELS[current].code}</span>
        <span aria-hidden="true" className="text-[8px] opacity-70">
          ▾
        </span>
      </button>
      {open && (
        <div
          role="listbox"
          aria-label={t("switcher.ariaLabel")}
          className="absolute left-0 top-[calc(100%+8px)] z-50 min-w-[132px] border border-[color:var(--oro-antico)]/20 bg-[color:var(--carbone)] p-1 shadow-xl lg:left-auto lg:right-0"
        >
          {SUPPORTED_LOCALES.map((lng) => (
            <button
              key={lng}
              type="button"
              role="option"
              aria-selected={lng === current}
              onClick={() => void switchTo(lng)}
              className={cn(
                "flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left font-eyebrow text-[10px] tracking-[0.18em] transition-colors hover:bg-white/5",
                lng === current
                  ? "text-[color:var(--oro-su-scuro)]"
                  : "text-[color:var(--bianco-calce)]/75",
              )}
            >
              <span>{LOCALE_LABELS[lng].code}</span>
              <span className="font-sans text-[11px] tracking-normal opacity-80">
                {LOCALE_LABELS[lng].native}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
