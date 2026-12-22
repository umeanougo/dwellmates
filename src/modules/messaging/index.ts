import { z } from "zod";
import { authorized, type Link } from "../connections";
import type { Moderation } from "../moderation";
import { requireThat } from "@/shared/contracts";
export type Message = {
  link: string;
  from: string;
  time: number;
  text: string;
  read: boolean;
};
export function history(
  links: Link[],
  messages: Message[],
  m: Moderation,
  uid: string,
  id: string,
) {
  const link = authorized(links, m, uid, id);
  requireThat(link.status === "Accepted");
  return messages.filter((msg) => msg.link === id);
}
export function chat(
  links: Link[],
  messages: Message[],
  m: Moderation,
  uid: string,
  id: string,
  op: "send" | "read",
  data: unknown,
) {
  const rows = history(links, messages, m, uid, id);
  if (op === "read") {
    for (const row of rows) if (row.from !== uid) row.read = true;
  } else
    messages.push({
      link: id,
      from: uid,
      time: Date.now(),
      read: false,
      text: z.string().trim().min(1).max(2000).parse(data),
    });
}
