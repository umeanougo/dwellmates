import type { Property } from ".";
import { propertySchema } from ".";
import { requireThat } from "@/shared/contracts";
import { randomUUID } from "node:crypto";
export function upsert(
  homes: Property[],
  owner: string,
  data: unknown,
  id?: string,
) {
  const before = homes.find((h) => h.id === id);
  requireThat(!id || before?.owner === owner);
  const value = propertySchema.parse(data);
  const home = {
    ...value,
    id: before?.id ?? randomUUID(),
    owner,
    created: before?.created ?? Date.now(),
  };
  const previous = before?.status;
  if (before) Object.assign(before, home);
  else homes.unshift(home);
  return {
    home,
    type:
      home.status === "Published" && previous !== "Published"
        ? "PropertyPublished"
        : home.status !== "Published" && previous === "Published"
          ? "PropertyUnavailable"
          : "PropertyUpdated",
  } as const;
}
