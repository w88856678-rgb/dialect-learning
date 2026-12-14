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

export const sampleTask: LearningTask = {
  subject: "语文",
  grade: "三年级",
  objective: "通过动作和语言描写，把一个人物讲得具体、生动。",
  elderPrompt:
    "请给孩子讲讲，您小时候第一次独自去赶集的经历。说方言也可以，不用教孩子写作文。",
  childPrompt:
    "听完故事后，用三句话复述。至少说出一个动作，再说出一句人物当时讲过的话。",
  rubric: ["说清人物和事件", "包含一个动作", "引用一句人物原话"],
};

export const sampleStory =
  "我十岁那年，天还没亮就背着竹筐走了十里山路去赶集。走到桥边，我发现装鸡蛋的小篮子破了，就蹲下来用稻草重新绑好。我当时对自己说：“莫慌，慢慢来，总能走到的。”";

export const sampleSubmission =
  "奶奶十岁时第一次一个人去赶集。她背着竹筐走了十里山路，发现篮子破了就蹲下来用稻草绑好。奶奶对自己说，莫慌，慢慢来，总能走到的。";

export function generateTask(objective: string, subject: string, grade: string): LearningTask {
  const normalized = objective.trim() || sampleTask.objective;

  if (subject === "数学") {
    return {
      subject,
      grade,
      objective: normalized,
      elderPrompt:
        "请带孩子找一块菜地或一张桌子，用脚步、手掌等身边的工具量一量长和宽。",
      childPrompt:
        "记录每一步大约多长，估算物体的长、宽和面积，再用文字讲清计算过程。",
      rubric: ["选择合适的测量单位", "记录长和宽", "说清计算过程"],
    };
  }

  return {
    ...sampleTask,
    subject,
    grade,
    objective: normalized,
  };
}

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
