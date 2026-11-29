import React, { useEffect, useMemo, useState } from "react";
import flagsmith from "@flagsmith/flagsmith";
import { useExperiment } from "@flagsmith/flagsmith/react";

const PRODUCTS = [
  {
    id: "earbuds",
    name: "Studio Wireless Earbuds",
    category: "Audio",
    price: 349,
    rating: "4.8",
    tag: "Active ANC",
    accent: "#0f766e",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "band",
    name: "Pulse Smart Fitness Band",
    category: "Wearables",
    price: 599,
    rating: "4.7",
    tag: "HR & Sleep",
    accent: "#b45309",
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "charger",
    name: "GaN 30W Fast Charger",
    category: "Power",
    price: 299,
    rating: "4.9",
    tag: "USB-C PD",
    accent: "#1d4ed8",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "keycaps",
    name: "PBT Mechanical Keycaps",
    category: "Desk Setup",
    price: 499,
    rating: "4.8",
    tag: "108 Keys",
    accent: "#be123c",
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80",
  },
];

const CATEGORIES = ["All", "Audio", "Wearables", "Power", "Desk Setup"];
const MIN_ORDER_FOR_OFFER = 500;
const BASE_DELIVERY_FEE = 49;

function AnimeMascot({ subtotal, remainingForOffer, isOfferUnlocked, activeChoice, orderConfirmed }) {
  const mood = orderConfirmed
    ? "celebrate"
    : isOfferUnlocked
    ? "unlocked"
    : subtotal > 0
    ? "cheering"
    : "idle";

  const speechText = orderConfirmed
    ? "Sugoi! Order placed and conversion synced!"
    : isOfferUnlocked
    ? activeChoice === "free_delivery"
      ? "Yatta! ₹500+ unlocked — Free Delivery active!"
      : "Yatta! ₹500+ unlocked — 9% Off applied!"
    : subtotal === 0
    ? "Hey! Add gear to hit ₹500 and unlock checkout perks!"
    : `Ganbatte! Just ₹${remainingForOffer} more to unlock your ₹500+ perk!`;

  return (
    <div className={`mascot-card mood-${mood}`}>
      <div className="mascot-avatar-wrap" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="mascot-svg">
          <defs>
            <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="62" r="46" fill="#fef3c7" opacity="0.55" />
          <path d="M24 64 C22 30, 98 30, 96 64 L92 92 L28 92 Z" fill="url(#hairGrad)" />
          <circle cx="60" cy="64" r="28" fill="#ffe4d6" />
          <path
            d="M32 56 Q44 38 60 52 Q74 38 88 56 Q78 30 60 28 Q42 30 32 56 Z"
            fill="url(#hairGrad)"
          />
          <polygon points="36,34 28,16 48,28" fill="#0f766e" />
          <polygon points="84,34 92,16 72,28" fill="#0f766e" />
          {isOfferUnlocked || orderConfirmed ? (
            <>
              <path d="M44 62 Q49 55 54 62" stroke="#1e293b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <path d="M66 62 Q71 55 76 62" stroke="#1e293b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="49" cy="62" rx="4.2" ry="5.5" fill="#1e293b" />
              <ellipse cx="71" cy="62" rx="4.2" ry="5.5" fill="#1e293b" />
              <circle cx="47.5" cy="60" r="1.6" fill="#ffffff" />
              <circle cx="69.5" cy="60" r="1.6" fill="#ffffff" />
            </>
          )}
          <ellipse cx="41" cy="70" rx="4.5" ry="2.5" fill="#fda4af" opacity="0.75" />
          <ellipse cx="79" cy="70" rx="4.5" ry="2.5" fill="#fda4af" opacity="0.75" />
          {isOfferUnlocked || orderConfirmed ? (
            <path d="M53 74 Q60 83 67 74 Z" fill="#e11d48" />
          ) : (
            <path d="M54 75 Q60 80 66 75" stroke="#1e293b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          )}
          {isOfferUnlocked && (
            <>
              <text x="14" y="34" fontSize="14" fill="#f59e0b">✦</text>
              <text x="96" y="32" fontSize="14" fill="#10b981">✦</text>
            </>
          )}
        </svg>
      </div>
      <div className="mascot-bubble">
        <span className="mascot-name">Miko · Perk Guide</span>
        <p>{speechText}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [cart, setCart] = useState({ earbuds: 1 });
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [orderInfo, setOrderInfo] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [pulseCart, setPulseCart] = useState(false);

  const experiment = useExperiment("checkout_offer");
  const variantKey = experiment?.value ?? "control";
  const flagsmithRecommendedChoice = String(variantKey).toLowerCase().includes("free")
    ? "free_delivery"
    : "discount_9";

  useEffect(() => {
    setSelectedChoice(flagsmithRecommendedChoice);
  }, [flagsmithRecommendedChoice]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "All") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const subtotal = useMemo(() => {
    return PRODUCTS.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
  }, [cart]);

  const totalItems = useMemo(() => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  }, [cart]);

  const isOfferUnlocked = subtotal >= MIN_ORDER_FOR_OFFER;
  const activeChoice = selectedChoice ?? flagsmithRecommendedChoice;
  const savingsAmount = Math.round(subtotal * 0.09);

  const discountAmount = useMemo(() => {
    if (!isOfferUnlocked || activeChoice !== "discount_9") return 0;
    return savingsAmount;
  }, [isOfferUnlocked, activeChoice, savingsAmount]);

  const deliveryFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (isOfferUnlocked && activeChoice === "free_delivery") return 0;
    return BASE_DELIVERY_FEE;
  }, [subtotal, isOfferUnlocked, activeChoice]);

  const total = Math.max(0, subtotal - discountAmount + deliveryFee);
  const remainingForOffer = Math.max(0, MIN_ORDER_FOR_OFFER - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / MIN_ORDER_FOR_OFFER) * 100));

  function triggerCartBump() {
    setPulseCart(false);
    requestAnimationFrame(() => setPulseCart(true));
  }

  function updateQty(productId, delta) {
    setOrderInfo(null);
    triggerCartBump();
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

  const nearestBoostProduct = useMemo(() => {
    if (remainingForOffer <= 0) return null;
    const reachingGoal = PRODUCTS.filter((p) => p.price >= remainingForOffer);
    const pool = reachingGoal.length > 0 ? reachingGoal : PRODUCTS;
    return [...pool].sort((a, b) => Math.abs(a.price - remainingForOffer) - Math.abs(b.price - remainingForOffer))[0];
  }, [remainingForOffer]);

  function quickBoostTo500() {
    if (!nearestBoostProduct) return;
    setOrderInfo(null);
    triggerCartBump();
    setCart((prev) => ({
      ...prev,
      [nearestBoostProduct.id]: (prev[nearestBoostProduct.id] || 0) + 1,
    }));
  }

  function handleSelectOffer(choice) {
    if (!isOfferUnlocked) return;
    setOrderInfo(null);
    setSelectedChoice(choice);
  }

  async function handleCheckout() {
    if (subtotal === 0 || isCheckingOut) return;
    setIsCheckingOut(true);
    setStatusMessage("Syncing purchase_completed with Flagsmith...");

    const chosenLabel = !isOfferUnlocked
      ? "Standard Checkout (Below ₹500)"
      : activeChoice === "free_delivery"
      ? "Free Delivery (₹500+)"
      : "9% Off Order (₹500+)";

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
      <header className="topbar fade-up">
        <div>
          <span className="eyebrow">Flagsmith Experimentation Studio</span>
          <h1>OfferMart</h1>
          <p className="subtitle">
            Unlock Free Delivery or 9% Off once your cart reaches ₹500.
          </p>
        </div>

        <div className={`offer-pill-status ${isOfferUnlocked ? "is-unlocked" : ""}`}>
          <span className={`status-dot ${isOfferUnlocked ? "unlocked" : "locked"}`} />
          <div>
            <strong>
              {isOfferUnlocked
                ? "₹500+ Offer Unlocked"
                : `Add ₹${remainingForOffer} more for ₹500+ perks`}
            </strong>
            <small>Flagsmith variant: {variantKey}</small>
          </div>
        </div>
      </header>

      <section className="threshold-banner fade-up">
        <AnimeMascot
          subtotal={subtotal}
          remainingForOffer={remainingForOffer}
          isOfferUnlocked={isOfferUnlocked}
          activeChoice={activeChoice}
          orderConfirmed={Boolean(orderInfo)}
        />
        <div className="progress-wrap">
          <div className="progress-meta">
            <span>₹500 Perk Goal</span>
            <span>
              ₹{Math.min(subtotal, MIN_ORDER_FOR_OFFER)} / ₹{MIN_ORDER_FOR_OFFER} ({progressPct}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {!isOfferUnlocked && nearestBoostProduct && (
            <button type="button" className="btn-boost" onClick={quickBoostTo500}>
              + Add {nearestBoostProduct.name} (₹{nearestBoostProduct.price}) · Need ₹{remainingForOffer}
            </button>
          )}
        </div>
      </section>

      <main className="workspace-grid fade-up">
        <section className="catalog-panel">
          <div className="section-heading">
            <h2>Curated Gear</h2>
            <div className="filter-pills" role="tablist" aria-label="Filter products">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-btn ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="product-grid">
            {visibleProducts.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <article key={item.id} className="product-card">
                  <div className="product-media">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <span className="rating-badge">★ {item.rating}</span>
                  </div>
                  <div className="product-body">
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
                            aria-label={`Decrease ${item.name}`}
                          >
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Increase ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside
          className={`cart-panel ${pulseCart ? "cart-bump" : ""}`}
          onAnimationEnd={() => setPulseCart(false)}
        >
          <div className="cart-header-row">
            <h2>Your Cart</h2>
            <span className="cart-count-pill">{totalItems} items</span>
          </div>

          {Object.keys(cart).length === 0 ? (
            <p className="empty-cart">Your cart is empty. Add products to start.</p>
          ) : (
            <ul className="cart-items">
              {PRODUCTS.filter((p) => cart[p.id]).map((item) => (
                <li key={item.id} className="cart-item-row">
                  <img src={item.image} alt={item.name} className="cart-thumb" />
                  <div className="cart-item-meta">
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
              <span className={`badge ${isOfferUnlocked ? "active" : "muted"}`}>
                {isOfferUnlocked ? "Unlocked" : `₹${remainingForOffer} away`}
              </span>
            </div>

            <div className="offer-options">
              <button
                type="button"
                disabled={!isOfferUnlocked}
                className={`offer-choice-btn ${
                  isOfferUnlocked && activeChoice === "free_delivery" ? "selected" : ""
                }`}
                onClick={() => handleSelectOffer("free_delivery")}
              >
                <span className="choice-title">Free Delivery</span>
                <span className="choice-sub">Saves ₹{BASE_DELIVERY_FEE} shipping</span>
              </button>

              <button
                type="button"
                disabled={!isOfferUnlocked}
                className={`offer-choice-btn ${
                  isOfferUnlocked && activeChoice === "discount_9" ? "selected" : ""
                }`}
                onClick={() => handleSelectOffer("discount_9")}
              >
                <span className="choice-title">9% Off Order</span>
                <span className="choice-sub">
                  {isOfferUnlocked ? `Saves ₹${savingsAmount} (9%)` : "9% off subtotal"}
                </span>
              </button>
            </div>
          </div>

          <div className="summary-lines">
            <div>
              <span>Subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>
            <div>
              <span>9% Offer Discount</span>
              <strong>-₹{discountAmount}</strong>
            </div>
            <div>
              <span>Delivery Fee</span>
              <strong>{subtotal === 0 ? "₹0" : deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</strong>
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
            <div className="receipt-card pop-in">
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