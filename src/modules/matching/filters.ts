import type { Item } from "@/shared/contracts";
import { contains, labels } from "../locations";
export const initial = {
  area: "",
  min: "",
  max: "",
  move: "",
  offer: "",
  type: "",
  furnishing: "",
  beds: "",
  baths: "",
  spaces: "",
  pet: "",
  smoke: "",
  lease: "",
  amenities: [] as string[],
  text: "",
};
export type Filters = typeof initial;
export const sorts = [
  "Recommended",
  "Highest compatibility",
  "Lowest price",
  "Highest price",
  "Recently added",
];
export const price = (i: Item) => ("rent" in i ? i.rent : i.min);
export function filterItems(
  items: Item[],
  tab: number,
  f: Filters,
  sort: string,
) {
  const found = items.filter((i) => {
    const home = "rent" in i;
    if ((tab === 1 && home) || (tab === 2 && !home)) return false;
    if (
      (f.min && Number(f.min) > (home ? i.rent : i.max)) ||
      (f.max && Number(f.max) < price(i))
    )
      return false;
    if (
      f.area &&
      !(home ? [i.area] : i.locations).some((l) => contains(f.area, l))
    )
      return false;
    if (f.move && (home ? i.available : i.move) > f.move) return false;
    if (
      (f.smoke && (home ? i.smoke : i.traits.smoke) !== f.smoke) ||
      (f.lease && f.lease !== i.lease)
    )
      return false;
    if (f.pet && !(home ? i.allows.some((x) => x === f.pet) : i.pet === f.pet))
      return false;
    if (
      f.text &&
      !(
        home
          ? [i.title, i.description, labels[i.area], ...i.amenities]
          : [i.name, i.bio, ...i.locations.map((l) => labels[l])]
      )
        .join(" ")
        .toLowerCase()
        .includes(f.text.toLowerCase())
    )
      return false;
    if (!home)
      return !(
        f.offer ||
        f.type ||
        f.furnishing ||
        f.beds ||
        f.baths ||
        f.spaces ||
        f.amenities.length
      );
    return (
      (!f.offer || i.offer === f.offer) &&
      (!f.type || i.type === f.type) &&
      (!f.furnishing || i.furnished === (f.furnishing === "Furnished")) &&
      i.beds >= +f.beds &&
      i.baths >= +f.baths &&
      i.spaces >= +f.spaces &&
      f.amenities.every((a) => i.amenities.some((b) => b === a))
    );
  });
  const rank = (a: Item, b: Item) =>
    (b.fit?.score ?? -1) - (a.fit?.score ?? -1);
  if (sort === sorts[0] && !tab) {
    const homes = found.filter((i) => "rent" in i).sort(rank),
      people = found.filter((i) => "name" in i).sort(rank);
    return Array.from(
      { length: Math.max(homes.length, people.length) },
      (_, i) => [homes[i], people[i]],
    )
      .flat()
      .filter(Boolean);
  }
  return found.sort(
    sort === sorts[2]
      ? (a, b) => price(a) - price(b)
      : sort === sorts[3]
        ? (a, b) => price(b) - price(a)
        : sort === sorts[4]
          ? (a, b) => b.created - a.created
          : rank,
  );
}
