import { useState, useEffect, useRef } from "react";
import { topics, topicFor } from "./lessons";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Brain,
  Check,
  CheckCircle,
  Headphones,
  HouseLine,
  PresentationChart,
  Sparkle,
  Student,
  UsersThree,
  Waveform,
} from "@phosphor-icons/react";
import {
  analyzeSubmission,
  generateTask,
  sampleTask,
  type LearningTask,
  type Role,
  type SubmissionAnalysis,
} from "./domain";


const roleMeta: Array<{
  id: Role;
  label: string;
  short: string;
  icon: typeof BookOpenText;
}> = [
  { id: "teacher", label: "教师备课", short: "教师", icon: BookOpenText },
  { id: "family", label: "祖辈讲述", short: "祖辈", icon: HouseLine },
  { id: "student", label: "孩子共学", short: "孩子", icon: Student },
  { id: "insights", label: "教学反馈", short: "反馈", icon: PresentationChart },
];

const roleOrder: Role[] = ["teacher", "family", "student", "insights"];

function useLessonDraft(initial: LearningTask) {
  const [subject, setSubject] = useState(initial.subject);
  const [grade, setGrade] = useState(initial.grade);
  const [objectives, setObjectives] = useState<Record<string, string>>({
    [initial.subject]: initial.objective,
  });
  return { subject, setSubject, grade, setGrade, objectives, setObjectives };
}

function App() {
  const [role, setRole] = useState<Role>("teacher");
  const [task, setTask] = useState<LearningTask>(sampleTask);
  const draft = useLessonDraft(sampleTask);
  const [published, setPublished] = useState(false);
  const [story, setStory] = useState("");
  const [answer, setAnswer] = useState("");
  const [draftBeforeReview, setDraftBeforeReview] = useState("");
  const [review, setReview] = useState("");
  const hasFeedback = Boolean(answer || review || draftBeforeReview);
  const hasPractice = Boolean(story || hasFeedback);
  function clearPractice() {
    if (hasPractice && !window.confirm("清空本轮讲述、回答、上次复核版本和教师建议？清空后无法恢复。")) return;
    resetPractice();
    setRole("family");
  }
  function replaceStory(value: string) {
    if (story === value) return;
    if (hasFeedback && !window.confirm("修改故事将重置基于原文的回答和评语，是否继续？")) return;
    resetPractice();
    setStory(value);
  }
  const storyReady = Boolean(story.trim());
  const math = task.subject === "数学";
  const demo = topicFor(task.subject).story;
  function resetPractice() {
    setDraftBeforeReview(""); setStory(""); setAnswer(""); setAnalysis(undefined); setReview("");
  }
  const [analysis, setAnalysis] = useState<SubmissionAnalysis>();

  const currentIndex = roleOrder.indexOf(role);

  const section = useRef<HTMLElement>(null);
  const previous = useRef(role);
  useEffect(()=>{
    if(previous.current===role) return;
    previous.current=role;
    const heading = section.current?.querySelector("h1");
    if (heading) {
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      if(typeof heading.scrollIntoView==="function")heading.scrollIntoView({block:"nearest"});
    }
  },[role]);

  function move(direction: -1 | 1) {
    const next = roleOrder[Math.max(0, Math.min(roleOrder.length - 1, currentIndex + direction))];
    setRole(next);

  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setRole("teacher")} aria-label="回到教师端">
          <span className="brand-mark"><Waveform weight="bold" /></span>
          <span>
            <strong>乡音共学</strong>
            <small>让生活经验成为课本</small>
          </span>
        </button>
        <div className="demo-label"><Sparkle weight="fill" /> 本机体验 · 不录音</div>
      </header>

      <nav className="role-nav" aria-label="演示流程">
        {roleMeta.map((item, index) => {
          const Icon = item.icon;
          const isComplete =
            (index === 0 && published) ||
            (index === 1 && storyReady) ||
            (index === 2 && Boolean(analysis));
          return (
            <button
              className={role === item.id ? "role-item active" : "role-item"}
              aria-current={role===item.id?"step":undefined}
              onClick={() => setRole(item.id)}
              key={item.id}
            >
              <span className="role-icon">
                {isComplete ? <Check weight="bold" /> : <Icon weight="duotone" />}
              </span>
              <span className="role-copy">
                <small>{item.short}</small>
                <strong>{item.label}</strong>
              </span>
            </button>
          );
        })}
      </nav>

      <main ref={section}>
        {role === "teacher" && (
          <TeacherStudio
            draft={draft}
            task={task}
            published={published}
            onTask={(next) => {
              if (hasPractice && !window.confirm("切换任务将清空本轮讲述、回答和评语，继续吗？")) return;
              setTask(next); resetPractice(); setPublished(false);
            }}
            onPublished={() => {
              setPublished(true);
              setRole("family");
            }}
          />
        )}
        {role === "family" && (
          <section className="workspace">
            <h1>{math ? "量一量身边的桌子" : "把家乡话写下来"}</h1>
            <p>{task.elderPrompt}</p>
            <div className="submission-panel">
              <label htmlFor="family">只填虚构内容，切换角色时保留在当前页面</label>
              <textarea id="family" value={story} maxLength={2000}
                onChange={e=>{replaceStory(e.target.value)}} />
              <div className="submission-actions">
                <button className="button secondary" onClick={()=>{replaceStory(demo)}}>使用虚构示例</button>
                <button className="button primary" disabled={!storyReady} onClick={()=>setRole("student")}>交给孩子</button>
              </div>
            </div>
          </section>
        )}
        {role === "student" && (
          <section className="workspace">
            <h1>{math ? "用自己的话写出计算过程" : "用自己的话复述"}</h1>
            <p>{task.childPrompt}</p>
            <div className="student-grid">
              <div className="story-source"><strong>{storyReady?"本次内容":"虚构示例"}</strong>
                <blockquote>{story || demo}</blockquote>
                {review && <p>教师建议　{review}</p>}
              </div>
              <div className="submission-panel"><label htmlFor="retelling">我的回答</label>
                <textarea id="retelling" value={answer} maxLength={2000}
                  onChange={e=>{setAnswer(e.target.value);setAnalysis(undefined)}}/>
                <div className="submission-actions">
                  {(!storyReady || story === demo) && <button className="button secondary"
                    onClick={()=>{const sample=topicFor(task.subject).answer;
                      if(answer && answer!==sample && !window.confirm("用示例替换当前回答？")) return;
                      setAnswer(sample);setAnalysis(undefined)}}>填写示例</button>}
                  <button className="button primary" disabled={!answer.trim()}
                    onClick={()=>setAnalysis(analyzeSubmission(answer,task.subject))}>按量规检查</button>
                </div>
              </div>
            </div>
            {analysis && <div className="feedback-panel" aria-live="polite">
              <strong>提示项 {analysis.score}/3</strong>
              <p>{analysis.nextStep}</p>
              <button className="button primary" onClick={()=>setRole("insights")}>请老师复核</button>
            </div>}
          </section>
        )}
        {role === "insights" && (
          <section className="workspace">
            <h1>本次回答与教师复核</h1>
            <p>本机规则只核对文字线索。内容是否准确由教师判断。</p>
            <div className="student-grid">
              <div className="story-source"><strong>回答</strong>
                <blockquote>{answer || "还没有回答"}</blockquote>
                {draftBeforeReview && draftBeforeReview!==answer && (
                  <details className="revision">
                    <summary>对照上次复核的回答</summary>
                    <blockquote>{draftBeforeReview}</blockquote>
                  </details>
                )}
                <p>{analysis?.strengths.join("、") || "暂无自动提示"}</p>
                <ul>{task.rubric.map(x=><li key={x}>{x}</li>)}</ul>
              </div>
              <div className="submission-panel">
                <label htmlFor="review">教师建议</label><textarea id="review" value={review} maxLength={500}
                  onChange={e=>setReview(e.target.value)} />
                <div className="submission-actions">
                <button className="button primary" onClick={()=>{
                  if(answer.trim() && review.trim())setDraftBeforeReview(answer);
                  setRole("student");
                }}>返回修改</button>
                <button className="button secondary" onClick={clearPractice}>清空本轮练习</button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="flow-controls">
        <button
          className="button ghost"
          onClick={() => move(-1)}
          disabled={currentIndex === 0}
        >
          <ArrowLeft /> 上一步
        </button>
        <span>一条学习目标，连接一晚家庭共学与第二天课堂</span>
        <button
          className="button ghost"
          onClick={() => move(1)}
          disabled={currentIndex === roleOrder.length - 1}
        >
          下一步 <ArrowRight />
        </button>
      </footer>
    </div>
  );
}

function TeacherStudio({
  draft,
  task,
  published,
  onTask,
  onPublished,
}: {
  draft: ReturnType<typeof useLessonDraft>;
  task: LearningTask;
  published: boolean;
  onTask: (task: LearningTask) => void;
  onPublished: () => void;
}) {
  const { subject, setSubject, grade, setGrade, objectives, setObjectives } = draft;
  const objective=objectives[subject] ?? topicFor(subject).objective;
  const candidate=generateTask(objective,subject,grade);
  const changed=task.subject!==subject || task.grade!==grade || task.objective!==candidate.objective;

  function createTask() {
    if (changed) onTask(candidate);
  }

  return (
    <section className="workspace">
      <div className="section-heading">
        <div>
          <p className="kicker">教师端</p>
          <h1>准备今晚的共学任务</h1>
          <p>老师只做一次确认，不需要重新制作家庭作业。</p>
        </div>
        <div className="time-saved">
          <Brain weight="duotone" />
          <span><strong>约 1 分钟</strong>完成布置</span>
        </div>
      </div>

      <div className="teacher-grid">
        <form className="editor-panel" onSubmit={(event) => { event.preventDefault(); createTask(); }}>
          <div className="field-row">
            <label>
              年级
              <select value={grade} onChange={(event) => setGrade(event.target.value)}>
                <option>二年级</option>
                <option>三年级</option>
                <option>四年级</option>
              </select>
            </label>
            <label>
              学科
              <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                {topics.map(topic=><option key={topic.subject}>{topic.subject}</option>)}
              </select>
            </label>
          </div>
          <label>
            今天的学习目标
            <textarea value={objective} onChange={(event) => setObjectives({...objectives, [subject]:event.target.value})} />
          </label>
          <button className="button primary" type="submit" disabled={!changed}>
            <Sparkle weight="fill" />
            {changed ? "更新共学任务" : "当前任务已就绪"}
          </button>
          <p className="helper">{changed ? "备课草稿留在本页，更新任务后其他角色才能看到改动。" : "任务已就绪，可在同一页面切换角色。"}</p>
        </form>

        <div className="task-preview visible" aria-live="polite">
          <div className="preview-top">
            <div>
              <small>今晚的祖孙共学卡</small>
              <h2>{task.grade}{task.subject}</h2><p>{task.objective}</p>
            </div>
            <span className="duration">约 10 分钟</span>
          </div>
          <div className="prompt-block elder">
            <UsersThree weight="duotone" />
            <div>
              <strong>请长辈讲</strong>
              <p>{task.elderPrompt}</p>
            </div>
          </div>
          <div className="prompt-block child">
            <Student weight="duotone" />
            <div>
              <strong>请孩子做</strong>
              <p>{task.childPrompt}</p>
            </div>
          </div>
          <div className="rubric">
            {task.rubric.map((item) => <span key={item}><Check />{item}</span>)}
          </div>
          <button className="button primary wide" disabled={changed} onClick={onPublished}>
            {published ? "返回家庭环节" : "确认并进入家庭环节"}
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}


export default App;
