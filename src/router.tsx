import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import {
  DEFAULT_LOCALE,
  extractLocaleFromPathname,
  localizePathname,
  type Locale,
} from "./lib/i18n";

const queryClient = new QueryClient();

export const getRouter = () => {
  // Per-router-instance locale state so concurrent SSR requests never leak between users.
  let activeLocale: Locale = DEFAULT_LOCALE;

  const router = createRouter({
    routeTree,
    context: {
      queryClient,
      getLocale: () => activeLocale,
    },
    rewrite: {
      input: ({ url }) => {
        const { locale, pathnameWithoutLocale } = extractLocaleFromPathname(url.pathname);
        activeLocale = locale;
        url.pathname = pathnameWithoutLocale;
        return url;
      },
      output: ({ url }) => {
        url.pathname = localizePathname(url.pathname, activeLocale);
        return url;
      },
    },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
