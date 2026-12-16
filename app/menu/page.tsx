"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, formatPrice, products, type Product } from "@/lib/menu";
import { useCart } from "@/lib/cartContext";
import SiteHeader from "@/components/SiteHeader";
import CartDrawer from "@/components/CartDrawer";
import ProductModal from "@/components/ProductModal";
import ShinyText from "@/components/ShinyText";
import Magnet from "@/components/Magnet";
import GlareHover from "@/components/GlareHover";
import TiltCard from "@/components/TiltCard";
import SpotlightCard from "@/components/SpotlightCard";
import CountUp from "@/components/CountUp";
import WavesBackground from "@/components/WavesBackground";
import AnimatedContent from "@/components/AnimatedContent";

type SortMode = "featured" | "price-asc" | "price-desc";

export default function FullMenuPage() {
  const { itemCount, subtotal, setCartOpen, addLine } = useCart();
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customExtras, setCustomExtras] = useState<string[]>([]);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      if (spicyOnly && !item.spicy) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortMode === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [activeCategory, searchQuery, spicyOnly, sortMode]);

  const handleQuickAdd = (product: Product) => {
    addLine(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  return (
    <>
      <a className="skip-link" href="#full-menu-main">
        Skip to menu
      </a>
      <div className="top-note">
        <span>FULL HOUSE MENU · BURGERS, SIDES, CRAFT DRINKS &amp; SWEETS</span>
        <Link href="/#build">Build your own burger →</Link>
      </div>

      <SiteHeader activePath="/menu" />

      <main id="full-menu-main" className="full-menu-page">
        <section className="menu-hero-banner">
          <WavesBackground />
          <div className="menu-hero-inner">
            <div className="menu-hero-copy">
              <p className="section-kicker">
                <span className="ember-dot" aria-hidden="true" />
                THE COMPLETE LINEUP
              </p>
              <h1>
                <ShinyText speed={4}>
                  EVERY BITE.
                  <br />
                  <span>EVERY POUR.</span>
                </ShinyText>
              </h1>
              <p className="menu-hero-sub">
                From triple-stacked smash burgers and Nashville hot chicken to truffle fries,
                botanical coolers, and thick soft-serve shakes.
              </p>
            </div>

            <div className="menu-hero-stats">
              <div className="neo-stat-pill">
                <b>
                  <CountUp to={products.length} suffix="+" />
                </b>
                <span>Crafted items</span>
              </div>
              <div className="neo-stat-pill">
                <b>
                  <CountUp to={categories.length - 1} />
                </b>
                <span>Kitchen stations</span>
              </div>
              <div className="neo-stat-pill">
                <b>
                  <CountUp to={100} suffix="%" />
                </b>
                <span>Made to order</span>
              </div>
            </div>
          </div>
        </section>

        <section className="menu-catalog-section">
          <div className="menu-controls-deck neo-panel">
            <div className="menu-search-row">
              <label className="neo-search-wrap">
                <svg aria-hidden="true" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search burgers, shakes, truffle fries, spicy…"
                  aria-label="Search menu items"
                />
              </label>

              <div className="menu-filter-actions">
                <button
                  type="button"
                  className={`neo-toggle-pill ${spicyOnly ? "neo-toggle-active" : ""}`}
                  aria-pressed={spicyOnly}
                  onClick={() => setSpicyOnly((prev) => !prev)}
                >
                  🔥 Spicy only
                </button>

                <label className="neo-select-wrap">
                  <span className="sr-only">Sort menu</span>
                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label="Sort menu items"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="neo-category-pills" role="tablist" aria-label="Full menu categories">
              {categories.map((category) => (
                <button
                  key={category}
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={`neo-cat-pill ${activeCategory === category ? "neo-cat-active" : ""}`}
                  onClick={() => setActiveCategory(category)}
                >
                  <span>{category}</span>
                  <small>{categoryCounts[category] ?? 0}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="full-menu-meta-bar">
            <span>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} items
            </span>
            {(activeCategory !== "All" || searchQuery || spicyOnly) && (
              <button
                type="button"
                className="neo-reset-link"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                  setSpicyOnly(false);
                  setSortMode("featured");
                }}
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="neo-empty-menu">
              <h3>Nothing matches that craving.</h3>
              <p>Try clearing your search or switching back to all categories.</p>
              <button
                type="button"
                className="button button-amber"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                  setSpicyOnly(false);
                }}
              >
                Show all {products.length} items
              </button>
            </div>
          ) : (
            <div className="full-menu-grid">
              {filteredProducts.map((product) => (
                <AnimatedContent key={product.id}>
                  <TiltCard maxTilt={5} scale={1.012}>
                    <SpotlightCard className="neo-menu-card">
                      <GlareHover>
                        <div className="neo-card-media">
                          <button
                            type="button"
                            className="neo-card-image-btn"
                            aria-label={`Quick view ${product.name}`}
                            onClick={() => {
                              setSelectedProduct(product);
                              setCustomExtras([]);
                            }}
                          >
                            <Image
                              fill
                              sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 25vw"
                              src={product.image}
                              alt={product.alt}
                              className="neo-card-img"
                            />
                            <span className="neo-quick-view">Quick look →</span>
                          </button>

                          <div className="neo-card-badges">
                            {product.featured && (
                              <span className="neo-badge neo-badge-amber">POMI PICK</span>
                            )}
                            {product.spicy && (
                              <span className="neo-badge neo-badge-red">SPICY</span>
                            )}
                          </div>
                        </div>

                        <div className="neo-card-body">
                          <div className="neo-card-top">
                            <span className="neo-card-cat">{product.category}</span>
                            {product.prepTime && (
                              <span className="neo-card-time">{product.prepTime}</span>
                            )}
                          </div>

                          <div className="neo-card-title-row">
                            <h3>{product.name}</h3>
                            <b>{formatPrice(product.price)}</b>
                          </div>

                          <p className="neo-card-desc">{product.description}</p>

                          <div className="neo-card-footer">
                            <div className="neo-card-tags">
                              {product.tags.map((tag) => (
                                <span key={tag}>{tag}</span>
                              ))}
                            </div>

                            <Magnet strength={8}>
                              <button
                                type="button"
                                className={`neo-add-btn ${justAddedId === product.id ? "neo-add-btn-done" : ""}`}
                                onClick={() => handleQuickAdd(product)}
                                aria-label={`Add ${product.name} to bag`}
                              >
                                {justAddedId === product.id ? "✓" : "+"}
                              </button>
                            </Magnet>
                          </div>
                        </div>
                      </GlareHover>
                    </SpotlightCard>
                  </TiltCard>
                </AnimatedContent>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <div>
            <p className="section-kicker">WANT SOMETHING CUSTOM?</p>
            <h2>
              BUILD YOUR OWN
              <br />
              <span>MASTERPIECE.</span>
            </h2>
            <Link className="button button-amber" href="/#build">
              Open the Build Shop →
            </Link>
          </div>
          <div className="footer-badge">
            <span>
              GOOD FOOD
              <br />
              ZERO SMALL
              <br />
              TALK
            </span>
            <b>PB</b>
            <small>POMI BURGER HOUSE</small>
          </div>
        </div>
        <div className="footer-bottom">
          <Link href="/" className="wordmark wordmark-footer">
            POMI<span className="wordmark-dot">.</span>
            <small>BURGER HOUSE</small>
          </Link>
          <span>DEMO EXPERIENCE · ETB MENU PRICES ARE PLACEHOLDERS</span>
          <a href="#full-menu-main" className="back-top">
            BACK TO TOP ↑
          </a>
        </div>
      </footer>

      {itemCount > 0 && (
        <button className="floating-bag-bar neo-floating-bag" onClick={() => setCartOpen(true)}>
          <span>
            View your bag <b>{itemCount}</b>
          </span>
          <strong>{formatPrice(subtotal)}</strong>
        </button>
      )}

      <CartDrawer onBrowseMenu={() => setCartOpen(false)} />

      <ProductModal
        product={selectedProduct}
        extras={customExtras}
        onToggleExtra={(label) =>
          setCustomExtras((prev) =>
            prev.includes(label) ? prev.filter((e) => e !== label) : [...prev, label]
          )
        }
        onClose={() => setSelectedProduct(null)}
        onConfirm={(finalPrice) => {
          if (!selectedProduct) return;
          addLine(selectedProduct, customExtras, finalPrice);
          setSelectedProduct(null);
        }}
      />
    </>
  );
}
