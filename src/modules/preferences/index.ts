import { z } from "zod";
export const pets = ["Dog", "Cat", "Other pet"] as const;
export const traits = {
  smoke: ["Non-smoker", "Outdoors only", "Indoors"],
  alcohol: ["Never", "Occasionally", "Regularly"],
  clean: ["Very tidy", "Tidy", "Relaxed"],
  sleep: ["Early bird", "Night owl", "Flexible"],
  work: ["On-site", "Hybrid", "Remote"],
  guests: ["Rarely", "Sometimes", "Often"],
  social: ["Independent", "Balanced", "Sociable"],
  noise: ["Quiet", "Moderate", "Lively"],
};
export const traitNames = {
  smoke: "Smoking",
  alcohol: "Alcohol",
  clean: "Cleanliness",
  sleep: "Sleep schedule",
  work: "Work setup",
  guests: "Guests",
  social: "Social style",
  noise: "Noise level",
};
export type Trait = keyof typeof traits;
export const keys = Object.keys(traits) as Trait[];
export const leaseOptions = [
  "Flexible",
  "1 month",
  "3 months",
  "6 months",
  "12 months",
] as const;
export const hardKeys = [
  "budget",
  "location",
  "timing",
  "pets",
  "lease",
  ...keys,
] as const;
export const traitSchema = z
  .partialRecord(z.enum(keys), z.string())
  .refine(
    (t) => keys.every((k) => !t[k] || traits[k].includes(t[k]!)),
    "Invalid lifestyle choice",
  );
export const sensitiveExclusionsEnabled = false as const;
