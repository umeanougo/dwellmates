import { cookies, headers } from "next/headers";
import { forbidden } from "next/navigation";
import { enabled } from "@/infrastructure/http";
import { database } from "@/infrastructure/database";
import { cookieName } from "@/modules/authentication";
import { developer, operations } from "@/modules/administration";
import Dashboard from "./dashboard";
export default async function Page() {
  if (
    !enabled() ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(
      (await headers()).get("host") || "",
    )
  )
    forbidden();
  const token = (await cookies()).get(cookieName)?.value || "",
    db = database();
  if (!developer(db, token)) forbidden();
  return <Dashboard initial={operations(db, token)} />;
}
