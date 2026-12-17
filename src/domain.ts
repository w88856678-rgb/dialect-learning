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
    const clean = text.normalize("NFKC").replace(/\s+/g,"");
    const number = "(?:[0-9]+(?:[.][0-9]+)?|[零〇一二两三四五六七八九十百千万半]+)";
    const unit = "(?:毫米|厘米|分米|米|公分|步|掌|拃|cm|mm|dm|m)";
    const hasSize = (axis:string) => new RegExp(axis+"(?:约|为|是|有|大约|等于|=|度)*"+number,"i").test(clean);
    const tests: Array<[boolean, string]> = [
      // A length abbreviation may precede a multiplication sign, but not a word such as "min".
      [new RegExp(number+unit+"(?=$|[^a-z]|x"+number+")","i").test(clean), "写出测量单位"],
      [hasSize("长") && hasSize("宽"), "说明长和宽"],
      [new RegExp(number+"(?:"+unit+")?(?:乘以|乘|×|[x*])"+number+"|长(?:乘以|乘|×|[x*])宽","i").test(clean), "写出面积计算过程"],
    ];
    const strengths = tests.filter(([ok])=>ok).map(([,name])=>name);
    const next = tests.find(([ok])=>!ok);
    return {score:strengths.length, strengths, evidence:[],
      nextStep:next ? "下一步请"+next[1]+"。" : "请老师复核实际数值、运算和面积单位。"};
  }
  const normalized = text.trim();
  const actionWords = ["背", "走", "蹲", "绑", "跑", "拿", "推", "抬", "挑"];
  const hasAction = actionWords.some((word) => normalized.includes(word));
  const quotes = normalized.match(/“[^”\n]+”|「[^」\n]+」|"[^"\n]+"|‘[^’\n]+’/gu) ?? [];
  const directSpeech = quotes.some(quote => /[\p{L}\p{N}]/u.test(quote));
  const reportedSpeech = /(?:说|喊|问|告诉)[，,:：]\s*[\p{L}\p{N}]/u.test(normalized);
  const hasQuote = directSpeech || reportedSpeech;
  const words = Array.from(normalized.replace(/[\p{P}\p{S}\s]/gu, "")).length;
  // Retain the 35-character exercise target, counting at most one punctuation
  // mark per four characters so repeated punctuation cannot dominate the score.
  const hasEvent = Math.min(Array.from(normalized).length, words + Math.floor(words / 4)) >= 35;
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
    strengths.push(directSpeech ? "保留了人物原话" : "出现了转述线索");
    evidence.push("出现了引语标记或说话提示词");
  }

  let nextStep = "已经完成今天的挑战，可以试着补充当时的天气或心情。";
  if (!hasAction) nextStep = "再补一个人物动作，例如走、拿、蹲或抬。";
  else if (!hasQuote) nextStep = "再补一句人物当时说过的话，并用引号标明。";
  else if (!hasEvent) nextStep = "再说清楚这件事发生在什么时候、最后怎样了。";

  return { score, strengths, nextStep, evidence };
}
