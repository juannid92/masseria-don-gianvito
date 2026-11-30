import { useRef, useState, useEffect } from "react";
import { useLocation, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LABELS: Record<Locale, string> = {
  it: "IT",
  en: "EN",
  fr: "FR",
  de: "DE",
  es: "ES",
  ru: "RU",
  zh: "ZH",
};

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const current = (i18n.language as Locale) ?? "it";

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
    if (lng === current) {
      setOpen(false);
      return;
    }
    // Replace first path segment if it matches a locale, otherwise prepend
    const segments = location.pathname.split("/").filter(Boolean);
    const isLocaleSegment = SUPPORTED_LOCALES.includes(segments[0] as Locale);
    const next = isLocaleSegment
      ? `/${lng}/${segments.slice(1).join("/")}`
      : `/${lng}${location.pathname === "/" ? "" : location.pathname}`;
    setOpen(false);
    await router.navigate({ to: next + location.searchStr, replace: true });
  };

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="font-eyebrow text-[10px] tracking-[0.2em] transition-colors hover:text-[color:var(--oro-antico)]"
      >
        {LABELS[current]}
      </button>
      {open && (
        <div
          ref={panelRef}
          role="listbox"
          aria-label="Lingua"
          className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[48px] border border-[color:var(--oro-antico)]/20 bg-[color:var(--carbone)] p-1 shadow-xl"
        >
          {SUPPORTED_LOCALES.map((lng) => (
            <button
              key={lng}
              type="button"
              role="option"
              aria-selected={lng === current}
              onClick={() => switchTo(lng)}
              className={cn(
                "block w-full px-3 py-1.5 text-left font-eyebrow text-[10px] tracking-[0.2em] transition-colors hover:bg-white/5",
                lng === current
                  ? "text-[color:var(--oro-su-scuro)]"
                  : "text-[color:var(--bianco-calce)]/70",
              )}
            >
              {LABELS[lng]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}