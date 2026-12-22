import { after } from "next/server";
import { processBatch } from "@/infrastructure/events/worker";
import { NextRequest } from "next/server";
import { current, cookieName } from "@/modules/authentication";
import { session, limit, json, error } from "@/infrastructure/http";
import { read } from "@/infrastructure/database";
import { view, command } from "@/infrastructure/database/service";
export function GET(req: NextRequest) {
  try {
    const { db, token } = session(req);
    return json(view(read(db), current(db, token)));
  } catch (e) {
    return error(e);
  }
}
export async function POST(req: NextRequest) {
  try {
    const { db, token } = session(req);
    const body = await req.json();
    limit("mutations", 180);
    if (["register", "login"].includes(body?.op)) limit("login", 15);
    const { cookie, value } = command(db, token, body);
    after(() => {
      processBatch(db);
    });
    const response = json(value);
    if (cookie !== undefined)
      response.cookies.set(cookieName, cookie, {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: cookie ? 86400 : 0,
      });
    return response;
  } catch (e) {
    return error(e);
  }
}
