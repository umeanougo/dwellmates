import { enabled } from "@/infrastructure/http";
import Client from "./client";
export default function Page() {
  return enabled() ? (
    <Client />
  ) : (
    <div className="empty">
      <h1>Dwellmates</h1>Local preview disabled. See the development setup in
      README.
    </div>
  );
}
