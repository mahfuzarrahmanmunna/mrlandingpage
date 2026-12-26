import type { ProductSpecs, SpecKey } from "@/lib/types";

/** Bangla names of the specifications, in display order. */
const SPEC_LABELS: [SpecKey, string][] = [
  ["brand", "ব্র্যান্ড"],
  ["model", "মডেল"],
  ["movement", "মেশিন"],
  ["powerSource", "চলে যেভাবে"],
  ["caseShape", "ডায়ালের আকার"],
  ["dialSize", "ডায়ালের মাপ"],
  ["caseThickness", "পুরুত্ব"],
  ["caseMaterial", "বডির উপাদান"],
  ["strapMaterial", "বেল্ট"],
  ["bandLength", "বেল্টের দৈর্ঘ্য"],
  ["bandWidth", "বেল্টের চওড়া"],
  ["clasp", "লক"],
  ["display", "ডিসপ্লে"],
  ["calendar", "ক্যালেন্ডার"],
  ["luminous", "অন্ধকারে জ্বলে"],
  ["waterResistance", "পানি সহনীয়তা"],
  ["glass", "কাচ"],
  ["origin", "তৈরি"],
  ["warranty", "ওয়ারেন্টি"],
];

/** Filled-in specifications with their labels. SKU and colours are shown with the variants instead. */
export function labelledSpecs(specs: ProductSpecs) {
  return SPEC_LABELS.flatMap(([key, label]) => (specs[key] ? [{ key, label, value: specs[key] }] : []));
}
