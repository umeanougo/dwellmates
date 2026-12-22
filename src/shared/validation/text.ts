import { z } from "zod";
export const publicText = (n: number) =>
  z
    .string()
    .trim()
    .max(n)
    .refine(
      (s) =>
        !/@|https?:|www\.|(?:\d[\s().+-]*){7}|\b\d+\s+\w+[\w .-]*\s+(?:ave|avenue|st|street|road|rd|drive|dr|blvd|way|lane|court|crescent|place)\b/i.test(
          s,
        ),
      "Remove contact details and street addresses.",
    );
export const photo = z
  .string()
  .regex(
    /^\/(images\/(home([0-9]|1[0-5])|person([0-9]|1[0-9]))|api\/photos\/[a-f0-9-]{36})\.webp$/,
  );
export const areaSchema = (ids: string[]) =>
  z.string().refine((v) => ids.includes(v), "Choose a GTA location.");
