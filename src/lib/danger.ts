// THE DANGER CHECK. Runs on the server before any result is shown.
// If this returns any reason, the user is sent to a hospital and nothing is sold or booked.
// This must never be skipped or switched off.

import { areaGroups } from "./bodyAreas";
import type { DangerSign, PainCheckAnswers } from "./types";

export const DANGER_SIGN_TEXT: Record<DangerSign, string> = {
  chest_pain: "Chest pain or tightness",
  worst_headache: 'Sudden, severe "worst ever" headache',
  one_side_weakness: "Weakness, numbness or drooping on one side of the body or face",
  bladder_bowel: "Loss of control of bladder or bowel",
  serious_accident: "Pain after a serious accident or fall",
  fever_stiff_neck_confusion: "Pain with high fever, stiff neck or confusion",
  severe_stomach_vomiting: "Severe stomach pain with vomiting or a hard belly",
  sickle_breathing_chest: "Sickle cell crisis with breathing difficulty or chest pain",
};

export function runDangerCheck(a: PainCheckAnswers): string[] {
  const reasons = new Set<string>();

  // 1. Anything the user ticked on the warning-signs screen.
  for (const s of a.dangerSigns) reasons.add(DANGER_SIGN_TEXT[s]);

  // 2. Signs we can work out from the other answers, in case they were not ticked.
  const groups = areaGroups(a.areas);

  if (groups.has("chest")) reasons.add(DANGER_SIGN_TEXT.chest_pain);

  if (a.pregnant === "yes" && (groups.has("belly") || groups.has("pelvis"))) {
    reasons.add("Pregnant with stomach or pelvic pain");
  }

  const hasSickleCell = a.conditions.includes("sickle_cell") || a.cause === "sickle_cell_crisis";
  if (hasSickleCell && groups.has("chest")) {
    reasons.add(DANGER_SIGN_TEXT.sickle_breathing_chest);
  }

  return [...reasons];
}
