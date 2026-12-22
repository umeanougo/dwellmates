import { z } from "zod";
import { areas } from "../locations";
import { pets, traitSchema, hardKeys, leaseOptions } from "../preferences";
import { publicText, photo, areaSchema } from "@/shared/validation/text";
export const intents = {
  team: "Rent together",
  room: "Find a room",
  unit: "Find an entire place",
  host: "Fill a room",
  list: "List a place",
};
export type Intent = keyof typeof intents;
export const intentKeys = Object.keys(intents) as Intent[];
export const jobs = [
  "Student",
  "Employed",
  "Self-employed",
  "Other",
  "Prefer not to say",
] as const;
export const ages = [
  "Prefer not to say",
  "18–24",
  "25–34",
  "35–44",
  "45–54",
  "55+",
] as const;
const range = z.number().int().min(0).max(100000);
export const profileSchema = z
  .object({
    name: publicText(50),
    photo: photo.or(z.literal("")),
    bio: publicText(450),
    adult: z.literal(true),
    age: z.enum(ages),
    gender: z.string().trim().max(40),
    job: z.enum(jobs),
    intents: z.array(z.enum(intentKeys)).min(1).max(5),
    count: z.number().int().min(1).max(20),
    locations: z.array(areaSchema(areas)).max(30),
    min: range,
    max: range,
    unitMax: range,
    move: z.iso.date().or(z.literal("")),
    lease: z.enum(leaseOptions),
    pet: z.enum(["", "None", ...pets]),
    accepts: z.array(z.enum(pets)).nullable(),
    traits: traitSchema,
    wants: traitSchema,
    hard: z.array(z.enum(hardKeys)).max(16),
    amenities: z.array(z.string().max(30)).max(12),
  })
  .superRefine((p, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (!p.name) fail("Enter a display name.");
    if (p.intents.some((i) => i !== "list")) {
      if (!p.locations.length || !p.move)
        fail("Choose a location and move-in date.");
      if (
        p.intents.some((i) => i !== "unit" && i !== "list") &&
        (!p.max || p.max < p.min)
      )
        fail("Check your monthly budget range.");
      if (p.intents.includes("unit") && !p.unitMax)
        fail("Set a whole-unit budget.");
    }
  });
export type Profile = z.infer<typeof profileSchema>;
export const blank: Profile = {
  name: "",
  photo: "",
  bio: "",
  adult: true,
  age: "Prefer not to say",
  gender: "",
  job: "Prefer not to say",
  intents: [],
  count: 1,
  locations: [],
  min: 0,
  max: 0,
  unitMax: 0,
  move: "",
  lease: "Flexible",
  pet: "",
  accepts: null,
  traits: {},
  wants: {},
  hard: ["budget", "location"],
  amenities: [],
};
export type Person = Profile & { id: string; created: number };
export const publicPerson = (p: Person) => ({
  id: p.id,
  name: p.name,
  photo: p.photo,
  bio: p.bio,
  job: p.job,
  intents: p.intents.filter((i) => i !== "list"),
  locations: p.locations,
  min: p.min,
  max: p.max,
  move: p.move,
  lease: p.lease,
  pet: p.pet,
  traits: p.traits,
  created: p.created,
});
export type CardPerson = ReturnType<typeof publicPerson>;
