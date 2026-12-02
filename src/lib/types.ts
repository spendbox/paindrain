// Shared shapes used by the pain check, the danger check and routing.

export type PainType = "sharp" | "burning" | "throbbing" | "aching" | "tingling" | "numb";
export type Duration = "lt_1w" | "1_4w" | "1_3m" | "gt_3m";
export type Trend = "better" | "same" | "worse";
export type WorseWhen = "morning" | "night" | "after_work" | "moving" | "resting" | "period";
export type Helps = "rest" | "movement" | "heat" | "cold" | "drugs";
export type Cause =
  | "fall"
  | "lifting"
  | "sitting_long"
  | "sickle_cell_crisis"
  | "surgery"
  | "accident"
  | "sport"
  | "dont_know";
export type Sex = "female" | "male";
export type Pregnant = "yes" | "no" | "not_sure";
export type Condition =
  | "diabetes"
  | "high_bp"
  | "sickle_cell"
  | "ulcer"
  | "kidney"
  | "liver"
  | "asthma";

export type DangerSign =
  | "chest_pain"
  | "worst_headache"
  | "one_side_weakness"
  | "bladder_bowel"
  | "serious_accident"
  | "fever_stiff_neck_confusion"
  | "severe_stomach_vomiting"
  | "sickle_breathing_chest";

export interface PainCheckAnswers {
  consent: boolean;
  areas: string[];
  score: number; // 0-10
  painTypes: PainType[];
  duration: Duration;
  trend: Trend;
  worseWhen: WorseWhen[];
  helps: Helps[];
  drugsTried: string;
  cause: Cause;
  age: number;
  sex: Sex;
  pregnant: Pregnant;
  city: string;
  job: string;
  conditions: Condition[];
  /** Explicit answer to the warning-signs screen. Must be present; empty array means "none of these". */
  dangerSigns: DangerSign[];
}

export type RouteKind = "otc" | "physio" | "doctor";

export interface RouteOption {
  kind: RouteKind;
  title: string;
  why: string;
  href: string;
}

export type CheckResult =
  | {
      status: "urgent";
      reasons: string[];
      checkId: string;
    }
  | {
      status: "ok";
      checkId: string;
      headline: string;
      routes: RouteOption[];
      selfCare: string[];
      notes: string[];
      /** True when the answers mean oral pain relief medicines should not be sold to this person. */
      medicineBlocked: boolean;
      /** Common possible causes. Never a diagnosis. */
      causes: { title: string; detail: string; kind: "common" | "check" }[];
      /** Why seeing a doctor matters for this person. */
      doctorReasons: string[];
    };
