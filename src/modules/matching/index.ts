import type { Person } from "../profiles";
import type { Property } from "../properties";
import { overlap, labels } from "../locations";
import { keys, traitNames, type hardKeys } from "../preferences";
type Key = (typeof hardKeys)[number];
export const weights = {
  budget: 25,
  location: 25,
  timing: 15,
  pets: 15,
  smoke: 10,
  lifestyle: 10,
};
export type Fit = {
  score: number | null;
  eligible: boolean;
  reasons: string[];
  differences: string[];
  missing: string[];
};
type Internal = Fit & { failures: string[] };
function evaluate(a: Person, b: Person | Property, w: typeof weights) {
  const home = "rent" in b;
  const result: Internal = {
    score: null,
    eligible: true,
    reasons: [],
    differences: [],
    missing: [],
    failures: [],
  };
  let total = 0,
    points = 0,
    known = 0;
  function check(
    k: Key,
    weight: number,
    value: boolean | undefined,
    yes: string,
    no: string,
    missing: string = k,
    credit = 1,
  ) {
    total += weight;
    if (value === undefined) result.missing.push(missing);
    else {
      known++;
      if (value) {
        points += weight * credit;
        result.reasons.push(yes);
      } else result.differences.push(no);
    }
    if (!value && a.hard.includes(k)) result.failures.push(k);
  }
  const unit = home && b.basis === "Entire unit";
  const cap = unit ? a.unitMax : a.max;
  const low = unit ? 0 : a.min;
  const cost = home ? b.rent : b.max;
  const area = a.locations.find((x) =>
    (home ? [b.area] : b.locations).some((y) => overlap(x, y)),
  );
  check(
    "budget",
    w.budget,
    cap && cost ? low <= cost && (home ? cost : b.min) <= cap : undefined,
    home
      ? "Within your " + (unit ? "whole-unit" : "monthly") + " budget"
      : "Your monthly budgets overlap",
    "Outside your budget",
    unit ? "Whole-unit budget" : "Monthly budget",
  );
  check(
    "location",
    w.location,
    a.locations.length && (home ? b.area : b.locations.length)
      ? !!area
      : undefined,
    "Shared area · " + labels[area!],
    "Different locations",
  );
  const date = home ? b.available : b.move;
  const gap = Math.abs(Date.parse(date) - Date.parse(a.move)) / 86400000;
  check(
    "timing",
    w.timing,
    a.move && date ? gap <= 31 : undefined,
    gap === 0 ? "Same move-in date" : "Move-in dates " + gap + " days apart",
    "Move-in dates over a month apart",
    "Move-in date",
    1 - gap / 62,
  );
  if (
    a.accepts !== null ||
    a.hard.includes("pets") ||
    (home && a.pet && a.pet !== "None")
  ) {
    const compatible = home
      ? (a.accepts === null || b.pets.every((p) => a.accepts?.includes(p))) &&
        (!a.pet || a.pet === "None" || b.allows.includes(a.pet))
      : b.pet === "None" || !!(b.pet && a.accepts?.includes(b.pet));
    check(
      "pets",
      w.pets,
      (!home && !b.pet) ||
        (home && !a.pet && a.hard.includes("pets")) ||
        (!a.accepts && a.hard.includes("pets"))
        ? undefined
        : compatible,
      "Compatible pet preferences",
      "Check pet preferences",
    );
  }
  if (a.wants.smoke || a.hard.includes("smoke")) {
    const smoke = home ? b.smoke : b.traits.smoke;
    check(
      "smoke",
      w.smoke,
      smoke && a.wants.smoke ? smoke === a.wants.smoke : undefined,
      "Smoking preference fits",
      "Different smoking habits",
    );
  }
  const relevant = home
    ? []
    : keys.filter((k) => k !== "smoke" && (a.wants[k] || a.hard.includes(k)));
  const lease = a.lease !== "Flexible" || a.hard.includes("lease");
  const extra =
    w.lifestyle /
    (relevant.length + Number(lease) + Number(home && !!a.amenities.length) ||
      1);
  if (lease)
    check(
      "lease",
      extra,
      a.lease === "Flexible" || !b.lease
        ? undefined
        : b.lease === "Flexible" || a.lease === b.lease,
      "Compatible lease terms",
      "Different lease terms",
    );
  if (!home)
    for (const k of relevant)
      check(
        k,
        extra,
        b.traits[k] && a.wants[k] ? b.traits[k] === a.wants[k] : undefined,
        traitNames[k] + " fits",
        "Different " + traitNames[k].toLowerCase(),
        traitNames[k],
      );
  if (home && a.amenities.length) {
    total += extra;
    known++;
    const found = a.amenities.filter((k) =>
      b.amenities.some((m) => m === k),
    ).length;
    points += (extra * found) / a.amenities.length;
    if (found === a.amenities.length)
      result.reasons.push("All preferred amenities");
    else result.differences.push("Some preferred amenities missing");
  }
  result.eligible = !result.failures.length;
  if (known >= 3 && total > 0)
    result.score = Math.max(0, Math.min(100, (100 * points) / total));
  return result;
}
function reject(): Internal {
  return {
    eligible: false,
    score: null,
    reasons: [],
    differences: [],
    missing: [],
    failures: ["eligibility"],
  };
}
export function match(a: Person, b: Person, w = weights): Internal {
  if (
    a.id === b.id ||
    !a.adult ||
    !b.adult ||
    !(
      (a.intents.includes("team") && b.intents.includes("team")) ||
      (a.intents.includes("host") && b.intents.includes("room")) ||
      (a.intents.includes("room") && b.intents.includes("host"))
    )
  )
    return reject();
  const x = evaluate(a, b, w),
    y = evaluate(b, a, w);
  return {
    ...x,
    failures: [...x.failures, ...y.failures],
    eligible: x.eligible && y.eligible,
    score:
      x.score === null || y.score === null
        ? null
        : Math.round((x.score + y.score) / 2),
  };
}
export function suit(a: Person, b: Property, w = weights): Internal {
  if (
    a.id === b.owner ||
    !a.adult ||
    b.status !== "Published" ||
    !a.intents.includes(b.offer === "Entire property" ? "unit" : "room")
  )
    return reject();
  const x = evaluate(a, b, w);
  if (x.score !== null) x.score = Math.round(x.score);
  return x;
}
export function explain({
  eligible,
  score,
  reasons,
  differences,
  missing,
}: Internal): Fit {
  return { eligible, score, reasons, differences, missing };
}
