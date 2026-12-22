import { NextRequest } from "next/server";
import { session, json, error, limit } from "@/infrastructure/http";
import { developer, operations } from "@/modules/administration";
import { processBatch } from "@/infrastructure/events/worker";
import { requireThat } from "@/shared/contracts";
export function GET(req: NextRequest) {
  try {
    const { db, token } = session(req);
    return json(operations(db, token));
  } catch (e) {
    return error(e);
  }
}
export function POST(req: NextRequest) {
  try {
    const { db, token } = session(req);
    requireThat(developer(db, token));
    limit("processor", 30);
    processBatch(db);
    return json(operations(db, token));
  } catch (e) {
    return error(e);
  }
}
