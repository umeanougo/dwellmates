import { expect, it } from "vitest";
import { fixtures } from "@/infrastructure/database/fixtures";
import { match, suit } from "@/modules/matching";
import { contains } from "@/modules/locations";
import { profileSchema, type Person } from "@/modules/profiles";
import { propertySchema } from "@/modules/properties";
const { people, homes } = fixtures(Date.UTC(2026, 11, 20));
const a = people[19],
  b: Person = { ...a, id: "other" };
it("validates the demonstration fixtures", () => {
  people.forEach((p) => profileSchema.parse(p));
  homes.forEach((p) => propertySchema.parse(p));
});
it("MATCH-001 overlapping", () => expect(match(a, b).eligible).toBe(true));
it("MATCH-002 mandatory", () =>
  expect(match(a, { ...b, min: 1700, max: 2100 }).eligible).toBe(false));
it("MATCH-003 inclusive", () =>
  expect(match(a, { ...b, min: 1650 }).eligible).toBe(true));
it("MATCH-004 reciprocal pet veto", () =>
  expect(
    match({ ...a, pet: "Dog" }, { ...b, hard: ["pets"], accepts: ["Cat"] })
      .eligible,
  ).toBe(false));
it("MATCH-005 soft differences", () => {
  const r = match(a, { ...b, traits: { ...b.traits, sleep: "Night owl" } });
  expect(r.eligible).toBe(true);
  expect(r.score!).toBeLessThan(match(a, b).score!);
});
it("MATCH-006 one sided veto", () =>
  expect(
    match(a, { ...b, hard: ["smoke"], wants: { smoke: "Outdoors only" } })
      .eligible,
  ).toBe(false));
it("MATCH-007 self", () => expect(match(a, a).eligible).toBe(false));
it("MATCH-008 missing mandatory", () =>
  expect(match({ ...a, traits: {} }, { ...b, hard: ["smoke"] }).eligible).toBe(
    false,
  ));
it("MATCH-009 deterministic symmetric bounded", () => {
  for (const c of people) {
    const r = match(a, c);
    expect(r).toEqual(match(a, c));
    expect(r.score).toEqual(match(c, a).score);
    if (r.score !== null) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
    }
  }
});
it("MATCH-010 compare whole units only with explicit unit budget", () => {
  expect(suit(a, homes[1]).eligible).toBe(true);
  expect(suit({ ...a, unitMax: 0, max: 5000 }, homes[1]).eligible).toBe(false);
});
it("LOCATION-001 hierarchical search", () =>
  expect(contains("toronto", "mimico")).toBe(true));
it("LOCATION-002 independent districts", () =>
  expect(contains("etobicoke", "scarborough")).toBe(false));
it("sparse answers produce no percentage", () => {
  const sparse = {
    ...a,
    hard: [],
    lease: "Flexible" as const,
    accepts: null,
    move: "",
    wants: {},
  };
  expect(match(sparse, { ...sparse, id: "second" }).score).toBeNull();
});
it("whole-unit affordability and occupancy never imply a split", () => {
  expect(
    suit({ ...a, unitMax: 1500 }, { ...homes[1], spaces: 4 }).eligible,
  ).toBe(false);
});
it("a pet-free lifestyle alone does not veto a dog owner", () => {
  expect(
    match({ ...a, pet: "None", accepts: null }, { ...b, pet: "Dog" }).eligible,
  ).toBe(true);
});
it("incompatible intents are rejected even at a perfect score", () => {
  expect(
    match({ ...a, intents: ["host"] }, { ...b, intents: ["host"] }).eligible,
  ).toBe(false);
});
