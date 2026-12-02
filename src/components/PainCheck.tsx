"use client";

import { useState } from "react";
import {
  ArrowLeft, ArrowRight, Bed, Briefcase, Car, Check, CircleHelp, Dumbbell, Droplet, Flame, Footprints,
  HeartPulse, Lock, Moon, Pill, Snowflake, Sunrise, Syringe, TriangleAlert, Activity, Zap, Waves, Hand, Wind,
  Hospital, Flower2, PersonStanding, Bandage, ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BodyMap from "./BodyMap";
import { OkView, UrgentView } from "./ResultViews";
import { DANGER_SIGN_TEXT } from "@/lib/danger";
import type { CheckResult, DangerSign } from "@/lib/types";

type Answers = {
  consent: boolean;
  areas: string[];
  score: number | null;
  painTypes: string[];
  duration: string;
  trend: string;
  worseWhen: string[];
  helps: string[];
  drugsTried: string;
  cause: string;
  age: string;
  sex: string;
  pregnant: string;
  city: string;
  job: string;
  conditions: string[];
  dangerSigns: DangerSign[] | null; // null = not answered yet
};

const START: Answers = {
  consent: false, areas: [], score: null, painTypes: [], duration: "", trend: "", worseWhen: [], helps: [],
  drugsTried: "", cause: "", age: "", sex: "", pregnant: "", city: "Lagos", job: "", conditions: [], dangerSigns: null,
};

type Item = [id: string, label: string, icon?: LucideIcon, sub?: string];

const PAIN_TYPES: Item[] = [
  ["sharp", "Sharp / stabbing", Zap], ["burning", "Burning", Flame], ["throbbing", "Throbbing", HeartPulse],
  ["aching", "Aching / dull", Waves], ["tingling", "Tingling / pins and needles", Hand], ["numb", "Numb", Wind],
];
const DURATIONS: Item[] = [["lt_1w", "Less than a week"], ["1_4w", "1 – 4 weeks"], ["1_3m", "1 – 3 months"], ["gt_3m", "More than 3 months"]];
const TRENDS: Item[] = [["better", "Better"], ["same", "Same"], ["worse", "Worse"]];
const WORSE: Item[] = [
  ["morning", "In the morning", Sunrise], ["night", "At night", Moon], ["after_work", "After work", Briefcase],
  ["moving", "When moving", Footprints], ["resting", "When resting", Bed], ["period", "During my period", Flower2],
];
const HELPS: Item[] = [["rest", "Rest", Bed], ["movement", "Movement", Footprints], ["heat", "Heat", Flame], ["cold", "Cold", Snowflake], ["drugs", "Medicines", Pill]];
const CAUSES: Item[] = [
  ["fall", "A fall", PersonStanding], ["lifting", "Lifting something", Dumbbell], ["sitting_long", "Sitting or driving for long", Car],
  ["sport", "Sport or exercise", Activity], ["sickle_cell_crisis", "Sickle cell crisis", Droplet], ["surgery", "After surgery", Syringe],
  ["accident", "An accident", Bandage], ["dont_know", "I don't know", CircleHelp],
];
const CONDITIONS: Item[] = [
  ["diabetes", "Diabetes"], ["high_bp", "High blood pressure"], ["sickle_cell", "Sickle cell"], ["ulcer", "Stomach ulcer"],
  ["kidney", "Kidney disease"], ["liver", "Liver disease"], ["asthma", "Asthma"],
];

function toggleIn<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Option({ on, onClick, icon: Icon, label, sub, round, danger, compact }: {
  on: boolean; onClick: () => void; icon?: LucideIcon; label: string; sub?: string; round?: boolean; danger?: boolean; compact?: boolean;
}) {
  return (
    <button type="button" className={`opt${danger ? " danger-opt" : ""}${compact ? " compact" : ""}`} aria-pressed={on} onClick={onClick}>
      {Icon && <span className="opt-icon"><Icon size={20} /></span>}
      <span className="opt-text">{label}{sub && <small>{sub}</small>}</span>
      {!compact && <span className={`tick${round ? " round" : ""}`}><Check size={15} strokeWidth={3} /></span>}
    </button>
  );
}

function Multi({ items, value, onChange }: { items: Item[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="options">
      {items.map(([id, label, icon, sub]) => (
        <Option key={id} on={value.includes(id)} onClick={() => onChange(toggleIn(value, id))} icon={icon} label={label} sub={sub} />
      ))}
    </div>
  );
}

function Single({ items, value, onChange, cols }: { items: Item[]; value: string; onChange: (v: string) => void; cols?: number }) {
  return (
    <div className="options" style={cols ? { gridTemplateColumns: `repeat(${cols}, 1fr)` } : undefined}>
      {items.map(([id, label, icon, sub]) => (
        <Option key={id} on={value === id} onClick={() => onChange(id)} icon={icon} label={label} sub={sub} round compact={!!cols} />
      ))}
    </div>
  );
}

const SCALE_WORDS = ["No pain", "Very mild", "Mild", "Mild", "Moderate", "Moderate", "Quite bad", "Severe", "Very severe", "Very severe", "Worst possible"];
const scaleColor = (n: number) => ["#3fb37f", "#5dbb6c", "#86c450", "#a8cf45", "#d3c93f", "#f2c13d", "#f2a53d", "#f2873d", "#ea6534", "#e44c2f", "#e0392b"][n];

function PainFace({ n }: { n: number }) {
  const c = scaleColor(n);
  const mouth = 8 - n * 1.6; // smile -> frown
  return (
    <svg viewBox="0 0 100 100" className="scale-face" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={c} fillOpacity={0.16} />
      <circle cx="50" cy="50" r="36" fill={c} />
      <ellipse cx="38" cy="44" rx="4" ry={n >= 8 ? 2 : 4.5} fill="#1d2a24" />
      <ellipse cx="62" cy="44" rx="4" ry={n >= 8 ? 2 : 4.5} fill="#1d2a24" />
      {n >= 6 && <path d="M31 34 L42 38 M69 34 L58 38" stroke="#1d2a24" strokeWidth="3" strokeLinecap="round" />}
      <path d={`M36 64 Q50 ${64 + mouth} 64 64`} fill="none" stroke="#1d2a24" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

const STEP_COUNT = 11;

export default function PainCheck() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(START);
  const [saveAnswers, setSaveAnswers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => ({ ...prev, [k]: v }));

  async function send(stage: "danger" | "full") {
    setBusy(true);
    setError("");
    try {
      const payload = { ...a, age: Number(a.age), dangerSigns: a.dangerSigns ?? undefined };
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, answers: payload, saveAnswers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      if (data.status === "continue") setStep((s) => s + 1);
      else setResult(data as CheckResult);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return result.status === "urgent" ? <UrgentView reasons={result.reasons} /> : <OkView result={result} />;
  }

  const ageNum = Number(a.age);
  const canNext: boolean[] = [
    a.consent,
    a.areas.length > 0,
    a.dangerSigns !== null,
    a.score !== null,
    a.painTypes.length > 0,
    a.duration !== "" && a.trend !== "",
    true,
    true,
    a.cause !== "",
    Number.isInteger(ageNum) && ageNum >= 1 && ageNum <= 120 && a.sex !== "" && (a.sex !== "female" || a.pregnant !== ""),
    true,
  ];

  function go(to: number) {
    setError("");
    setStep(to);
    window.scrollTo({ top: 0 });
  }

  function next() {
    if (step === 2) return send("danger"); // early danger check on the server
    if (step === STEP_COUNT - 1) return send("full");
    go(step + 1);
  }

  const optionalStep = step === 6 || step === 7 || step === 10;
  const nextLabel = busy ? "Checking…" : step === STEP_COUNT - 1 ? "See my result" : step === 0 ? "Let's start" : optionalStep && !hasAnswer(step, a) ? "Skip" : "Continue";
  const score = a.score ?? 0;

  return (
    <div>
      <div className="flow-head">
        <button type="button" className="icon-btn" aria-label="Back" onClick={() => go(step - 1)} disabled={step === 0 || busy}>
          <ArrowLeft size={20} />
        </button>
        <div className="flow-progress">
          <div className="label"><span>Pain check</span><span>{step + 1} of {STEP_COUNT}</span></div>
          <div className="progress" aria-hidden="true"><div style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }} /></div>
        </div>
      </div>

      <div className="flow-body" key={step}>
        {step === 0 && (
          <>
            <h1 className="q-title">Before we start</h1>
            <p className="q-sub">We&apos;ll ask about your pain and your health so we can point you to the right help. It takes about 2 minutes.</p>
            <div className="banner info">
              <ShieldCheck size={20} />
              <div>This is a guide, not a diagnosis. <strong>In an emergency, call 112 now.</strong></div>
            </div>
            <div className="options">
              <Option on={a.consent} onClick={() => set("consent", !a.consent)} label="I agree that Synapse can use my answers to guide me to care" sub="Required" />
              <Option on={saveAnswers} onClick={() => setSaveAnswers(!saveAnswers)} label="Keep my answers so I can see them later" sub="Optional" />
            </div>
            <p className="hint" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Lock size={15} /> Your health information is private and never shared without your permission.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="q-title">Where does it hurt?</h1>
            <p className="q-sub">Choose your body type, then tap every place that hurts.</p>
            <BodyMap
              value={a.areas}
              onChange={(v) => set("areas", v)}
              sex={a.sex === "female" || a.sex === "male" ? a.sex : ""}
              onSexChange={(v) => set("sex", v)}
            />
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="q-title">Do you have any of these right now?</h1>
            <p className="q-sub">Tick all that apply. If none, choose &ldquo;None of these&rdquo;.</p>
            <div className="options">
              {(Object.keys(DANGER_SIGN_TEXT) as DangerSign[]).map((id) => (
                <Option key={id} danger on={a.dangerSigns?.includes(id) ?? false}
                  onClick={() => set("dangerSigns", toggleIn(a.dangerSigns ?? [], id))} label={DANGER_SIGN_TEXT[id]} />
              ))}
              <Option round on={a.dangerSigns !== null && a.dangerSigns.length === 0} onClick={() => set("dangerSigns", [])}
                label="None of these" />
            </div>
            {a.dangerSigns && a.dangerSigns.length > 0 && (
              <div className="banner danger"><TriangleAlert size={20} /><div>Tap <strong>Continue</strong> to see where to get help now.</div></div>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="q-title">How bad is the pain right now?</h1>
            <p className="q-sub">Slide to choose. 0 is no pain, 10 is the worst pain you can imagine.</p>
            <div className="scale-card">
              <PainFace n={score} />
              <div className="scale-num">{a.score ?? "–"}<small> / 10</small></div>
              <div className="scale-word" style={{ color: a.score === null ? "var(--faint)" : scaleColor(score) }}>
                {a.score === null ? "Move the slider" : SCALE_WORDS[score]}
              </div>
              <input
                type="range" min={0} max={10} step={1} className="scale-range" aria-label="Pain score from 0 to 10"
                value={score} onChange={(e) => set("score", Number(e.target.value))} onClick={() => { if (a.score === null) set("score", score); }}
              />
              <div className="scale-ticks">{Array.from({ length: 11 }, (_, i) => <span key={i}>{i}</span>)}</div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="q-title">What does it feel like?</h1>
            <p className="q-sub">Choose all that fit.</p>
            <Multi items={PAIN_TYPES} value={a.painTypes} onChange={(v) => set("painTypes", v)} />
          </>
        )}

        {step === 5 && (
          <>
            <h1 className="q-title">How long have you had it?</h1>
            <p className="q-sub">Your best guess is fine.</p>
            <Single items={DURATIONS} value={a.duration} onChange={(v) => set("duration", v)} />
            <div className="field-label">Is it getting…</div>
            <Single items={TRENDS} value={a.trend} onChange={(v) => set("trend", v)} cols={3} />
          </>
        )}

        {step === 6 && (
          <>
            <h1 className="q-title">When is it worse?</h1>
            <p className="q-sub">Choose all that fit, or skip.</p>
            <Multi items={WORSE} value={a.worseWhen} onChange={(v) => set("worseWhen", v)} />
          </>
        )}

        {step === 7 && (
          <>
            <h1 className="q-title">What helps?</h1>
            <p className="q-sub">Choose all that fit, or skip.</p>
            <Multi items={HELPS} value={a.helps} onChange={(v) => set("helps", v)} />
            <label className="field">
              Medicines you have already tried
              <input value={a.drugsTried} onChange={(e) => set("drugsTried", e.target.value)} placeholder="e.g. paracetamol, a balm" maxLength={300} />
            </label>
          </>
        )}

        {step === 8 && (
          <>
            <h1 className="q-title">What do you think caused it?</h1>
            <p className="q-sub">Choose the closest one.</p>
            <Single items={CAUSES} value={a.cause} onChange={(v) => set("cause", v)} />
          </>
        )}

        {step === 9 && (
          <>
            <h1 className="q-title">About you</h1>
            <p className="q-sub">This helps us keep you safe.</p>
            <label className="field">
              Age
              <input inputMode="numeric" value={a.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="e.g. 35" />
            </label>
            <div className="field-label">Sex</div>
            <Single items={[["female", "Female"], ["male", "Male"]]} value={a.sex} onChange={(v) => set("sex", v)} cols={2} />
            {a.sex === "female" && (
              <>
                <div className="field-label">Are you pregnant?</div>
                <Single items={[["no", "No"], ["yes", "Yes"], ["not_sure", "Not sure"]]} value={a.pregnant} onChange={(v) => set("pregnant", v)} cols={3} />
              </>
            )}
            <label className="field">
              Area / city
              <input value={a.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Ikeja, Lagos" maxLength={80} />
            </label>
            <label className="field">
              Your work <span className="muted" style={{ fontWeight: 500 }}>(optional)</span>
              <input value={a.job} onChange={(e) => set("job", e.target.value)} placeholder="e.g. driver, trader, office" maxLength={80} />
            </label>
          </>
        )}

        {step === 10 && (
          <>
            <h1 className="q-title">Any of these conditions?</h1>
            <p className="q-sub">Choose all that apply. Skip if none.</p>
            <Multi items={CONDITIONS.map(([i, l]) => [i, l, Hospital])} value={a.conditions} onChange={(v) => set("conditions", v)} />
          </>
        )}

        {error && <div className="error" role="alert"><TriangleAlert size={18} /> {error}</div>}
      </div>

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          <button type="button" className={`btn${step === 2 && a.dangerSigns && a.dangerSigns.length > 0 ? " danger" : ""}`} onClick={next} disabled={!canNext[step] || busy}>
            {nextLabel} {!busy && <ArrowRight size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function hasAnswer(step: number, a: Answers) {
  if (step === 6) return a.worseWhen.length > 0;
  if (step === 7) return a.helps.length > 0 || a.drugsTried.trim() !== "";
  if (step === 10) return a.conditions.length > 0;
  return true;
}

