import { describe, expect, it } from "vitest";
import { analyzeSubmission, generateTask } from "./domain";

describe("learning loop domain", () => {
  it("generates a math task grounded in household activity", () => {
    const task = generateTask("理解长方形面积", "数学", "三年级");
    expect(task.elderPrompt).toContain("菜地");
    expect(task.rubric).toHaveLength(3);
  });

  it("recognizes action and quoted speech in a retelling", () => {
    const result = analyzeSubmission(
      "奶奶背着竹筐走到桥边，蹲下来绑好篮子。她说：“莫慌，慢慢来。”后来顺利到了集市。",
    );
    expect(result.score).toBe(3);
    expect(result.strengths).toContain("找到了具体动作");
  });

  it("returns a concrete next step for an incomplete answer", () => {
    const result = analyzeSubmission("奶奶小时候去赶集。");
    expect(result.score).toBeLessThan(3);
    expect(result.nextStep.length).toBeGreaterThan(8);
  });
});

describe("subject-specific feedback", () => {
  it("checks the current task without grading numerical accuracy", () => {
    const result = analyzeSubmission("长 8 厘米，宽 5 厘米，面积是 8 × 5。", "数学");
    expect(result.score).toBe(3);
    expect(result.nextStep).toContain("复核");
  });
  it("does not count dialogue as measurements", () => {
    expect(analyzeSubmission("她说：“我去看看。”", "数学").score).toBe(0);
  });
});

describe("课题模板",()=>{
  it("清空目标后使用当前学科的默认目标，量规副本独立",()=>{
    const maths=generateTask(" ", "数学","四年级");
    expect(maths.objective).toContain("面积");
    maths.rubric.length=0;
    expect(generateTask("", "数学","二年级").rubric).toHaveLength(3);
    expect(generateTask("", "语文","四年级").objective).toContain("人物");
  });
  it("不为未知学科静默套用语文提示",()=>{
    expect(()=>generateTask("","未知","三年级")).toThrow();
  });
});
