import Link from "next/link";
import {
  Activity, ArrowRight, Check, Info, MapPin, Navigation, Phone, Pill, ShieldCheck, Siren, Stethoscope, TriangleAlert,
} from "lucide-react";
import { EMERGENCY_NUMBERS, LAGOS_HOSPITALS, mapsSearchUrl } from "@/lib/hospitals";
import type { CheckResult, RouteKind } from "@/lib/types";

export function Disclaimer() {
  return (
    <div className="banner">
      <Info size={20} />
      <div>
        <strong>This is a guide, not a diagnosis.</strong> Only a health professional who examines you can tell you
        what is causing your pain. If you feel worse, get medical help.
      </div>
    </div>
  );
}

export function UrgentView({ reasons }: { reasons: string[] }) {
  return (
    <>
      <div className="urgent" role="alert">
        <span className="urgent-icon"><Siren size={28} /></span>
        <h1>Go to a hospital now</h1>
        <p style={{ opacity: 0.92 }}>Your answers include a warning sign that needs a doctor straight away.</p>
        <div className="reasons">
          {reasons.map((r) => (
            <div key={r}><TriangleAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} /> {r}</div>
          ))}
        </div>
        <div className="stack">
          {EMERGENCY_NUMBERS.map((n) => (
            <a key={n.number} href={`tel:${n.number}`} className="btn white">
              <Phone size={20} /> Call {n.number} · {n.label}
            </a>
          ))}
        </div>
      </div>

      <a className="btn secondary" href={mapsSearchUrl("hospital emergency near me")} target="_blank" rel="noreferrer">
        <Navigation size={18} /> Find hospitals near me
      </a>

      <div className="section-title"><h2>Emergency care in Lagos</h2></div>
      <div className="list-card">
        {LAGOS_HOSPITALS.map((h) => (
          <a key={h.name} className="list-row" href={mapsSearchUrl(`${h.name} ${h.area} Lagos`)} target="_blank" rel="noreferrer">
            <span className="icon-tile sm coral"><MapPin size={18} /></span>
            <span className="grow">
              <span className="title" style={{ display: "block", fontSize: "0.95rem" }}>{h.name}</span>
              <span className="sub" style={{ display: "block" }}>{h.area}</span>
            </span>
            <Navigation className="chev" size={18} />
          </a>
        ))}
      </div>
      <div className="banner danger">
        <TriangleAlert size={20} />
        <div>Do not wait for an online consult. Do not drive yourself if you feel faint or confused.</div>
      </div>
      <Disclaimer />
    </>
  );
}

const ROUTE_UI: Record<RouteKind, { icon: typeof Pill; tone: string; cta: string }> = {
  doctor: { icon: Stethoscope, tone: "lilac", cta: "Book a doctor" },
  physio: { icon: Activity, tone: "", cta: "Find a physio" },
  otc: { icon: Pill, tone: "coral", cta: "Go to pain relief shop" },
};

export function OkView({ result }: { result: Extract<CheckResult, { status: "ok" }> }) {
  return (
    <>
      <div className="result-hero">
        <div className="eyebrow">Your result</div>
        <h1>{result.headline}</h1>
        <p style={{ margin: 0, fontSize: "0.92rem" }}>Based on your answers. Here are your best next steps.</p>
      </div>

      {result.routes.map((r, i) => {
        const ui = ROUTE_UI[r.kind];
        const Icon = ui.icon;
        return (
          <div className={`route-card${i === 0 ? " best" : ""}`} key={r.kind}>
            <div className="route-head">
              <span className={`icon-tile ${ui.tone}`}><Icon size={22} /></span>
              <div style={{ flex: 1 }}>
                {i === 0 && <span className="tag" style={{ marginBottom: 4 }}><Check size={12} strokeWidth={3} /> Best first step</span>}
                <h3 style={{ margin: 0 }}>{r.title}</h3>
              </div>
            </div>
            <p className="hint">{r.why}</p>
            <Link href={r.href} className={`btn${i === 0 ? "" : " secondary"}`}>
              {ui.cta} <ArrowRight size={18} />
            </Link>
          </div>
        );
      })}

      <div className="section-title"><h2>Things you can do now</h2></div>
      <div className="card">
        <ul className="check-list">
          {result.selfCare.map((t) => (
            <li key={t}><span className="dot"><Check size={14} strokeWidth={3} /></span><span>{t}</span></li>
          ))}
        </ul>
      </div>

      {result.notes.length > 0 && (
        <div className="card tint">
          <h3 style={{ display: "flex", gap: 8, alignItems: "center" }}><ShieldCheck size={18} /> Good to know</h3>
          <ul className="check-list">
            {result.notes.map((t) => (
              <li key={t}><span className="dot"><Info size={14} /></span><span className="hint" style={{ color: "var(--text)" }}>{t}</span></li>
            ))}
          </ul>
        </div>
      )}

      <Disclaimer />
      <div className="banner danger">
        <TriangleAlert size={20} />
        <div>
          <strong>Get help straight away</strong> if you develop chest pain, a sudden severe headache, weakness on one
          side, loss of bladder or bowel control, or high fever with a stiff neck. Call <a href="tel:112">112</a>.
        </div>
      </div>
    </>
  );
}
