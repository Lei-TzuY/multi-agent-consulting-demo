"use client";

import { useEffect, useMemo, useState } from "react";
import type { AdvisorResult, DemoMode, RoleKey, WorkflowResponse } from "@/types/workflow";

type DemoAppProps = {
  initialMode: DemoMode;
};

type CardState = "waiting" | "running" | "done";

const sampleTask = "我想做一套 AI 自動化客服與名單追蹤系統，請幫我規劃。";

const cardMeta: Record<RoleKey, { accent: string; tint: string }> = {
  qingning: {
    accent: "border-limebrand",
    tint: "bg-[#eef5ea] text-limebrand"
  },
  hupo: {
    accent: "border-amberbrand",
    tint: "bg-[#fff2df] text-amberbrand"
  },
  amy: {
    accent: "border-amybrand",
    tint: "bg-[#fcebf2] text-amybrand"
  },
  unified: {
    accent: "border-finalbrand",
    tint: "bg-[#e8f5f2] text-finalbrand"
  }
};

const emptyResults: Record<RoleKey, AdvisorResult> = {
  qingning: {
    id: "qingning",
    title: "需求拆解與風險掃描",
    roleName: "青檸檬（監察總管）",
    content: ""
  },
  hupo: {
    id: "hupo",
    title: "MVP 執行方案",
    roleName: "琥珀（執行先鋒）",
    content: ""
  },
  amy: {
    id: "amy",
    title: "主策劃拍板建議",
    roleName: "朱老闆 Amy（主策劃）",
    content: ""
  },
  unified: {
    id: "unified",
    title: "會議結論",
    roleName: "整合輸出（Unified Output）",
    content: ""
  }
};

const roleOrder: RoleKey[] = ["qingning", "hupo", "amy", "unified"];

function getCardState(index: number, activeIndex: number, hasContent: boolean, isLoading: boolean): CardState {
  if (hasContent) {
    return "done";
  }

  if (!isLoading) {
    return "waiting";
  }

  return index === activeIndex ? "running" : index < activeIndex ? "running" : "waiting";
}

function StatusPill({ state }: { state: CardState }) {
  const label = state === "done" ? "完成" : state === "running" ? "處理中" : "等待";
  const className =
    state === "done"
      ? "bg-[#e8f5f2] text-finalbrand"
      : state === "running"
        ? "bg-[#fff2df] text-amberbrand"
        : "bg-[#eef1f5] text-muted";

  return (
    <span className={`inline-flex h-7 items-center rounded px-2.5 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}

function ResultCard({
  result,
  state,
  index
}: {
  result: AdvisorResult;
  state: CardState;
  index: number;
}) {
  const meta = cardMeta[result.id];

  return (
    <article className={`min-h-[280px] rounded-lg border border-line border-t-4 ${meta.accent} bg-white p-5 shadow-soft`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className={`mb-3 inline-flex h-8 min-w-8 items-center justify-center rounded px-2 text-sm font-bold ${meta.tint}`}>
            {index + 1}
          </div>
          <h2 className="text-lg font-bold tracking-normal text-ink">{result.title}</h2>
          <p className="mt-1 text-sm font-medium text-muted">{result.roleName}</p>
        </div>
        <StatusPill state={state} />
      </div>

      {result.content ? (
        <div className="whitespace-pre-wrap text-[15px] leading-7 text-[#252a32]">{result.content}</div>
      ) : (
        <div className="flex min-h-[132px] items-center rounded border border-dashed border-line bg-[#fafbfc] px-4 text-sm leading-6 text-muted">
          {state === "running" ? "角色正在分析需求，稍候顯示結果。" : "提交需求後顯示此角色的回覆。"}
        </div>
      )}
    </article>
  );
}

export function DemoApp({ initialMode }: DemoAppProps) {
  const [task, setTask] = useState("");
  const [mode, setMode] = useState<DemoMode>(initialMode);
  const [response, setResponse] = useState<WorkflowResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    setActiveIndex(0);
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current >= roleOrder.length - 1 ? current : current + 1));
    }, 900);

    return () => window.clearInterval(timer);
  }, [isLoading]);

  const results = useMemo(() => response?.results || emptyResults, [response]);
  const activeMode = response?.modeUsed || mode;

  async function handleSubmit() {
    const trimmed = task.trim();

    if (!trimmed) {
      setError("請先輸入需求內容。");
      return;
    }

    setError("");
    setCopied(false);
    setResponse(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/workflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          task: trimmed,
          mode
        })
      });

      const payload = (await res.json()) as WorkflowResponse | { error?: string };

      if (!res.ok) {
        throw new Error("error" in payload ? payload.error || "系統暫時無法處理。" : "系統暫時無法處理。");
      }

      setResponse(payload as WorkflowResponse);
      setActiveIndex(roleOrder.length - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "系統暫時無法處理。");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyUnified() {
    const content = response?.results.unified.content;
    if (!content) {
      return;
    }

    await navigator.clipboard.writeText(content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-normal text-finalbrand">AI 線上公司</p>
            <h1 className="text-3xl font-black tracking-normal text-ink sm:text-4xl">圓夢客系統 Demo</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
              三位 AI 顧問依序拆解、規劃與定案，最後輸出一份可展示的會議結論。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-line bg-white px-3 py-2 text-sm font-semibold text-muted">
              Mode: <span className="uppercase text-ink">{activeMode}</span>
            </span>
            {response?.fallbackUsed ? (
              <span className="rounded border border-amberbrand bg-[#fff2df] px-3 py-2 text-sm font-semibold text-amberbrand">
                Real fallback to mock
              </span>
            ) : null}
          </div>
        </header>

        <section className="rounded-lg border border-line bg-white p-4 shadow-soft sm:p-5">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <div className="inline-grid grid-cols-2 rounded-lg border border-line bg-[#eef1f5] p-1">
                {(["mock", "real"] as DemoMode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={`h-10 rounded px-4 text-sm font-bold uppercase transition ${
                      mode === item ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                    }`}
                    disabled={isLoading}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setTask(sampleTask)}
                disabled={isLoading}
                className="h-11 rounded border border-line bg-white px-4 text-sm font-bold text-ink transition hover:border-finalbrand hover:text-finalbrand disabled:cursor-not-allowed disabled:opacity-60"
              >
                載入範例需求
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="h-11 rounded bg-finalbrand px-5 text-sm font-bold text-white transition hover:bg-[#145f56] disabled:cursor-not-allowed disabled:bg-[#8fbab4]"
            >
              {isLoading ? "分析中..." : "送出分析"}
            </button>
          </div>

          <textarea
            value={task}
            onChange={(event) => setTask(event.target.value)}
            className="min-h-[150px] w-full resize-y rounded-lg border border-line bg-[#fafbfc] p-4 text-base leading-7 text-ink placeholder:text-[#8a93a3]"
            placeholder="輸入一段需求，例如：我想做一套 AI 自動化客服與名單追蹤系統，請幫我規劃。"
            disabled={isLoading}
          />

          {error ? (
            <div className="mt-3 rounded border border-[#d56a6a] bg-[#fff0f0] px-4 py-3 text-sm font-semibold text-[#a43131]">
              {error}
            </div>
          ) : null}

          {response?.fallbackUsed ? (
            <div className="mt-3 rounded border border-amberbrand bg-[#fff8ec] px-4 py-3 text-sm leading-6 text-[#74420e]">
              Real mode 呼叫失敗，系統已自動改用 mock mode。原因：{response.fallbackReason}
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {(["qingning", "hupo", "amy"] as RoleKey[]).map((role, index) => (
            <ResultCard
              key={role}
              result={results[role]}
              index={index}
              state={getCardState(index, activeIndex, Boolean(results[role].content), isLoading)}
            />
          ))}
        </section>

        <section>
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-black tracking-normal text-ink">最終整合結論</h2>
            <button
              type="button"
              onClick={copyUnified}
              disabled={!response?.results.unified.content}
              className="h-10 rounded border border-line bg-white px-4 text-sm font-bold text-ink transition hover:border-finalbrand hover:text-finalbrand disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? "已複製" : "複製結論"}
            </button>
          </div>
          <ResultCard
            result={results.unified}
            index={3}
            state={getCardState(3, activeIndex, Boolean(results.unified.content), isLoading)}
          />
        </section>
      </div>
    </main>
  );
}
