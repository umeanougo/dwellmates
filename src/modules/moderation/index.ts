import { z } from "zod";
export type Moderation = {
  blocks: string[][];
  reports: { from: string; to: string; reason: string; time: number }[];
};
export function blocked(m: Moderation, a: string, b: string) {
  return m.blocks.some((pair) => pair.includes(a) && pair.includes(b));
}
export function moderate(
  m: Moderation,
  a: string,
  b: string,
  op: "block" | "report",
  data: unknown,
) {
  if (op === "block") m.blocks.push([a, b]);
  else
    m.reports.push({
      from: a,
      to: b,
      reason: z.string().trim().min(1).max(300).parse(data),
      time: Date.now(),
    });
}
