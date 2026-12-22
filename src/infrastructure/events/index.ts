import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
export const sources = {
  ConnectionRequested: "connections",
  ConnectionAccepted: "connections",
  ConnectionDeclined: "connections",
  ConnectionCancelled: "connections",
  ConnectionRemoved: "connections",
  MessageSent: "messaging",
  UserBlocked: "moderation",
  UserReported: "moderation",
  UserRegistered: "authentication",
  ProfileCreated: "profiles",
  ProfileUpdated: "profiles",
  HousingIntentChanged: "profiles",
  PreferencesUpdated: "preferences",
  PropertyPublished: "properties",
  PropertyUnavailable: "properties",
  PropertyUpdated: "properties",
  ItemSaved: "profiles",
  ItemUnsaved: "profiles",
} as const;
export type Kind = keyof typeof sources;
export function emitter(db: DatabaseSync) {
  const correlation = randomUUID();
  return (type: Kind, id: string) =>
    db
      .prepare(
        "insert into outbox(id,type,version,time,source,aggregate,correlation,payload) values(?,?,1,?,?,?,?,?)",
      )
      .run(
        randomUUID(),
        type,
        Date.now(),
        sources[type],
        id,
        correlation,
        "{}",
      );
}
