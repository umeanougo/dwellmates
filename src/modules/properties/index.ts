import { z } from "zod";
import { areas } from "../locations";
import { pets, leaseOptions, traits } from "../preferences";
import { publicText, photo, areaSchema } from "@/shared/validation/text";
export const types = [
  "Apartment",
  "Condominium",
  "Detached house",
  "Semi-detached house",
  "Townhouse",
  "Basement apartment",
  "Studio",
  "Duplex",
  "Other",
] as const;
export const offers = [
  "Private room",
  "Shared room",
  "Entire property",
] as const;
export const bases = ["Per room", "Per person", "Entire unit"] as const;
export const states = [
  "Draft",
  "Published",
  "Paused",
  "Rented",
  "Archived",
] as const;
export const features = [
  "Parking",
  "Laundry",
  "Balcony",
  "Gym",
  "Air conditioning",
  "Dishwasher",
  "Elevator",
  "Outdoor space",
  "Pool",
] as const;
const count = z.number().int().min(1).max(100);
export const propertySchema = z
  .object({
    title: publicText(90).refine(Boolean, "Add a title."),
    description: publicText(1200),
    type: z.enum(types),
    offer: z.enum(offers),
    basis: z.enum(bases),
    rent: z.number().int().min(1).max(100000),
    utilities: z.boolean(),
    furnished: z.boolean(),
    beds: z.number().int().min(0).max(100),
    baths: z.number().min(0.5).max(100).multipleOf(0.5),
    spaces: count,
    available: z.iso.date(),
    lease: z.enum(leaseOptions),
    area: areaSchema(areas),
    photos: z.array(photo).max(5),
    access: publicText(150),
    pets: z.array(z.enum(pets)).max(3),
    allows: z.array(z.enum(pets)).max(3),
    smoke: z.enum(traits.smoke),
    amenities: z.array(z.enum(features)).max(12),
    status: z.enum(states),
  })
  .refine(
    (p) => (p.offer === "Entire property") === (p.basis === "Entire unit"),
    "Select the correct rent basis for this space.",
  );
export type Listing = z.infer<typeof propertySchema>;
export type Property = Listing & { id: string; owner: string; created: number };
export const emptyListing: Listing = {
  title: "",
  description: "",
  type: "Apartment",
  offer: "Private room",
  basis: "Per room",
  rent: 0,
  utilities: false,
  furnished: false,
  beds: 1,
  baths: 1,
  spaces: 1,
  available: "",
  lease: "Flexible",
  area: "",
  photos: [],
  access: "",
  pets: [],
  allows: [],
  smoke: "Non-smoker",
  amenities: [],
  status: "Draft",
};
export function projectHome(p: Property) {
  const { owner, ...value } = p;
  void owner;
  return value;
}
export type CardHome = ReturnType<typeof projectHome>;
