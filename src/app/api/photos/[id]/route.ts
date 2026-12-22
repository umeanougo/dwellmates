import { NextRequest } from "next/server";
import { current } from "@/modules/authentication";
import { session, error } from "@/infrastructure/http";
import { read } from "@/infrastructure/database";
import { view } from "@/infrastructure/database/service";
import { requireThat } from "@/shared/contracts";
export function GET(req: NextRequest) {
  try {
    const { db, token } = session(req),
      uid = current(db, token),
      url = req.nextUrl.pathname;
    const row = db.prepare("select * from photos where id=?").get(url);
    const visible = view(read(db), uid);
    requireThat(
      row &&
        uid &&
        (row.owner === uid ||
          visible.threads.some((t) => t.photo === url) ||
          visible.items.some((i) =>
            "photos" in i ? i.photos.includes(url) : i.photo === url,
          )),
    );
    return new Response(new Uint8Array(row.bytes as Uint8Array), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return error(e);
  }
}
