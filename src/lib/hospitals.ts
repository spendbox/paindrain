// Shown on the "Go to a hospital now" screen.
// TODO before launch: confirm every number and address with each hospital, and add private 24-hour hospitals.

export const EMERGENCY_NUMBERS = [
  { label: "Nigeria emergency line", number: "112" },
  { label: "Lagos State emergency line", number: "767" },
];

export const LAGOS_HOSPITALS = [
  { name: "Lagos University Teaching Hospital (LUTH)", area: "Idi-Araba, Surulere" },
  { name: "Lagos State University Teaching Hospital (LASUTH)", area: "Ikeja" },
  { name: "General Hospital, Lagos", area: "Odan, Lagos Island" },
  { name: "Gbagada General Hospital", area: "Gbagada" },
  { name: "Federal Medical Centre", area: "Ebute-Metta" },
  { name: "Isolo General Hospital", area: "Isolo" },
  { name: "Ikorodu General Hospital", area: "Ikorodu" },
];

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
