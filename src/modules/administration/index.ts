import type { DatabaseSync } from "node:sqlite";
import { current } from "../authentication";
import { requireThat } from "@/shared/contracts";
import { release } from "@/shared/contracts/version";

export function developer(db: DatabaseSync, token: string) {
  return current(db, token) === "developer";
}
export function operations(db: DatabaseSync, token: string) {
  requireThat(developer(db, token));
  const events = db
    .prepare(
      "select id,type,time,source,correlation,status,retries,error from outbox order by rowid desc",
    )
    .all() as {
    id: string;
    type: string;
    time: number;
    source: string;
    correlation: string;
    status: string;
    retries: number;
    error: string | null;
  }[];
  const activity = db
    .prepare(
      "select channel,count(*) as n from activity group by channel order by n desc",
    )
    .all() as { channel: string; n: number }[];
  return {
    release,
    environment: "Local development",
    connected: db.prepare("select 1 as ok").get()?.ok === 1,
    events: events.map((row) => ({ ...row })),
    activity: activity.map((row) => ({ ...row })),
  };
}
export type Health = ReturnType<typeof operations>;
