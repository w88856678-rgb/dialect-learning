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

describe('测量表达',()=>{
 it('不把普通名词或无计算过程的面积描述当成完整测量',()=>{
   const r=analyzeSubmission('大米的袋子有长有宽，面积是 5。','数学');
   expect(r.score).toBe(0);
 });
 it('支持全角字符、小数和带单位的算式',()=>{
  expect(analyzeSubmission('长为 ３.５ cm，宽 ２ cm，面积是 3.5cm × 2cm。','数学').score).toBe(3);
  expect(analyzeSubmission('长三步，宽两步，三乘以二。','数学').score).toBe(3);
 });
});

describe('复述证据',()=>{
 it('空引号、大量标点和普通词语不会算作引语与情节',()=>{
  expect(analyzeSubmission('传说中的问号“”'+'。'.repeat(46)).score).toBe(0);
 });
 it('同时识别成对的引语和无引号转述，但采用不同反馈',()=>{
  expect(analyzeSubmission('他写下「等一等」').strengths).toContain('保留了人物原话');
  expect(analyzeSubmission('他说，等一等。').strengths).toContain('出现了转述线索');
 });
});

describe('文字线索的边界', () => {
  it('引号中仅有空格、符号或停顿时仍需补充内容', () => {
    for (const text of ['他说：“  ”', '“！！！”', '他说，……', '「  」', '""', '她问：']) {
      expect(analyzeSubmission(text).score).toBe(0);
    }
    expect(analyzeSubmission('她问：“到了吗？”').strengths).toContain('保留了人物原话');
    expect(analyzeSubmission('他说，  雨停了。').strengths).toContain('出现了转述线索');
    expect(analyzeSubmission('她喊：「3！」').strengths).toContain('保留了人物原话');
  });

  it('区分长度单位和其他单词的开头，同时支持紧贴乘号的长度', () => {
    for (const text of ['长3min，宽2ml，3×2', '4minutes', '1month', '2mmol']) {
      expect(analyzeSubmission(text, '数学').strengths).not.toContain('写出测量单位');
    }
    for (const text of ['长3cm，宽2cm，面积3cmx2cm', '长3宽2，3mX2', '长３米，宽２米，３×２']) {
      expect(analyzeSubmission(text, '数学').score).toBe(3);
    }
  });
});
