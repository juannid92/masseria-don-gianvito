import { useEffect, useState } from "react";
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { I18nextProvider } from "react-i18next";
import { initI18n, isValidLocale, DEFAULT_LOCALE } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import type { i18n as I18nInstance } from "i18next";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    const locale = params.locale;
    if (!isValidLocale(locale)) {
      throw redirect({ to: "/", statusCode: 302 });
    }
    // Pass only the serializable locale string, not the i18n instance
    return { locale: locale as Locale };
  },
  component: LocaleLayout,
});

function LocaleLayout() {
  const { locale } = Route.useRouteContext();
  const [i18n, setI18n] = useState<I18nInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    initI18n(locale).then((instance) => {
      if (!cancelled) setI18n(instance);
    });
    return () => { cancelled = true; };
  }, [locale]);

  if (!i18n) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <Outlet />
    </I18nextProvider>
  );
}
