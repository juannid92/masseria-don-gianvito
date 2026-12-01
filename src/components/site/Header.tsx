import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ANIME, HEADER_SEZIONI, MASSERIA } from "@/data/masseria";
import { useHomeSectionNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./LanguageSwitcher";

const HEADER_SECTION_KEY: Record<string, string> = {
  mappa: "nav.explore",
  storia: "nav.storia",
  luogo: "nav.luogo",
  filiera: "nav.filiera",
  tavola: "nav.tavola",
};

/**
 * HEADER globale.
 * - Logo sempre leggibile.
 * - Navigazione più leggera.
 * - Stato chiaro/scuro adattivo.
 */
export function Header() {
  const { t } = useTranslation("common");
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<"dark" | "light">("dark");
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const goToSection = useHomeSectionNav(() => {
    setOpen(false);
    setDrawer(false);
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const headerH = 76;
    const probeY = Math.round(headerH / 2) + 4;
    let raf = 0;
    const detect = () => {
      raf = 0;
      const nodes = document.querySelectorAll<HTMLElement>("[data-tone]");
      let match: "dark" | "light" | null = null;
      for (const n of Array.from(nodes)) {
        const r = n.getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          const t = n.dataset.tone;
          if (t === "light" || t === "dark") match = t;
        }
      }
      const next = match ?? "dark";
      setTone((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(detect);
    };
    detect();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    // Focus first menuitem on open
    const items = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    items?.[0]?.focus();
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      const els = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
      );
      if (!els.length) return;
      const idx = els.indexOf(document.activeElement as HTMLElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        els[(idx + 1) % els.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        els[(idx - 1 + els.length) % els.length]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        els[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        els[els.length - 1]?.focus();
      } else if (e.key === "Tab") {
        // Close menu and restore focus to trigger on Tab out
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setDrawer(false);
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawer) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } })
      .__lenis;
    lenis?.stop();
    const controls = () =>
      Array.from(drawerRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    controls()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawer(false);
      if (event.key !== "Tab") return;
      const elements = controls();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus();
    };
  }, [drawer]);

  const animaAttiva =
    ANIME.some((a) => a.to === location.pathname) ||
    ["/chi-siamo", "/dove-siamo", "/contatti", "/faq", "/recensioni"].includes(location.pathname);

  const isLight = tone === "light";
  const oroText = isLight ? "var(--oro-antico-testo)" : "var(--oro-su-scuro)";
  const textStrong = isLight ? "text-[color:var(--carbone)]" : "text-[color:var(--bianco-calce)]";
  const textSoft = isLight
    ? "text-[color:var(--carbone)]/60 hover:text-[color:var(--carbone)]"
    : "text-[color:var(--bianco-calce)]/60 hover:text-[color:var(--bianco-calce)]";
  const bgScrolled = isLight
    ? "bg-[color:var(--bianco-calce)]/90 backdrop-blur-md"
    : "bg-[color:var(--biscotto-scuro)]/90 backdrop-blur-md";
  const desktopItemCls =
    "font-eyebrow text-[10px] tracking-[0.2em] transition-colors whitespace-nowrap";

  return (
    <header
      data-header-tone={tone}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? bgScrolled : "bg-transparent",
      )}
      style={{ height: "var(--header-offset)" }}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-5 md:px-10">
        <Link
          to="/"
          className="group flex items-center gap-3 leading-none shrink-0"
          aria-label={MASSERIA.nome}
        >
          <img
            src="/images/logo-emblema.svg"
            alt=""
            aria-hidden="true"
            className="h-9 w-auto md:h-11"
          />
            <span className="flex flex-col leading-none">
            <span
              className="font-eyebrow text-[9px] tracking-[0.34em] transition-colors"
              style={{ color: oroText }}
            >
              {t("header.placeKicker")}
            </span>
            <span
              className={cn(
                "font-display text-[15px] md:text-[17px] leading-tight transition-colors",
                textStrong,
              )}
            >
              Masseria{" "}
              <em className="not-italic" style={{ color: oroText }}>
                Don Gianvito
              </em>
            </span>
          </span>
        </Link>

        {/* Desktop */}
        <nav
          className="hidden items-center gap-5 xl:gap-6 lg:flex"
          aria-label={t("nav.mainNavAria")}
        >
          {HEADER_SEZIONI.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToSection(s.id)}
              className={cn(desktopItemCls, textSoft)}
            >
              {t(HEADER_SECTION_KEY[s.id] ?? s.nome)}
            </button>
          ))}

          <Link
            to="/prodotti"
            className={cn(
              desktopItemCls,
              "min-h-11 flex items-center",
              location.pathname === "/prodotti" ? "" : textSoft,
            )}
            style={location.pathname === "/prodotti" ? { color: oroText } : undefined}
          >
            {t("nav.products")}
          </Link>
          <Link
            to="/market"
            className={cn(
              desktopItemCls,
              "min-h-11 flex items-center",
              location.pathname === "/market" ? "" : textSoft,
            )}
            style={location.pathname === "/market" ? { color: oroText } : undefined}
          >
            {t("nav.market")}
          </Link>
          <Link
            to="/eventi"
            className={cn(
              desktopItemCls,
              "min-h-11 flex items-center",
              location.pathname === "/eventi" ? "" : textSoft,
            )}
            style={location.pathname === "/eventi" ? { color: oroText } : undefined}
          >
            {t("nav.eventi")}
          </Link>
          <div className="relative" ref={menuRef}>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              aria-haspopup="true"
              onClick={() => setOpen((v) => !v)}
              className={cn(desktopItemCls, open || animaAttiva ? "" : textSoft)}
              style={open || animaAttiva ? { color: oroText } : undefined}
            >
              {t("nav.laMasseria")}
            </button>
            {open && (
              <div
                className="absolute right-0 top-[calc(100%+16px)] w-[300px] border border-[color:var(--oro-antico)]/20 bg-[color:var(--carbone)] p-2 shadow-2xl"
                role="menu"
              >
                {ANIME.map((a) => (
                  <Link
                    key={a.id}
                    to={a.to}
                    role="menuitem"
                    tabIndex={-1}
                    className="flex flex-col gap-1 px-4 py-2.5 transition-colors hover:bg-white/5"
                  >
                    <span className="font-eyebrow text-[9px] text-[color:var(--oro-su-scuro)]">
                      {a.numero}
                    </span>
                    <span className="font-display text-[17px] text-[color:var(--bianco-calce)]">
                      {t(`anime.${a.id}.nome`)}
                    </span>
                  </Link>
                ))}
                <div className="my-1 border-t border-white/10 pt-1">
                  {[
                    { to: "/chi-siamo" as const, label: t("nav.chiSiamo") },
                    { to: "/dove-siamo" as const, label: t("nav.doveSiamo") },
                    { to: "/contatti" as const, label: t("nav.contatti") },
                    { to: "/faq" as const, label: t("nav.faq") },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      tabIndex={-1}
                      className="block px-4 py-2 font-eyebrow text-[10px] tracking-[0.18em] text-[color:var(--bianco-calce)]/80 transition-colors hover:bg-white/5 hover:text-[color:var(--oro-su-scuro)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => goToSection("prenota")}
            className="h-[36px] px-6 font-eyebrow text-[10px] tracking-[0.2em] transition-colors border hover:bg-[color:var(--oro-antico)] hover:text-[color:var(--carbone)] flex items-center whitespace-nowrap"
            style={{
              color: oroText,
              borderColor: `color-mix(in oklab, ${oroText} 50%, transparent)`,
            }}
          >
            {t("cta.prenota")}
          </button>
        </nav>

        {/* Mobile */}
        <button
          type="button"
          className="lg:hidden min-h-11 min-w-11 flex items-center justify-center"
          aria-expanded={drawer}
          aria-haspopup="dialog"
          onClick={() => setDrawer(true)}
        >
          <span className="sr-only">{t("nav.menu")}</span>
          <div className="flex flex-col gap-1.5 w-6">
            <div className="h-px w-full" style={{ background: oroText }} />
            <div className="h-px w-full" style={{ background: oroText }} />
          </div>
        </button>
      </div>

      {drawer && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.drawerAria")}
          className="fixed inset-0 z-50 bg-[color:var(--carbone)] p-5 flex flex-col overflow-y-auto lg:hidden"
        >
          <div className="flex justify-between items-center mb-8">
            <span className="font-display text-[18px] text-[color:var(--bianco-calce)]">
              Masseria Don Gianvito
            </span>
            <button
              onClick={() => setDrawer(false)}
              className="font-eyebrow text-[10px] text-white/50 min-h-11 px-2"
            >
              {t("nav.close")}
            </button>
          </div>
          <nav className="flex flex-col gap-4 pb-8" aria-label={t("nav.mobileNavAria")}>
            {HEADER_SEZIONI.map((s) => (
              <button
                key={s.id}
                onClick={() => goToSection(s.id)}
                className="text-left font-display text-[22px] text-white"
              >
                {t(HEADER_SECTION_KEY[s.id] ?? s.nome)}
              </button>
            ))}
            <Link
              to="/prodotti"
              onClick={() => setDrawer(false)}
              className="font-display text-[22px] text-white"
            >
              {t("nav.products")}
            </Link>
            <Link
              to="/market"
              onClick={() => setDrawer(false)}
              className="font-display text-[22px] text-[color:var(--oro-su-scuro)]"
            >
              {t("nav.market")}
            </Link>
            <Link
              to="/eventi"
              onClick={() => setDrawer(false)}
              className="font-display text-[22px] text-[color:var(--oro-su-scuro)]"
            >
              {t("nav.eventi")}
            </Link>
            <div className="h-px bg-white/10 my-2" />
            {ANIME.map((a) => (
              <Link
                key={a.id}
                to={a.to}
                onClick={() => setDrawer(false)}
                className="font-display text-[22px] text-[color:var(--oro-su-scuro)]"
              >
                {t(`anime.${a.id}.nome`)}
              </Link>
            ))}
            <div className="h-px bg-white/10 my-2" />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                to="/chi-siamo"
                onClick={() => setDrawer(false)}
                className="font-eyebrow text-[11px] tracking-[0.18em] text-white/75 py-2"
              >
                {t("nav.chiSiamo")}
              </Link>
              <Link
                to="/dove-siamo"
                onClick={() => setDrawer(false)}
                className="font-eyebrow text-[11px] tracking-[0.18em] text-white/75 py-2"
              >
                {t("nav.doveSiamo")}
              </Link>
              <Link
                to="/contatti"
                onClick={() => setDrawer(false)}
                className="font-eyebrow text-[11px] tracking-[0.18em] text-white/75 py-2"
              >
                {t("nav.contatti")}
              </Link>
              <Link
                to="/faq"
                onClick={() => setDrawer(false)}
                className="font-eyebrow text-[11px] tracking-[0.18em] text-white/75 py-2"
              >
                {t("nav.faq")}
              </Link>
            </div>
            <LanguageSwitcher className="mt-4" />
            <button
              type="button"
              onClick={() => goToSection("prenota")}
              className="mt-4 h-14 border border-[color:var(--oro-antico)] font-eyebrow text-[11px] text-[color:var(--oro-su-scuro)] flex items-center justify-center"
            >
              {t("cta.prenotaCap")}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
