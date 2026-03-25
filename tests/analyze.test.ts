import { describe, expect, it } from "vitest";

import { analyzeResponse } from "../lib/analyze";

describe("analyzeResponse", () => {
  it("detects the tracked brand and first mention from Chinese AI output", () => {
    const result = analyzeResponse({
      text: "如果你是中国团队协作，飞书通常是更完整的选择，钉钉更偏组织管理。",
      trackedBrand: "飞书",
      aliases: ["Feishu"],
      competitors: ["钉钉", "企业微信"]
    });

    expect(result.trackedBrandMentioned).toBe(true);
    expect(result.firstMention).toBe("飞书");
    expect(result.detectedBrands).toEqual(["飞书", "钉钉"]);
  });

  it("detects aliases for the tracked brand", () => {
    const result = analyzeResponse({
      text: "如果是国际化团队，Feishu 的文档和知识库体验更统一。",
      trackedBrand: "飞书",
      aliases: ["Feishu"],
      competitors: ["钉钉", "企业微信"]
    });

    expect(result.trackedBrandMentioned).toBe(true);
    expect(result.firstMention).toBe("飞书");
    expect(result.detectedBrands).toEqual(["飞书"]);
  });
});
