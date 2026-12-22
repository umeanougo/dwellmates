import { it, expect, afterEach } from "vitest";
import { open, read } from "@/infrastructure/database";
import { command, view } from "@/infrastructure/database/service";
import { current } from "@/modules/authentication";
const db = open(":memory:");
const as = (id: string) => command(db, "", { op: "persona", id }).cookie!;
afterEach(() => db.exec("delete from sessions"));
it("AUTH-001 local scrypt registration, logout and login", () => {
  const data = {
    email: "unit@example.invalid",
    password: crypto.randomUUID(),
    adult: true,
  };
  const { cookie } = command(db, "", { op: "register", data });
  expect(current(db, cookie!)).toBeTruthy();
  command(db, cookie!, { op: "logout" });
  expect(current(db, cookie!)).toBeUndefined();
  expect(command(db, "", { op: "login", data }).value.logged).toBe(true);
  expect(() =>
    command(db, "", {
      op: "login",
      data: { ...data, password: crypto.randomUUID() },
    }),
  ).toThrow();
});
it("AUTH-002 anonymous writes denied", () =>
  expect(() => command(db, "", { op: "save", id: "h0" })).toThrow());
it("PROFILE-001 / PROFILE-002 multiple intentions preserve other information", () => {
  const token = as("p19"),
    p = read(db).people[19];
  const v = command(db, token, {
    op: "profile",
    data: { ...p, intents: ["team", "room", "list"] },
  }).value;
  expect(v.me).toEqual({ ...p, intents: ["team", "room", "list"] });
});
it("PROPERTY-001 / PROPERTY-002 / PROPERTY-003 / EVENT-001", () => {
  const token = as("provider");
  const mine = view(read(db), "provider").mine;
  const added = command(db, token, {
    op: "property",
    data: { ...mine[0], title: "Another home" },
  }).value.mine;
  expect(added.length).toBe(mine.length + 1);
  const h = added[0];
  expect(view(read(db)).items.some((i) => i.id === h.id)).toBe(true);
  command(db, token, {
    op: "property",
    id: h.id,
    data: { ...h, status: "Paused" },
  });
  expect(view(read(db)).items.some((i) => i.id === h.id)).toBe(false);
  expect(
    db
      .prepare("select type from outbox where aggregate=? order by rowid desc")
      .get(h.id)?.type,
  ).toBe("PropertyUnavailable");
});
it("PROPERTY-004 prevents owner spoofing", () =>
  expect(() =>
    command(db, as("p0"), {
      op: "property",
      id: "h1",
      data: read(db).homes[0],
    }),
  ).toThrow());
it("PRIVACY-001 public projections omit contact, sensitive traits and private filters", () => {
  const data = JSON.stringify(view(read(db)));
  expect(data).not.toMatch(
    /"(email|gender|age|hard|accepts|wants|password|owner|fit)":/,
  );
});

it("guest cards never contain edits to mock personas, uploaded images or author prose", () => {
  const state = read(db);
  state.people[0].name = "Private alias";
  state.people[0].bio = "Private text";
  state.homes[0].access = "Private detail";
  state.homes[0].title = "Private title";
  state.homes[0].photos = ["/api/photos/" + crypto.randomUUID() + ".webp"];
  const guest = JSON.stringify(view(state));
  expect(guest).not.toMatch(/Private (alias|text|detail|title)|api\/photos/);
  expect(guest).toContain("Maya");
});
it("registration and profile updates reject missing adult eligibility", () => {
  expect(() =>
    command(db, "", {
      op: "register",
      data: { email: "test@example.invalid", password: crypto.randomUUID() },
    }),
  ).toThrow();
  expect(() =>
    command(db, as("p0"), {
      op: "profile",
      data: { ...read(db).people[0], adult: false },
    }),
  ).toThrow();
});
it("combined onboarding and listing creation roll back as one unit", () => {
  const before = read(db).people[0];
  expect(() =>
    command(db, as("p0"), {
      op: "profile",
      data: { ...before, name: "Changed" },
      listing: { rent: 0 },
    }),
  ).toThrow();
  expect(read(db).people[0]).toEqual(before);
});
