// Strict server-side checking of pain check answers.
// Anything the browser sends is untrusted; the danger check depends on this.

import { BODY_AREAS } from "./bodyAreas";
import type { PainCheckAnswers } from "./types";

const AREA_IDS = new Set(BODY_AREAS.map((a) => a.id));

export const OPTIONS = {
  painTypes: ["sharp", "burning", "throbbing", "aching", "tingling", "numb"],
  duration: ["lt_1w", "1_4w", "1_3m", "gt_3m"],
  trend: ["better", "same", "worse"],
  worseWhen: ["morning", "night", "after_work", "moving", "resting", "period"],
  helps: ["rest", "movement", "heat", "cold", "drugs"],
  cause: ["fall", "lifting", "sitting_long", "sickle_cell_crisis", "surgery", "accident", "sport", "dont_know"],
  sex: ["female", "male"],
  pregnant: ["yes", "no", "not_sure"],
  conditions: ["diabetes", "high_bp", "sickle_cell", "ulcer", "kidney", "liver", "asthma"],
  dangerSigns: [
    "chest_pain",
    "worst_headache",
    "one_side_weakness",
    "bladder_bowel",
    "serious_accident",
    "fever_stiff_neck_confusion",
    "severe_stomach_vomiting",
    "sickle_breathing_chest",
  ],
} as const;

export class ValidationError extends Error {}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  if (typeof value !== "string" || !(allowed as readonly string[]).includes(value)) {
    throw new ValidationError(`Please answer: ${field}`);
  }
  return value as T;
}

function manyOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T[] {
  if (!Array.isArray(value)) throw new ValidationError(`Please answer: ${field}`);
  const out = new Set<T>();
  for (const v of value) out.add(oneOf(v, allowed, field));
  return [...out];
}

function text(value: unknown, max: number): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new ValidationError("Invalid text");
  return value.trim().slice(0, max);
}

export function parseAnswers(input: unknown): PainCheckAnswers {
  if (!input || typeof input !== "object") throw new ValidationError("No answers sent");
  const b = input as Record<string, unknown>;

  if (b.consent !== true) throw new ValidationError("Consent is needed before we can check your answers");

  if (!Array.isArray(b.areas) || b.areas.length === 0) {
    throw new ValidationError("Please choose where it hurts");
  }
  const areas = [...new Set(b.areas.filter((a): a is string => typeof a === "string" && AREA_IDS.has(a)))];
  if (areas.length === 0) throw new ValidationError("Please choose where it hurts");

  const score = Number(b.score);
  if (!Number.isInteger(score) || score < 0 || score > 10) throw new ValidationError("Please rate your pain 0-10");

  const age = Number(b.age);
  if (!Number.isInteger(age) || age < 1 || age > 120) throw new ValidationError("Please enter your age");

  // The danger check can never be skipped: the warning-signs answer must be sent explicitly.
  if (!Array.isArray(b.dangerSigns)) throw new ValidationError("Please answer the warning signs question");

  const sex = oneOf(b.sex, OPTIONS.sex, "sex");

  return {
    consent: true,
    areas,
    score,
    painTypes: manyOf(b.painTypes, OPTIONS.painTypes, "what it feels like"),
    duration: oneOf(b.duration, OPTIONS.duration, "how long"),
    trend: oneOf(b.trend, OPTIONS.trend, "is it getting better or worse"),
    worseWhen: manyOf(b.worseWhen ?? [], OPTIONS.worseWhen, "when it is worse"),
    helps: manyOf(b.helps ?? [], OPTIONS.helps, "what helps"),
    drugsTried: text(b.drugsTried, 300),
    cause: oneOf(b.cause, OPTIONS.cause, "what caused it"),
    age,
    sex,
    // Only females are asked about pregnancy; everyone else is "no".
    pregnant: sex === "female" ? oneOf(b.pregnant, OPTIONS.pregnant, "pregnant") : "no",
    city: text(b.city, 80),
    job: text(b.job, 80),
    conditions: manyOf(b.conditions ?? [], OPTIONS.conditions, "known conditions"),
    dangerSigns: manyOf(b.dangerSigns, OPTIONS.dangerSigns, "warning signs"),
  };
}

/**
 * Early danger check, run straight after the warning-signs screen so someone in danger
 * does not have to answer every question first. The full check runs again at the end.
 */
export function parseDangerStage(input: unknown): PainCheckAnswers {
  if (!input || typeof input !== "object") throw new ValidationError("No answers sent");
  const b = input as Record<string, unknown>;
  if (b.consent !== true) throw new ValidationError("Consent is needed before we can check your answers");
  if (!Array.isArray(b.dangerSigns)) throw new ValidationError("Please answer the warning signs question");
  const areas = Array.isArray(b.areas)
    ? [...new Set(b.areas.filter((a): a is string => typeof a === "string" && AREA_IDS.has(a)))]
    : [];
  return {
    consent: true,
    areas,
    score: 0,
    painTypes: [],
    duration: "lt_1w",
    trend: "same",
    worseWhen: [],
    helps: [],
    drugsTried: "",
    cause: "dont_know",
    age: 30,
    sex: "male",
    pregnant: "no",
    city: "",
    job: "",
    conditions: [],
    dangerSigns: manyOf(b.dangerSigns, OPTIONS.dangerSigns, "warning signs"),
  };
}
