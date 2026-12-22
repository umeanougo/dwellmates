import { randomUUID } from "node:crypto";
import { requireThat } from "@/shared/contracts";
import { blocked, type Moderation } from "../moderation";
export type Link = {
  id: string;
  from: string;
  to: string;
  listing?: string;
  status: "Pending" | "Accepted" | "Cancelled" | "Declined" | "Removed";
};
export function other(link: Link, uid: string) {
  requireThat([link.from, link.to].includes(uid));
  return link.from === uid ? link.to : link.from;
}
export function active(links: Link[], uid: string, peer: string) {
  return links.find(
    (l) =>
      [l.from, l.to].includes(uid) &&
      [l.from, l.to].includes(peer) &&
      (l.status === "Pending" || l.status === "Accepted"),
  );
}
export function connect(
  links: Link[],
  m: Moderation,
  from: string,
  to: string,
  listing?: string,
) {
  requireThat(from !== to && !blocked(m, from, to));
  requireThat(
    !active(links, from, to),
    "Request already exists. Check Matches.",
    409,
  );
  const id = randomUUID();
  links.unshift({ id, from, to, status: "Pending", listing });
  return id;
}
export function authorized(
  links: Link[],
  m: Moderation,
  uid: string,
  id: string,
) {
  const link = links.find((l) => l.id === id);
  requireThat(link && !blocked(m, uid, other(link, uid)));
  return link;
}
export function respond(link: Link, uid: string, op: string) {
  if (op === "remove") {
    requireThat(link.status === "Accepted" && other(link, uid));
    link.status = "Removed";
    return "ConnectionRemoved";
  }
  requireThat(link.status === "Pending");
  if (op === "cancel") {
    requireThat(uid === link.from);
    link.status = "Cancelled";
    return "ConnectionCancelled";
  }
  requireThat(uid === link.to);
  if (op === "accept") {
    link.status = "Accepted";
    return "ConnectionAccepted";
  }
  requireThat(op === "decline");
  link.status = "Declined";
  return "ConnectionDeclined";
}
