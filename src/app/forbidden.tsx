export default function Denied() {
  return (
    <main className="empty">
      <h2>Access denied</h2>
      <Link className="btn" href="/">
        Back to discovery
      </Link>
    </main>
  );
}
import Link from "next/link";
