import { blocked } from "@/modules/moderation";
import { active } from "@/modules/connections";
import { inbox, socialize } from "./social";
import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { transact, read, save, type State } from ".";
import { emitter } from "../events";
import { fixtures, personas } from "./fixtures";
import { authenticate, current, rotate } from "@/modules/authentication";
import { profileSchema, publicPerson } from "@/modules/profiles";
import { projectHome } from "@/modules/properties";
import { upsert } from "@/modules/properties/manage";
import { match, suit, explain } from "@/modules/matching";
import { requireThat, type View, type Item } from "@/shared/contracts";
export function view(state: State, id?: string): View {
  const me = state.people.find((p) => p.id === id);
  const items: Item[] = [];
  // Guest prose and portraits come only from immutable fictional fixtures.
  const samples = me
    ? undefined
    : fixtures(state.people.find((p) => p.id === "p0")?.created ?? Date.now());
  state.homes.forEach((h) => {
    if (
      (id && blocked(state.moderation, id, h.owner)) ||
      h.owner === id ||
      h.status !== "Published"
    )
      return;
    const fit = me ? suit(me, h) : undefined;
    if (
      fit &&
      !fit.eligible &&
      me?.intents.some((i) => i === "room" || i === "unit")
    )
      return;
    const item = projectHome(h);
    if (!me) {
      const demo = samples?.homes.find((sample) => sample.id === h.id);
      if (!demo || demo.title !== h.title)
        item.title = h.offer + " · " + h.type;
      item.access = "";
      item.photos = item.photos.filter((url) => url.startsWith("/images/"));
    }
    items.push({
      ...item,
      link: id ? active(state.links, id, h.owner)?.id : undefined,
      description: me ? h.description : "",
      fit: fit?.eligible ? explain(fit) : undefined,
    });
  });
  state.people.forEach((p) => {
    if (
      (id && blocked(state.moderation, id, p.id)) ||
      !p.adult ||
      p.id === id ||
      !p.intents.some((i) => ["host", "team", "room"].includes(i))
    )
      return;
    if (!me) {
      const sample = samples?.people.find((x) => x.id === p.id);
      if (sample) items.push(publicPerson(sample));
      return;
    }
    const fit = me ? match(me, p) : undefined;
    if (fit && !fit.eligible) return;
    items.push({
      ...publicPerson(p),
      link: id ? active(state.links, id, p.id)?.id : undefined,
      fit: fit ? explain(fit) : undefined,
    });
  });
  return {
    threads: id ? inbox(state, id) : [],
    logged: !!id,
    me,
    admin: id === "developer",
    items,
    saved: id ? state.saved[id] || [] : [],
    mine: state.homes.filter((h) => h.owner === id),
    demo: true,
  };
}
const envelope = z.object({
  op: z.string(),
  id: z.string().min(1).max(80).optional(),
  data: z.unknown().optional(),
  listing: z.unknown().optional(),
});
function verifyImages(db: DatabaseSync, uid: string, photos: string[]) {
  for (const url of photos)
    if (url.startsWith("/api/"))
      requireThat(
        db.prepare("select 1 from photos where id=? and owner=?").get(url, uid),
        "Invalid photo",
      );
}
export function command(db: DatabaseSync, token: string, input: unknown) {
  const { op, id, data, listing } = envelope.parse(input);
  return transact(db, () => {
    const state = read(db),
      emit = emitter(db);
    let uid = current(db, token),
      cookie: string | undefined;
    if (
      op === "persona" ||
      op === "register" ||
      op === "login" ||
      op === "logout"
    ) {
      if (op === "persona") {
        requireThat(personas.some((p) => p.id === id));
        uid = id;
      } else if (op === "logout") uid = undefined;
      else {
        if (op === "register") z.object({ adult: z.literal(true) }).parse(data);
        uid = authenticate(db, data, op === "register");
        if (op === "register") emit("UserRegistered", uid);
      }
      cookie = rotate(db, token, uid);
    } else {
      requireThat(uid, "Sign in first.", 401);
      const old = state.people.find((p) => p.id === uid);
      if (op === "profile") {
        const p = profileSchema.parse(data);
        verifyImages(db, uid, [p.photo]);
        const person = { ...p, id: uid, created: old?.created ?? Date.now() };
        if (!old) state.people.push(person);
        else {
          if (old.intents.join() !== p.intents.join())
            emit("HousingIntentChanged", uid);
          Object.assign(old, person);
        }
        emit(old ? "ProfileUpdated" : "ProfileCreated", uid);
        emit("PreferencesUpdated", uid);
        if (listing) {
          const { home, type } = upsert(state.homes, uid, listing);
          verifyImages(db, uid, home.photos);
          emit(type, home.id);
        }
      } else {
        requireThat(old, "Complete your profile first.");
        if (op === "property") {
          const { home, type } = upsert(state.homes, uid, data, id);
          verifyImages(db, uid, home.photos);
          emit(type, home.id);
        } else if (op === "save") {
          requireThat(id && view(state, uid).items.some((i) => i.id === id));
          const saved = (state.saved[uid] ??= []);
          const was = saved.includes(id);
          state.saved[uid] = was
            ? saved.filter((k) => k !== id)
            : saved.concat(id);
          emit(was ? "ItemUnsaved" : "ItemSaved", id);
        } else {
          requireThat(id);
          socialize(state, uid, op, id, data, view(state, uid).items, emit);
        }
      }
      save(db, state);
    }
    return { value: view(state, uid), cookie };
  });
}
export function storePhoto(db: DatabaseSync, token: string, bytes: Uint8Array) {
  const uid = current(db, token);
  requireThat(uid);
  const path = "/api/photos/" + randomUUID() + ".webp";
  db.prepare("insert into photos values(?,?,?)").run(path, uid, bytes);
  return path;
}
