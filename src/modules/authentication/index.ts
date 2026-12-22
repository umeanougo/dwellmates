import {
  randomBytes,
  createHash,
  scryptSync,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { requireThat } from "@/shared/contracts";
import { z } from "zod";
const credentials = z.object({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(10).max(128),
});
function derive(value: string, salt: string) {
  return scryptSync(value, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 });
}
function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export const cookieName = "dwell_session";
export function authenticate(db: DatabaseSync, data: unknown, signup: boolean) {
  const { email, password } = credentials.parse(data);
  const row = db.prepare("select * from accounts where email=?").get(email);
  if (signup) {
    requireThat(!row, "Unable to register. Try signing in.", 409);
    const id = randomUUID(),
      salt = randomBytes(16).toString("hex");
    db.prepare("insert into accounts values(?,?,?,?)").run(
      id,
      email,
      salt,
      derive(password, salt),
    );
    return id;
  }
  const hash = derive(password, String(row?.salt));
  requireThat(
    row && timingSafeEqual(hash, row.hash as Uint8Array),
    "Incorrect email or password.",
    401,
  );
  return String(row.id);
}
export function current(db: DatabaseSync, token: string) {
  return db
    .prepare("select uid from sessions where token=? and expires>?")
    .get(digest(token), Date.now())?.uid as string | undefined;
}
export function rotate(db: DatabaseSync, old: string, id?: string) {
  db.prepare("delete from sessions where token=? or expires<=?").run(
    digest(old),
    Date.now(),
  );
  if (!id) return "";
  const key = randomBytes(32).toString("hex");
  db.prepare("insert into sessions values(?,?,?)").run(
    digest(key),
    id,
    Date.now() + 86400000,
  );
  return key;
}
