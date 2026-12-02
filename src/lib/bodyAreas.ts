// Body map regions. `group` drives routing (e.g. joints -> physio).

export type AreaGroup = "head" | "neck" | "chest" | "belly" | "pelvis" | "back" | "joint" | "limb";

export interface BodyArea {
  id: string;
  label: string;
  side: "front" | "back";
  group: AreaGroup;
}

export const BODY_AREAS: BodyArea[] = [
  { id: "head", label: "Head", side: "front", group: "head" },
  { id: "neck_front", label: "Neck / throat", side: "front", group: "neck" },
  { id: "chest", label: "Chest", side: "front", group: "chest" },
  { id: "shoulder_l", label: "Left shoulder", side: "front", group: "joint" },
  { id: "shoulder_r", label: "Right shoulder", side: "front", group: "joint" },
  { id: "arm_l", label: "Left arm / elbow", side: "front", group: "limb" },
  { id: "arm_r", label: "Right arm / elbow", side: "front", group: "limb" },
  { id: "hand_l", label: "Left wrist / hand", side: "front", group: "joint" },
  { id: "hand_r", label: "Right wrist / hand", side: "front", group: "joint" },
  { id: "belly", label: "Stomach / belly", side: "front", group: "belly" },
  { id: "pelvis", label: "Lower belly / pelvis", side: "front", group: "pelvis" },
  { id: "hip_l", label: "Left hip / groin", side: "front", group: "joint" },
  { id: "hip_r", label: "Right hip / groin", side: "front", group: "joint" },
  { id: "thigh_l", label: "Left thigh", side: "front", group: "limb" },
  { id: "thigh_r", label: "Right thigh", side: "front", group: "limb" },
  { id: "knee_l", label: "Left knee", side: "front", group: "joint" },
  { id: "knee_r", label: "Right knee", side: "front", group: "joint" },
  { id: "leg_l", label: "Left leg / shin", side: "front", group: "limb" },
  { id: "leg_r", label: "Right leg / shin", side: "front", group: "limb" },
  { id: "foot_l", label: "Left ankle / foot", side: "front", group: "joint" },
  { id: "foot_r", label: "Right ankle / foot", side: "front", group: "joint" },

  { id: "head_back", label: "Back of head", side: "back", group: "head" },
  { id: "neck_back", label: "Back of neck", side: "back", group: "neck" },
  { id: "upper_back", label: "Upper back", side: "back", group: "back" },
  { id: "lower_back", label: "Lower back", side: "back", group: "back" },
  { id: "buttock_l", label: "Left buttock", side: "back", group: "back" },
  { id: "buttock_r", label: "Right buttock", side: "back", group: "back" },
  { id: "hamstring_l", label: "Back of left thigh", side: "back", group: "limb" },
  { id: "hamstring_r", label: "Back of right thigh", side: "back", group: "limb" },
  { id: "calf_l", label: "Left calf", side: "back", group: "limb" },
  { id: "calf_r", label: "Right calf", side: "back", group: "limb" },
];

const byId = new Map(BODY_AREAS.map((a) => [a.id, a]));

export function getArea(id: string): BodyArea | undefined {
  return byId.get(id);
}

export function areaGroups(ids: string[]): Set<AreaGroup> {
  const out = new Set<AreaGroup>();
  for (const id of ids) {
    const a = byId.get(id);
    if (a) out.add(a.group);
  }
  return out;
}
