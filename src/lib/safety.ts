// Shop safety questions and order rules. All checked on the server before payment.

import { getProduct, isForbiddenProduct, type Product } from "./catalogue";

export const SAFETY_QUESTIONS = [
  { id: "pregnant", text: "Are you pregnant, or might you be?" },
  { id: "ulcer", text: "Do you have a stomach ulcer?" },
  { id: "kidney_liver", text: "Do you have kidney or liver problems?" },
  { id: "asthma", text: "Do you have asthma?" },
  { id: "other_painkillers", text: "Are you already taking other painkillers?" },
] as const;

export type SafetyAnswerId = (typeof SAFETY_QUESTIONS)[number]["id"];
export type SafetyAnswers = Record<SafetyAnswerId, boolean>;

/** Any "yes" blocks pain relief medicines (tablets and medicated gels). */
export function isBlockedBySafety(p: Product, answers: SafetyAnswers): boolean {
  if (p.category === "aid") return false;
  return SAFETY_QUESTIONS.some((q) => answers[q.id] === true);
}

export interface OrderLine {
  productId: string;
  quantity: number;
}

export interface PastOrder {
  createdAt: Date;
  lines: OrderLine[];
}

export interface OrderDecision {
  ok: boolean;
  /** Lines that were refused, with a plain-language reason. */
  blocked: { productId: string; reason: string }[];
  /** Ask the user to book a doctor (repeat pain relief orders over 2 weeks). */
  suggestDoctor: boolean;
  totalNaira: number;
}

const DAY = 24 * 60 * 60 * 1000;

export function decideOrder(
  lines: OrderLine[],
  answers: SafetyAnswers,
  history: PastOrder[],
  now: Date = new Date(),
): OrderDecision {
  const blocked: OrderDecision["blocked"] = [];
  let total = 0;
  let suggestDoctor = false;

  if (lines.length === 0) {
    return { ok: false, blocked: [{ productId: "", reason: "Your basket is empty." }], suggestDoctor, totalNaira: 0 };
  }

  // Packs of each product already bought this calendar month.
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const boughtThisMonth = new Map<string, number>();
  for (const o of history) {
    if (o.createdAt < monthStart) continue;
    for (const l of o.lines) boughtThisMonth.set(l.productId, (boughtThisMonth.get(l.productId) ?? 0) + l.quantity);
  }

  for (const line of lines) {
    const p = getProduct(line.productId);
    if (!p) {
      blocked.push({ productId: line.productId, reason: "This product is not available." });
      continue;
    }
    if (isForbiddenProduct(p)) {
      blocked.push({ productId: p.id, reason: "This product cannot be sold on Synapse." });
      continue;
    }
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      blocked.push({ productId: p.id, reason: "Invalid quantity." });
      continue;
    }
    if (line.quantity > p.maxPerOrder) {
      blocked.push({ productId: p.id, reason: `You can order at most ${p.maxPerOrder} of this at a time.` });
      continue;
    }
    if (isBlockedBySafety(p, answers)) {
      blocked.push({
        productId: p.id,
        reason: "Because of your safety answers, this is not safe to buy without a doctor. Please book a doctor consult.",
      });
      suggestDoctor = true;
      continue;
    }
    if (p.maxPerMonth !== undefined) {
      const already = boughtThisMonth.get(p.id) ?? 0;
      if (already + line.quantity > p.maxPerMonth) {
        blocked.push({
          productId: p.id,
          reason: `Monthly limit reached for this product (${p.maxPerMonth} per month). If you need it this often, please see a doctor.`,
        });
        suggestDoctor = true;
        continue;
      }
    }
    total += p.priceNaira * line.quantity;
  }

  // Repeat pain relief over more than 2 weeks -> prompt a doctor visit.
  const orderHasMedicine = lines.some((l) => getProduct(l.productId)?.category !== "aid");
  if (orderHasMedicine) {
    const medicineOrders = history.filter(
      (o) => now.getTime() - o.createdAt.getTime() <= 30 * DAY &&
        o.lines.some((l) => getProduct(l.productId)?.category !== "aid"),
    );
    const earliest = medicineOrders.reduce<Date | null>((min, o) => (!min || o.createdAt < min ? o.createdAt : min), null);
    if (earliest && now.getTime() - earliest.getTime() > 14 * DAY) suggestDoctor = true;
  }

  return { ok: blocked.length === 0, blocked, suggestDoctor, totalNaira: total };
}

export function parseSafetyAnswers(input: unknown): SafetyAnswers {
  if (!input || typeof input !== "object") throw new Error("Please answer the safety questions");
  const b = input as Record<string, unknown>;
  const out = {} as SafetyAnswers;
  for (const q of SAFETY_QUESTIONS) {
    if (typeof b[q.id] !== "boolean") throw new Error("Please answer every safety question");
    out[q.id] = b[q.id] as boolean;
  }
  return out;
}

/** Nigerian mobile number -> +234XXXXXXXXXX, or null if it does not look valid. */
export function normalisePhone(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const digits = input.replace(/[^\d+]/g, "");
  const m = digits.match(/^(?:\+?234|0)([789][01]\d{8})$/);
  if (!m) return null;
  return `+234${m[1]}`;
}
