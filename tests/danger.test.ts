import { describe, expect, it } from "vitest";
import { runDangerCheck } from "@/lib/danger";
import { routeCheck } from "@/lib/routing";
import { parseAnswers, parseDangerStage } from "@/lib/validate";

const base = {
  consent: true,
  areas: ["lower_back"],
  score: 4,
  painTypes: ["aching"],
  duration: "lt_1w",
  trend: "same",
  worseWhen: ["after_work"],
  helps: ["rest"],
  drugsTried: "",
  cause: "lifting",
  age: 34,
  sex: "male",
  pregnant: "no",
  city: "Ikeja",
  job: "driver",
  conditions: [],
  dangerSigns: [],
};

const parse = (over: Record<string, unknown> = {}) => parseAnswers({ ...base, ...over });

describe("danger check", () => {
  it("passes ordinary back pain", () => {
    expect(runDangerCheck(parse())).toEqual([]);
  });

  it.each([
    "chest_pain", "worst_headache", "one_side_weakness", "bladder_bowel",
    "serious_accident", "fever_stiff_neck_confusion", "severe_stomach_vomiting", "sickle_breathing_chest",
  ])("flags ticked warning sign %s", (sign) => {
    expect(runDangerCheck(parse({ dangerSigns: [sign] })).length).toBeGreaterThan(0);
  });

  it("flags chest area on the body map even if not ticked", () => {
    expect(runDangerCheck(parse({ areas: ["chest"] }))).toContain("Chest pain or tightness");
  });

  it("flags pregnancy with stomach or pelvic pain", () => {
    expect(runDangerCheck(parse({ sex: "female", pregnant: "yes", areas: ["pelvis"] }))).toContain(
      "Pregnant with stomach or pelvic pain",
    );
    expect(runDangerCheck(parse({ sex: "female", pregnant: "yes", areas: ["belly"] })).length).toBe(1);
  });

  it("cannot be skipped: missing warning-signs answer is rejected", () => {
    const { dangerSigns: _omit, ...rest } = base;
    expect(() => parseAnswers(rest)).toThrow();
    expect(() => parseDangerStage({ consent: true, areas: ["head"] })).toThrow();
  });

  it("rejects unknown warning-sign values instead of ignoring them", () => {
    expect(() => parse({ dangerSigns: ["nothing_to_see"] })).toThrow();
  });

  it("requires consent", () => {
    expect(() => parse({ consent: false })).toThrow();
  });

  it("early stage catches ticked signs", () => {
    expect(runDangerCheck(parseDangerStage({ consent: true, areas: ["head"], dangerSigns: ["worst_headache"] })).length).toBe(1);
    expect(runDangerCheck(parseDangerStage({ consent: true, areas: ["lower_back"], dangerSigns: [] }))).toEqual([]);
  });

  it("males are never treated as pregnant", () => {
    expect(parse({ pregnant: "yes" }).pregnant).toBe("no");
  });
});

describe("routing", () => {
  it("mild recent back pain -> physio and OTC, no doctor first", () => {
    const r = routeCheck(parse());
    const kinds = r.routes.map((x) => x.kind);
    expect(kinds).toContain("physio");
    expect(kinds).toContain("otc");
    expect(kinds).not.toContain("doctor");
    expect(r.headline.startsWith("This looks like it may need")).toBe(true);
  });

  it("pain longer than 4 weeks -> doctor first", () => {
    expect(routeCheck(parse({ duration: "1_3m" })).routes[0].kind).toBe("doctor");
  });

  it("getting worse -> doctor", () => {
    expect(routeCheck(parse({ trend: "worse" })).routes[0].kind).toBe("doctor");
  });

  it("unexplained pain over a week -> doctor", () => {
    expect(routeCheck(parse({ cause: "dont_know", duration: "1_4w" })).routes[0].kind).toBe("doctor");
  });

  it("sickle cell -> doctor", () => {
    expect(routeCheck(parse({ conditions: ["sickle_cell"] })).routes[0].kind).toBe("doctor");
  });

  it("knee pain -> physio offered", () => {
    expect(routeCheck(parse({ areas: ["knee_l"], age: 68 })).routes.map((r) => r.kind)).toContain("physio");
  });

  it("ulcer blocks medicines", () => {
    const r = routeCheck(parse({ conditions: ["ulcer"] }));
    expect(r.medicineBlocked).toBe(true);
  });

  it("never says 'You have'", () => {
    for (const over of [{}, { duration: "gt_3m" }, { areas: ["knee_r"] }, { conditions: ["sickle_cell"] }]) {
      const r = routeCheck(parse(over));
      expect(JSON.stringify(r)).not.toMatch(/you have/i);
    }
  });
});
