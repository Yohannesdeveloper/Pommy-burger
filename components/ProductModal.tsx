"use client";

import Image from "next/image";
import { useEffect } from "react";
import { formatPrice, type Product } from "@/lib/menu";

export const ingredientOptions = [
  { label: "Cheddar", price: 70 },
  { label: "Pickles", price: 30 },
  { label: "Crispy onions", price: 50 },
  { label: "Jalapeños", price: 45 },
  { label: "Extra sauce", price: 35 },
];

interface ProductModalProps {
  product: Product | null;
  extras: string[];
  onToggleExtra: (label: string) => void;
  isEditing?: boolean;
  onClose: () => void;
  onConfirm: (finalPrice: number) => void;
}

export default function ProductModal({
  product,
  extras,
  onToggleExtra,
  isEditing = false,
  onClose,
  onConfirm,
}: ProductModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const extrasTotal = extras.reduce(
    (sum, extra) =>
      sum + (ingredientOptions.find((item) => item.label === extra)?.price ?? 0),
    0
  );
  const finalPrice = product.price + extrasTotal;

  return (
    <div
      className="overlay product-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="product-modal neo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <button
          className="icon-close modal-close neo-icon-btn"
          aria-label="Close product details"
          onClick={onClose}
        >
          <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="product-modal-image">
          <Image
            fill
            sizes="(max-width: 700px) 90vw, 45vw"
            src={product.image}
            alt={product.alt}
          />
          {product.spicy && <span className="modal-spicy-badge">SPICY HEAT</span>}
        </div>

        <div className="product-modal-copy">
          <p className="section-kicker">{product.category}</p>
          <h2 id="product-modal-title">{product.name}</h2>
          <p>{product.description}</p>

          {(product.calories || product.prepTime) && (
            <div className="modal-stats-row">
              {product.calories && <span className="neo-chip">{product.calories}</span>}
              {product.prepTime && <span className="neo-chip">{product.prepTime} prep</span>}
            </div>
          )}

          <div className="modal-ingredients">
            <span>IN THIS ONE</span>
            <p>{product.tags.join(" · ")} · Pomi house finish</p>
            <small>Ask the counter about allergens before ordering.</small>
          </div>

          <div className="modal-extras">
            <b>Make it extra</b>
            {ingredientOptions.slice(0, 4).map((item) => (
              <label key={item.label} className="neo-check-row">
                <input
                  type="checkbox"
                  checked={extras.includes(item.label)}
                  onChange={() => onToggleExtra(item.label)}
                />
                <span>{item.label}</span>
                <small>+{formatPrice(item.price)}</small>
              </label>
            ))}
          </div>

          <button
            className="button button-amber modal-add"
            onClick={() => onConfirm(finalPrice)}
          >
            <span>{isEditing ? "Save changes" : "Add to bag"}</span>
            <b>{formatPrice(finalPrice)}</b>
          </button>
        </div>
      </section>
    </div>
  );
}
