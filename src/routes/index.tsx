import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { IlManifesto } from "@/components/home/IlManifesto";
import { LaStoria } from "@/components/home/LaStoria";
import { IlLuogo } from "@/components/home/IlLuogo";
import { LaFiliera } from "@/components/home/LaFiliera";
import { LaTavola } from "@/components/home/LaTavola";
import { LaVoce } from "@/components/home/LaVoce";
import { Prenota } from "@/components/home/Prenota";
import { useHomeHashScroll } from "@/lib/nav";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("homeMeta.title");
    const description = t("homeMeta.description");
    const canonicalUrl = `${SITE_CONFIG.url}${localizePathname("/", locale) === "/" ? "" : localizePathname("/", locale)}`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
        { property: "og:url", content: canonicalUrl },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: SITE_CONFIG.twitterCard },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
    };
  },
  component: HomePage,
});

function HomeHashHandler() {
  useHomeHashScroll();
  return null;
}

function HomePage() {
  return (
    <>
      <HomeHashHandler />
      <Hero />
      <IlManifesto />
      <LaStoria />
      <IlLuogo />
      <LaFiliera />
      <LaTavola />
      <LaVoce />
      <Prenota />
    </>
  );
}
