import type { DatabaseSync } from "node:sqlite";
/** A local activity projection. Deliberately has no delivery provider or message content. */
export function recordActivity(
  db: DatabaseSync,
  event: string,
  channel: string,
  time: number,
) {
  db.prepare("insert or ignore into activity values(?,?,?)").run(
    event,
    channel,
    time,
  );
}
