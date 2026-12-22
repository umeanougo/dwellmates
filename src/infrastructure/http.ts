import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { database } from "./database";
import { cookieName } from "@/modules/authentication";
import { Refusal, requireThat } from "@/shared/contracts";
export const enabled = () =>
  process.env.NODE_ENV === "development" &&
  process.env.DWELLMATES_DEMO === "1" &&
  !process.env.VERCEL;
export function session(req: NextRequest) {
  requireThat(
    enabled() &&
      /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get("host") || ""),
  );
  requireThat(
    !req.headers.has("sec-fetch-site") ||
      ["same-origin", "none"].includes(req.headers.get("sec-fetch-site")!),
  );
  if (req.method === "POST") {
    requireThat(
      req.headers.get("origin") === "http://" + req.headers.get("host"),
    );
    const size = Number(req.headers.get("content-length"));
    requireThat(
      size > 0 &&
        size <= (req.nextUrl.pathname === "/api/photos" ? 4000000 : 40000),
      "Request too large.",
      413,
    );
  }
  return { db: database(), token: req.cookies.get(cookieName)?.value || "" };
}
export function limit(key: string, max: number) {
  const db = database(),
    now = Date.now();
  db.prepare("delete from limits where until<=?").run(now);
  const row = db
    .prepare(
      "insert into limits values(?,1,?) on conflict(key) do update set n=n+1 returning n",
    )
    .get(key, now + 60000)!;
  requireThat(
    Number(row.n) <= max,
    "Too many attempts. Try again in a minute.",
    429,
  );
}
export function json(value: unknown, status = 200) {
  return NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function error(e: unknown) {
  if (e instanceof Refusal) return json({ error: e.message }, e.status);
  if (e instanceof ZodError) return json({ error: e.issues[0].message }, 400);
  if (e instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
  return json({ error: "Could not complete that action." }, 500);
}
