import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, pageQuery, parseDesignVariant, updateDesignUrl } from "@/src/presentation/design";

describe("presentation design selection", () => {
  it.each(["linear", "revolut", "hybrid"] as const)("accepts %s", (design) => {
    expect(parseDesignVariant(design)).toBe(design);
  });

  const invalidDesignValues: Array<string | string[] | undefined> = [undefined, "", "unknown", "Linear", ["linear", "revolut"], ["hybrid", "hybrid"]];
  it.each(invalidDesignValues)("uses the default for invalid or ambiguous values: %s", (value) => {
    expect(parseDesignVariant(value)).toBe(DEFAULT_DESIGN);
  });

  it("changes only the design while preserving route, hash, and repeated query values", () => {
    const source = "/match-review/TR1_1740452836?mode=live&riotId=a%20treni%23%C5%9Fehid&server=TR1&queue=solo&role=mid&champion=Ahri&study=baseline&study=since&extra=keep&design=linear#event-detail-dragon";
    const result = new URL(updateDesignUrl(source, "revolut"), "http://localhost:3100");

    expect(result.pathname).toBe("/match-review/TR1_1740452836");
    expect(result.hash).toBe("#event-detail-dragon");
    expect(result.searchParams.get("mode")).toBe("live");
    expect(result.searchParams.get("riotId")).toBe("a treni#şehid");
    expect(result.searchParams.get("server")).toBe("TR1");
    expect(result.searchParams.get("queue")).toBe("solo");
    expect(result.searchParams.get("role")).toBe("mid");
    expect(result.searchParams.get("champion")).toBe("Ahri");
    expect(result.searchParams.getAll("study")).toEqual(["baseline", "since"]);
    expect(result.searchParams.get("extra")).toBe("keep");
    expect(result.searchParams.getAll("design")).toEqual(["revolut"]);
  });

  it("adds the design to a landing path without a query string", () => {
    expect(updateDesignUrl("/", "linear")).toBe("/?design=linear");
  });

  it("adds design only to page-navigation queries and retains duplicate values", () => {
    expect(pageQuery("queue=solo&study=baseline&study=since&design=linear", "revolut"))
      .toBe("queue=solo&study=baseline&study=since&design=revolut");
  });
});
