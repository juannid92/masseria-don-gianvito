import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from "./lib/i18n";

const localeMiddleware = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.pathname !== "/") return next();

  const acceptLanguage = request.headers.get("Accept-Language");
  if (!acceptLanguage) return next();

  // shortcut: only checks first language tag; upgrade to full negotiation when needed
  const firstLang = acceptLanguage.split(",")[0]?.split("-")[0]?.trim().toLowerCase();
  if (!firstLang || firstLang === DEFAULT_LOCALE) return next();

  if ((SUPPORTED_LOCALES as readonly string[]).includes(firstLang)) {
    return new Response(null, {
      status: 302,
      headers: { Location: `/${firstLang}/` },
    });
  }

  return next();
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [localeMiddleware, errorMiddleware],
}));
