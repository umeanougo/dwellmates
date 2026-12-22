import type { DatabaseSync } from "node:sqlite";
import { recordActivity } from "@/modules/notifications";
import { transact } from "../database";
import { sources, type Kind } from ".";
const consumers: Record<(typeof sources)[Kind], string> = {
  authentication: "Accounts",
  profiles: "Discovery",
  properties: "Discovery",
  preferences: "Discovery",
  connections: "Connections",
  messaging: "Messaging",
  moderation: "Safety",
};
type EventRow = { id: string; type: Kind; time: number; version: number };
export function dispatch(db: DatabaseSync, row: EventRow) {
  if (row.version !== 1 || !Object.hasOwn(sources, row.type))
    throw Error("Unknown event");
  recordActivity(db, row.id, consumers[sources[row.type]], row.time);
}
export function processBatch(db: DatabaseSync, handler = dispatch) {
  return transact(db, () => {
    const batch = db
      .prepare(
        "select id,type,time,version from outbox where status='pending' or (status='failed' and retries<3) order by rowid limit 50",
      )
      .all() as EventRow[];
    for (const row of batch) {
      db.exec("savepoint event_handler");
      try {
        handler(db, row);
        db.prepare(
          "update outbox set status='processed',error=null where id=?",
        ).run(row.id);
      } catch {
        db.exec("rollback to event_handler");
        db.prepare(
          "update outbox set status='failed',error='Activity handler failed',retries=retries+1 where id=?",
        ).run(row.id);
      } finally {
        db.exec("release event_handler");
      }
    }
    return batch.length;
  });
}
