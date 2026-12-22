import type { CardPerson, Person } from "@/modules/profiles";
import type { CardHome, Property } from "@/modules/properties";
import type { Fit } from "@/modules/matching";
export type Item = (CardPerson | CardHome) & { fit?: Fit };
export type View = {
  logged: boolean;
  me?: Person;
  admin: boolean;
  items: Item[];
  saved: string[];
  mine: Property[];
  demo: boolean;
};
export class Refusal extends Error {
  constructor(
    message: string,
    public status = 403,
  ) {
    super(message);
  }
}
export function requireThat(
  ok: unknown,
  message = "Access denied",
  status = 403,
): asserts ok {
  if (!ok) throw new Refusal(message, status);
}
