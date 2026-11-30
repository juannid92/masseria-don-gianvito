import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { I18nextProvider } from "react-i18next";
import { initI18n, isValidLocale, DEFAULT_LOCALE } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export const Route = createFileRoute("/$locale")({
  beforeLoad: async ({ params }) => {
    const locale = params.locale;
    if (!isValidLocale(locale)) {
      throw redirect({ to: "/", statusCode: 302 });
    }
    const i18n = await initI18n(locale as Locale);
    return { i18n, locale };
  },
  component: LocaleLayout,
});

function LocaleLayout() {
  const { i18n } = Route.useRouteContext();
  return (
    <I18nextProvider i18n={i18n}>
      <Outlet />
    </I18nextProvider>
  );
}
