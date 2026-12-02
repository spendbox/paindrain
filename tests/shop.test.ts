import { describe, expect, it } from "vitest";
import { isForbiddenProduct, PRODUCTS } from "@/lib/catalogue";
import { decideOrder, normalisePhone, type SafetyAnswers } from "@/lib/safety";

const allNo: SafetyAnswers = { pregnant: false, ulcer: false, kidney_liver: false, asthma: false, other_painkillers: false };
const now = new Date("2026-12-20T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000);

describe("shop rules", () => {
  it("catalogue contains no forbidden products", () => {
    for (const p of PRODUCTS) expect(isForbiddenProduct(p)).toBe(false);
  });

  it("forbidden names are caught", () => {
    expect(isForbiddenProduct({ id: "x", name: "Tramadol 50mg", description: "" })).toBe(true);
    expect(isForbiddenProduct({ id: "x", name: "Cough syrup", description: "with Codeine" })).toBe(true);
  });

  it("normal order is accepted with the right total", () => {
    const d = decideOrder([{ productId: "paracetamol-500", quantity: 2 }, { productId: "heat-pack", quantity: 1 }], allNo, [], now);
    expect(d.ok).toBe(true);
    expect(d.totalNaira).toBe(800 * 2 + 4000);
  });

  it("any safety 'yes' blocks medicine but not aids", () => {
    for (const key of Object.keys(allNo) as (keyof SafetyAnswers)[]) {
      const answers = { ...allNo, [key]: true };
      expect(decideOrder([{ productId: "ibuprofen-200", quantity: 1 }], answers, [], now).ok).toBe(false);
      expect(decideOrder([{ productId: "diclofenac-gel", quantity: 1 }], answers, [], now).ok).toBe(false);
      expect(decideOrder([{ productId: "knee-support", quantity: 1 }], answers, [], now).ok).toBe(true);
    }
  });

  it("per-order limit", () => {
    expect(decideOrder([{ productId: "paracetamol-500", quantity: 3 }], allNo, [], now).ok).toBe(false);
  });

  it("monthly limit uses past orders this month", () => {
    const history = [{ createdAt: daysAgo(5), lines: [{ productId: "paracetamol-500", quantity: 2 }] }, { createdAt: daysAgo(2), lines: [{ productId: "paracetamol-500", quantity: 2 }] }];
    const d = decideOrder([{ productId: "paracetamol-500", quantity: 1 }], allNo, history, now);
    expect(d.ok).toBe(false);
    expect(d.suggestDoctor).toBe(true);
  });

  it("repeat pain relief over 2 weeks suggests a doctor", () => {
    const history = [{ createdAt: daysAgo(16), lines: [{ productId: "ibuprofen-200", quantity: 1 }] }];
    const d = decideOrder([{ productId: "ibuprofen-200", quantity: 1 }], allNo, history, now);
    expect(d.ok).toBe(true);
    expect(d.suggestDoctor).toBe(true);
  });

  it("unknown products and bad quantities are refused", () => {
    expect(decideOrder([{ productId: "tramadol", quantity: 1 }], allNo, [], now).ok).toBe(false);
    expect(decideOrder([{ productId: "heat-pack", quantity: 0 }], allNo, [], now).ok).toBe(false);
    expect(decideOrder([{ productId: "heat-pack", quantity: 1.5 }], allNo, [], now).ok).toBe(false);
    expect(decideOrder([], allNo, [], now).ok).toBe(false);
  });

  it("phone numbers", () => {
    expect(normalisePhone("0803 123 4567")).toBe("+2348031234567");
    expect(normalisePhone("+234 803 123 4567")).toBe("+2348031234567");
    expect(normalisePhone("12345")).toBeNull();
  });
});
