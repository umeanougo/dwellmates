import { expect, it } from "vitest";
import { release } from "@/shared/contracts/version";
it("uses two-component release identifiers", () =>
  expect(release).toMatch(/^v\d+\.\d+$/));
