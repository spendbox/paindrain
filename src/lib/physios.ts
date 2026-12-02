// SAMPLE physiotherapists for demo only. Replace with real, admin-approved providers before launch.

export type VisitMode = "clinic" | "home" | "video";

export interface Physio {
  id: string;
  name: string;
  area: string;
  modes: VisitMode[];
  focus: string[];
  feeNaira: Record<VisitMode, number | null>;
  verified: boolean;
}

export const SAMPLE_PHYSIOS: Physio[] = [
  {
    id: "sample-1",
    name: "Sample Physio A",
    area: "Ikeja",
    modes: ["clinic", "home", "video"],
    focus: ["Back & neck", "Drivers & riders"],
    feeNaira: { clinic: 15000, home: 25000, video: 10000 },
    verified: true,
  },
  {
    id: "sample-2",
    name: "Sample Physio B",
    area: "Lekki",
    modes: ["clinic", "home"],
    focus: ["Knee & arthritis", "Older adults"],
    feeNaira: { clinic: 20000, home: 30000, video: null },
    verified: true,
  },
  {
    id: "sample-3",
    name: "Sample Physio C",
    area: "Yaba",
    modes: ["clinic", "video"],
    focus: ["Sports injuries", "After surgery"],
    feeNaira: { clinic: 15000, home: null, video: 10000 },
    verified: true,
  },
  {
    id: "sample-4",
    name: "Sample Physio D",
    area: "Surulere",
    modes: ["home", "video"],
    focus: ["Office workers", "Back & neck"],
    feeNaira: { clinic: null, home: 22000, video: 9000 },
    verified: true,
  },
];

export const MODE_LABEL: Record<VisitMode, string> = {
  clinic: "Clinic visit",
  home: "Home visit",
  video: "Video session",
};
