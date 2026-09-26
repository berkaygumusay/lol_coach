import { describe, expect, it } from "vitest";
import { createRegistry, evaluateRules, focusOptionsFor, limitFindings } from "@/src/domain/registry";

const decliningFarmInput = {
  mode: "demo" as const,
  role: "mid" as const,
  currentFarm: [40, 41, 42],
  previousFarm: [50, 51, 52],
};

describe("versioned rule and content registry", () => {
  it("keeps live interpretation disabled while demo rules are explicit", () => {
    const live = createRegistry("live");
    const demo = createRegistry("demo");

    expect(live.rules.every((rule) => rule.status === "disabled")).toBe(true);
    expect(demo.rules.some((rule) => rule.status === "demo-only")).toBe(true);
    expect(demo.studyCards).toHaveLength(8);
    expect(demo.studyCards.every((card) => card.status === "draft-demo")).toBe(true);
  });

  it("evaluates a synthetic finding only in demo mode", () => {
    expect(evaluateRules({ ...decliningFarmInput, mode: "live" })).toEqual([]);
    const findings = evaluateRules(decliningFarmInput);

    expect(findings).toHaveLength(1);
    expect(findings[0].ruleId).toBe("AR01");
    expect(findings[0].family).toBe("economy");
    expect(findings[0].focusOption?.generic).toBe(false);
    expect(findings[0].title).toContain("koridor/minyon CS");
    expect(findings[0].observation).toContain("koridor/minyon CS");
    expect(createRegistry("demo").studyCards.find((card) => card.id === "SC01")?.tracks).toContain("koridor/minyon CS");
  });

  it("returns clearly generic options when no personalized rule is valid", () => {
    const options = focusOptionsFor("support", "demo", []);

    expect(options.length).toBeGreaterThan(0);
    expect(options.every((option) => option.generic)).toBe(true);
    expect(options[0].reason).toContain("zayıflık çıkarılmadı");
  });

  it("deduplicates related findings and caps the display at three", () => {
    const findings = [
      { id: "a", ruleId: "AR01", family: "economy", title: "a" },
      { id: "b", ruleId: "AR02", family: "economy", title: "b" },
      { id: "c", ruleId: "AR04", family: "deaths", title: "c" },
      { id: "d", ruleId: "AR06", family: "vision", title: "d" },
      { id: "e", ruleId: "AR08", family: "combat", title: "e" },
    ];

    expect(limitFindings(findings).map((finding) => finding.id)).toEqual(["a", "c", "d"]);
  });
});
