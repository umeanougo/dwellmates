const tree: Record<string, string[]> = {
  Canada: ["Ontario"],
  Ontario: [
    "Toronto",
    "Mississauga",
    "Brampton",
    "Vaughan",
    "Markham",
    "Richmond Hill",
    "Oakville",
    "Pickering",
    "Ajax",
  ],
  Toronto: [
    "Downtown Toronto",
    "North York",
    "Scarborough",
    "Etobicoke",
    "York",
    "East York",
  ],
  Etobicoke: [
    "Mimico",
    "Humber Bay Shores",
    "Islington",
    "The Kingsway",
    "Rexdale",
  ],
  Mississauga: [
    "City Centre",
    "Cooksville",
    "Port Credit",
    "Erin Mills",
    "Meadowvale",
    "Streetsville",
  ],
  "Downtown Toronto": [
    "King West",
    "Liberty Village",
    "The Annex",
    "CityPlace",
    "Queen West",
  ],
};
export const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
export const labels: Record<string, string> = Object.fromEntries(
  ["Canada", ...Object.values(tree).flat()].map((n) => [slug(n), n]),
);
export const areas = Object.keys(labels).slice(2);
export function contains(parent: string, child: string): boolean {
  return (
    parent === child ||
    !!tree[labels[parent]]?.some((k) => contains(slug(k), child))
  );
}
export const overlap = (a: string, b: string) =>
  contains(a, b) || contains(b, a);
export const areaName = (id: string) =>
  [
    labels[id],
    ...["etobicoke", "toronto", "mississauga"]
      .filter((p) => p !== id && contains(p, id))
      .slice(0, 1)
      .map((p) => labels[p]),
  ].join(", ");
