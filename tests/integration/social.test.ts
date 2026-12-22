import { expect, it } from "vitest";
import { open, read } from "@/infrastructure/database";
import { view, command } from "@/infrastructure/database/service";
import { history } from "@/modules/messaging";
const db = open(":memory:");
const as = (id: string) => command(db, "", { op: "persona", id }).cookie!;
const alex = as("p19"),
  maya = as("p0"),
  jordan = as("provider");
it("CONNECTION-001 / 002 and MESSAGE-001 through 004 enforce the lifecycle", () => {
  const v = command(db, alex, { op: "request", id: "p0" }).value;
  const id = v.threads.find((t) => t.peer === "p0")!.id;
  expect(() => command(db, alex, { op: "request", id: "h0" })).toThrow();
  expect(() => command(db, maya, { op: "request", id: "p19" })).toThrow();
  expect(() => command(db, alex, { op: "accept", id })).toThrow();
  expect(() => command(db, alex, { op: "send", id, data: "Denied" })).toThrow();
  command(db, maya, { op: "accept", id });
  const text = "An afternoon viewing?";
  command(db, alex, { op: "send", id, data: text });
  expect(view(read(db), "p0").threads[0].unread).toBe(true);
  expect(JSON.stringify(view(read(db), "provider"))).not.toContain(text);
  expect(
    JSON.stringify(db.prepare("select * from outbox").all()),
  ).not.toContain(text);
  const s = read(db);
  expect(() =>
    history(s.links, s.messages, s.moderation, "provider", id),
  ).toThrow();
  expect(() =>
    command(db, jordan, { op: "send", id, data: "Denied" }),
  ).toThrow();
  expect(command(db, maya, { op: "read", id }).value.threads[0].unread).toBe(
    false,
  );
  command(db, maya, { op: "report", id, data: "Example" });
  command(db, maya, { op: "block", id });
  expect(() => command(db, alex, { op: "send", id, data: "Denied" })).toThrow();
  expect(
    view(read(db), "p19").items.find((i) => i.id === "h0"),
  ).toBeUndefined();
  expect(() => command(db, alex, { op: "request", id: "p0" })).toThrow();
});
it("listing requests go to the owner and support cancellation and decline", () => {
  const link = () =>
    command(db, alex, { op: "request", id: "h1" }).value.threads[0].id;
  const first = link();
  command(db, alex, { op: "cancel", id: first });
  const next = link();
  command(db, jordan, { op: "decline", id: next });
  expect(() => command(db, jordan, { op: "accept", id: next })).toThrow();
  expect(() => command(db, jordan, { op: "request", id: "h1" })).toThrow();
});
it("removed connections lose access immediately", () => {
  command(db, alex, { op: "remove", id: "sample-a" });
  expect(() =>
    command(db, alex, { op: "send", id: "sample-a", data: "Denied" }),
  ).toThrow();
});
