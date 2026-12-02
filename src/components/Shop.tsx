"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalogue";

type Q = { id: string; text: string };
type Decision = {
  status: "blocked" | "created";
  blocked: { productId: string; reason: string }[];
  suggestDoctor: boolean;
  totalNaira: number;
  orderId?: string;
};

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default function Shop({ products, questions }: { products: Product[]; questions: Q[] }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [stage, setStage] = useState<"browse" | "safety" | "details" | "done">("browse");
  const [safety, setSafety] = useState<Record<string, boolean | undefined>>({});
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const total = lines.reduce((s, [id, q]) => s + (byId.get(id)?.priceNaira ?? 0) * q, 0);
  const anyYes = questions.some((q) => safety[q.id] === true);
  const allAnswered = questions.every((q) => typeof safety[q.id] === "boolean");
  const hasMedicine = lines.some(([id]) => byId.get(id)?.category !== "aid");

  function change(id: string, delta: number) {
    const p = byId.get(id)!;
    setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(p.maxPerOrder, (c[id] ?? 0) + delta)) }));
  }

  function removeBlockedMedicine() {
    setCart((c) => Object.fromEntries(Object.entries(c).filter(([id]) => byId.get(id)?.category === "aid")));
  }

  async function placeOrder() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          address,
          safety,
          lines: lines.map(([productId, quantity]) => ({ productId, quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setDecision(data);
      if (data.status === "created") setStage("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const doseNote = <div className="disclaimer"><strong>Follow the dose on the pack.</strong> Do not take more than it says.</div>;

  if (stage === "done" && decision?.orderId) {
    return (
      <>
        <h1>Order received</h1>
        <p>Your order reference is <strong>{decision.orderId.slice(0, 8).toUpperCase()}</strong>. Total {naira(decision.totalNaira)}.</p>
        <p className="hint">
          Payment by card, bank transfer or USSD (Paystack) will be added here. A licensed partner pharmacy will then
          confirm and deliver your order.
        </p>
        {doseNote}
        {decision.suggestDoctor && (
          <div className="card">
            <h3>You&apos;ve been buying pain relief for a while</h3>
            <p className="hint">If you need pain relief for more than 2 weeks, please talk to a doctor.</p>
            <Link className="btn" href="/doctor">Book a doctor</Link>
          </div>
        )}
        <Link className="btn secondary" href="/">Back to home</Link>
      </>
    );
  }

  if (stage === "safety") {
    return (
      <>
        <h1>A few safety questions</h1>
        <p className="hint">We must ask these before selling pain relief medicine.</p>
        {questions.map((q) => (
          <div className="card" key={q.id}>
            <p style={{ fontWeight: 600 }}>{q.text}</p>
            <div className="row">
              <button type="button" className="opt" aria-pressed={safety[q.id] === true} onClick={() => setSafety({ ...safety, [q.id]: true })}>Yes</button>
              <button type="button" className="opt" aria-pressed={safety[q.id] === false} onClick={() => setSafety({ ...safety, [q.id]: false })}>No</button>
            </div>
          </div>
        ))}
        {anyYes && hasMedicine && (
          <div className="error" role="alert">
            Because you answered &quot;yes&quot;, pain relief medicines are not safe to buy here without a doctor. You can
            still buy heat packs, cold packs and supports.
            <div className="row" style={{ marginTop: 10 }}>
              <Link className="btn danger" href="/doctor">Book a doctor</Link>
              <button type="button" className="btn secondary" onClick={removeBlockedMedicine}>Remove medicines</button>
            </div>
          </div>
        )}
        <div className="row">
          <button type="button" className="btn secondary" onClick={() => setStage("browse")}>Back</button>
          <button type="button" className="btn" disabled={!allAnswered || (anyYes && hasMedicine) || lines.length === 0} onClick={() => setStage("details")}>
            Continue
          </button>
        </div>
      </>
    );
  }

  if (stage === "details") {
    return (
      <>
        <h1>Delivery details</h1>
        <div className="card">
          {lines.map(([id, q]) => (
            <div key={id} className="product" style={{ marginBottom: 6 }}>
              <span>{q} × {byId.get(id)?.name}</span>
              <span className="price">{naira((byId.get(id)?.priceNaira ?? 0) * q)}</span>
            </div>
          ))}
          <div className="product" style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}>
            <strong>Total</strong><strong>{naira(total)}</strong>
          </div>
        </div>
        <label className="field">
          Phone number
          <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." />
        </label>
        <label className="field">
          Delivery address (Lagos only)
          <textarea rows={3} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        {doseNote}
        {error && <div className="error" role="alert">{error}</div>}
        {decision?.status === "blocked" && (
          <div className="error" role="alert">
            <strong>We couldn&apos;t place this order:</strong>
            <ul className="list-plain">
              {decision.blocked.map((b, i) => (
                <li key={i}>{byId.get(b.productId)?.name ?? "Order"}: {b.reason}</li>
              ))}
            </ul>
            {decision.suggestDoctor && <Link className="btn danger" href="/doctor" style={{ marginTop: 8 }}>Book a doctor</Link>}
          </div>
        )}
        <div className="row">
          <button type="button" className="btn secondary" onClick={() => setStage("safety")} disabled={busy}>Back</button>
          <button type="button" className="btn" onClick={placeOrder} disabled={busy || !phone || !address}>
            {busy ? "Checking…" : "Place order"}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Pain relief shop</h1>
      <p className="hint">
        Over-the-counter products only. Sold and delivered in Lagos by a licensed partner pharmacy.
      </p>
      {doseNote}
      {products.map((p) => (
        <div className="card" key={p.id}>
          <div className="product">
            <div>
              <h3>{p.name}</h3>
              <p className="hint" style={{ marginBottom: 4 }}>{p.description}</p>
              {p.warnings.map((w) => <p key={w} className="hint" style={{ fontSize: "0.85rem", marginBottom: 2 }}>⚠ {w}</p>)}
              <span className="price">{naira(p.priceNaira)}</span>
              <span className="hint" style={{ fontSize: "0.85rem" }}> · max {p.maxPerOrder} per order</span>
            </div>
            <div className="qty">
              <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => change(p.id, -1)}>−</button>
              <span aria-live="polite">{cart[p.id] ?? 0}</span>
              <button type="button" aria-label={`Add one ${p.name}`} onClick={() => change(p.id, 1)}>+</button>
            </div>
          </div>
        </div>
      ))}
      <div style={{ position: "sticky", bottom: 12 }}>
        <button type="button" className="btn big" disabled={lines.length === 0} onClick={() => setStage("safety")}>
          Checkout · {naira(total)}
        </button>
      </div>
    </>
  );
}
