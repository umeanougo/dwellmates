import { NextRequest } from "next/server";
import sharp from "sharp";
import { current } from "@/modules/authentication";
import { session, limit, json, error } from "@/infrastructure/http";
import { storePhoto } from "@/infrastructure/database/service";
import { requireThat } from "@/shared/contracts";
export async function POST(req: NextRequest) {
  try {
    const { db, token } = session(req);
    requireThat(current(db, token));
    limit("photos", 24);
    const image = sharp(await req.arrayBuffer(), {
      limitInputPixels: 18000000,
    });
    const meta = await image.metadata().catch(() => null);
    requireThat(
      meta && ["jpeg", "png", "webp"].includes(meta.format) && !meta.pages,
      "Upload a still JPG, PNG or WebP under 4 MB.",
      400,
    );
    const bytes = await image
      .rotate()
      .resize(1200, 1000, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
    return json({ url: storePhoto(db, token, bytes) });
  } catch (e) {
    return error(e);
  }
}
