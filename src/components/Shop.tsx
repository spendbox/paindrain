"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Bone, Check, Droplet, Droplets, Flame, Info, Minus, PersonStanding, Pill, Plus,
  ShieldCheck, ShoppingBag, Snowflake, Stethoscope, TriangleAlert, Truck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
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

const ART: Record<string, { icon: LucideIcon; tone: string }> = {
  "paracetamol-500": { icon: Pill, tone: "coral" },
  "ibuprofen-200": { icon: Pill, tone: "lilac" },
  "diclofenac-gel": { icon: Droplet, tone: "sky" },
  "menthol-balm": { icon: Droplets, tone: "" },
  "heat-pack": { icon: Flame, tone: "amber" },
  "cold-pack": { icon: Snowflake, tone: "sky" },
  "back-support": { icon: PersonStanding, tone: "" },
  "knee-support": { icon: Bone, tone: "lilac" },
};
const TONE_BG: Record<string, [string, string]> = {
  "": ["var(--brand-soft)", "var(--brand)"],
  coral: ["var(--coral-soft)", "var(--coral)"],
  lilac: ["var(--lilac-soft)", "var(--lilac)"],
  sky: ["var(--sky-soft)", "var(--sky)"],
  amber: ["var(--amber-soft)", "var(--amber)"],
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "medicine", label: "Tablets" },
  { id: "topical", label: "Gels & balms" },
  { id: "aid", label: "Heat, cold & supports" },
] as const;

function ProductArt({ id }: { id: string }) {
  const a = ART[id] ?? { icon: ShoppingBag, tone: "" };
  const [bg, fg] = TONE_BG[a.tone];
  const Icon = a.icon;
  return <div className="product-art" style={{ background: bg, color: fg }}><Icon size={32} /></div>;
}

export default function Shop({ products, questions }: { products: Product[]; questions: Q[] }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [stage, setStage] = useState<"browse" | "safety" | "details" | "done">("browse");
  const [safety, setSafety] = useState<Record<string, boolean | undefined>>({});
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const count = lines.reduce((s, [, q]) => s + q, 0);
  const total = lines.reduce((s, [id, q]) => s + (byId.get(id)?.priceNaira ?? 0) * q, 0);
  const anyYes = questions.some((q) => safety[q.id] === true);
  const allAnswered = questions.every((q) => typeof safety[q.id] === "boolean");
  const hasMedicine = lines.some(([id]) => byId.get(id)?.category !== "aid");
  // Bags with only heat packs and supports do not need the medicine safety questions to block anything.
  const blockedBySafety = anyYes && hasMedicine;

  function change(id: string, delta: number) {
    const p = byId.get(id)!;
    setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(p.maxPerOrder, (c[id] ?? 0) + delta)) }));
  }
  function removeMedicine() {
    setCart((c) => Object.fromEntries(Object.entries(c).filter(([id]) => byId.get(id)?.category === "aid")));
  }
  function goto(s: typeof stage) {
    setStage(s);
    setError("");
    window.scrollTo({ top: 0 });
  }

  async function placeOrder() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, address, safety, lines: lines.map(([productId, quantity]) => ({ productId, quantity })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setDecision(data);
      if (data.status === "created") goto("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const doseNote = (
    <div className="banner">
      <Info size={20} />
      <div><strong>Follow the dose on the pack.</strong> Never take more than it says.</div>
    </div>
  );

  const header = (title: string, back?: typeof stage) => (
    <div className="flow-head">
      {back && (
        <button type="button" className="icon-btn" aria-label="Back" onClick={() => goto(back)}><ArrowLeft size={20} /></button>
      )}
      <h1 className="q-title" style={{ margin: 0 }}>{title}</h1>
    </div>
  );

  if (stage === "done" && decision?.orderId) {
    return (
      <div className="center">
        <div className="success-mark"><Check size={36} strokeWidth={3} /></div>
        <h1>Order received</h1>
        <p className="muted">Reference <strong style={{ color: "var(--ink)" }}>{decision.orderId.slice(0, 8).toUpperCase()}</strong> · {naira(decision.totalNaira)}</p>
        <div className="card" style={{ textAlign: "left" }}>
          <ul className="check-list">
            <li><span className="dot"><Check size={14} strokeWidth={3} /></span><span>Pay by card, bank transfer or USSD (Paystack — coming soon).</span></li>
            <li><span className="dot"><BadgeCheck size={14} /></span><span>A licensed partner pharmacy checks and packs your order.</span></li>
            <li><span className="dot"><Truck size={14} /></span><span>Delivered to your address in Lagos.</span></li>
          </ul>
        </div>
        {doseNote}
        {decision.suggestDoctor && (
          <div className="card tint" style={{ textAlign: "left" }}>
            <h3>You&apos;ve been buying pain relief for a while</h3>
            <p className="hint">If you need pain relief for more than 2 weeks, please talk to a doctor.</p>
            <Link className="btn" href="/doctor"><Stethoscope size={18} /> Book a doctor</Link>
          </div>
        )}
        <Link className="btn secondary" href="/">Back to home</Link>
      </div>
    );
  }

  if (stage === "safety") {
    return (
      <div style={{ paddingBottom: 100 }}>
        {header("Safety check", "browse")}
        <p className="q-sub">We must ask these before selling pain relief medicine. Your answers are private.</p>
        <div className="card">
          {questions.map((q) => (
            <div className="safety-q" key={q.id}>
              <p>{q.text}</p>
              <div className="yn" role="group" aria-label={q.text}>
                <button type="button" className="yes" aria-pressed={safety[q.id] === true} onClick={() => setSafety({ ...safety, [q.id]: true })}>Yes</button>
                <button type="button" className="no" aria-pressed={safety[q.id] === false} onClick={() => setSafety({ ...safety, [q.id]: false })}>No</button>
              </div>
            </div>
          ))}
        </div>
        {blockedBySafety && (
          <div className="card" style={{ borderColor: "#f5c9c3", background: "var(--danger-soft)" }} role="alert">
            <h3 style={{ display: "flex", gap: 8, alignItems: "center", color: "#7d1a10" }}><TriangleAlert size={18} /> Medicines not available</h3>
            <p style={{ color: "#7d1a10", fontSize: "0.92rem" }}>
              Because you answered &ldquo;yes&rdquo;, pain relief medicines are not safe to buy here without a doctor. You can
              still buy heat packs, cold packs and supports.
            </p>
            <div className="stack">
              <Link className="btn danger" href="/doctor"><Stethoscope size={18} /> Book a doctor</Link>
              <button type="button" className="btn secondary" onClick={removeMedicine}>Remove medicines from my bag</button>
            </div>
          </div>
        )}
        <div className="bottom-bar"><div className="bottom-bar-inner">
          <button type="button" className="btn" disabled={!allAnswered || blockedBySafety || lines.length === 0} onClick={() => goto("details")}>
            Continue <ArrowRight size={20} />
          </button>
        </div></div>
      </div>
    );
  }

  if (stage === "details") {
    return (
      <div style={{ paddingBottom: 100 }}>
        {header("Delivery", "safety")}
        <div className="card">
          <h3>Your order</h3>
          {lines.map(([id, q]) => (
            <div key={id} className="summary-line">
              <span className="muted">{q} × {byId.get(id)?.name}</span>
              <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{naira((byId.get(id)?.priceNaira ?? 0) * q)}</span>
            </div>
          ))}
          <div className="summary-line summary-total"><span>Total</span><span>{naira(total)}</span></div>
        </div>
        <label className="field">
          Phone number
          <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." />
        </label>
        <label className="field">
          Delivery address <span className="muted" style={{ fontWeight: 500 }}>(Lagos only)</span>
          <textarea rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number, street, area" />
        </label>
        {doseNote}
        {error && <div className="error" role="alert"><TriangleAlert size={18} /> {error}</div>}
        {decision?.status === "blocked" && (
          <div className="card" style={{ background: "var(--danger-soft)", borderColor: "#f5c9c3" }} role="alert">
            <h3 style={{ color: "#7d1a10" }}>We couldn&apos;t place this order</h3>
            <ul className="check-list">
              {decision.blocked.map((b, i) => (
                <li key={i} style={{ color: "#7d1a10", fontSize: "0.92rem" }}>
                  <TriangleAlert size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                  <span><strong>{byId.get(b.productId)?.name ?? "Order"}:</strong> {b.reason}</span>
                </li>
              ))}
            </ul>
            {decision.suggestDoctor && <Link className="btn danger" href="/doctor" style={{ marginTop: 12 }}><Stethoscope size={18} /> Book a doctor</Link>}
          </div>
        )}
        <div className="bottom-bar"><div className="bottom-bar-inner">
          <button type="button" className="btn" onClick={placeOrder} disabled={busy || !phone || !address}>
            {busy ? "Checking…" : `Place order · ${naira(total)}`}
          </button>
        </div></div>
      </div>
    );
  }

  const shown = products.filter((p) => filter === "all" || p.category === filter);
  return (
    <div style={{ paddingBottom: count ? 100 : 0 }}>
      <h1>Pain relief</h1>
      <p className="q-sub" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <ShieldCheck size={18} color="var(--brand)" /> Over-the-counter only, from licensed partner pharmacies.
      </p>
      <div className="chip-row" role="group" aria-label="Filter products">
        {FILTERS.map((f) => (
          <button type="button" key={f.id} className="filter-chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>
      {shown.map((p) => {
        const q = cart[p.id] ?? 0;
        return (
          <div className="product-card" key={p.id}>
            <ProductArt id={p.id} />
            <div className="product-body">
              <h3>{p.name}</h3>
              <div className="desc">{p.description}</div>
              {p.warnings.slice(0, 1).map((w) => (
                <div key={w} className="warn-line"><TriangleAlert size={13} style={{ flexShrink: 0, marginTop: 2 }} /> {w}</div>
              ))}
              <div className="product-foot" style={{ marginTop: 8 }}>
                <span className="price">{naira(p.priceNaira)}</span>
                {q === 0 ? (
                  <button type="button" className="add-btn" aria-label={`Add one ${p.name}`} onClick={() => change(p.id, 1)}><Plus size={16} /> Add</button>
                ) : (
                  <span className="stepper">
                    <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => change(p.id, -1)}><Minus size={16} /></button>
                    <span aria-live="polite">{q}</span>
                    <button type="button" aria-label={`Add one ${p.name}`} onClick={() => change(p.id, 1)} disabled={q >= p.maxPerOrder}><Plus size={16} /></button>
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {doseNote}
      {count > 0 && (
        <div className="bottom-bar"><div className="bottom-bar-inner">
          <div className="cart-bar">
            <ShoppingBag size={22} />
            <div className="info">{count} item{count > 1 ? "s" : ""}<b>{naira(total)}</b></div>
            <button type="button" className="btn" onClick={() => goto("safety")}>Checkout <ArrowRight size={18} /></button>
          </div>
        </div></div>
      )}
    </div>
  );
}
