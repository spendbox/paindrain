// Where data is saved. SERVER ONLY.
// - If Supabase keys are set, data goes into the Supabase database (see supabase/migrations).
// - Otherwise the app runs in DEMO MODE and keeps data in memory (lost on restart).

import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { OrderLine, PastOrder } from "./safety";

let client: SupabaseClient | null | undefined;

function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export function isDemoMode(): boolean {
  return db() === null;
}

interface Memory {
  checks: { id: string; createdAt: Date; answers: unknown; status: string }[];
  dangerFlags: { checkId: string; reasons: string[]; createdAt: Date }[];
  orders: { id: string; phone: string; createdAt: Date; lines: OrderLine[]; totalNaira: number; status: string }[];
  blockedOrders: { phone: string; createdAt: Date; reasons: unknown }[];
  bookings: { id: string; createdAt: Date; [k: string]: unknown }[];
}

const g = globalThis as unknown as { __synapseMemory?: Memory };
const mem: Memory = (g.__synapseMemory ??= { checks: [], dangerFlags: [], orders: [], blockedOrders: [], bookings: [] });

function newId(): string {
  return crypto.randomUUID();
}

async function insert(table: string, row: Record<string, unknown>): Promise<void> {
  const d = db();
  if (!d) return;
  const { error } = await d.from(table).insert(row);
  if (error) {
    console.error(`[store] insert into ${table} failed`, error.message);
    throw new Error("Could not save. Please try again.");
  }
}

export async function savePainCheck(id: string, answers: unknown, status: "urgent" | "ok", consentToStore: boolean) {
  // Health data is only kept when the user agreed (NDPA). The danger flag log below is always kept for safety review.
  if (!consentToStore) return;
  mem.checks.push({ id, createdAt: new Date(), answers, status });
  await insert("pain_checks", { id, answers, status });
}

export async function logDangerFlags(checkId: string, reasons: string[]) {
  mem.dangerFlags.push({ checkId, reasons, createdAt: new Date() });
  console.warn("[danger-check] urgent result", { checkId, reasons });
  await insert("danger_flags", { pain_check_id: checkId, reasons });
}

export async function getOrderHistory(phone: string): Promise<PastOrder[]> {
  const d = db();
  if (!d) {
    return mem.orders.filter((o) => o.phone === phone).map((o) => ({ createdAt: o.createdAt, lines: o.lines }));
  }
  const since = new Date(Date.now() - 62 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await d
    .from("orders")
    .select("created_at, order_items(product_id, quantity)")
    .eq("phone", phone)
    .neq("status", "cancelled")
    .gte("created_at", since);
  if (error) throw new Error("Could not check your past orders. Please try again.");
  return (data ?? []).map((o: { created_at: string; order_items: { product_id: string; quantity: number }[] }) => ({
    createdAt: new Date(o.created_at),
    lines: o.order_items.map((i) => ({ productId: i.product_id, quantity: i.quantity })),
  }));
}

export async function createOrder(phone: string, address: string, lines: OrderLine[], totalNaira: number) {
  const id = newId();
  mem.orders.push({ id, phone, createdAt: new Date(), lines, totalNaira, status: "awaiting_payment" });
  const d = db();
  if (d) {
    await insert("orders", { id, phone, delivery_address: address, total_naira: totalNaira, status: "awaiting_payment" });
    const { error } = await d.from("order_items").insert(
      lines.map((l) => ({ order_id: id, product_id: l.productId, quantity: l.quantity })),
    );
    if (error) throw new Error("Could not save your order. Please try again.");
  }
  return id;
}

export async function logBlockedOrder(phone: string, reasons: unknown) {
  mem.blockedOrders.push({ phone, createdAt: new Date(), reasons });
  console.warn("[shop] blocked order", { phone: phone.slice(0, 7) + "****", reasons });
  await insert("blocked_orders", { phone, reasons });
}

export async function createBooking(row: {
  type: "physio" | "doctor";
  providerId: string | null;
  name: string;
  phone: string;
  mode: string;
  preferredTime: string;
  address: string;
  note: string;
}) {
  const id = newId();
  mem.bookings.push({ id, createdAt: new Date(), ...row, status: "requested" });
  await insert("bookings", {
    id,
    type: row.type,
    provider_ref: row.providerId,
    patient_name: row.name,
    phone: row.phone,
    mode: row.mode,
    preferred_time: row.preferredTime,
    address: row.address,
    note: row.note,
    status: "requested",
  });
  return id;
}
