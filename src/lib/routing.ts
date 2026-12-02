// Decides which help to suggest. Only called when the danger check found nothing.
// Wording rule: "This looks like it may need..." - never "You have...".

import { areaGroups } from "./bodyAreas";
import type { PainCheckAnswers, RouteOption } from "./types";

/** Answers that mean oral pain relief medicine must not be sold (same rules as the shop safety questions). */
export function medicineBlockedFor(a: PainCheckAnswers): boolean {
  return (
    a.pregnant !== "no" ||
    a.conditions.some((c) => c === "ulcer" || c === "kidney" || c === "liver" || c === "asthma") ||
    a.age < 16
  );
}

export interface RoutingOutput {
  headline: string;
  routes: RouteOption[];
  selfCare: string[];
  notes: string[];
  medicineBlocked: boolean;
}

export function routeCheck(a: PainCheckAnswers): RoutingOutput {
  const groups = areaGroups(a.areas);
  const musculoskeletal = groups.has("back") || groups.has("neck") || groups.has("joint") || groups.has("limb");
  const longLasting = a.duration === "1_3m" || a.duration === "gt_3m";
  const recent = a.duration === "lt_1w" || a.duration === "1_4w";
  const unexplained = a.cause === "dont_know" && a.duration !== "lt_1w";
  const severe = a.score >= 8;
  const sickleCell = a.conditions.includes("sickle_cell") || a.cause === "sickle_cell_crisis";
  const periodPain = a.worseWhen.includes("period") && groups.has("pelvis");
  const afterSurgery = a.cause === "surgery";
  const medicineBlocked = medicineBlockedFor(a);

  const needsDoctor =
    longLasting || unexplained || a.trend === "worse" || severe || sickleCell || afterSurgery ||
    groups.has("head") || groups.has("belly") || (groups.has("pelvis") && !periodPain) ||
    a.pregnant === "not_sure" || (periodPain && (severe || longLasting));
  const mild = a.score <= 6 && recent && a.trend !== "worse";

  const routes: RouteOption[] = [];
  const notes: string[] = [];

  if (needsDoctor) {
    const why: string[] = [];
    if (longLasting) why.push("the pain has lasted more than 4 weeks");
    if (a.trend === "worse") why.push("it is getting worse");
    if (unexplained) why.push("there is no clear cause");
    if (severe) why.push("the pain is severe");
    if (sickleCell) why.push("sickle cell pain should be reviewed by a doctor");
    if (afterSurgery) why.push("pain after surgery should be checked by a doctor");
    if (periodPain && (severe || longLasting)) why.push("strong or long-lasting period pain can have a cause worth checking, such as endometriosis");
    if (groups.has("head") || groups.has("belly") || (groups.has("pelvis") && !periodPain)) {
      why.push("pain in this area is best looked at by a doctor");
    }
    if (a.pregnant === "not_sure") why.push("you may be pregnant");
    routes.push({
      kind: "doctor",
      title: "Talk to a doctor",
      why: why.length ? `Because ${why.join(", ")}.` : "A doctor can look at this properly.",
      href: "/doctor",
    });
  }

  if (musculoskeletal) {
    routes.push({
      kind: "physio",
      title: "See a physiotherapist",
      why: "Back, neck, joint and muscle pain often gets better with guided exercise and treatment. Clinic, home visit or video.",
      href: "/physio",
    });
  }

  if (mild || !needsDoctor) {
    routes.push({
      kind: "otc",
      title: medicineBlocked ? "Pain relief aids (heat packs, supports)" : "Non-prescription pain relief",
      why: medicineBlocked
        ? "Because of your answers, pain relief medicines are not offered to you here. Heat/cold packs and supports may still help."
        : "Mild, recent pain often eases with over-the-counter pain relief and self-care. Delivered by a licensed partner pharmacy.",
      href: "/shop",
    });
  }

  if (routes.length === 0) {
    routes.push({ kind: "doctor", title: "Talk to a doctor", why: "A doctor can look at this properly.", href: "/doctor" });
  }

  if (medicineBlocked) {
    notes.push("Because of your answers (for example pregnancy, ulcer, kidney or liver problems, asthma, or age), ask a doctor before taking any pain relief medicine.");
  }
  if (a.pregnant === "not_sure") notes.push("If you might be pregnant, a pregnancy test is a good first step.");
  if (a.helps.includes("drugs") || a.drugsTried) {
    notes.push("Do not take two pain relief medicines that contain the same ingredient (for example two products with paracetamol).");
  }
  notes.push("If a doctor asks for a lab test or scan, you can book it through our partner labs.");

  const first = routes[0];
  const headline =
    first.kind === "doctor"
      ? "This looks like it may need a doctor to take a look."
      : first.kind === "physio"
        ? "This looks like it may need physiotherapy."
        : "This looks like it may need simple pain relief and self-care.";

  return { headline, routes, selfCare: selfCareTips(a), notes, medicineBlocked };
}

function selfCareTips(a: PainCheckAnswers): string[] {
  const groups = areaGroups(a.areas);
  const tips: string[] = [];
  if (groups.has("back") || groups.has("neck")) {
    tips.push("Keep gently moving. Short walks are better than staying in bed.");
    tips.push("If you sit or drive for long hours, stand up and stretch every 30-45 minutes.");
    tips.push("A warm compress for 15-20 minutes can relax tight muscles.");
  }
  if (groups.has("joint") || groups.has("limb")) {
    tips.push("For a new injury: rest it, use a cold pack (wrapped in cloth) for 15 minutes a few times a day, and raise it if swollen.");
    tips.push("For long-standing joint stiffness, warmth and gentle movement usually help more than cold.");
  }
  if (a.worseWhen.includes("period")) {
    tips.push("A hot water bottle on the lower belly and light exercise can ease period cramps.");
  }
  if (a.conditions.includes("sickle_cell") || a.cause === "sickle_cell_crisis") {
    tips.push("Drink plenty of water, keep warm and rest. Go to hospital if the pain is not controlled or you feel breathless.");
  }
  tips.push("Sleep and drinking enough water both help the body recover.");
  return tips;
}
