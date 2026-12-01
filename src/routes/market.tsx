import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { getAbsoluteUrl } from "@/config/site";
import { MASSERIA } from "@/data/masseria";
import { DEFAULT_LOCALE, getI18n, type Locale } from "@/lib/i18n";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import {
  PRODOTTI_MARKET,
  CATEGORIE_MARKET,
  type CategoriaMarket,
  type ProdottoMarket,
  type VarianteProdottoMarket,
} from "@/data/market";
import "@/styles/market.css";

export const Route = createFileRoute("/market")({
  head: (ctx) => {
    const locale =
      (ctx?.match?.context as { getLocale?: () => Locale } | undefined)?.getLocale?.() ??
      DEFAULT_LOCALE;
    const t = getI18n(locale).getFixedT(locale, "market");
    const title = t("meta.title");
    const description = t("meta.description");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: t("meta.ogDescription") },
        { property: "og:url", content: getAbsoluteUrl("/market") },
        { property: "og:type", content: "website" },
        {
          property: "og:image",
          content: getAbsoluteUrl("/images/market/bombetta-classica.webp"),
        },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: t("meta.twitterDescription") },
        {
          name: "twitter:image",
          content: getAbsoluteUrl("/images/market/bombetta-classica.webp"),
        },
      ],
      links: [{ rel: "canonical", href: getAbsoluteUrl("/market") }],
    };
  },
  component: MarketPage,
});

// ── Carrello state ─────────────────────────────────────────────────────────────
type CartItem = { key: string; productId: string; variantId?: string; qty: number };

function makeCartKey(productId: string, variantId?: string) {
  return variantId ? `${productId}::${variantId}` : productId;
}

function resolveCartEntry(item: CartItem, products: ProdottoMarket[]) {
  const product = products.find((pr) => pr.id === item.productId);
  if (!product) return null;
  const variant = item.variantId
    ? product.varianti?.find((v) => v.id === item.variantId)
    : undefined;
  const label = variant ? `${product.nome} — ${variant.nome}` : product.nome;
  const prezzo = variant?.prezzo !== undefined ? variant.prezzo : product.prezzo;
  return { product, variant, label, prezzo };
}

function formatPrice(val: number) {
  return Number.isInteger(val) ? String(val) : val.toFixed(2).replace(".", ",");
}

// ── Componente ─────────────────────────────────────────────────────────────────

function MarketPage() {
  const { t } = useTranslation(["market", "common"]);
  const [activeCategory, setActiveCategory] = useState<CategoriaMarket | "tutti">("tutti");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  const filteredProducts = useMemo(
    () =>
      activeCategory === "tutti"
        ? PRODOTTI_MARKET
        : PRODOTTI_MARKET.filter((p) => p.categoria === activeCategory),
    [activeCategory],
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const resolved = resolveCartEntry(item, PRODOTTI_MARKET);
        return sum + (resolved?.prezzo ?? 0) * item.qty;
      }, 0),
    [cart],
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const addToCart = (productId: string, variantId?: string) => {
    const key = makeCartKey(productId, variantId);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { key, productId, variantId, qty: 1 }];
    });
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    const key = makeCartKey(productId, variantId);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing && existing.qty > 1) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty - 1 } : item));
      }
      return prev.filter((item) => item.key !== key);
    });
  };

  const deleteFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const getQty = (productId: string, variantId?: string) => {
    const key = makeCartKey(productId, variantId);
    return cart.find((item) => item.key === key)?.qty ?? 0;
  };

  const buildWhatsappOrder = (items: CartItem[]) => {
    const lines = items
      .map((item) => {
        const resolved = resolveCartEntry(item, PRODOTTI_MARKET);
        if (!resolved) return null;
        const unit = resolved.variant?.unita ?? resolved.product.unita ?? "/kg";
        const prezzo =
          resolved.prezzo != null
            ? `€${formatPrice(resolved.prezzo)}${unit}`
            : t("whatsapp.onRequest");
        return `• ${resolved.label} × ${item.qty} (${prezzo})`;
      })
      .filter(Boolean);

    const totale = items.reduce((sum, item) => {
      const resolved = resolveCartEntry(item, PRODOTTI_MARKET);
      return sum + (resolved?.prezzo ?? 0) * item.qty;
    }, 0);

    const msg = [
      t("whatsapp.orderIntro"),
      ``,
      ...lines,
      ``,
      t("whatsapp.totalLabel", { total: totale.toFixed(2) }),
      ``,
      t("whatsapp.deliveryNote"),
    ].join("\n");

    return `${MASSERIA.whatsapp.split("?")[0]}?text=${encodeURIComponent(msg)}`;
  };

  const buildWhatsappInfo = (product: ProdottoMarket, variant?: VarianteProdottoMarket) => {
    const nome = variant ? `${product.nome} (${variant.nome})` : product.nome;
    const msg = t("whatsapp.infoMsg", { name: nome });
    return `${MASSERIA.whatsapp.split("?")[0]}?text=${encodeURIComponent(msg)}`;
  };

  // Raggruppa prodotti per categoria quando filtro è "tutti"
  const groupedProducts = useMemo(() => {
    if (activeCategory !== "tutti") return null;
    const groups: Record<string, ProdottoMarket[]> = {};
    for (const cat of CATEGORIE_MARKET) {
      const items = PRODOTTI_MARKET.filter((p) => p.categoria === cat.id);
      if (items.length > 0) groups[cat.id] = items;
    }
    return groups;
  }, [activeCategory]);

  return (
    <div className="market-page min-h-screen pt-[var(--page-header-safe-offset)]" data-tone="light">
      <Breadcrumb
        items={[{ label: t("common:breadcrumb.home"), href: "/" }, { label: t("breadcrumb") }]}
      />

      {/* JSON-LD Store */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Store",
            name: "Market — Masseria Don Gianvito",
            description:
              "Prodotti tipici della Masseria: carne, formaggi, salumi, farine e panificio con consegna a domicilio.",
            url: getAbsoluteUrl("/market"),
            image: getAbsoluteUrl("/images/market/bombetta-classica.webp"),
            telephone: "+393333870292",
            address: {
              "@type": "PostalAddress",
              streetAddress: MASSERIA.indirizzo,
              addressLocality: "Noci",
              addressRegion: "BA",
              postalCode: "70015",
              addressCountry: "IT",
            },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Prodotti del Market",
              itemListElement: PRODOTTI_MARKET.map((p) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Product",
                  name: p.nome,
                  description: p.descrizione,
                  image: getAbsoluteUrl(p.immagine),
                },
                ...(p.prezzo != null ? { price: p.prezzo, priceCurrency: "EUR" } : {}),
                unitCode: "KGM",
                availability: "https://schema.org/InStock",
              })),
            },
          }),
        }}
      />

      {/* Hero */}
      <section className="market-hero">
        <Link to="/" className="market-back-link">
          <span aria-hidden="true">←</span> {t("backToSite")}
        </Link>
        <p className="market-hero-kicker">{t("hero.kicker")}</p>
        <h1 className="market-hero-title">
          {t("hero.titleLine1")}
          <br />
          <em>{t("hero.titleLine2")}</em>
        </h1>
        <p className="market-hero-desc">{t("hero.desc")}</p>
      </section>

      {/* Filtri categoria */}
      <nav className="market-filters">
        <button
          onClick={() => setActiveCategory("tutti")}
          className="market-filter-tab"
          data-active={activeCategory === "tutti"}
        >
          {t("filters.all")}
        </button>
        {CATEGORIE_MARKET.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className="market-filter-tab"
            data-active={activeCategory === cat.id}
          >
            {t(`filters.categories.${cat.id}`, { defaultValue: cat.nome })}
          </button>
        ))}
      </nav>

      {/* Lista prodotti */}
      <section className="market-list pb-32">
        {groupedProducts ? (
          // Vista raggruppata per categoria
          Object.entries(groupedProducts).map(([catId, products]) => {
            const fallbackName = CATEGORIE_MARKET.find((c) => c.id === catId)?.nome ?? catId;
            const catName = t(`filters.categories.${catId}`, { defaultValue: fallbackName });
            return (
              <div key={catId} className="market-category-group">
                <h2 className="market-category-title">{catName}</h2>
                <div className="market-items">
                  {products.map((product) => (
                    <MarketItem
                      key={product.id}
                      product={product}
                      getQty={(variantId) => getQty(product.id, variantId)}
                      onAdd={(variantId) => addToCart(product.id, variantId)}
                      onRemove={(variantId) => removeFromCart(product.id, variantId)}
                      onInfo={(variant) => buildWhatsappInfo(product, variant)}
                    />
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          // Vista filtrata per singola categoria
          <div className="market-items">
            {filteredProducts.map((product) => (
              <MarketItem
                key={product.id}
                product={product}
                getQty={(variantId) => getQty(product.id, variantId)}
                onAdd={(variantId) => addToCart(product.id, variantId)}
                onRemove={(variantId) => removeFromCart(product.id, variantId)}
                onInfo={(variant) => buildWhatsappInfo(product, variant)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Disclaimer */}
      <div className="market-disclaimer mb-24">{t("disclaimer")}</div>

      {/* Floating cart FAB */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2">
          <button
            onClick={() => setShowCart(!showCart)}
            className="market-cart-fab flex items-center gap-3 rounded-full bg-[color:var(--market-accent)] px-7 py-3.5 text-[color:var(--market-surface)] shadow-xl transition-transform hover:scale-105"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
            </svg>
            <span className="market-fab-label">
              {cartCount} {cartCount === 1 ? t("fab.itemSingular") : t("fab.itemPlural")}
            </span>
            <span className="market-fab-total">€{cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart drawer */}
      {showCart && cartCount > 0 && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowCart(false)}
          />
          <div className="relative w-full max-w-md rounded-t-xl bg-[color:var(--market-surface)] p-8 shadow-2xl sm:rounded-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="market-drawer-title">{t("drawer.title")}</h3>
              <button
                onClick={() => setShowCart(false)}
                className="text-2xl leading-none text-[color:var(--market-text-muted)]/40 hover:text-[color:var(--market-text)]"
                aria-label={t("drawer.closeAria")}
              >
                ×
              </button>
            </div>

            <ul className="max-h-60 space-y-4 overflow-y-auto">
              {cart.map((item) => {
                const resolved = resolveCartEntry(item, PRODOTTI_MARKET);
                if (!resolved) return null;
                return (
                  <li key={item.key} className="flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <span className="market-drawer-item-name block">{resolved.label}</span>
                      <span className="market-drawer-item-price">
                        €{((resolved.prezzo ?? 0) * item.qty).toFixed(2)}
                      </span>
                    </div>
                    <div className="market-qty-controls">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        className="market-qty-btn"
                        aria-label={t("drawer.decreaseAria", { name: resolved.label })}
                      >
                        −
                      </button>
                      <span className="market-qty-value">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(item.productId, item.variantId)}
                        className="market-qty-btn"
                        aria-label={t("drawer.increaseAria", { name: resolved.label })}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFromCart(item.key)}
                        className="market-qty-btn market-qty-btn--remove"
                        aria-label={t("drawer.removeAria", { name: resolved.label })}
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="my-6 h-px bg-[color:var(--market-accent)]/10" />

            <div className="mb-8 flex items-center justify-between">
              <span className="market-drawer-total-label">{t("drawer.totalLabel")}</span>
              <span className="market-drawer-total-value">€{cartTotal.toFixed(2)}</span>
            </div>

            <a
              href={buildWhatsappOrder(cart)}
              target="_blank"
              rel="noopener noreferrer"
              className="market-drawer-cta block w-full bg-[color:var(--market-accent)] py-4 text-center text-[color:var(--market-surface)] transition-opacity hover:opacity-90"
            >
              {t("drawer.orderWhatsapp")}
            </a>

            <a
              href={MASSERIA.telefonoHref}
              className="market-drawer-cta mt-3 block w-full border border-[color:var(--market-accent)]/20 py-3.5 text-center text-[color:var(--market-text)] transition-colors hover:bg-[color:var(--market-text-muted)]/5"
            >
              {t("drawer.orCall", { tel: MASSERIA.telefono })}
            </a>

            <button
              type="button"
              onClick={() => setShowCart(false)}
              className="market-drawer-cta mt-3 block w-full py-3 text-center text-[color:var(--market-text-muted)] transition-colors hover:text-[color:var(--market-text)]"
            >
              {t("drawer.continueShopping")}
            </button>

            <p className="mt-5 text-center text-xs text-[color:var(--market-text-muted)]/40">
              {t("drawer.confirmNote")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Singolo prodotto — con supporto selezione gusti/varianti ──────────────────

function MarketItem({
  product,
  getQty,
  onAdd,
  onRemove,
  onInfo,
}: {
  product: ProdottoMarket;
  getQty: (variantId?: string) => number;
  onAdd: (variantId?: string) => void;
  onRemove: (variantId?: string) => void;
  onInfo: (variant?: VarianteProdottoMarket) => string;
}) {
  const { t } = useTranslation("market");
  const varianti = product.varianti;
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    varianti && varianti.length > 0 ? varianti[0].id : undefined,
  );

  const activeVariant = useMemo(
    () => varianti?.find((v) => v.id === selectedVariantId) ?? varianti?.[0],
    [varianti, selectedVariantId],
  );

  const activeImage = activeVariant?.immagine ?? product.immagine;
  const activeDesc = activeVariant?.descrizione ?? product.descrizione;
  const activePrice = activeVariant?.prezzo !== undefined ? activeVariant.prezzo : product.prezzo;
  const activeUnit = activeVariant?.unita ?? product.unita ?? "/kg";
  const variantLabel = product.variantLabel ?? t("item.defaultVariantLabel");
  const qty = getQty(activeVariant?.id);
  const fullLabel = activeVariant ? `${product.nome} (${activeVariant.nome})` : product.nome;

  const activeIndex = useMemo(
    () =>
      varianti
        ? Math.max(
            0,
            varianti.findIndex((v) => v.id === activeVariant?.id),
          )
        : 0,
    [varianti, activeVariant],
  );

  const stepVariant = (delta: number) => {
    if (!varianti || varianti.length === 0) return;
    const nextIdx = (activeIndex + delta + varianti.length) % varianti.length;
    setSelectedVariantId(varianti[nextIdx].id);
  };

  return (
    <article
      className={
        varianti && varianti.length > 0 ? "market-item market-item--featured" : "market-item"
      }
    >
      <div className="market-item-image">
        <img
          src={activeImage}
          alt={
            activeImage.includes("placeholder")
              ? t("item.placeholderPhoto", { category: product.categoria })
              : activeDesc
          }
          loading="lazy"
          decoding="async"
          width={400}
          height={460}
        />
        {varianti && varianti.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => stepVariant(-1)}
              className="market-image-nav market-image-nav--prev"
              aria-label={t("item.prevVariant")}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => stepVariant(1)}
              className="market-image-nav market-image-nav--next"
              aria-label={t("item.nextVariant")}
            >
              ›
            </button>
            <span className="market-image-counter">
              {activeIndex + 1} / {varianti.length}
            </span>
          </>
        )}
      </div>
      <div className="market-item-main">
        <div className="market-item-info">
          <h3 className="market-item-name">{product.nome}</h3>
          <p className="market-item-desc">{activeDesc}</p>

          {varianti && varianti.length > 0 && (
            <div
              className="market-variants"
              role="group"
              aria-label={t("item.variantOf", { label: variantLabel, name: product.nome })}
            >
              <p className="market-variants-label">
                {variantLabel}: <strong>{activeVariant?.nome}</strong>
              </p>
              <div className="market-variant-chips">
                {varianti.map((v) => {
                  const vQty = getQty(v.id);
                  const isSelected = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className="market-variant-chip"
                      data-selected={isSelected}
                      aria-pressed={isSelected}
                    >
                      <span>{v.nome}</span>
                      {vQty > 0 && <span className="market-variant-badge">{vQty}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="market-item-right">
          {activePrice != null ? (
            <div className="market-item-price-block">
              <span className="market-item-price">€{formatPrice(activePrice)}</span>
              <span className="market-item-unit">{activeUnit}</span>
            </div>
          ) : (
            <span className="market-item-price-request">{t("item.priceOnRequest")}</span>
          )}
          {qty === 0 ? (
            <div className="market-item-actions">
              <button
                onClick={() => onAdd(activeVariant?.id)}
                className="market-btn-add"
                aria-label={t("item.addAria", { name: fullLabel })}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="18"
                  height="18"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <a
                href={onInfo(activeVariant)}
                target="_blank"
                rel="noopener noreferrer"
                className="market-btn-info"
                aria-label={t("item.infoAria", { name: fullLabel })}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="16"
                  height="16"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </a>
            </div>
          ) : (
            <div className="market-qty-controls">
              <button
                onClick={() => onRemove(activeVariant?.id)}
                className="market-qty-btn"
                aria-label={t("item.removeOneAria", { name: fullLabel })}
              >
                −
              </button>
              <span className="market-qty-value">{qty}</span>
              <button
                onClick={() => onAdd(activeVariant?.id)}
                className="market-qty-btn"
                aria-label={t("item.addOneAria", { name: fullLabel })}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
