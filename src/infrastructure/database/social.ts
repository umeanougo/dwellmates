import {
  active,
  authorized,
  connect,
  other,
  respond,
  type Link,
} from "@/modules/connections";
import { chat, history, type Message } from "@/modules/messaging";
import { blocked, moderate, type Moderation } from "@/modules/moderation";
import type { Kind } from "@/infrastructure/events";
import { requireThat, type Thread, type Item } from "@/shared/contracts";
import type { State } from ".";
export type Social = {
  links: Link[];
  messages: Message[];
  moderation: Moderation;
};
export function initialSocial(): Social {
  const now = Date.now();
  return {
    links: [
      { id: "sample-a", from: "p19", to: "p1", status: "Accepted" },
      { id: "sample-b", from: "p2", to: "p19", status: "Pending" },
      {
        id: "sample-c",
        from: "p3",
        to: "provider",
        listing: "h2",
        status: "Accepted",
      },
    ],
    messages: [
      {
        link: "sample-a",
        from: "p19",
        time: now - 3600000,
        text: "How do you feel about living near the subway?",
        read: true,
      },
      {
        link: "sample-a",
        from: "p1",
        time: now - 1200000,
        text: "That would be ideal. Want to look at places near the Annex?",
        read: false,
      },
      {
        link: "sample-c",
        from: "p3",
        time: now - 900000,
        text: "Would a weekend viewing work for you?",
        read: false,
      },
    ],
    moderation: { blocks: [], reports: [] },
  };
}
export function inbox(s: State, uid: string): Thread[] {
  return s.links
    .filter(
      (l) =>
        [l.from, l.to].includes(uid) &&
        ["Accepted", "Pending"].includes(l.status) &&
        !blocked(s.moderation, uid, other(l, uid)),
    )
    .map((l) => {
      const peer = other(l, uid);
      const p = s.people.find((p) => p.id === peer)!;
      const rows =
        l.status === "Accepted"
          ? history(s.links, s.messages, s.moderation, uid, l.id)
          : [];
      return {
        id: l.id,
        peer,
        name: p.name,
        photo: p.photo,
        listing: s.homes.find((h) => h.id === l.listing)?.title,
        incoming: l.to === uid,
        accepted: l.status === "Accepted",
        unread: rows.some((r) => !r.read && r.from !== uid),
        messages: rows.map((r) => ({
          mine: r.from === uid,
          text: r.text,
          time: r.time,
        })),
      };
    });
}
export function socialize(
  state: State,
  uid: string,
  op: string,
  id: string,
  data: unknown,
  items: Item[],
  emit: (type: Kind, id: string) => unknown,
) {
  const { links, messages, moderation } = state;
  if (["request", "block", "report"].includes(op)) {
    const card = items.find((i) => i.id === id);
    const listing = state.homes.find((h) => h.id === id);
    const peer = card
      ? (listing?.owner ?? id)
      : other(authorized(links, moderation, uid, id), uid);
    requireThat(peer !== uid && !blocked(moderation, uid, peer));
    if (op === "request") {
      requireThat(card && card.fit?.eligible);
      emit(
        "ConnectionRequested",
        connect(links, moderation, uid, peer, listing?.id),
      );
    } else if (op === "block" || op === "report") {
      moderate(moderation, uid, peer, op, data);
      const l = active(links, uid, peer);
      if (op === "block" && l) l.status = "Removed";
      emit(op === "block" ? "UserBlocked" : "UserReported", uid);
    }
  } else if (op === "send" || op === "read") {
    chat(links, messages, moderation, uid, id, op, data);
    if (op === "send") emit("MessageSent", id);
  } else {
    const link = authorized(links, moderation, uid, id);
    emit(respond(link, uid, op), id);
  }
}
