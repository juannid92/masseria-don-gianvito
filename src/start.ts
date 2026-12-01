import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { DEFAULT_LOCALE, isValidLocale } from "./lib/i18n";

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

const localeMiddleware = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url);

  // Canonicalize explicit `/it` or `/it/*` URLs to prefixless Italian routes.
  if (url.pathname === "/it" || url.pathname.startsWith("/it/")) {
    const targetPath = url.pathname.slice(3) || "/";
    return new Response(null, {
      status: 301,
      headers: { Location: `${targetPath}${url.search}` },
    });
  }

  if (url.pathname !== "/") return next();

  // Respect explicit user preference saved in cookie first so choosing IT never redirects back.
  const cookieLang = getCookieValue(request.headers.get("Cookie"), "i18n_lang")?.toLowerCase();
  if (cookieLang && isValidLocale(cookieLang)) {
    if (cookieLang === DEFAULT_LOCALE) return next();
    return new Response(null, {
      status: 302,
      headers: { Location: `/${cookieLang}${url.search}` },
    });
  }

  const acceptLanguage = request.headers.get("Accept-Language");
  if (!acceptLanguage) return next();

  const firstLang = acceptLanguage.split(",")[0]?.split("-")[0]?.trim().toLowerCase();
  if (!firstLang || firstLang === DEFAULT_LOCALE) return next();

  if (isValidLocale(firstLang)) {
    return new Response(null, {
      status: 302,
      headers: { Location: `/${firstLang}${url.search}` },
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
