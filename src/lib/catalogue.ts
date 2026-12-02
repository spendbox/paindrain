// Over-the-counter products only. Sold and delivered by a LICENSED partner pharmacy, never by Synapse.
// Prices are placeholders until the partner pharmacy gives real prices.

export type ProductCategory = "medicine" | "topical" | "aid";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  priceNaira: number;
  description: string;
  warnings: string[];
  /** Most packs allowed in one order. */
  maxPerOrder: number;
  /** Most packs allowed per user per calendar month (medicines only). */
  maxPerMonth?: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "paracetamol-500",
    name: "Paracetamol 500mg tablets (pack of 24)",
    category: "medicine",
    priceNaira: 800,
    description: "For mild to moderate pain and fever.",
    warnings: ["Do not take with other medicines that contain paracetamol.", "Not for people with liver problems."],
    maxPerOrder: 2,
    maxPerMonth: 4,
  },
  {
    id: "ibuprofen-200",
    name: "Ibuprofen 200mg tablets (pack of 24)",
    category: "medicine",
    priceNaira: 1200,
    description: "Anti-inflammatory pain relief for muscle, joint and period pain.",
    warnings: ["Take with food.", "Not for people with ulcers, kidney problems, asthma, or in pregnancy."],
    maxPerOrder: 2,
    maxPerMonth: 4,
  },
  {
    id: "diclofenac-gel",
    name: "Diclofenac pain relief gel 1% (50g)",
    category: "topical",
    priceNaira: 2500,
    description: "Rub on painful joints and muscles. Not for broken skin.",
    warnings: ["Not in pregnancy.", "Ask a doctor first if you have asthma."],
    maxPerOrder: 2,
    maxPerMonth: 3,
  },
  {
    id: "menthol-balm",
    name: "Menthol muscle rub balm",
    category: "aid",
    priceNaira: 1500,
    description: "Cooling/warming rub for aching muscles.",
    warnings: ["For skin use only. Keep away from eyes."],
    maxPerOrder: 3,
  },
  {
    id: "heat-pack",
    name: "Reusable heat pack",
    category: "aid",
    priceNaira: 4000,
    description: "Warmth for back pain, stiff joints and period cramps.",
    warnings: ["Wrap in cloth. Do not put directly on skin."],
    maxPerOrder: 2,
  },
  {
    id: "cold-pack",
    name: "Reusable cold pack",
    category: "aid",
    priceNaira: 3500,
    description: "For new sprains, strains and swelling.",
    warnings: ["Wrap in cloth. Use for 15 minutes at a time."],
    maxPerOrder: 2,
  },
  {
    id: "back-support",
    name: "Lower back support belt",
    category: "aid",
    priceNaira: 12000,
    description: "Support for drivers, riders and people who lift.",
    warnings: ["Not a replacement for exercise. Ask a physio how long to wear it."],
    maxPerOrder: 1,
  },
  {
    id: "knee-support",
    name: "Knee support sleeve",
    category: "aid",
    priceNaira: 7500,
    description: "Gentle support for sore or arthritic knees.",
    warnings: ["Remove if it causes tingling or numbness."],
    maxPerOrder: 2,
  },
];

/**
 * Words that must NEVER appear in anything we sell. Checked on the server at every order,
 * so even if someone adds a product by mistake it cannot be sold.
 */
export const FORBIDDEN_TERMS = [
  "tramadol",
  "codeine",
  "morphine",
  "pentazocine",
  "pethidine",
  "oxycodone",
  "fentanyl",
  "hydrocodone",
  "dihydrocodeine",
  "tapentadol",
  "diazepam",
];

export function isForbiddenProduct(p: Pick<Product, "id" | "name" | "description">): boolean {
  const text = `${p.id} ${p.name} ${p.description}`.toLowerCase();
  return FORBIDDEN_TERMS.some((t) => text.includes(t));
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
