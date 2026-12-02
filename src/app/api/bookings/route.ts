import { NextResponse } from "next/server";
import { SAMPLE_PHYSIOS } from "@/lib/physios";
import { normalisePhone } from "@/lib/safety";
import { createBooking } from "@/lib/store";

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const type = body.type === "doctor" ? "doctor" : body.type === "physio" ? "physio" : null;
  if (!type) return NextResponse.json({ error: "Invalid booking type" }, { status: 400 });

  const name = str(body.name, 80);
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });

  const phone = normalisePhone(body.phone);
  if (!phone) return NextResponse.json({ error: "Please enter a valid Nigerian phone number" }, { status: 400 });

  const mode = str(body.mode, 20);
  const address = str(body.address, 300);
  let providerId: string | null = null;

  if (type === "physio") {
    const physio = SAMPLE_PHYSIOS.find((p) => p.id === body.providerId && p.verified);
    if (!physio) return NextResponse.json({ error: "Please choose a physiotherapist" }, { status: 400 });
    if (!physio.modes.includes(mode as never)) {
      return NextResponse.json({ error: "This physio does not offer that type of visit" }, { status: 400 });
    }
    if (mode === "home" && address.length < 5) {
      return NextResponse.json({ error: "Please enter the address for the home visit" }, { status: 400 });
    }
    providerId = physio.id;
  } else if (mode !== "video" && mode !== "phone") {
    return NextResponse.json({ error: "Choose video or phone" }, { status: 400 });
  }

  const id = await createBooking({
    type,
    providerId,
    name,
    phone,
    mode,
    preferredTime: str(body.preferredTime, 60),
    address,
    note: str(body.note, 500),
  });
  // TODO: notify the provider by SMS/WhatsApp (Termii). Target: confirmed within 2 hours.
  return NextResponse.json({ status: "requested", bookingId: id });
}
