import Link from "next/link";
import {
  Activity, ArrowRight, BadgeCheck, Check, Info, MapPin, Navigation, Phone, Pill, Search, ShieldCheck, Siren,
  Stethoscope, TriangleAlert, Video,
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
  const doctorFirst = result.routes[0]?.kind === "doctor";
  const otherRoutes = result.routes.filter((r) => r.kind !== "doctor");
  const common = result.causes.filter((c) => c.kind === "common");
  const check = result.causes.filter((c) => c.kind === "check");
  return (
    <>
      <div className="result-hero">
        <div className="eyebrow">Your result</div>
        <h1>{result.headline}</h1>
        <p style={{ fontSize: "0.92rem" }}>Based on your answers. A doctor can tell you for sure what is causing your pain.</p>
        <Link href="/doctor" className="btn white-brand">
          <Stethoscope size={18} /> Book a doctor
        </Link>
      </div>

      <div className="section-title"><h2>Possible causes</h2></div>
      <div className="card">
        <div className="banner info" style={{ marginTop: 0 }}>
          <Search size={20} />
          <div>These are <strong>common reasons</strong> for pain like yours. They are <strong>not a diagnosis</strong>. Only a doctor can tell you what is really causing it.</div>
        </div>
        <ol className="cause-list">
          {common.map((c, i) => (
            <li key={c.title}>
              <span className="cause-num">{i + 1}</span>
              <div><h3>{c.title}</h3><p>{c.detail}</p></div>
            </li>
          ))}
        </ol>
        {check.length > 0 && (
          <>
            <div className="cause-sub"><TriangleAlert size={16} /> Less common, but a doctor should rule out</div>
            <ol className="cause-list check">
              {check.map((c) => (
                <li key={c.title}>
                  <span className="cause-num"><TriangleAlert size={14} /></span>
                  <div><h3>{c.title}</h3><p>{c.detail}</p></div>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div className="doctor-card">
        <div className="route-head">
          <span className="icon-tile lilac-solid"><Stethoscope size={24} /></span>
          <div style={{ flex: 1 }}>
            <span className="tag lilac">{doctorFirst ? "Strongly recommended" : "Recommended"}</span>
            <h2 style={{ margin: "4px 0 0" }}>Why you should see a doctor</h2>
          </div>
        </div>
        <ul className="check-list" style={{ margin: "6px 0 16px" }}>
          {result.doctorReasons.map((t) => (
            <li key={t}><span className="dot lilac"><Check size={14} strokeWidth={3} /></span><span>{t}</span></li>
          ))}
        </ul>
        <div className="doctor-perks">
          <span><Video size={15} /> Video or phone</span>
          <span><BadgeCheck size={15} /> Licensed GPs</span>
          <span><ShieldCheck size={15} /> From home</span>
        </div>
        <Link href="/doctor" className="btn lilac-btn">
          Book a doctor consult <ArrowRight size={18} />
        </Link>
      </div>

      {otherRoutes.length > 0 && (
        <div className="section-title"><h2>{doctorFirst ? "Also helpful" : "Other options"}</h2></div>
      )}
      {otherRoutes.map((r) => {
        const ui = ROUTE_UI[r.kind];
        const Icon = ui.icon;
        return (
          <div className="route-card" key={r.kind}>
            <div className="route-head">
              <span className={`icon-tile ${ui.tone}`}><Icon size={22} /></span>
              <h3 style={{ margin: 0, flex: 1 }}>{r.title}</h3>
            </div>
            <p className="hint">{r.why}</p>
            <Link href={r.href} className="btn secondary">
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
