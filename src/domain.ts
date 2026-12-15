export type Role = "teacher" | "family" | "student" | "insights";

export type LearningTask = {
  subject: string;
  grade: string;
  objective: string;
  elderPrompt: string;
  childPrompt: string;
  rubric: string[];
};

export type SubmissionAnalysis = {
  score: number;
  strengths: string[];
  nextStep: string;
  evidence: string[];
};

import { topicFor } from "./lessons";

export function generateTask(objective: string, subject: string, grade: string): LearningTask {
  const topic=topicFor(subject);
  return {subject, grade, objective:objective.trim() || topic.objective,
    elderPrompt:topic.elderPrompt, childPrompt:topic.childPrompt, rubric:[...topic.rubric]};
}

export const sampleTask=generateTask("", "语文", "三年级");

export function analyzeSubmission(text: string, subject = "语文"): SubmissionAnalysis {
  if (subject === "数学") {
    const tests: Array<[boolean, string]> = [
      [/(厘米|米|毫米|公分|步|手掌|cm|mm)/i.test(text), "写出测量单位"],
      [text.includes("长") && text.includes("宽"), "说明长和宽"],
      [/(面积|乘|×|\*)/.test(text) && /[0-9一二三四五六七八九十]/.test(text), "写出面积计算过程"],
    ];
    const strengths = tests.filter(([ok])=>ok).map(([,name])=>name);
    const next = tests.find(([ok])=>!ok);
    return {score:strengths.length, strengths, evidence:[],
      nextStep:next ? "试着补充这一项。"+next[1] : "请老师复核实际数值、运算和面积单位。"};
  }
  const normalized = text.trim();
  const actionWords = ["背", "走", "蹲", "绑", "跑", "拿", "推", "抬", "挑"];
  const hasAction = actionWords.some((word) => normalized.includes(word));
  const hasQuote =
    /[“”"'「」]/.test(normalized) ||
    ["说", "喊", "问", "告诉"].some((word) => normalized.includes(word));
  const hasEvent = normalized.length >= 35;
  const score = [hasEvent, hasAction, hasQuote].filter(Boolean).length;

  const strengths: string[] = [];
  const evidence: string[] = [];

  if (hasEvent) {
    strengths.push("已有一段较长的复述");
    evidence.push("复述达到示例篇幅");
  }
  if (hasAction) {
    strengths.push("找到了具体动作");
    evidence.push("出现了动作提示词");
  }
  if (hasQuote) {
    strengths.push("保留了人物原话");
    evidence.push("出现了引语标记或说话提示词");
  }

  let nextStep = "已经完成今天的挑战，可以试着补充当时的天气或心情。";
  if (!hasAction) nextStep = "再补一个人物动作，例如走、拿、蹲或抬。";
  else if (!hasQuote) nextStep = "再补一句人物当时说过的话，就完成今天的挑战了。";
  else if (!hasEvent) nextStep = "再说清楚这件事发生在什么时候、最后怎样了。";

  return { score, strengths, nextStep, evidence };
}
