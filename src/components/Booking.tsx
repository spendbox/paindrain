"use client";

import Link from "next/link";
import { useState } from "react";
import { MODE_LABEL, type Physio, type VisitMode } from "@/lib/physios";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default function Booking({ type, physios }: { type: "physio" | "doctor"; physios: Physio[] }) {
  const [filter, setFilter] = useState<VisitMode | "all">("all");
  const [chosen, setChosen] = useState<Physio | null>(null);
  const [mode, setMode] = useState<string>(type === "doctor" ? "video" : "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bookingId, setBookingId] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, providerId: chosen?.id, mode, name, phone, preferredTime, address, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setBookingId(data.bookingId);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (bookingId) {
    return (
      <>
        <h1>Request sent</h1>
        <p>
          Reference <strong>{bookingId.slice(0, 8).toUpperCase()}</strong>.{" "}
          {type === "physio" ? chosen?.name : "A doctor"} will confirm by SMS or WhatsApp, usually within 2 hours.
        </p>
        <div className="disclaimer">If your pain suddenly gets much worse, or you notice any warning sign, go to a hospital or call 112.</div>
        <Link className="btn secondary" href="/">Back to home</Link>
      </>
    );
  }

  const form = (
    <>
      <label className="field">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      </label>
      <label className="field">
        Phone number
        <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." />
      </label>
      <label className="field">
        Preferred day and time
        <input value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} placeholder="e.g. Saturday morning" maxLength={60} />
      </label>
      {mode === "home" && (
        <label className="field">
          Address for the home visit
          <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} />
        </label>
      )}
      <label className="field">
        Anything else? (optional)
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder={type === "physio" ? "e.g. booking for my mother, she is 70" : ""} />
      </label>
      {error && <div className="error" role="alert">{error}</div>}
      <button type="button" className="btn" onClick={submit} disabled={busy || !name || !phone || !mode}>
        {busy ? "Sending…" : "Request booking"}
      </button>
    </>
  );

  if (type === "doctor") {
    return (
      <>
        <h1>Talk to a doctor</h1>
        <p className="hint">A GP calls you by video or phone. Leave your details and we&apos;ll arrange it.</p>
        <span className="badge-demo">Doctor consults launch in Month 2 – requests are collected now</span>
        <div className="options two">
          {["video", "phone"].map((m) => (
            <button type="button" key={m} className="opt" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m === "video" ? "Video call" : "Phone call"}
            </button>
          ))}
        </div>
        {form}
      </>
    );
  }

  if (chosen) {
    return (
      <>
        <button type="button" className="btn ghost" style={{ width: "auto", padding: 0 }} onClick={() => { setChosen(null); setMode(""); }}>
          ← All physios
        </button>
        <h1>Book {chosen.name}</h1>
        <p className="hint">{chosen.area} · {chosen.focus.join(", ")}</p>
        <p style={{ fontWeight: 600, marginBottom: 0 }}>Type of visit</p>
        <div className="options">
          {chosen.modes.map((m) => (
            <button type="button" key={m} className="opt" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {MODE_LABEL[m]} – {naira(chosen.feeNaira[m] ?? 0)}
            </button>
          ))}
        </div>
        {form}
      </>
    );
  }

  const shown = physios.filter((p) => filter === "all" || p.modes.includes(filter));
  return (
    <>
      <h1>Physiotherapy</h1>
      <p className="hint">Licensed physiotherapists in Lagos. Clinic, home visit or video.</p>
      <span className="badge-demo">Sample providers – real physios will be added after licence checks</span>
      <div className="seg" role="group" aria-label="Filter by visit type" style={{ display: "flex", flexWrap: "wrap" }}>
        {(["all", "clinic", "home", "video"] as const).map((m) => (
          <button type="button" key={m} aria-pressed={filter === m} onClick={() => setFilter(m)}>
            {m === "all" ? "All" : MODE_LABEL[m].split(" ")[0]}
          </button>
        ))}
      </div>
      {shown.map((p) => (
        <div className="card" key={p.id}>
          <h3>{p.name} {p.verified && <span className="tag">Licence checked</span>}</h3>
          <p className="hint" style={{ marginBottom: 4 }}>{p.area} · {p.focus.join(", ")}</p>
          <p className="hint">
            {p.modes.map((m) => `${MODE_LABEL[m]} ${naira(p.feeNaira[m] ?? 0)}`).join(" · ")}
          </p>
          <button type="button" className="btn secondary" onClick={() => setChosen(p)}>Choose</button>
        </div>
      ))}
    </>
  );
}
