// Common possible causes shown on the result page.
// RULES: these are possibilities, never a diagnosis. Never write "You have".
// Every result page tells the person that only a doctor can confirm the cause.

import { areaGroups, getArea } from "./bodyAreas";
import type { PainCheckAnswers } from "./types";

export interface PossibleCause {
  title: string;
  detail: string;
  /** "common" = a frequent reason for pain like this; "check" = less common but important to rule out. */
  kind: "common" | "check";
}

const has = (a: PainCheckAnswers, ...ids: string[]) => a.areas.some((x) => ids.some((id) => x.startsWith(id)));

export function possibleCauses(a: PainCheckAnswers): PossibleCause[] {
  const out: PossibleCause[] = [];
  const add = (c: PossibleCause) => {
    if (!out.some((o) => o.title === c.title)) out.push(c);
  };
  const groups = areaGroups(a.areas);
  const nerve = a.painTypes.includes("tingling") || a.painTypes.includes("numb") || a.painTypes.includes("burning");
  const older = a.age >= 45;
  const injury = a.cause === "fall" || a.cause === "accident" || a.cause === "sport";
  const female = a.sex === "female";

  // Situations that explain the pain best come first.
  if (a.conditions.includes("sickle_cell") || a.cause === "sickle_cell_crisis") {
    add({ title: "Sickle cell pain crisis", detail: "Sickled blood cells can block small blood vessels and cause sudden, severe pain. Crises need a doctor's care, and some need hospital treatment.", kind: "common" });
  }
  if (a.cause === "surgery") {
    add({ title: "Normal healing after surgery", detail: "Some pain while tissues heal is expected and usually improves week by week.", kind: "common" });
    add({ title: "A problem with healing", detail: "Pain that is getting worse, with redness, swelling, discharge or fever, can mean infection and should be checked quickly.", kind: "check" });
  }

  if (groups.has("back")) {
    if (has(a, "lower_back", "upper_back")) {
      add({ title: "Muscle strain", detail: "Lifting, bending or a sudden movement can strain back muscles. This is the most common cause of back pain and often eases within a few weeks.", kind: "common" });
      if (a.cause === "sitting_long" || a.worseWhen.includes("after_work") || /driv|okada|rider|office|bus|keke/i.test(a.job)) {
        add({ title: "Posture and long hours sitting or driving", detail: "Sitting or riding for many hours loads the spine and tires the muscles that support it.", kind: "common" });
      }
      add({ title: nerve ? "A disc pressing on a nerve (e.g. slipped disc, sciatica)" : "Disc problems", detail: "A bulging disc can cause back pain, and pain, tingling or numbness that travels down the leg.", kind: nerve ? "common" : "check" });
      if (older) add({ title: "Wear and tear of the spine (arthritis)", detail: "Joints in the spine stiffen with age, causing pain that is often worse in the morning.", kind: "common" });
      if (has(a, "lower_back")) add({ title: "Kidney problems", detail: "Kidney stones or infection can cause pain in the lower back or side, often with fever or changes when passing urine.", kind: "check" });
    }
    if (has(a, "buttock")) add({ title: "Sciatica or muscle tightness", detail: "Irritation of the sciatic nerve or tight buttock muscles can cause pain that may spread down the leg.", kind: "common" });
  }

  if (groups.has("neck")) {
    add({ title: "Muscle strain and posture", detail: "Looking down at a phone, long desk work or an awkward sleeping position often causes neck pain.", kind: "common" });
    if (injury) add({ title: "Whiplash or neck injury", detail: "A sudden jolt in an accident or fall can injure the neck and needs to be checked.", kind: "check" });
    if (nerve) add({ title: "A pinched nerve in the neck", detail: "Pressure on a nerve can send pain, tingling or numbness into the shoulder and arm.", kind: "common" });
    if (older) add({ title: "Wear and tear of the neck (arthritis)", detail: "Age-related changes in the neck joints can cause stiffness and pain.", kind: "common" });
  }

  if (has(a, "knee")) {
    if (older) add({ title: "Knee arthritis (osteoarthritis)", detail: "Very common from middle age. Causes pain, stiffness and sometimes swelling, often worse after activity.", kind: "common" });
    if (injury) add({ title: "Ligament or cartilage injury", detail: "Twisting or a blow to the knee can damage ligaments or the cartilage (meniscus).", kind: "common" });
    add({ title: "Overuse or tendon irritation", detail: "Repeated kneeling, climbing stairs, running or carrying weight can irritate the tendons around the knee.", kind: "common" });
    add({ title: "Gout or inflammatory arthritis", detail: "Sudden hot, red, swollen joints, or several painful joints with morning stiffness, need a doctor and blood tests.", kind: "check" });
  }

  if (has(a, "shoulder")) {
    add({ title: "Rotator cuff strain or tendonitis", detail: "The muscles and tendons that move the shoulder are easily strained by lifting or reaching overhead.", kind: "common" });
    if (a.conditions.includes("diabetes") || (a.age >= 40 && a.age <= 65)) add({ title: "Frozen shoulder", detail: "The shoulder becomes painful and stiff over months. More common in people with diabetes.", kind: "common" });
    if (older) add({ title: "Shoulder arthritis", detail: "Wear and tear in the shoulder joint can cause deep, aching pain.", kind: "check" });
  }

  if (has(a, "hip")) {
    add({ title: older ? "Hip arthritis" : "Muscle or tendon strain", detail: older ? "Wear and tear of the hip joint causes groin or hip pain, often worse when walking." : "Strained muscles around the hip and groin are common after exercise or lifting.", kind: "common" });
    add({ title: "Bursitis", detail: "Inflammation of a small fluid sac on the side of the hip, often painful when lying on that side.", kind: "common" });
    add({ title: "Pain coming from the lower back", detail: "Back problems can be felt in the hip or buttock.", kind: "check" });
  }

  if (has(a, "hand")) {
    if (nerve) add({ title: "Carpal tunnel syndrome", detail: "Pressure on a nerve at the wrist causes tingling, numbness or pain in the fingers, often worse at night.", kind: "common" });
    add({ title: "Tendon strain from repeated use", detail: "Typing, phone use, cooking or manual work can irritate the tendons of the wrist and thumb.", kind: "common" });
    if (older || a.worseWhen.includes("morning")) add({ title: "Arthritis of the hand", detail: "Stiff, painful finger or wrist joints, especially in the morning.", kind: "common" });
  }

  if (has(a, "foot")) {
    if (injury) add({ title: "Ankle sprain", detail: "Rolling or twisting the ankle stretches the ligaments, causing pain and swelling.", kind: "common" });
    if (a.worseWhen.includes("morning")) add({ title: "Plantar fasciitis", detail: "Heel pain that is worst with the first steps in the morning.", kind: "common" });
    add({ title: "Gout", detail: "Sudden, very painful, red and swollen joint, often the big toe. Needs a doctor and a blood test.", kind: "check" });
    if (a.conditions.includes("diabetes")) add({ title: "Diabetic nerve damage", detail: "Diabetes can damage nerves in the feet, causing burning or numbness. Feet should be checked regularly.", kind: "check" });
  }

  if (has(a, "arm", "thigh", "leg", "hamstring", "calf")) {
    add({ title: injury ? "Muscle strain or bruising" : "Muscle strain or cramp", detail: "Overworked or injured muscles can ache, cramp or feel tight.", kind: "common" });
    if (nerve && has(a, "thigh", "leg", "hamstring", "calf")) add({ title: "Nerve pain from the lower back (sciatica)", detail: "A back problem can send pain, tingling or numbness down the leg.", kind: "common" });
    if (has(a, "calf", "leg")) add({ title: "Blood clot in the leg (rare but serious)", detail: "Calf pain with swelling, warmth or redness in one leg needs urgent medical care, especially after travel, surgery or in pregnancy.", kind: "check" });
  }

  if (groups.has("head")) {
    add({ title: "Tension headache", detail: "The most common headache: a tight band-like pain, often from stress, poor sleep or long screen time.", kind: "common" });
    add({ title: "Migraine", detail: "Throbbing headache, often on one side, sometimes with nausea or sensitivity to light.", kind: "common" });
    add({ title: "Not drinking enough water, or eye strain", detail: "Dehydration, heat and long reading or screen use can all trigger headaches.", kind: "common" });
    if (a.conditions.includes("high_bp")) add({ title: "High blood pressure", detail: "Very high blood pressure can cause headaches. Have your blood pressure checked.", kind: "check" });
    add({ title: "Malaria or another infection", detail: "Headache with fever, chills or body aches can be malaria and needs a test.", kind: "check" });
  }

  if (groups.has("belly")) {
    add({ title: "Indigestion or gastritis", detail: "Burning or aching pain in the upper belly, often linked to meals, spicy food or painkillers.", kind: "common" });
    if (a.conditions.includes("ulcer")) add({ title: "Stomach ulcer", detail: "Ulcers can flare up and occasionally bleed. Avoid ibuprofen-type painkillers.", kind: "common" });
    add({ title: "Constipation or trapped wind", detail: "A common cause of crampy belly pain.", kind: "common" });
    add({ title: "Infection (e.g. typhoid or food poisoning)", detail: "Belly pain with fever, diarrhoea or vomiting needs a doctor and possibly tests.", kind: "check" });
  }

  if (groups.has("pelvis")) {
    if (female && a.worseWhen.includes("period")) {
      add({ title: "Period pain", detail: "Cramping in the lower belly before or during periods is very common.", kind: "common" });
      add({ title: "Endometriosis or fibroids", detail: "Very painful or heavy periods, or pain that is getting worse over time, can be caused by these and can be treated.", kind: "check" });
    }
    add({ title: "Urinary tract infection", detail: "Lower belly pain with burning or needing to pass urine often.", kind: "common" });
    if (female) add({ title: "Pelvic infection or ovarian cyst", detail: "Pelvic pain with fever, unusual discharge or pain during sex should be checked by a doctor.", kind: "check" });
  }

  // General modifiers
  if (nerve && out.length < 5 && !out.some((c) => /nerve|sciatica|carpal/i.test(c.title))) {
    add({ title: "Nerve irritation", detail: "Burning, tingling or numb pain often comes from an irritated or pressed nerve.", kind: "common" });
  }
  if (out.length === 0) {
    const where = a.areas.map((id) => getArea(id)?.label.toLowerCase()).filter(Boolean).join(", ");
    add({ title: "Muscle, joint or soft tissue strain", detail: `Most pain in the ${where || "body"} comes from muscles, joints or tendons and improves with care.`, kind: "common" });
  }

  // Common first, then the ones worth ruling out; keep the list short.
  const common = out.filter((c) => c.kind === "common");
  const check = out.filter((c) => c.kind === "check");
  return [...common.slice(0, 4), ...check.slice(0, 2)];
}

/** Reasons to see a doctor, tailored a little to the answers. */
export function doctorReasons(a: PainCheckAnswers): string[] {
  const r = [
    "Only a doctor who examines you can confirm what is causing your pain. Many causes feel the same but need different treatment.",
    "Some causes need a test or scan to find, such as blood tests, an X-ray or an ultrasound.",
    "The right treatment early stops pain from becoming long-lasting.",
  ];
  if (a.duration === "1_3m" || a.duration === "gt_3m") r.unshift("Your pain has lasted more than 4 weeks. Pain this long should always be checked by a doctor.");
  if (a.trend === "worse") r.unshift("Your pain is getting worse. A doctor should look at it soon.");
  if (a.helps.includes("drugs") || a.drugsTried) r.push("Taking painkillers for a long time without advice can harm your stomach, kidneys or liver.");
  return r.slice(0, 4);
}
