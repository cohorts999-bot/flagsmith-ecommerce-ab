import React, { useEffect, useMemo, useState } from "react";
import flagsmith from "@flagsmith/flagsmith";
import { useExperiment } from "@flagsmith/flagsmith/react";

const PRODUCTS = [
  {
    id: "earbuds",
    name: "Wireless Earbuds",
    category: "Audio",
    price: 349,
    tag: "Low Latency",
    accent: "#0f766e",
  },
  {
    id: "band",
    name: "Smart Fitness Band",
    category: "Wearables",
    price: 599,
    tag: "7-Day Battery",
    accent: "#b45309",
  },
  {
    id: "charger",
    name: "USB-C Fast Charger 30W",
    category: "Accessories",
    price: 299,
    tag: "GaN Compact",
    accent: "#1d4ed8",
  },
  {
    id: "keycaps",
    name: "Mechanical Keycap Set",
    category: "Desk Setup",
    price: 499,
    tag: "PBT Doubleshot",
    accent: "#be123c",
  },
];

const MIN_ORDER_FOR_OFFER = 500;
const BASE_DELIVERY_FEE = 49;

export default function App() {
  const [cart, setCart] = useState({ earbuds: 1, keycaps: 1 });
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [orderInfo, setOrderInfo] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const experiment = useExperiment("checkout_offer");
  const variantKey = experiment?.value ?? "control";
  const OFFER_DISCOUNT_AMOUNT = 50;
  const flagsmithRecommendedChoice =
    variantKey === "free_delivery" ? "free_delivery" : "discount_50";

  useEffect(() => {
    setSelectedChoice(flagsmithRecommendedChoice);
  }, [flagsmithRecommendedChoice]);

  const subtotal = useMemo(() => {
    return PRODUCTS.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
  }, [cart]);

  const isOfferUnlocked = subtotal >= MIN_ORDER_FOR_OFFER;
  const activeChoice = selectedChoice ?? flagsmithRecommendedChoice;

  const discountAmount = useMemo(() => {
    if (!isOfferUnlocked || activeChoice !== "discount_50") return 0;
    return OFFER_DISCOUNT_AMOUNT;
  }, [isOfferUnlocked, activeChoice, subtotal]);

  const deliveryFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (isOfferUnlocked && activeChoice === "free_delivery") return 0;
    return BASE_DELIVERY_FEE;
  }, [subtotal, isOfferUnlocked, activeChoice]);

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);
  const remainingForOffer = Math.max(0, MIN_ORDER_FOR_OFFER - subtotal);

  function updateQty(productId, delta) {
    setOrderInfo(null);
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[productId] || 0) + delta);
      const next = { ...prev };
      if (nextQty === 0) {
        delete next[productId];
      } else {
        next[productId] = nextQty;
      }
      return next;
    });
  }

  function handleSelectOffer(choice) {
    setOrderInfo(null);
    setSelectedChoice(choice);
  }

  async function handleCheckout() {
    if (subtotal === 0 || isCheckingOut) return;
    setIsCheckingOut(true);
    setStatusMessage("Syncing conversion with Flagsmith...");

    const chosenLabel = !isOfferUnlocked
      ? "Standard Checkout (Below ₹500)"
      : activeChoice === "free_delivery"
      ? "Free Delivery (₹500+)"
      : "₹50 Off Order (₹500+)";

    try {
      flagsmith.trackEvent("purchase_completed", {
        offer_unlocked: isOfferUnlocked,
        selected_offer: isOfferUnlocked ? activeChoice : "none",
        flagsmith_variant: variantKey,
        subtotal,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        total,
      });
      await flagsmith.flushEvents();
      setStatusMessage("Event purchase_completed flushed to Flagsmith.");
    } catch {
      setStatusMessage("Order recorded locally (Flagsmith event flush queued).");
    } finally {
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderInfo({
        orderId,
        offerLabel: chosenLabel,
        total,
      });
      setIsCheckingOut(false);
    }
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Flagsmith Experimentation Studio</span>
          <h1>OfferMart</h1>
          <p className="subtitle">
            Unlock Free Delivery or ₹50 Off once your cart reaches ₹500.
          </p>
        </div>

        <div className="offer-pill-status">
          <span className={`status-dot ${isOfferUnlocked ? "unlocked" : "locked"}`} /> <div> <strong> {isOfferUnlocked ? "₹500+ Offer Unlocked" : `Add ₹${remainingForOffer} more for ₹500+ offers`}
            </strong>
            <small>Flagsmith variant: {variantKey}</small>
          </div>
        </div>
      </header>

      <section className="threshold-banner">
        <div className="threshold-copy">
          <h2>Smart Checkout Perks at ₹500+</h2>
          <p>
            {isOfferUnlocked
              ? "Choose either Free Delivery or ₹50 Off directly inside the cart before completing checkout."
              : `Your current subtotal is ₹${subtotal}. Reach ₹${MIN_ORDER_FOR_OFFER} to switch between Free Delivery and ₹50 Off.`}
          </p>
        </div>
        <div className="progress-wrap">
          <div className="progress-meta">
            <span>Cart Progress</span>
            <span>
              ₹{Math.min(subtotal, MIN_ORDER_FOR_OFFER)} / ₹{MIN_ORDER_FOR_OFFER}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, Math.round((subtotal / MIN_ORDER_FOR_OFFER) * 100))}%`,
              }}
            />
          </div>
        </div>
      </section>

      <main className="workspace-grid">
        <section className="catalog-panel">
          <div className="section-heading">
            <h2>Curated Gear</h2>
            <span>{PRODUCTS.length} items</span>
          </div>

          <div className="product-grid">
            {PRODUCTS.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <article key={item.id} className="product-card">
                  <div className="product-top">
                    <span className="category-chip">{item.category}</span>
                    <span className="feature-tag" style={{ color: item.accent }}>
                      {item.tag}
                    </span>
                  </div>
                  <h3>{item.name}</h3>
                  <div className="product-bottom">
                    <span className="price-tag">₹{item.price}</span>
                    {qty === 0 ? (
                      <button
                        type="button"
                        className="btn-add"
                        onClick={() => updateQty(item.id, 1)}
                      >
                        Add to Cart
                      </button>
                    ) : (
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label={`Decrease ${item.name}`} > - </button> <span>{qty}</span> <button type="button" onClick={() => updateQty(item.id, 1)} aria-label={`Increase ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="cart-panel">
          <h2>Your Cart</h2>

          {Object.keys(cart).length === 0 ? (
            <p className="empty-cart">Your cart is empty. Add products to start.</p>
          ) : (
            <ul className="cart-items">
              {PRODUCTS.filter((p) => cart[p.id]).map((item) => (
                <li key={item.id} className="cart-item-row">
                  <div>
                    <strong>{item.name}</strong>
                    <small>₹{item.price} each</small>
                  </div>
                  <div className="cart-item-right">
                    <div className="qty-stepper compact">
                      <button type="button" onClick={() => updateQty(item.id, -1)}>
                        -
                      </button>
                      <span>{cart[item.id]}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)}>
                        +
                      </button>
                    </div>
                    <span className="line-total">₹{item.price * cart[item.id]}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="offer-selector-box">
            <div className="offer-selector-header">
              <span>₹500+ Offer Selector</span>
              <span className={`badge ${isOfferUnlocked ? "active" : "muted"}`}> {isOfferUnlocked ? "Unlocked" : `₹${remainingForOffer} away`}
              </span>
            </div>

            <div className="offer-options">
              <button
                type="button"
                disabled={!isOfferUnlocked}
                className={`offer-choice-btn ${ isOfferUnlocked && activeChoice === "free_delivery" ? "selected" : "" }`} onClick={() => handleSelectOffer("free_delivery")} > <span className="choice-title">Free Delivery</span> <span className="choice-sub">Saves ₹{BASE_DELIVERY_FEE} shipping</span> </button>  <button type="button" disabled={!isOfferUnlocked} className={`offer-choice-btn ${
                  isOfferUnlocked && activeChoice === "discount_50" ? "selected" : ""
                }`}
                onClick={() => handleSelectOffer("discount_50")}
              >
                <span className="choice-title">₹50 Off Order</span>
                <span className="choice-sub">
                  {isOfferUnlocked
                    ? "Saves ₹50 on ₹500+" : "10\% off subtotal"} </span> </button> </div> </div>  <div className="summary-lines"> <div> <span>Subtotal</span> <strong>₹{subtotal}</strong> </div> <div> <span>10\% Offer Discount</span> <strong>-₹{discountAmount}</strong> </div> <div> <span>Delivery Fee</span> <strong>{subtotal === 0 ? "₹0" : deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</strong>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn-checkout"
            disabled={subtotal === 0 || isCheckingOut}
            onClick={handleCheckout}
          >
            {isCheckingOut ? "Processing..." : `Complete Purchase · ₹${total}`}
          </button>

          {statusMessage && <p className="status-note">{statusMessage}</p>}

          {orderInfo && (
            <div className="receipt-card">
              <strong>Order Confirmed ({orderInfo.orderId})</strong>
              <p>Applied Perk: {orderInfo.offerLabel}</p>
              <p>Total Paid: ₹{orderInfo.total} (Simulated checkout)</p>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}