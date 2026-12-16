"use client";

import Link from "next/link";
import { useState } from "react";
import Magnet from "@/components/Magnet";
import { useCart } from "@/lib/cartContext";
import { useTheme } from "@/lib/themeContext";

interface SiteHeaderProps {
  activePath?: "/" | "/menu";
}

export default function SiteHeader({ activePath = "/" }: SiteHeaderProps) {
  const { itemCount, setCartOpen } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [mobileNav, setMobileNav] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Full Menu", href: "/menu" },
    { label: "Build Shop", href: "/#build" },
    { label: "The Good Stuff", href: "/#inside" },
    { label: "Our Thing", href: "/#story" },
    { label: "Find Us", href: "/#find-us" },
  ];

  return (
    <>
      <header className="site-header">
        <Magnet strength={8}>
          <Link href="/" className="wordmark" aria-label="Pomi Burger home">
            POMI<span className="wordmark-dot">.</span>
            <small>BURGER HOUSE</small>
          </Link>
        </Magnet>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navLinks.map((item) => {
            const isActive =
              (item.href === "/menu" && activePath === "/menu") ||
              (item.href === "/" && activePath === "/");
            return (
              <Magnet key={item.href} strength={7}>
                <Link
                  href={item.href}
                  className={isActive ? "nav-link-active" : undefined}
                >
                  {item.label}
                </Link>
              </Magnet>
            );
          })}
        </nav>

        <div className="header-actions">
          <Magnet strength={12}>
            <button
              type="button"
              className="theme-toggle neo-pill-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </Magnet>

          <Magnet strength={12}>
            <button
              className="bag-button neo-pill-btn"
              onClick={() => setCartOpen(true)}
              aria-label={`Open bag, ${itemCount} items`}
            >
              <svg aria-hidden="true" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 8h14l1 13H4L5 8Z" />
                <path d="M8 8V6a4 4 0 0 1 8 0v2" />
              </svg>
              <span>Bag</span>
              <b>{itemCount}</b>
            </button>
          </Magnet>

          <Magnet strength={14}>
            <Link className="header-order neo-cta-pill" href="/menu">
              Full menu
              <svg aria-hidden="true" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </Magnet>

          <button
            className="mobile-menu-button neo-icon-btn"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
          >
            <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {mobileNav && (
        <div className="mobile-menu-overlay">
          <div className="mobile-menu-head">
            <Link href="/" className="wordmark" onClick={() => setMobileNav(false)}>
              POMI<span className="wordmark-dot">.</span>
              <small>BURGER HOUSE</small>
            </Link>
            <button
              className="icon-close"
              onClick={() => setMobileNav(false)}
              aria-label="Close navigation"
            >
              <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            {navLinks.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNav(false)}
              >
                <span>0{index + 1}</span>
                {item.label}
                <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            ))}
          </nav>
          <p>BIG BITES. ZERO SMALL TALK.</p>
        </div>
      )}
    </>
  );
}
