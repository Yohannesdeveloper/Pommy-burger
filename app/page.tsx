"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { brand, business, demoOffer } from "@/lib/config";
import { categories, formatPrice, Product, products } from "@/lib/menu";
import { useCart, type CartLine } from "@/lib/cartContext";
import SiteHeader from "@/components/SiteHeader";
import CartDrawer from "@/components/CartDrawer";
import ProductModal, { ingredientOptions } from "@/components/ProductModal";
import ScrollVideoHero from "@/components/ScrollVideoHero";
import Magnet from "@/components/Magnet";
import GlareHover from "@/components/GlareHover";
import AnimatedContent from "@/components/AnimatedContent";
import WavesBackground from "@/components/WavesBackground";
import TiltCard from "@/components/TiltCard";
import SpotlightCard from "@/components/SpotlightCard";
import CountUp from "@/components/CountUp";
import ShinyText from "@/components/ShinyText";
import QrCodeCard from "@/components/QrCodeCard";

const proteins = { Beef: 260, Chicken: 240, "Plant patty": 260 } as const;
const buns = { "Potato bun": 0, "Sesame brioche": 35, "Lettuce wrap": 0 } as const;
const cheeseOptions = { None: 0, Cheddar: 70, "Pepper jack": 75, "Double cheddar": 135 } as const;

function Icon({
  name,
  size = 20,
}: {
  name: "bag" | "plus" | "minus" | "arrow" | "pin" | "arrowUp";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    minus: <path d="M5 12h14" />,
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    arrowUp: (
      <>
        <path d="M12 19V5M6 11l6-6 6 6" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function BurgerLayers({ progress }: { progress: number }) {
  const spread = Math.max(0, Math.min(1, progress));
  const parts = [
    { id: "top", title: "Toasted brioche", note: "A glossy little roof with a golden tan.", y: -74, fill: "bun" },
    { id: "sauce", title: "Pomi sauce", note: "Tangy, creamy, and absolutely on purpose.", y: -52, fill: "sauce" },
    { id: "lettuce", title: "Fresh lettuce", note: "A crisp green crunch between the good bits.", y: -31, fill: "leaf" },
    { id: "tomato", title: "Tomato", note: "Bright, juicy, here to keep things lively.", y: -11, fill: "tomato" },
    { id: "cheddar", title: "Melted cheddar", note: "The glue holding this excellent plan together.", y: 9, fill: "cheese" },
    { id: "patty", title: "Grilled beef", note: "Hard sear. Soft center. No notes.", y: 29, fill: "patty" },
    { id: "pickle", title: "Pickles", note: "A sharp, snappy little plot twist.", y: 49, fill: "pickle" },
    { id: "bottom", title: "Bottom bun", note: "The sturdy foundation of a messy love story.", y: 70, fill: "bottom" },
  ];
  return (
    <div className="layer-stack" aria-label="Illustrated burger ingredients shown as separate layers">
      {parts.map((part, index) => (
        <div
          key={part.id}
          className={`food-layer layer-${part.fill}`}
          style={
            {
              "--rest": `${part.y}px`,
              "--lift": `${(index - 3.5) * 22}px`,
              "--spread-y": `${(index - 3.5) * 22 * spread}px`,
              "--spread": spread,
              "--layer-index": index,
            } as CSSProperties
          }
        >
          {part.fill === "bun" && (
            <svg viewBox="0 0 280 82" aria-hidden="true">
              <defs>
                <linearGradient id="bunTop" x2="0" y2="1">
                  <stop stopColor="#EBAE59" />
                  <stop offset=".65" stopColor="#B66B34" />
                  <stop offset="1" stopColor="#7D3F25" />
                </linearGradient>
              </defs>
              <path d="M21 66C21 27 65 9 140 8c76 1 119 19 119 58v5H21v-5Z" fill="url(#bunTop)" stroke="#F2C17B" strokeWidth="3" />
              <path d="M55 50c28-17 143-20 174 0" fill="none" stroke="#F7D998" strokeWidth="3" opacity=".45" />
              <g fill="#FFE8B3">
                <ellipse cx="91" cy="31" rx="3" ry="2" transform="rotate(-25 91 31)" />
                <ellipse cx="125" cy="22" rx="3" ry="2" />
                <ellipse cx="160" cy="29" rx="3" ry="2" transform="rotate(22 160 29)" />
                <ellipse cx="193" cy="40" rx="3" ry="2" />
              </g>
            </svg>
          )}
          {part.fill === "sauce" && (
            <svg viewBox="0 0 280 40" aria-hidden="true">
              <path d="M28 18c29-8 55 5 85-1s71-5 103 1 37-3 42 7-29 9-52 7-51 2-81 0-54-2-84 1-50-5-45-10 14-4 32-5Z" fill="#D9342B" />
              <path d="M62 17c34 3 57-2 85 1" stroke="#FF8C68" strokeWidth="3" strokeLinecap="round" opacity=".8" />
            </svg>
          )}
          {part.fill === "leaf" && (
            <svg viewBox="0 0 280 46" aria-hidden="true">
              <path d="M22 29c16-25 40-24 56-9 8-20 32-21 47-4 13-19 39-16 50 2 15-16 43-10 49 7 23-15 43-1 38 12-46 15-185 15-244-1-9-2-4-5 4-7Z" fill="#407D4C" stroke="#79A56B" strokeWidth="2" />
              <path d="M42 31c55 6 117 5 183-1M92 22l-14 14m67-15-13 15m61-12-12 12" stroke="#B1C88D" strokeWidth="2" opacity=".7" />
            </svg>
          )}
          {part.fill === "tomato" && (
            <svg viewBox="0 0 280 42" aria-hidden="true">
              <path d="M22 22c5-13 37-17 72-16 24-12 54-5 68 1 33-8 76 0 90 10 22 0 12 17-3 18H30c-14 0-20-6-8-13Z" fill="#DD493B" stroke="#F17B63" strokeWidth="2" />
              <path d="M75 20c42-8 87 7 128-1" stroke="#FFA08A" strokeWidth="3" opacity=".6" />
            </svg>
          )}
          {part.fill === "cheese" && (
            <svg viewBox="0 0 280 42" aria-hidden="true">
              <path d="M27 5h226l-20 27-35-2-20 10-28-11-35 5-18-10-47 3Z" fill="#FFC844" stroke="#FFE18A" strokeWidth="2" />
              <path d="M63 9c41 7 93 7 150 1" stroke="#FFF0B6" strokeWidth="3" opacity=".6" />
            </svg>
          )}
          {part.fill === "patty" && (
            <svg viewBox="0 0 280 48" aria-hidden="true">
              <path d="M22 24C24 9 82 6 140 8s118 0 118 16-58 17-117 16S21 41 22 24Z" fill="#542B20" stroke="#976044" strokeWidth="3" />
              <path d="M54 18c37-6 63 3 95-2m20 13c24-4 40 0 61-4" stroke="#CB8B5A" strokeWidth="3" strokeLinecap="round" opacity=".55" />
              <path d="M83 14v4m77 12v4m44-18v4" stroke="#1D1714" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {part.fill === "pickle" && (
            <svg viewBox="0 0 280 38" aria-hidden="true">
              <g fill="#71944C" stroke="#AEC66F" strokeWidth="2">
                <path d="M42 12c6-7 27-5 31 1s-1 18-8 19-23-2-26-8 0-9 3-12Zm80-2c7-5 25-3 29 3s0 17-7 19-22-1-25-7 0-12 3-15Zm78 3c6-6 24-4 28 2s-1 15-7 17-21 0-24-6 0-10 3-13Z" />
              </g>
              <g fill="#D8E7A4">
                <circle cx="54" cy="18" r="1.6" />
                <circle cx="65" cy="26" r="1.6" />
                <circle cx="132" cy="17" r="1.6" />
                <circle cx="144" cy="27" r="1.6" />
                <circle cx="208" cy="18" r="1.6" />
                <circle cx="218" cy="27" r="1.6" />
              </g>
            </svg>
          )}
          {part.fill === "bottom" && (
            <svg viewBox="0 0 280 52" aria-hidden="true">
              <path d="M20 12c2-9 54-10 120-9s116 0 120 10l-10 29c-47 13-176 12-220 0L20 12Z" fill="#C88749" stroke="#E4B673" strokeWidth="3" />
              <path d="M38 19c53 7 153 8 204 0" stroke="#F6D09B" strokeWidth="3" opacity=".45" />
            </svg>
          )}
          <span className="sr-only">
            {part.title}: {part.note}
          </span>
          <span className="layer-label">
            <b>{part.title}</b>
            <small>{part.note}</small>
          </span>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { itemCount, subtotal, setCartOpen, addLine } = useCart();
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("All");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingCartKey, setEditingCartKey] = useState<string | null>(null);
  const [customProductExtras, setCustomProductExtras] = useState<string[]>([]);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [layerProgress, setLayerProgress] = useState(0);
  const [protein, setProtein] = useState<keyof typeof proteins>("Beef");
  const [pattyCount, setPattyCount] = useState(2);
  const [bun, setBun] = useState<keyof typeof buns>("Potato bun");
  const [cheese, setCheese] = useState<keyof typeof cheeseOptions>("Cheddar");
  const [customExtras, setCustomExtras] = useState<string[]>(["Pickles", "Pomi sauce"]);
  const [addFries, setAddFries] = useState(false);
  const [addDrink, setAddDrink] = useState(false);
  const [filterFlash, setFilterFlash] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const layersRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = layersRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 760) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const travel = Math.max(1, rect.height - window.innerHeight);
        const raw = Math.min(1, Math.max(0, -rect.top / travel));
        setLayerProgress(Math.sin(raw * Math.PI));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const list =
      activeCategory === "All"
        ? products.filter((p) => p.featured).concat(products.filter((p) => !p.featured))
        : products.filter((product) => product.category === activeCategory);
    return list.slice(0, 8);
  }, [activeCategory]);

  const customizePrice =
    proteins[protein] * pattyCount +
    buns[bun] +
    cheeseOptions[cheese] +
    customExtras.reduce(
      (sum, label) => sum + (ingredientOptions.find((item) => item.label === label)?.price ?? 0),
      0
    ) +
    (addFries ? 250 : 0) +
    (addDrink ? 130 : 0);

  const chooseCategory = (category: (typeof categories)[number]) => {
    setActiveCategory(category);
    setFilterFlash(true);
    window.setTimeout(() => setFilterFlash(false), 260);
  };

  const handleQuickAdd = (product: Product) => {
    addLine(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const addCustomBurger = () => {
    const choices = [
      bun,
      protein,
      `${pattyCount} patty${pattyCount > 1 ? "s" : ""}`,
      cheese,
      ...customExtras,
      ...(addFries ? ["Fries"] : []),
      ...(addDrink ? ["Pomi Cola"] : []),
    ];
    addLine(
      {
        id: "build-your-own",
        name: "Your Pomi build",
        category: "Signature burgers",
        description: "Built just how you like it.",
        price: customizePrice,
        image: products[0].image,
        alt: "Custom Pomi burger",
        tags: [],
      },
      choices,
      customizePrice,
      editingCartKey
    );
    setEditingCartKey(null);
    setCartOpen(true);
  };

  const editCartLine = (line: CartLine) => {
    setCartOpen(false);
    if (line.productId === "build-your-own") {
      setEditingCartKey(line.key);
      if (line.choices[0] in buns) setBun(line.choices[0] as keyof typeof buns);
      if (line.choices[1] in proteins) setProtein(line.choices[1] as keyof typeof proteins);
      setPattyCount(Number(line.choices[2]?.match(/\d+/)?.[0] ?? 2));
      if (line.choices[3] in cheeseOptions) setCheese(line.choices[3] as keyof typeof cheeseOptions);
      setCustomExtras(
        line.choices
          .slice(4)
          .filter(
            (choice) =>
              ingredientOptions.some((item) => item.label === choice) || choice === "Pomi sauce"
          )
      );
      setAddFries(line.choices.includes("Fries"));
      setAddDrink(line.choices.includes("Pomi Cola"));
      window.setTimeout(
        () => document.getElementById("build")?.scrollIntoView({ behavior: "smooth" }),
        80
      );
      return;
    }
    const product = products.find((item) => item.id === line.productId);
    if (product) {
      setEditingCartKey(line.key);
      setSelectedProduct(product);
      setCustomProductExtras(line.choices);
    }
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="top-note">
        <span>Late lunch, early dinner, burger o’clock.</span>
        <Link href="/menu">
          Explore all {products.length} menu items <Icon name="arrow" size={15} />
        </Link>
      </div>

      <SiteHeader activePath="/" />

      <main id="main">
        <section className="hero-section">
          <ScrollVideoHero videoSrc="/video_1.mp4" />
        </section>

        <div className="ticker" aria-label="Fresh off the grill. Extra cheese. Big bites. Pomi Burger.">
          <div className="ticker-track">
            <span>
              FRESH OFF THE GRILL <i>✳</i> EXTRA CHEESE <i>✳</i> BIG BITES <i>✳</i> POMI BURGER{" "}
              <i>✳</i> FRESH OFF THE GRILL <i>✳</i> EXTRA CHEESE <i>✳</i> BIG BITES <i>✳</i> POMI
              BURGER <i>✳</i>
            </span>
          </div>
        </div>

        {/* Sculpted Dark Neumorphic Menu Section */}
        <section className="menu-section neo-menu-section section-pad" id="menu">
          <AnimatedContent>
            <div className="section-heading menu-heading">
              <div>
                <p className="section-kicker">MENU / DEMO PRICES IN ETB</p>
                <h2>
                  <ShinyText speed={5}>
                    PICK YOUR
                    <br />
                    <em>OBSESSION.</em>
                  </ShinyText>
                </h2>
              </div>
              <div className="menu-heading-right">
                <p className="heading-aside">
                  A little crispy around the edges. A lot of burger in the middle.
                </p>
                <Magnet strength={12}>
                  <Link href="/menu" className="button button-amber neo-view-all-btn">
                    View Full Menu ({products.length}+) <Icon name="arrow" size={16} />
                  </Link>
                </Magnet>
              </div>
            </div>
          </AnimatedContent>

          <div className="menu-toolbar neo-toolbar">
            <div
              className="category-tabs neo-category-pills"
              role="tablist"
              aria-label="Menu categories"
              onKeyDown={(event) => {
                if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const tabs = Array.from(
                  event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")
                );
                const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? tabs.length - 1
                      : (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
                        tabs.length;
                tabs[next]?.focus();
                tabs[next]?.click();
              }}
            >
              {categories.map((category) => (
                <button
                  key={category}
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={`neo-cat-pill ${activeCategory === category ? "neo-cat-active" : ""}`}
                  onClick={() => chooseCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <p className="demo-note">Showing top picks · tap View Full Menu for drinks &amp; sweets</p>
          </div>

          <div
            className={`full-menu-grid ${filterFlash ? "filter-flash" : ""}`}
            aria-live="polite"
          >
            {filteredProducts.map((product) => (
              <TiltCard key={product.id} maxTilt={5} scale={1.012}>
                <SpotlightCard className="neo-menu-card">
                  <GlareHover>
                    <div className="neo-card-media">
                      <button
                        className="neo-card-image-btn"
                        aria-label={`Quick view ${product.name}`}
                        onClick={() => {
                          setEditingCartKey(null);
                          setSelectedProduct(product);
                          setCustomProductExtras([]);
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
                        {product.spicy && <span className="neo-badge neo-badge-red">SPICY</span>}
                      </div>
                    </div>

                    <div className="neo-card-body">
                      <div className="neo-card-top">
                        <span className="neo-card-cat">{product.category}</span>
                        {product.prepTime && <span className="neo-card-time">{product.prepTime}</span>}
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
                            className={`neo-add-btn ${justAddedId === product.id ? "neo-add-btn-done" : ""}`}
                            onClick={() => handleQuickAdd(product)}
                            aria-label={`Add ${product.name} to bag`}
                          >
                            {justAddedId === product.id ? "✓" : <Icon name="plus" size={17} />}
                          </button>
                        </Magnet>
                      </div>
                    </div>
                  </GlareHover>
                </SpotlightCard>
              </TiltCard>
            ))}
          </div>

          <div className="menu-endcap neo-menu-endcap">
            <div>
              <strong>Craving milkshakes, truffle fries, or botanical coolers?</strong>
              <span>Explore all {products.length} items across 8 kitchen stations.</span>
            </div>
            <Magnet strength={12}>
              <Link className="button button-amber" href="/menu">
                Open Full Menu <Icon name="arrow" size={16} />
              </Link>
            </Magnet>
          </div>
        </section>

        {/* Neumorphic Build Shop with WavesBackground */}
        <section className="build-section neo-build-section" id="build">
          <WavesBackground />
          <AnimatedContent>
            <div className="build-left neo-panel">
              <p className="section-kicker">THE BUILD SHOP</p>
              <h2>
                YOUR BURGER.
                <br />
                <span>YOUR RULES.</span>
              </h2>
              <p className="build-intro">
                Pick your parts. We’ll handle the grill and the structural integrity.
              </p>
              <div className="build-controls">
                <fieldset>
                  <legend>Start with</legend>
                  <div className="choice-row">
                    {Object.entries(buns).map(([label, price]) => (
                      <button
                        key={label}
                        className={bun === label ? "choice-selected" : ""}
                        aria-pressed={bun === label}
                        onClick={() => setBun(label as keyof typeof buns)}
                      >
                        {label}
                        {price ? <small> +{formatPrice(price)}</small> : null}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>Pick a protein</legend>
                  <div className="choice-row">
                    {Object.entries(proteins).map(([label, price]) => (
                      <button
                        key={label}
                        className={protein === label ? "choice-selected" : ""}
                        aria-pressed={protein === label}
                        onClick={() => setProtein(label as keyof typeof proteins)}
                      >
                        {label}
                        <small>{formatPrice(price)} each</small>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="patty-control">
                  <span>Patty count</span>
                  <div>
                    <button
                      onClick={() => setPattyCount((n) => Math.max(1, n - 1))}
                      aria-label="Remove a patty"
                    >
                      <Icon name="minus" size={17} />
                    </button>
                    <b>{pattyCount}</b>
                    <button
                      onClick={() => setPattyCount((n) => Math.min(3, n + 1))}
                      aria-label="Add a patty"
                    >
                      <Icon name="plus" size={17} />
                    </button>
                  </div>
                </div>

                <fieldset>
                  <legend>Cheese</legend>
                  <div className="choice-row">
                    {Object.entries(cheeseOptions).map(([label, price]) => (
                      <button
                        key={label}
                        className={cheese === label ? "choice-selected" : ""}
                        aria-pressed={cheese === label}
                        onClick={() => setCheese(label as keyof typeof cheeseOptions)}
                      >
                        {label}
                        {price ? <small> +{formatPrice(price)}</small> : null}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>Extra bits</legend>
                  <div className="ingredient-checks">
                    {ingredientOptions.map((item) => (
                      <label key={item.label} className="neo-check-row">
                        <input
                          type="checkbox"
                          checked={customExtras.includes(item.label)}
                          onChange={() =>
                            setCustomExtras((prev) =>
                              prev.includes(item.label)
                                ? prev.filter((entry) => entry !== item.label)
                                : [...prev, item.label]
                            )
                          }
                        />
                        <span>{item.label}</span>
                        <small>+{formatPrice(item.price)}</small>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="side-addons">
                  <label className="neo-check-row">
                    <input
                      type="checkbox"
                      checked={addFries}
                      onChange={(e) => setAddFries(e.target.checked)}
                    />
                    <span>Add fries</span>
                    <small>+ ETB 250</small>
                  </label>
                  <label className="neo-check-row">
                    <input
                      type="checkbox"
                      checked={addDrink}
                      onChange={(e) => setAddDrink(e.target.checked)}
                    />
                    <span>Add Pomi Cola</span>
                    <small>+ ETB 130</small>
                  </label>
                </div>

                <button className="button button-amber build-add" onClick={addCustomBurger}>
                  {editingCartKey ? "Save your changes" : "Add your build"}{" "}
                  <b>{formatPrice(customizePrice)}</b>
                  <Icon name="arrow" size={18} />
                </button>
                {editingCartKey && (
                  <button className="cancel-edit" onClick={() => setEditingCartKey(null)}>
                    Cancel changes
                  </button>
                )}
              </div>
            </div>
          </AnimatedContent>

          <TiltCard maxTilt={4} scale={1.01} className="build-art-tilt">
            <div className="build-art neo-build-art">
              <div className="build-art-top">
                <span>ASSEMBLED TO ORDER</span>
                <span>NO. 001</span>
              </div>
              <GlareHover>
                <div className="build-art-image-wrap">
                  <Image
                    fill
                    sizes="(max-width: 700px) 100vw, 50vw"
                    src={products[0].image}
                    alt="Hero burger"
                    className="build-art-image"
                  />
                </div>
              </GlareHover>
              <div className="build-art-caption">
                <span>
                  THE CUSTOM
                  <br />
                  STACK
                </span>
                <span>
                  YOU MADE
                  <br />A GOOD CALL.
                </span>
              </div>
              <div className="build-live-pills" aria-label="Selected custom burger ingredients">
                <span>{bun}</span>
                <span>{pattyCount}× {protein}</span>
                {cheese !== "None" && <span>{cheese}</span>}
                {customExtras.map((extra) => (
                  <span key={extra}>{extra}</span>
                ))}
                {addFries && <span>+ Fries</span>}
                {addDrink && <span>+ Pomi Cola</span>}
              </div>
              <p className="build-art-price">{formatPrice(customizePrice)}</p>
            </div>
          </TiltCard>
        </section>

        {/* Scroll-Driven 8-Layer Anatomy */}
        <section className="inside-section" id="inside" ref={layersRef}>
          <div className="inside-sticky">
            <div className="inside-intro">
              <p className="section-kicker">A LITTLE ANATOMY LESSON</p>
              <h2>
                WHAT’S INSIDE
                <br />
                THE <span>GOOD STUFF?</span>
              </h2>
              <p>Eight small reasons this was never going to stay in the wrapper.</p>
              <span className="inside-scroll">
                SCROLL SLOWLY <b>↓</b>
              </span>
            </div>
            <BurgerLayers progress={layerProgress} />
            <div className="inside-side-note">
              <span>THE POMI CLASSIC</span>
              <b>
                Eight layers.
                <br />
                One excellent
                <br />
                decision.
              </b>
            </div>
          </div>
        </section>

        {/* Neumorphic Stats & Pit Stop Offer */}
        <section className="neo-stats-strip">
          <div className="neo-stat-card">
            <b>
              <CountUp to={products.length} suffix="+" />
            </b>
            <span>Menu creations</span>
          </div>
          <div className="neo-stat-card">
            <b>
              <CountUp to={100} suffix="%" />
            </b>
            <span>Fresh-ground smash beef</span>
          </div>
          <div className="neo-stat-card">
            <b>
              <CountUp to={10} suffix=" min" />
            </b>
            <span>Average grill-to-bag</span>
          </div>
          <div className="neo-stat-card">
            <b>
              <CountUp to={4.9} decimals={1} suffix=" ★" />
            </b>
            <span>Neighborhood obsession</span>
          </div>
        </section>

        <section className="offer-section neo-offer-section">
          <AnimatedContent>
            <div className="offer-art">
              <div className="offer-sunburst" aria-hidden="true" />
              <Image
                fill
                sizes="(max-width: 700px) 100vw, 52vw"
                src={products[1].image}
                alt="Double cheeseburger and fries for a generous lunch"
                className="offer-image"
              />
              <div className="offer-sticker">
                <small>
                  THE DEMO
                  <br />
                  COMBO
                </small>
                <b>
                  ETB
                  <br />
                  {demoOffer.comboPriceEtb}
                </b>
                <span>
                  BURGER +
                  <br />
                  FRIES + DRINK
                </span>
              </div>
              <span className="offer-vertical">A PIT STOP WORTH MAKING</span>
            </div>
            <div className="offer-copy">
              <p className="section-kicker">THE POMI PIT STOP</p>
              <h2>
                GOOD THINGS
                <br />
                COME IN <span>COMBOS.</span>
              </h2>
              <p>
                One burger. One pile of fries. One cold drink. A very tidy lunch plan, for a meal
                that probably won’t be.
              </p>
              <Magnet strength={12}>
                <Link className="button button-light" href="/menu">
                  Explore Combos &amp; Drinks <Icon name="arrow" />
                </Link>
              </Magnet>
              <small>{demoOffer.note}</small>
            </div>
          </AnimatedContent>
        </section>

        <section className="story-section section-pad" id="story">
          <AnimatedContent>
            <div className="story-title">
              <p className="section-kicker">A NOTE FROM THE COUNTER</p>
              <h2>
                SERIOUS ABOUT
                <br />
                BURGERS. <span>CHILL</span>
                <br />
                ABOUT EVERYTHING
                <br />
                ELSE.
              </h2>
            </div>
            <div className="story-photos">
              <div className="story-photo story-photo-large neo-photo-frame">
                <Image
                  fill
                  sizes="(max-width: 700px) 88vw, 44vw"
                  src={products[2].image}
                  alt="Close view of a freshly made Pomi-style burger"
                  className="story-image"
                />
                <span>THE GOOD PART IS RIGHT HERE.</span>
              </div>
              <div className="story-photo story-photo-small neo-photo-frame">
                <Image
                  fill
                  sizes="(max-width: 700px) 50vw, 25vw"
                  src={products[8].image}
                  alt="Crispy chicken burger being served"
                  className="story-image"
                />
                <span>CRUNCH HAS ENTERED THE CHAT.</span>
              </div>
              <div className="story-note neo-panel">
                <span className="story-note-mark">P</span>
                <p>
                  We like burgers that need two hands and a small moment of silence. We like fries
                  hot, cheese melted, and sauce where it belongs: generously.
                </p>
                <p>
                  No origin myth. No secret handshake. Just good food and a table you’ll want to
                  stay at.
                </p>
              </div>
            </div>
          </AnimatedContent>
        </section>

        <section className="gallery-strip neo-gallery-strip" aria-label="Pomi Burger food gallery">
          {[products[4], products[17], products[25]].map((product, index) => (
            <figure key={product.id} className="neo-gallery-item">
              <Image
                fill
                sizes="(max-width: 700px) 88vw, 33vw"
                src={product.image}
                alt={product.alt}
                className="gallery-image"
              />
              <figcaption>
                <b>{["A PROPER CRUNCH", "FRIES WITH PLANS", "SAVE A LITTLE ROOM"][index]}</b>
                <span>POMI / {String(index + 1).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          ))}
        </section>

        <section className="find-section neo-find-section" id="find-us">
          <div className="find-mark">
            <Icon name="pin" size={29} />
            <span>THE COUNTER</span>
          </div>
          <div className="find-copy">
            <p className="section-kicker">COME HUNGRY</p>
            <h2>
              A GOOD BURGER
              <br />
              IS WORTH <span>THE TRIP.</span>
            </h2>
            <p>
              {business.address
                ? business.address
                : "Pomi’s address will appear here once the location is confirmed."}
            </p>
          </div>
          <div className="find-cta">
            <QrCodeCard url={brand.liveUrl} />
            <Magnet strength={10}>
              <Link className="button button-amber" href="/menu">
                Browse Full Menu <Icon name="arrow" />
              </Link>
            </Magnet>
            <span>
              {business.hours || "Opening hours will be added with verified business details."}
            </span>
          </div>
        </section>

        <section className="faq-section section-pad">
          <div>
            <p className="section-kicker">THE QUICK ONES</p>
            <h2>
              GOOD TO
              <br />
              <span>KNOW.</span>
            </h2>
          </div>
          <div className="faq-list neo-faq-list">
            {[
              [
                "Are these the real menu prices?",
                "These are editable demo prices in Ethiopian Birr. The real menu and pricing can be added once confirmed.",
              ],
              [
                "Can I customize a burger?",
                "Absolutely. Pick a bun, protein, patties, cheese, extras, fries, and a drink in the build shop above.",
              ],
              [
                "Can I pay online?",
                "Telebirr and CBE Birr are shown as demo payment choices. This site does not collect payment or place a real order yet.",
              ],
              [
                "Where is Pomi Burger?",
                "The address is intentionally blank until a verified location is available.",
              ],
            ].map(([question, answer], index) => (
              <div
                className={`faq-item neo-faq-item ${faqOpen === index ? "faq-expanded" : ""}`}
                key={question}
              >
                <button
                  aria-expanded={faqOpen === index}
                  onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                >
                  <span>{question}</span>
                  <b>{faqOpen === index ? "−" : "+"}</b>
                </button>
                {faqOpen === index && <p>{answer}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <div>
            <p className="section-kicker">THAT’S YOUR CUE.</p>
            <h2>
              SEE YOU ON
              <br />
              THE <span>SAUCY</span> SIDE.
            </h2>
            <Link className="button button-amber" href="/menu">
              Explore Full Menu <Icon name="arrow" />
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
        <div className="footer-wordmark" aria-hidden="true">
          POMI<span>.</span>
        </div>
        <div className="footer-bottom">
          <a href="#home" className="wordmark wordmark-footer">
            POMI<span className="wordmark-dot">.</span>
            <small>BURGER HOUSE</small>
          </a>
          <span>DEMO EXPERIENCE · ETB MENU PRICES ARE PLACEHOLDERS</span>
          <a href="#home" className="back-top">
            BACK TO TOP <Icon name="arrowUp" size={15} />
          </a>
        </div>
      </footer>

      {itemCount > 0 && (
        <button className="floating-bag-bar neo-floating-bag" onClick={() => setCartOpen(true)}>
          <span>
            <Icon name="bag" size={18} /> View your bag <b>{itemCount}</b>
          </span>
          <strong>{formatPrice(subtotal)}</strong>
        </button>
      )}

      <CartDrawer
        onEditLine={editCartLine}
        onBrowseMenu={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
      />

      <ProductModal
        product={selectedProduct}
        extras={customProductExtras}
        isEditing={Boolean(editingCartKey)}
        onToggleExtra={(label) =>
          setCustomProductExtras((prev) =>
            prev.includes(label) ? prev.filter((e) => e !== label) : [...prev, label]
          )
        }
        onClose={() => {
          setSelectedProduct(null);
          setEditingCartKey(null);
        }}
        onConfirm={(finalPrice) => {
          if (!selectedProduct) return;
          addLine(selectedProduct, customProductExtras, finalPrice, editingCartKey);
          setSelectedProduct(null);
          setEditingCartKey(null);
        }}
      />
    </>
  );
}
