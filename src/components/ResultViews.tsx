import Link from "next/link";
import { EMERGENCY_NUMBERS, LAGOS_HOSPITALS, mapsSearchUrl } from "@/lib/hospitals";
import type { CheckResult } from "@/lib/types";

export function Disclaimer() {
  return (
    <div className="disclaimer">
      <strong>This is a guide, not a diagnosis.</strong> Only a doctor or other health professional who examines you
      can tell you what is causing your pain. If you feel worse, get medical help.
    </div>
  );
}

export function UrgentView({ reasons }: { reasons: string[] }) {
  return (
    <>
      <div className="urgent" role="alert">
        <h1>Go to a hospital now</h1>
        <p>Your answers include a warning sign that needs to be seen by a doctor straight away:</p>
        <ul>
          {reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
          {EMERGENCY_NUMBERS.map((n) => (
            <a key={n.number} href={`tel:${n.number}`} className="btn call-btn">
              Call {n.number} – {n.label}
            </a>
          ))}
        </div>
      </div>

      <a className="btn secondary" href={mapsSearchUrl("hospital emergency near me")} target="_blank" rel="noreferrer">
        Show hospitals near me (map)
      </a>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Public hospitals in Lagos with emergency care</h3>
        <ul className="list-plain">
          {LAGOS_HOSPITALS.map((h) => (
            <li key={h.name}>
              <a href={mapsSearchUrl(`${h.name} ${h.area} Lagos`)} target="_blank" rel="noreferrer">{h.name}</a>
              <span className="hint"> – {h.area}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="hint">Do not wait for an online consult. Do not drive yourself if you feel faint or confused.</p>
      <Disclaimer />
    </>
  );
}

export function OkView({ result }: { result: Extract<CheckResult, { status: "ok" }> }) {
  return (
    <>
      <h1>{result.headline}</h1>
      <Disclaimer />
      <h2 style={{ marginTop: 18 }}>Your options</h2>
      {result.routes.map((r, i) => (
        <div className="card route" key={r.kind}>
          {i === 0 && <span className="tag">Best first step</span>}
          <h3>{r.title}</h3>
          <p className="hint">{r.why}</p>
          <Link href={r.href} className={`btn${i === 0 ? "" : " secondary"}`}>
            {r.kind === "otc" ? "Go to pain relief shop" : r.kind === "physio" ? "Find a physio" : "Book a doctor"}
          </Link>
        </div>
      ))}

      <div className="card">
        <h3>Things you can do now</h3>
        <ul className="list-plain">
          {result.selfCare.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      {result.notes.length > 0 && (
        <div className="card">
          <h3>Good to know</h3>
          <ul className="list-plain">
            {result.notes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="disclaimer">
        <strong>Get help straight away</strong> if you develop chest pain, a sudden severe headache, weakness on one
        side, loss of bladder or bowel control, high fever with a stiff neck, or the pain becomes unbearable. Call{" "}
        <a href="tel:112">112</a>.
      </div>
    </>
  );
}
