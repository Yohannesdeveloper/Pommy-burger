"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { payments } from "@/lib/config";
import { formatPrice } from "@/lib/menu";
import { useCart, type CartLine } from "@/lib/cartContext";

interface CartDrawerProps {
  onEditLine?: (line: CartLine) => void;
  onBrowseMenu?: () => void;
}

export default function CartDrawer({ onEditLine, onBrowseMenu }: CartDrawerProps) {
  const { cart, subtotal, cartOpen, setCartOpen, changeQuantity, removeLine, lastAdded, dismissToast } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<"Pickup" | "Delivery">("Pickup");
  const [payment, setPayment] = useState<(typeof payments)[number]>(payments[0]);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    if (!cartOpen && !checkoutOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, checkoutOpen, setCartOpen]);

  const submitCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customerName = String(form.get("name") ?? "").trim();
    if (customerName.length < 2) {
      setCheckoutMessage("Add your name so the counter knows who to call.");
      return;
    }
    const phone = String(form.get("phone") ?? "").replace(/[\s()-]/g, "");
    const ethiopianPhone = /^(\+251|0)(9|7)\d{8}$/.test(phone);
    if (!ethiopianPhone) {
      setCheckoutMessage("Add a valid Ethiopian mobile number, such as 0912345678.");
      return;
    }
    if (checkoutMode === "Delivery" && String(form.get("address") ?? "").trim().length < 6) {
      setCheckoutMessage("Add a delivery address with at least 6 characters.");
      return;
    }
    setCheckoutMessage(
      `Demo ${checkoutMode.toLowerCase()} checkout checked (${payment}). No order or payment was sent. Connect a restaurant API to take real orders.`
    );
  };

  return (
    <>
      {lastAdded && !cartOpen && (
        <div className="neo-toast" role="status" aria-live="polite">
          <span className="neo-toast-dot" aria-hidden="true" />
          <p>
            Added <strong>{lastAdded}</strong> to bag
          </p>
          <button
            type="button"
            className="neo-toast-btn"
            onClick={() => {
              dismissToast();
              setCartOpen(true);
            }}
          >
            View bag →
          </button>
        </div>
      )}

      {cartOpen && (
        <div
          className="overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="drawer neo-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-head">
              <div>
                <p className="section-kicker">THE BAG</p>
                <h2 id="cart-title">Good choices.</h2>
              </div>
              <button
                className="icon-close neo-icon-btn"
                aria-label="Close bag"
                onClick={() => setCartOpen(false)}
              >
                <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <div className="empty-bag-icon neo-well">
                  <svg aria-hidden="true" width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8h14l1 13H4L5 8Z" />
                    <path d="M8 8V6a4 4 0 0 1 8 0v2" />
                  </svg>
                </div>
                <h3>Your bag’s on a break.</h3>
                <p>Give it something good to carry.</p>
                <button
                  className="button button-amber"
                  onClick={() => {
                    setCartOpen(false);
                    onBrowseMenu?.();
                  }}
                >
                  Meet the menu
                </button>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {cart.map((line) => (
                    <article className="cart-line neo-cart-line" key={line.key}>
                      <div className="cart-thumb">
                        <Image fill sizes="100px" src={line.image} alt="" />
                      </div>
                      <div className="cart-line-info">
                        <h3>{line.name}</h3>
                        {line.choices.length > 0 && <p>{line.choices.join(" · ")}</p>}
                        <b>{formatPrice(line.price)}</b>
                        <div className="quantity-control">
                          <button
                            onClick={() => changeQuantity(line.key, -1)}
                            aria-label={`Remove one ${line.name}`}
                          >
                            −
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            onClick={() => changeQuantity(line.key, 1)}
                            aria-label={`Add one ${line.name}`}
                          >
                            +
                          </button>
                        </div>
                        {onEditLine && (
                          <button className="edit-line" onClick={() => onEditLine(line)}>
                            Edit
                          </button>
                        )}
                      </div>
                      <button className="remove-line" onClick={() => removeLine(line.key)}>
                        Remove
                      </button>
                    </article>
                  ))}
                </div>
                <div className="drawer-summary">
                  <div>
                    <span>Subtotal</span>
                    <b>{formatPrice(subtotal)}</b>
                  </div>
                  <p>Delivery fee is shown at checkout when configured.</p>
                  <button
                    className="button button-amber checkout-button"
                    onClick={() => {
                      setCheckoutOpen(true);
                      setCheckoutMessage("");
                    }}
                  >
                    Continue to checkout →
                  </button>
                  <small>Demo checkout · no payment is collected</small>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div
          className="overlay checkout-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCheckoutOpen(false);
          }}
        >
          <section
            className="checkout-modal neo-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
          >
            <div className="drawer-head">
              <div>
                <p className="section-kicker">DEMO CHECKOUT</p>
                <h2 id="checkout-title">Let’s get this going.</h2>
              </div>
              <button
                className="icon-close neo-icon-btn"
                aria-label="Close checkout"
                onClick={() => setCheckoutOpen(false)}
              >
                <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <form onSubmit={submitCheckout} noValidate>
              <div className="checkout-mode" role="group" aria-label="Fulfillment method">
                {(["Pickup", "Delivery"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={checkoutMode === mode ? "choice-selected" : ""}
                    aria-pressed={checkoutMode === mode}
                    onClick={() => {
                      setCheckoutMode(mode);
                      setCheckoutMessage("");
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <label>
                Your name
                <input name="name" required autoComplete="name" placeholder="Name on the order" />
              </label>
              <label>
                Phone number
                <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="09… or +251…" />
              </label>
              {checkoutMode === "Delivery" && (
                <label>
                  Delivery address
                  <input
                    name="address"
                    required
                    autoComplete="street-address"
                    placeholder="Area, street, house or landmark"
                  />
                </label>
              )}
              <label>
                Something we should know?
                <textarea
                  name="instructions"
                  rows={3}
                  placeholder="No pickles. Extra napkins. That kind of thing."
                />
              </label>
              <label>
                Payment method
                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value as (typeof payments)[number])}
                >
                  {payments.map((method) => (
                    <option key={method}>{method}</option>
                  ))}
                </select>
              </label>
              <div className="checkout-total">
                <span>
                  {checkoutMode === "Delivery"
                    ? "Subtotal · delivery fee not configured"
                    : "Pickup subtotal"}
                </span>
                <b>{formatPrice(subtotal)}</b>
              </div>
              <button className="button button-amber checkout-button" type="submit">
                Review demo order →
              </button>
              {checkoutMessage && (
                <p className="checkout-message" role="status">
                  {checkoutMessage}
                </p>
              )}
              <small className="checkout-disclaimer">
                No order or payment is sent from this demo. Customer details stay in this browser session.
              </small>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
