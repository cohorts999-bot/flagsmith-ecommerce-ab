import React, { useEffect, useState } from "react";
import flagsmith from "@flagsmith/flagsmith";
import { useExperiment } from "@flagsmith/flagsmith/react";

const PRODUCTS = [
  { id: "p1", name: "Wireless Earbuds", price: 349, tag: "Audio", emoji: "🎧" },
  { id: "p2", name: "Smart Fitness Band", price: 599, tag: "Wearables", emoji: "⌚" },
  { id: "p3", name: "USB-C Fast Charger 30W", price: 299, tag: "Accessories", emoji: "🔌" },
  { id: "p4", name: "Mechanical Keycap Set", price: 499, tag: "Desk Setup", emoji: "⌨️" }
];

const DELIVERY_FEE = 60;
const MIN_ORDER_AMOUNT = 500;

export default function App() {
  const [userId, setUserId] = useState("shopper_101");
  const [userInput, setUserInput] = useState("shopper_101");
  const [cart, setCart] = useState({ p1: 1 });
  const [orderConfirmed, setOrderConfirmed] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    let active = true;
    flagsmith.identify(userId).then(() => {
      if (active) {
        setOrderConfirmed(null);
        setStatusMessage(`Identified as ${userId}`);
      }
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const experiment = useExperiment("checkout_offer");
  const variantValue = String(experiment?.value ?? "control");
  const isFreeDelivery = variantValue.toLowerCase().includes("free delivery");
  const isDiscount50 = !isFreeDelivery;

  const subtotal = PRODUCTS.reduce(
    (sum, item) => sum + item.price * (cart[item.id] || 0),
    0
  );
  const qualifies = subtotal >= MIN_ORDER_AMOUNT;
  const discount = qualifies && isDiscount50 ? 50 : 0;
  const delivery = subtotal === 0 ? 0 : qualifies && isFreeDelivery ? 0 : DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + delivery);

  function addToCart(productId) {
    setOrderConfirmed(null);
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  }

  function updateQty(productId, delta) {
    setOrderConfirmed(null);
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[productId];
      else copy[productId] = nextQty;
      return copy;
    });
  }

  function handleUserSwitch(e) {
    e.preventDefault();
    const cleaned = userInput.trim();
    if (cleaned) setUserId(cleaned);
  }

  function handleRandomUser() {
    const id = `shopper_${Math.floor(100 + Math.random() * 900)}`;
    setUserInput(id);
    setUserId(id);
  }

  async function handleCompletePurchase() {
    if (subtotal === 0) return;
    await flagsmith.trackEvent("purchase_completed");
    if (typeof flagsmith.flushEvents === "function") {
      await flagsmith.flushEvents();
    }
    setOrderConfirmed({
      orderId: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      userId,
      variant: variantValue,
      subtotal,
      discount,
      delivery,
      total
    });
    setStatusMessage("Tracked purchase_completed and flushed events.");
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>OfferMart Checkout Lab</h1>
          <p className="muted">Flagsmith Experimentation A/B Test (₹500 Minimum Order)</p>
        </div>
        <form className="user-bar" onSubmit={handleUserSwitch}>
          <input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="User ID"
            aria-label="User ID"
          />
          <button type="submit">Identify</button>
          <button type="button" className="secondary" onClick={handleRandomUser}>
            New Shopper
          </button>
        </form>
      </header>

      <section className="offer-banner">
        <div>
          <span className="badge">Active Offer: {variantValue}</span>
          <h2>
            {isFreeDelivery
              ? "Free Delivery on Orders ₹500+"
              : "₹50 Off on Orders ₹500+"}
          </h2>
          <p>
            {qualifies
              ? "Offer unlocked on your cart (subtotal ₹500 or more)."
              : `Add ₹${MIN_ORDER_AMOUNT - subtotal} more to unlock this ₹500+ offer.`}
          </p>
        </div>
        <div className="meta-pill">User: {userId}</div>
      </section>

      <main className="grid">
        <section className="products">
          <h2>Products</h2>
          <div className="product-list">
            {PRODUCTS.map((p) => (
              <article className="card" key={p.id}>
                <div className="thumb">{p.emoji}</div>
                <span className="tag">{p.tag}</span>
                <h3>{p.name}</h3>
                <p className="price">₹{p.price}</p>
                <button onClick={() => addToCart(p.id)}>Add to Cart</button>
              </article>
            ))}
          </div>
        </section>

        <aside className="checkout card">
          <h2>Cart & Checkout</h2>
          {Object.keys(cart).length === 0 ? (
            <p className="muted">Your cart is empty.</p>
          ) : (
            <ul className="cart-items">
              {PRODUCTS.filter((p) => cart[p.id]).map((p) => (
                <li key={p.id}>
                  <span>
                    {p.name} × {cart[p.id]}
                  </span>
                  <div className="qty">
                    <button type="button" onClick={() => updateQty(p.id, -1)}>
                      -
                    </button>
                    <span>₹{p.price * cart[p.id]}</span>
                    <button type="button" onClick={() => updateQty(p.id, 1)}>
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="summary">
            <div>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div>
              <span>Offer Discount</span>
              <span>-₹{discount}</span>
            </div>
            <div>
              <span>Delivery Fee</span>
              <span>{delivery === 0 ? "FREE" : `₹${delivery}`}</span>
            </div>
            <div className="total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <button
            className="primary full"
            disabled={subtotal === 0}
            onClick={handleCompletePurchase}
          >
            Complete Purchase
          </button>

          {orderConfirmed && (
            <div className="confirmation">
              <strong>Order Confirmed ({orderConfirmed.orderId})</strong>
              <p>
                Shopper: {orderConfirmed.userId} | Variant: {orderConfirmed.variant}
              </p>
              <p>Paid: ₹{orderConfirmed.total} (Simulated — no real charge)</p>
            </div>
          )}

          {statusMessage && <p className="status">{statusMessage}</p>}
        </aside>
      </main>
    </div>
  );
}