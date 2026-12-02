"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Building2, Check, Clock, House, Info, MapPin, Phone, Stethoscope, TriangleAlert, Video,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MODE_LABEL, type Physio, type VisitMode } from "@/lib/physios";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const MODE_ICON: Record<VisitMode, LucideIcon> = { clinic: Building2, home: House, video: Video };
const initials = (name: string) => name.split(" ").filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();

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
      <div className="center">
        <div className="success-mark"><Check size={36} strokeWidth={3} /></div>
        <h1>Request sent</h1>
        <p className="muted">Reference <strong style={{ color: "var(--ink)" }}>{bookingId.slice(0, 8).toUpperCase()}</strong></p>
        <div className="card" style={{ textAlign: "left" }}>
          <ul className="check-list">
            <li><span className="dot"><Clock size={14} /></span><span>{type === "physio" ? chosen?.name : "A doctor"} will confirm by SMS or WhatsApp, usually within 2 hours.</span></li>
            <li><span className="dot"><Phone size={14} /></span><span>We&apos;ll contact you on {phone}.</span></li>
          </ul>
        </div>
        <div className="banner danger" style={{ textAlign: "left" }}>
          <TriangleAlert size={20} />
          <div>If your pain suddenly gets much worse, or you notice a warning sign, go to a hospital or call 112.</div>
        </div>
        <Link className="btn secondary" href="/">Back to home</Link>
      </div>
    );
  }

  const form = (
    <>
      <label className="field">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
      </label>
      <label className="field">
        Phone number
        <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="080..." autoComplete="tel" />
      </label>
      <label className="field">
        Preferred day and time
        <input value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} placeholder="e.g. Saturday morning" maxLength={60} />
      </label>
      {mode === "home" && (
        <label className="field">
          Address for the home visit
          <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} placeholder="House number, street, area" />
        </label>
      )}
      <label className="field">
        Anything else? <span className="muted" style={{ fontWeight: 500 }}>(optional)</span>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder={type === "physio" ? "e.g. booking for my mother, she is 70" : "What would you like to talk about?"} />
      </label>
      {error && <div className="error" role="alert"><TriangleAlert size={18} /> {error}</div>}
      <div className="bottom-bar"><div className="bottom-bar-inner">
        <button type="button" className="btn" onClick={submit} disabled={busy || !name || !phone || !mode}>
          {busy ? "Sending…" : "Request booking"} {!busy && <ArrowRight size={20} />}
        </button>
      </div></div>
    </>
  );

  if (type === "doctor") {
    return (
      <div style={{ paddingBottom: 100 }}>
        <span className="icon-tile lilac" style={{ marginBottom: 12 }}><Stethoscope size={22} /></span>
        <h1>Talk to a doctor</h1>
        <p className="q-sub">A GP calls you by video or phone. Leave your details and we&apos;ll arrange it.</p>
        <span className="badge-demo"><Info size={14} /> Consults launch soon — requests are collected now</span>
        <div className="field-label">How would you like to talk?</div>
        <div className="options two">
          {([["video", "Video call", Video], ["phone", "Phone call", Phone]] as const).map(([m, label, Icon]) => (
            <button type="button" key={m} className="opt" aria-pressed={mode === m} onClick={() => setMode(m)}>
              <span className="opt-icon"><Icon size={20} /></span><span className="opt-text">{label}</span>
            </button>
          ))}
        </div>
        {form}
      </div>
    );
  }

  if (chosen) {
    return (
      <div style={{ paddingBottom: 100 }}>
        <div className="flow-head">
          <button type="button" className="icon-btn" aria-label="Back to all physios" onClick={() => { setChosen(null); setMode(""); }}>
            <ArrowLeft size={20} />
          </button>
          <span className="muted" style={{ fontWeight: 600 }}>All physiotherapists</span>
        </div>
        <div className="provider">
          <div className="provider-top" style={{ marginBottom: 0 }}>
            <span className="avatar">{initials(chosen.name)}</span>
            <div>
              <h3 style={{ marginBottom: 2 }}>{chosen.name}</h3>
              <div className="provider-meta">
                <span><MapPin size={14} /> {chosen.area}</span>
                {chosen.verified && <span style={{ color: "var(--brand)" }}><BadgeCheck size={14} /> Licence checked</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="field-label">Type of visit</div>
        <div className="options">
          {chosen.modes.map((m) => {
            const Icon = MODE_ICON[m];
            return (
              <button type="button" key={m} className="opt" aria-pressed={mode === m} onClick={() => setMode(m)}>
                <span className="opt-icon"><Icon size={20} /></span>
                <span className="opt-text">{MODE_LABEL[m]}</span>
                <span style={{ fontWeight: 800 }}>{naira(chosen.feeNaira[m] ?? 0)}</span>
              </button>
            );
          })}
        </div>
        {form}
      </div>
    );
  }

  const shown = physios.filter((p) => filter === "all" || p.modes.includes(filter));
  return (
    <>
      <h1>Physiotherapy</h1>
      <p className="q-sub">Licensed physiotherapists in Lagos. At a clinic, at home or by video.</p>
      <span className="badge-demo"><Info size={14} /> Sample providers — real physios are added after licence checks</span>
      <div className="chip-row" role="group" aria-label="Filter by visit type">
        {(["all", "clinic", "home", "video"] as const).map((m) => {
          const Icon = m === "all" ? null : MODE_ICON[m];
          return (
            <button type="button" key={m} className="filter-chip" aria-pressed={filter === m} onClick={() => setFilter(m)}>
              {Icon && <Icon size={15} />} {m === "all" ? "All" : MODE_LABEL[m]}
            </button>
          );
        })}
      </div>
      {shown.map((p) => (
        <div className="provider" key={p.id}>
          <div className="provider-top">
            <span className="avatar">{initials(p.name)}</span>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ marginBottom: 2 }}>{p.name}</h3>
              <div className="provider-meta">
                <span><MapPin size={14} /> {p.area}</span>
                {p.verified && <span style={{ color: "var(--brand)" }}><BadgeCheck size={14} /> Licence checked</span>}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {p.focus.map((f) => <span className="tag" key={f}>{f}</span>)}
          </div>
          <div className="mode-grid">
            {(["clinic", "home", "video"] as const).map((m) => {
              const Icon = MODE_ICON[m];
              const fee = p.feeNaira[m];
              const on = p.modes.includes(m) && fee !== null;
              return (
                <div key={m} className={`mode${on ? "" : " off"}`}>
                  <Icon size={18} />
                  <div>{MODE_LABEL[m].split(" ")[0]}</div>
                  <b>{on ? naira(fee!) : "—"}</b>
                </div>
              );
            })}
          </div>
          <button type="button" className="btn sm" onClick={() => { setChosen(p); window.scrollTo({ top: 0 }); }}>
            Book appointment <ArrowRight size={18} />
          </button>
        </div>
      ))}
    </>
  );
}
