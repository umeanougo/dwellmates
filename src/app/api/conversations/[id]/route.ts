import { NextRequest } from "next/server";
import { session, json, error } from "@/infrastructure/http";
import { read } from "@/infrastructure/database";
import { current } from "@/modules/authentication";
import { history } from "@/modules/messaging";
import { requireThat } from "@/shared/contracts";
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { db, token } = session(req),
      uid = current(db, token);
    requireThat(uid);
    const { links, messages, moderation } = read(db);
    return json(
      history(links, messages, moderation, uid, (await params).id).map((m) => ({
        text: m.text,
        time: m.time,
        mine: m.from === uid,
      })),
    );
  } catch (e) {
    return error(e);
  }
}
