import { NextResponse } from "next/server";
import { doctorReasons, possibleCauses } from "@/lib/causes";
import { runDangerCheck } from "@/lib/danger";
import { routeCheck } from "@/lib/routing";
import { logDangerFlags, savePainCheck } from "@/lib/store";
import type { CheckResult } from "@/lib/types";
import { parseAnswers, parseDangerStage, ValidationError } from "@/lib/validate";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const earlyStage = body.stage === "danger";
  let answers;
  try {
    answers = earlyStage ? parseDangerStage(body.answers) : parseAnswers(body.answers);
  } catch (e) {
    const msg = e instanceof ValidationError ? e.message : "Invalid answers";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const checkId = crypto.randomUUID();
  const saveAnswers = body.saveAnswers === true;

  // STEP 2: danger check always runs first, on the server. Nothing below runs if it finds anything.
  const reasons = runDangerCheck(answers);
  if (reasons.length > 0) {
    await logDangerFlags(checkId, reasons);
    await savePainCheck(checkId, answers, "urgent", saveAnswers);
    const result: CheckResult = { status: "urgent", reasons, checkId };
    return NextResponse.json(result);
  }

  if (earlyStage) return NextResponse.json({ status: "continue" });

  // STEP 3: result and routing.
  const routing = routeCheck(answers);
  await savePainCheck(checkId, answers, "ok", saveAnswers);
  const result: CheckResult = {
    status: "ok",
    checkId,
    ...routing,
    causes: possibleCauses(answers),
    doctorReasons: doctorReasons(answers),
  };
  return NextResponse.json(result);
}
