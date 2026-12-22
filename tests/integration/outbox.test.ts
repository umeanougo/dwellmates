import { expect, it } from "vitest";
import { open } from "@/infrastructure/database";
import { command } from "@/infrastructure/database/service";
import { processBatch, dispatch } from "@/infrastructure/events/worker";
import { operations } from "@/modules/administration";
it("EVENT-002 redelivery has one effect", () => {
  const db = open(":memory:");
  processBatch(db);
  db.exec("update outbox set status='pending'");
  expect(processBatch(db)).toBe(16);
  expect(db.prepare("select count(*) as n from activity").get()?.n).toBe(16);
});
it("EVENT-003 failure rolls back partial work, redacts errors and bounds retries", () => {
  const db = open(":memory:");
  const fail = () =>
    processBatch(db, (d, e) => {
      dispatch(d, e);
      throw Error("sensitive");
    });
  fail();
  expect(db.prepare("select * from activity").get()).toBeUndefined();
  expect(db.prepare("select status,retries,error from outbox").get()).toEqual({
    status: "failed",
    retries: 1,
    error: "Activity handler failed",
  });
  expect(processBatch(db)).toBe(16);
  db.exec("update outbox set status='pending', retries=0");
  fail();
  fail();
  fail();
  expect(processBatch(db)).toBe(0);
});
it("ADMIN-001 requires server-side developer principal", () => {
  const db = open(":memory:");
  const as = (id: string) => command(db, "", { op: "persona", id }).cookie!;
  expect(() => operations(db, "")).toThrow();
  expect(() => operations(db, as("p19"))).toThrow();
  expect(operations(db, as("developer")).connected).toBe(true);
});
