import i18next, { type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import itCommon from "../locales/it/common.json";
import itHome from "../locales/it/home.json";
import itMarket from "../locales/it/market.json";
import itEventi from "../locales/it/eventi.json";
import itAgriturismo from "../locales/it/agriturismo.json";
import itJourney from "../locales/it/journey.json";
import itPages from "../locales/it/pages.json";

import enCommon from "../locales/en/common.json";
import enHome from "../locales/en/home.json";
import enMarket from "../locales/en/market.json";
import enEventi from "../locales/en/eventi.json";
import enAgriturismo from "../locales/en/agriturismo.json";
import enJourney from "../locales/en/journey.json";
import enPages from "../locales/en/pages.json";

import frCommon from "../locales/fr/common.json";
import frHome from "../locales/fr/home.json";
import frMarket from "../locales/fr/market.json";
import frEventi from "../locales/fr/eventi.json";
import frAgriturismo from "../locales/fr/agriturismo.json";
import frJourney from "../locales/fr/journey.json";
import frPages from "../locales/fr/pages.json";

import deCommon from "../locales/de/common.json";
import deHome from "../locales/de/home.json";
import deMarket from "../locales/de/market.json";
import deEventi from "../locales/de/eventi.json";
import deAgriturismo from "../locales/de/agriturismo.json";
import deJourney from "../locales/de/journey.json";
import dePages from "../locales/de/pages.json";

import esCommon from "../locales/es/common.json";
import esHome from "../locales/es/home.json";
import esMarket from "../locales/es/market.json";
import esEventi from "../locales/es/eventi.json";
import esAgriturismo from "../locales/es/agriturismo.json";
import esJourney from "../locales/es/journey.json";
import esPages from "../locales/es/pages.json";

import ruCommon from "../locales/ru/common.json";
import ruHome from "../locales/ru/home.json";
import ruMarket from "../locales/ru/market.json";
import ruEventi from "../locales/ru/eventi.json";
import ruAgriturismo from "../locales/ru/agriturismo.json";
import ruJourney from "../locales/ru/journey.json";
import ruPages from "../locales/ru/pages.json";

import zhCommon from "../locales/zh/common.json";
import zhHome from "../locales/zh/home.json";
import zhMarket from "../locales/zh/market.json";
import zhEventi from "../locales/zh/eventi.json";
import zhAgriturismo from "../locales/zh/agriturismo.json";
import zhJourney from "../locales/zh/journey.json";
import zhPages from "../locales/zh/pages.json";

export const SUPPORTED_LOCALES = ["it", "en", "fr", "de", "es", "ru", "zh"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "it";

export const LOCALE_LABELS: Record<Locale, { code: string; native: string }> = {
  it: { code: "IT", native: "Italiano" },
  en: { code: "EN", native: "English" },
  fr: { code: "FR", native: "Français" },
  de: { code: "DE", native: "Deutsch" },
  es: { code: "ES", native: "Español" },
  ru: { code: "RU", native: "Русский" },
  zh: { code: "ZH", native: "中文" },
};

export const OG_LOCALE_MAP: Record<Locale, string> = {
  it: "it_IT",
  en: "en_US",
  fr: "fr_FR",
  de: "de_DE",
  es: "es_ES",
  ru: "ru_RU",
  zh: "zh_CN",
};

const NAMESPACES = ["common", "home", "market", "eventi", "agriturismo", "journey", "pages"] as const;

const RESOURCES = {
  it: {
    common: itCommon,
    home: itHome,
    market: itMarket,
    eventi: itEventi,
    agriturismo: itAgriturismo,
    journey: itJourney,
    pages: itPages,
  },
  en: {
    common: enCommon,
    home: enHome,
    market: enMarket,
    eventi: enEventi,
    agriturismo: enAgriturismo,
    journey: enJourney,
    pages: enPages,
  },
  fr: {
    common: frCommon,
    home: frHome,
    market: frMarket,
    eventi: frEventi,
    agriturismo: frAgriturismo,
    journey: frJourney,
    pages: frPages,
  },
  de: {
    common: deCommon,
    home: deHome,
    market: deMarket,
    eventi: deEventi,
    agriturismo: deAgriturismo,
    journey: deJourney,
    pages: dePages,
  },
  es: {
    common: esCommon,
    home: esHome,
    market: esMarket,
    eventi: esEventi,
    agriturismo: esAgriturismo,
    journey: esJourney,
    pages: esPages,
  },
  ru: {
    common: ruCommon,
    home: ruHome,
    market: ruMarket,
    eventi: ruEventi,
    agriturismo: ruAgriturismo,
    journey: ruJourney,
    pages: ruPages,
  },
  zh: {
    common: zhCommon,
    home: zhHome,
    market: zhMarket,
    eventi: zhEventi,
    agriturismo: zhAgriturismo,
    journey: zhJourney,
    pages: zhPages,
  },
} as const;

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Estrae il prefisso locale da un pathname o publicHref (es. `/en/market` -> `{ locale: "en", pathnameWithoutLocale: "/market" }`).
 */
export function extractLocaleFromPathname(pathOrHref: string): {
  locale: Locale;
  pathnameWithoutLocale: string;
} {
  const pathnameOnly = pathOrHref.split(/[?#]/)[0] || "/";
  const normalized = pathnameOnly.startsWith("/") ? pathnameOnly : `/${pathnameOnly}`;
  const segments = normalized.split("/").filter(Boolean);
  const first = segments[0]?.toLowerCase();

  if (first && isValidLocale(first)) {
    const rest = `/${segments.slice(1).join("/")}`;
    return {
      locale: first,
      pathnameWithoutLocale: rest === "/" ? "/" : rest,
    };
  }

  return {
    locale: DEFAULT_LOCALE,
    pathnameWithoutLocale: normalized || "/",
  };
}

/**
 * Aggiunge o rimuove il prefisso lingua in base al locale scelto.
 * L'italiano resta sempre senza prefisso (`/` o `/market`).
 */
export function localizePathname(pathname: string, locale: Locale): string {
  const { pathnameWithoutLocale } = extractLocaleFromPathname(pathname);
  const clean = pathnameWithoutLocale === "/" ? "" : pathnameWithoutLocale.replace(/\/$/, "");
  if (locale === DEFAULT_LOCALE) {
    return clean || "/";
  }
  return clean ? `/${locale}${clean}` : `/${locale}`;
}

const instanceCache = new Map<Locale, I18nInstance>();

/**
 * Restituisce un'istanza i18next inizializzata in modo sincrono (SSR + Client safe).
 */
export function getI18n(locale: Locale = DEFAULT_LOCALE): I18nInstance {
  const safeLocale = isValidLocale(locale) ? locale : DEFAULT_LOCALE;
  const cached = instanceCache.get(safeLocale);
  if (cached) return cached;

  const instance = i18next.createInstance();
  instance.use(initReactI18next).init({
    lng: safeLocale,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: [...NAMESPACES],
    defaultNS: "common",
    resources: {
      it: RESOURCES.it,
      ...(safeLocale !== DEFAULT_LOCALE ? { [safeLocale]: RESOURCES[safeLocale] } : {}),
    },
    initAsync: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

  instanceCache.set(safeLocale, instance);
  return instance;
}

export async function initI18n(locale: Locale): Promise<I18nInstance> {
  return getI18n(locale);
}
