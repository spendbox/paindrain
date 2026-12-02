"use client";

import { useState } from "react";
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

const FACES = ["😀", "🙂", "🙂", "😐", "😐", "😕", "😟", "😣", "😖", "😫", "😭"];

const PAIN_TYPES = [
  ["sharp", "Sharp / stabbing"], ["burning", "Burning"], ["throbbing", "Throbbing"],
  ["aching", "Aching / dull"], ["tingling", "Tingling / pins and needles"], ["numb", "Numb"],
];
const DURATIONS = [["lt_1w", "Less than a week"], ["1_4w", "1 – 4 weeks"], ["1_3m", "1 – 3 months"], ["gt_3m", "More than 3 months"]];
const TRENDS = [["better", "Getting better"], ["same", "About the same"], ["worse", "Getting worse"]];
const WORSE = [
  ["morning", "In the morning"], ["night", "At night"], ["after_work", "After work"],
  ["moving", "When moving"], ["resting", "When resting"], ["period", "During my period"],
];
const HELPS = [["rest", "Rest"], ["movement", "Movement"], ["heat", "Heat"], ["cold", "Cold"], ["drugs", "Medicines"]];
const CAUSES = [
  ["fall", "A fall"], ["lifting", "Lifting something"], ["sitting_long", "Sitting or driving for long"],
  ["sport", "Sport or exercise"], ["sickle_cell_crisis", "Sickle cell crisis"], ["surgery", "After surgery"],
  ["accident", "An accident"], ["dont_know", "I don't know"],
];
const CONDITIONS = [
  ["diabetes", "Diabetes"], ["high_bp", "High blood pressure"], ["sickle_cell", "Sickle cell"], ["ulcer", "Stomach ulcer"],
  ["kidney", "Kidney disease"], ["liver", "Liver disease"], ["asthma", "Asthma"],
];

function toggleIn<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Multi({ items, value, onChange }: { items: string[][]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="options">
      {items.map(([id, label]) => (
        <button type="button" key={id} className="opt" aria-pressed={value.includes(id)} onClick={() => onChange(toggleIn(value, id))}>
          {value.includes(id) ? "☑" : "☐"} {label}
        </button>
      ))}
    </div>
  );
}

function Single({ items, value, onChange }: { items: string[][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="options">
      {items.map(([id, label]) => (
        <button type="button" key={id} className="opt" aria-pressed={value === id} onClick={() => onChange(id)}>
          {value === id ? "◉" : "○"} {label}
        </button>
      ))}
    </div>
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
      const payload = {
        ...a,
        score: a.score,
        age: Number(a.age),
        dangerSigns: a.dangerSigns ?? undefined,
      };
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, answers: payload, saveAnswers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      if (data.status === "continue") {
        setStep((s) => s + 1);
      } else {
        setResult(data as CheckResult);
      }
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

  function next() {
    if (step === 2) return send("danger"); // early danger check on the server
    if (step === STEP_COUNT - 1) return send("full");
    setStep(step + 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      <div className="progress" aria-label={`Question ${step + 1} of ${STEP_COUNT}`}>
        <div style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }} />
      </div>

      {step === 0 && (
        <>
          <h1>Before we start</h1>
          <p>
            We&apos;ll ask about your pain and your health so we can point you to the right help. This takes about 2
            minutes.
          </p>
          <div className="disclaimer">This is a guide, not a diagnosis. In an emergency, call 112 now.</div>
          <div className="options">
            <button type="button" className="opt" aria-pressed={a.consent} onClick={() => set("consent", !a.consent)}>
              {a.consent ? "☑" : "☐"} I agree that Synapse can use my answers to guide me to care.
            </button>
            <button type="button" className="opt" aria-pressed={saveAnswers} onClick={() => setSaveAnswers(!saveAnswers)}>
              {saveAnswers ? "☑" : "☐"} Also keep my answers privately so I can see them later (optional).
            </button>
          </div>
          <p className="hint">Your health information is stored privately and is never shared without your permission.</p>
        </>
      )}

      {step === 1 && (
        <>
          <h1>Where does it hurt?</h1>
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
          <h1>Do you have any of these right now?</h1>
          <p className="hint">Tick all that apply. If none, choose &quot;None of these&quot;.</p>
          <div className="options">
            {(Object.keys(DANGER_SIGN_TEXT) as DangerSign[]).map((id) => {
              const on = a.dangerSigns?.includes(id) ?? false;
              return (
                <button
                  type="button" key={id} className="opt danger-opt" aria-pressed={on}
                  onClick={() => set("dangerSigns", toggleIn(a.dangerSigns ?? [], id))}
                >
                  {on ? "☑" : "☐"} {DANGER_SIGN_TEXT[id]}
                </button>
              );
            })}
            <button
              type="button" className="opt" aria-pressed={a.dangerSigns !== null && a.dangerSigns.length === 0}
              onClick={() => set("dangerSigns", [])}
            >
              {a.dangerSigns !== null && a.dangerSigns.length === 0 ? "◉" : "○"} None of these
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <h1>How bad is the pain right now?</h1>
          <p className="hint">0 = no pain, 10 = worst pain you can imagine.</p>
          <div className="scale">
            {FACES.map((f, n) => (
              <button type="button" key={n} aria-pressed={a.score === n} onClick={() => set("score", n)} aria-label={`${n} out of 10`}>
                <span aria-hidden>{f}</span>
                {n}
              </button>
            ))}
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <h1>What does it feel like?</h1>
          <p className="hint">Choose all that fit.</p>
          <Multi items={PAIN_TYPES} value={a.painTypes} onChange={(v) => set("painTypes", v)} />
        </>
      )}

      {step === 5 && (
        <>
          <h1>How long have you had it?</h1>
          <Single items={DURATIONS} value={a.duration} onChange={(v) => set("duration", v)} />
          <h2>Is it…</h2>
          <Single items={TRENDS} value={a.trend} onChange={(v) => set("trend", v)} />
        </>
      )}

      {step === 6 && (
        <>
          <h1>When is it worse?</h1>
          <p className="hint">Choose all that fit, or skip.</p>
          <Multi items={WORSE} value={a.worseWhen} onChange={(v) => set("worseWhen", v)} />
        </>
      )}

      {step === 7 && (
        <>
          <h1>What helps?</h1>
          <p className="hint">Choose all that fit, or skip.</p>
          <Multi items={HELPS} value={a.helps} onChange={(v) => set("helps", v)} />
          <label className="field">
            Medicines you have already tried (if any)
            <input value={a.drugsTried} onChange={(e) => set("drugsTried", e.target.value)} placeholder="e.g. paracetamol, a balm" maxLength={300} />
          </label>
        </>
      )}

      {step === 8 && (
        <>
          <h1>What do you think caused it?</h1>
          <Single items={CAUSES} value={a.cause} onChange={(v) => set("cause", v)} />
        </>
      )}

      {step === 9 && (
        <>
          <h1>About you</h1>
          <label className="field">
            Age
            <input inputMode="numeric" value={a.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="e.g. 35" />
          </label>
          <p style={{ fontWeight: 600, marginBottom: 0 }}>Sex</p>
          <Single items={[["female", "Female"], ["male", "Male"]]} value={a.sex} onChange={(v) => set("sex", v)} />
          {a.sex === "female" && (
            <>
              <p style={{ fontWeight: 600, marginBottom: 0 }}>Are you pregnant?</p>
              <Single items={[["no", "No"], ["yes", "Yes"], ["not_sure", "Not sure"]]} value={a.pregnant} onChange={(v) => set("pregnant", v)} />
            </>
          )}
          <label className="field">
            Area / city
            <input value={a.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Ikeja, Lagos" maxLength={80} />
          </label>
          <label className="field">
            Your work (optional)
            <input value={a.job} onChange={(e) => set("job", e.target.value)} placeholder="e.g. driver, trader, office" maxLength={80} />
          </label>
        </>
      )}

      {step === 10 && (
        <>
          <h1>Do you have any of these conditions?</h1>
          <p className="hint">Choose all that apply. Leave empty if none.</p>
          <Multi items={CONDITIONS} value={a.conditions} onChange={(v) => set("conditions", v)} />
        </>
      )}

      {error && <div className="error" role="alert">{error}</div>}

      <div className="row" style={{ marginTop: 8 }}>
        {step > 0 && (
          <button type="button" className="btn secondary" onClick={() => setStep(step - 1)} disabled={busy}>
            Back
          </button>
        )}
        <button type="button" className="btn" onClick={next} disabled={!canNext[step] || busy}>
          {busy ? "Checking…" : step === STEP_COUNT - 1 ? "See my result" : "Next"}
        </button>
      </div>
    </div>
  );
}
