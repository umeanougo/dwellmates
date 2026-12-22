import { initialSocial, type Social } from "./social";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { fixtures } from "./fixtures";
import { emitter } from "../events";
import type { Person } from "@/modules/profiles";
import type { Property } from "@/modules/properties";
export type State = Social & {
  people: Person[];
  homes: Property[];
  saved: Record<string, string[]>;
};
export function transact<T>(db: DatabaseSync, fn: () => T) {
  db.exec("begin immediate");
  try {
    const value = fn();
    db.exec("commit");
    return value;
  } catch (e) {
    db.exec("rollback");
    throw e;
  }
}
export function open(file: string) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
 create table if not exists workspace(id integer primary key, data text not null);
 create table if not exists accounts(id text primary key,email text unique,salt text,hash blob);
 create table if not exists sessions(token text primary key,uid text,expires integer);
 create table if not exists photos(id text primary key,owner text,bytes blob);
 create table if not exists outbox(id text primary key,type text,version integer,time integer,source text,aggregate text,correlation text,payload text,status text default 'pending',retries integer default 0,error text);
 create table if not exists activity(event text primary key,channel text,time integer);
 create table if not exists limits(key text primary key,n integer,until integer);`);
  transact(db, () => {
    if (!db.prepare("select 1 from workspace").get()) {
      const state: State = {
        ...fixtures(Date.now()),
        ...initialSocial(),
        saved: { p19: ["h1", "p1"] },
      };
      db.prepare("insert into workspace values(1,?)").run(
        JSON.stringify(state),
      );
      state.homes.forEach((h) => emitter(db)("PropertyPublished", h.id));
    } else if (
      db
        .prepare(
          "select 1 from workspace where json_extract(data,'$.links') is null",
        )
        .get()
    ) {
      save(db, read(db));
    }
  });
  return db;
}
let cache: DatabaseSync | undefined;
export function database() {
  if (!cache) {
    mkdirSync(".local", { recursive: true, mode: 0o700 });
    cache = open(
      process.env.DWELL_TEST === "1"
        ? ".local/test-" + process.env.DWELL_RUN + ".sqlite"
        : ".local/dwell.sqlite",
    );
  }
  return cache;
}
export function read(db: DatabaseSync): State {
  const state = JSON.parse(
    String(db.prepare("select data from workspace where id=1").get()!.data),
  );
  return state.links ? state : { ...state, ...initialSocial() };
}
export function save(db: DatabaseSync, state: State) {
  db.prepare("update workspace set data=? where id=1").run(
    JSON.stringify(state),
  );
}
