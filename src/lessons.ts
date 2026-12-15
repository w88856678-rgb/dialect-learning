const language = {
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

const maths = {
  subject: "数学",
  grade: "三年级",
  objective: "用统一的单位量出长和宽，并解释怎样计算面积。",
  elderPrompt: "请带孩子找一块菜地或一张桌子，用脚步、手掌等身边的工具量一量长和宽。",
  childPrompt: "记录测量单位，估算物体的长、宽和面积，用文字讲清计算过程。",
  rubric: ["选择合适的测量单位", "记录长和宽", "说清计算过程"],
};

export const topics = [
  {...language, story: sampleStory, answer: sampleSubmission},
  {...maths, story:"外婆量了长方形桌面。长是 80 厘米，宽是 50 厘米。",
    answer:"长 80 厘米，宽 50 厘米。面积是 80 × 50 = 4000 平方厘米。"}
];

export function topicFor(subject:string) {
  const selected=topics.find(t=>t.subject===subject);
  if(!selected) throw new Error("未找到对应的学科模板。");
  return selected;
}
