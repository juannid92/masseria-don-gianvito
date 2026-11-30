import { SUPPORTED_LOCALES, DEFAULT_LOCALE, type Locale } from "./i18n";
import { SITE_CONFIG } from "@/config/site";

export interface HreflangTag {
  rel: string;
  hreflang: string;
  href: string;
}

/**
 * Genera i tag hreflang per tutti i locale supportati + x-default.
 * Per l'italiano (default) l'URL è senza prefisso: /path
 * Per gli altri locale: /{locale}/path
 */
export function getHreflangTags(
  currentPath: string,
  _currentLocale: Locale,
): HreflangTag[] {
  const cleanPath = currentPath.startsWith("/") ? currentPath : `/${currentPath}`;
  // Rimuovi trailing slash tranne per la root
  const normalizedPath = cleanPath === "/" ? "" : cleanPath.replace(/\/$/, "");

  const tags: HreflangTag[] = [];

  for (const locale of SUPPORTED_LOCALES) {
    const href =
      locale === DEFAULT_LOCALE
        ? `${SITE_CONFIG.url}${normalizedPath || "/"}`
        : `${SITE_CONFIG.url}/${locale}${normalizedPath}`;

    tags.push({
      rel: "alternate",
      hreflang: locale,
      href,
    });
  }

  // x-default punta alla versione italiana
  tags.push({
    rel: "alternate",
    hreflang: "x-default",
    href: `${SITE_CONFIG.url}${normalizedPath || "/"}`,
  });

  return tags;
}