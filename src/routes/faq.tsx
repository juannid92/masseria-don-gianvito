import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SITE_CONFIG, getAbsoluteUrl } from "@/config/site";
import { DEFAULT_LOCALE, getI18n, localizePathname, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";

interface FaqItem {
  q: string;
  a: string;
}

export const Route = createFileRoute("/faq")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "pages");
    const title = t("faq.metaTitle");
    const description = t("faq.metaDesc");
    const canonical = getAbsoluteUrl(localizePathname("/faq", locale));
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: getAbsoluteUrl(SITE_CONFIG.ogImage) },
        { property: "og:url", content: canonical },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: FaqPage,
});

function FaqPage() {
  const { t } = useTranslation(["pages", "common"]);
  const rawItems = t("faq.items", { returnObjects: true });
  const faqItems: FaqItem[] = Array.isArray(rawItems) ? (rawItems as FaqItem[]) : [];

  return (
    <div data-tone="light" className="bg-[color:var(--bianco-calce)] pt-[var(--page-header-safe-offset)]">
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("faq.breadcrumb") }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.a,
              },
            })),
          }),
        }}
      />
      <section className="mx-auto max-w-3xl px-6 py-24">
        <div className="text-center">
          <p className="font-eyebrow text-xs tracking-[0.28em] text-[color:var(--oro-antico)]">
            {t("faq.eyebrow")}
          </p>
          <h1 className="mt-6 font-display text-4xl md:text-5xl text-[color:var(--carbone)]">
            {t("faq.title")}
          </h1>
          <div className="hairline-oro mx-auto mt-8 max-w-[120px]" />
        </div>

        <div className="mt-16 space-y-0">
          {faqItems.map((item, i) => (
            <div key={i} className="border-t border-[color:var(--carbone)]/10 py-8">
              <h2 className="font-display text-xl text-[color:var(--carbone)]">{item.q}</h2>
              <p className="mt-3 text-lg leading-relaxed text-[color:var(--carbone)]/80">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
