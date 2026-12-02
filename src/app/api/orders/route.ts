import { NextResponse } from "next/server";
import { decideOrder, normalisePhone, parseSafetyAnswers, type OrderLine } from "@/lib/safety";
import { createOrder, getOrderHistory, logBlockedOrder } from "@/lib/store";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = normalisePhone(body.phone);
  if (!phone) return NextResponse.json({ error: "Please enter a valid Nigerian phone number" }, { status: 400 });

  const address = typeof body.address === "string" ? body.address.trim().slice(0, 300) : "";
  if (address.length < 5) return NextResponse.json({ error: "Please enter a delivery address in Lagos" }, { status: 400 });

  let answers;
  try {
    answers = parseSafetyAnswers(body.safety);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  const lines: OrderLine[] = Array.isArray(body.lines)
    ? body.lines.slice(0, 20).map((l: { productId?: unknown; quantity?: unknown }) => ({
        productId: String(l?.productId ?? ""),
        quantity: Number(l?.quantity),
      }))
    : [];

  // Safety answers, quantity limits, monthly limits and the forbidden list are all checked here, before payment.
  const history = await getOrderHistory(phone);
  const decision = decideOrder(lines, answers, history);

  if (!decision.ok) {
    await logBlockedOrder(phone, decision.blocked);
    return NextResponse.json({ status: "blocked", ...decision }, { status: 200 });
  }

  const orderId = await createOrder(phone, address, lines, decision.totalNaira);
  // TODO: start Paystack payment here and send the order to the partner pharmacy once paid.
  return NextResponse.json({ status: "created", orderId, ...decision });
}
