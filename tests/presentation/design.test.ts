import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, pageQuery, parseDesignVariant } from "@/src/presentation/design";

describe("presentation design selection", () => {
  it("uses Revolut as the only accepted design and default", () => {
    expect(DEFAULT_DESIGN).toBe("revolut");
    expect(parseDesignVariant("revolut")).toBe("revolut");
  });

  const invalidDesignValues: Array<string | string[] | undefined> = [undefined, "", "unknown", "Linear", "linear", "hybrid", ["revolut", "revolut"], ["linear", "revolut"]];
  it.each(invalidDesignValues)("resolves missing, invalid, or repeated input to Revolut: %s", (value) => {
    expect(parseDesignVariant(value)).toBe("revolut");
  });

  it("keeps Revolut on internal navigation and retains duplicate query values", () => {
    expect(pageQuery("queue=solo&study=baseline&study=since&design=revolut", "revolut"))
      .toBe("queue=solo&study=baseline&study=since&design=revolut");
  });
});
