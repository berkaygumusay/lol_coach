import { describe, expect, it } from "vitest";
import { queueLabel, roleLabel } from "@/src/domain/scope";

describe("Turkish interface labels", () => {
  it("uses Turkish queue and role labels", () => {
    expect(queueLabel("solo")).toBe("Dereceli Solo/Duo");
    expect(roleLabel("support")).toBe("Destek");
  });
});
