"use client";
import { useState } from "react";
import {
  ArrowRight,
  Database,
  Activity,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { registry, type Health } from "@/modules/administration/registry";
export default function Dashboard({ initial }: { initial: Health }) {
  const [data, update] = useState(initial),
    [query, filter] = useState(""),
    [status, choose] = useState(""),
    [error, warn] = useState("");
  async function fetchData(run = false) {
    try {
      const response = await fetch(
        "/api/developer",
        run ? { method: "POST", body: "{}" } : { cache: "no-store" },
      );
      if (response.status === 403) {
        location.reload();
        return;
      }
      if (!response.ok) throw Error("Refresh failed");
      update(await response.json());
      warn("");
    } catch {
      warn("Cannot refresh. Try again later.");
    }
  }
  const rows = data.events.filter(
    (e) =>
      (!status || status === e.status) &&
      [e.type, e.source, e.correlation]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const count = (s: string) => data.events.filter((e) => e.status === s).length;
  return (
    <main className="wrap section ops">
      <div className="actions">
        <Link className="btn secondary" href="/">
          <ArrowLeft />
          Dwellmates
        </Link>
        <span>
          {data.environment} · {data.release}
        </span>
      </div>
      <div className="actions">
        <h2>Developer dashboard</h2>
        <button className="btn" onClick={() => fetchData()}>
          <RefreshCw />
          Refresh
        </button>
      </div>
      <p>
        Real local telemetry, including seeded events for fictional listings.
        Module status reflects configuration. The processor runs after writes
        and on demand.
      </p>
      <div className="gridCards">
        {[
          ["SQLite", data.connected ? "Connected" : "Unavailable"],
          ["Pending", count("pending")],
          ["Processed", count("processed")],
          ["Failed", count("failed")],
        ].map(([k, v]) => (
          <div key={k} className="callout">
            {k}
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <h3>Module activity</h3>
      <div className="flow">
        <div className="chips">
          {registry.map((k) => (
            <span key={k}>
              {k} · {k === "billing" ? "Deferred" : "Enabled"}
            </span>
          ))}
        </div>
        <ArrowRight />
        <div>
          <Database />
          Transactional outbox
        </div>
        <ArrowRight />
        <div>
          <Activity />
          Local activity log
          {data.activity.map((a) => (
            <p className="subtle" key={a.channel}>
              {a.channel} · {a.n}
            </p>
          ))}
        </div>
      </div>
      <div className="actions">
        <h3>Event history · {rows.length}</h3>
        <button className="btn secondary" onClick={() => fetchData(true)}>
          Process batch & retry
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="pair">
        <input
          type="search"
          aria-label="Filter events"
          placeholder="Event, source or correlation ID"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
        <select
          aria-label="Event status"
          value={status}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All statuses</option>
          {["pending", "processed", "failed"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {[
                "Time",
                "Event",
                "Producer",
                "Status",
                "Retries",
                "Correlation ID",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td>
                  {new Date(e.time)
                    .toISOString()
                    .slice(0, 19)
                    .replace("T", " ")}
                </td>
                <td>{e.type}</td>
                <td>{e.source}</td>
                <td>
                  {e.status} {e.error}
                </td>
                <td>{e.retries}</td>
                <td>
                  <code>{e.correlation}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p>No matching events</p>}
    </main>
  );
}
import Link from "next/link";
