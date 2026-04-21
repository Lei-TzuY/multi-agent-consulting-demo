import type { AdvisorResult, WorkflowResults } from "@/types/workflow";

const truncate = (text: string, max = 54) => {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length > max ? `${normalized.slice(0, max)}...` : normalized;
};

const detectTheme = (task: string) => {
  const lower = task.toLowerCase();
  const rules = [
    { keys: ["客服", "customer", "support"], theme: "客服與服務流程" },
    { keys: ["名單", "leads", "crm", "銷售"], theme: "名單追蹤與銷售轉換" },
    { keys: ["自動化", "automation", "n8n", "workflow"], theme: "AI 自動化流程" },
    { keys: ["行銷", "內容", "社群", "廣告"], theme: "行銷與內容成長" },
    { keys: ["內部", "知識庫", "文件"], theme: "內部營運知識管理" }
  ];

  const matched = rules.find((rule) => rule.keys.some((key) => lower.includes(key)));
  return matched?.theme || "AI 工作流程規劃";
};

const detectSignals = (task: string) => {
  const signals: string[] = [];

  if (/AI|人工智慧|自動化|automation/i.test(task)) {
    signals.push("需要先定義 AI 介入邊界，避免把判斷責任全部丟給模型。");
  }

  if (/客服|客戶|回覆|訊息/i.test(task)) {
    signals.push("客服場景要先拆成可自動回覆、需人工接手、需追蹤紀錄三類。");
  }

  if (/名單|追蹤|銷售|成交|CRM/i.test(task)) {
    signals.push("名單追蹤需要明確狀態欄位，否則後續會變成零散備註。");
  }

  if (/LINE|FB|Facebook|Webhook|n8n/i.test(task)) {
    signals.push("外部平台整合應放在第二階段，第一階段先驗證核心流程。");
  }

  if (signals.length === 0) {
    signals.push("需求仍偏概念，需要先切出一個最能展示價值的單一路徑。");
  }

  return signals;
};

export function buildMockWorkflow(task: string): WorkflowResults {
  const shortTask = truncate(task);
  const theme = detectTheme(task);
  const signals = detectSignals(task);

  const qingning: AdvisorResult = {
    id: "qingning",
    title: "需求拆解與風險掃描",
    roleName: "青檸檬（監察總管）",
    content: [
      `這個需求的核心不是「做一套系統」，而是先證明「${theme}」能不能穩定產生可衡量的結果。`,
      ...signals,
      "最大風險是 MVP 範圍膨脹：如果一開始就接多平台、多人權限與完整 CRM，展示會被基礎工程拖慢。",
      "建議先定義三個指標：回覆速度、名單狀態是否清楚、人工接手是否順暢。",
      `第一版應聚焦在一條代表性流程：使用者提出需求「${shortTask}」後，系統如何拆解、規劃並給出可執行結論。`
    ].join("\n\n")
  };

  const hupo: AdvisorResult = {
    id: "hupo",
    title: "MVP 執行方案",
    roleName: "琥珀（執行先鋒）",
    content: [
      "第一階段先做可展示閉環：輸入需求、AI 角色依序分析、輸出整合結論，讓老闆能看懂系統價值。",
      "系統結構建議分成四層：前端表單、API orchestration、LLM provider、prompt templates，後續要接 n8n 或 LINE 才不會重寫。",
      "資料暫時不落庫，先把每次分析結果顯示在畫面上；等 demo 驗證後，再補案件紀錄、客戶名單與狀態管理。",
      "Real mode 只需要替換 provider 設定；Mock mode 保持可展示，避免現場因 API quota、金鑰或網路問題中斷。",
      "建議 demo 腳本：先用一段真實業務需求，展示三位角色分工，再用最後結論說明下一步可接客服、CRM 或自動化任務。"
    ].join("\n\n")
  };

  const amy: AdvisorResult = {
    id: "amy",
    title: "主策劃拍板建議",
    roleName: "朱老闆 Amy（主策劃）",
    content: [
      "這版先不追求完整產品，目標是讓客戶在三分鐘內理解：圓夢客系統可以把模糊需求變成可執行決策。",
      "我會把第一版定位成「AI 線上參謀團」展示工具，而不是 CRM、客服後台或流程自動化平台。",
      "商業上最重要的展示點是角色分工：青檸檬負責踩煞車，琥珀負責落地，Amy 負責定案。",
      "後續若要銷售，先包成顧問服務或導入前評估工具，再視需求擴充 LINE、FB、n8n 與資料庫。",
      "目前決策：先完成單頁 demo、mock 可跑、real mode 可切，下一步再補外部渠道整合。"
    ].join("\n\n")
  };

  const unified: AdvisorResult = {
    id: "unified",
    title: "會議結論",
    roleName: "整合輸出（Unified Output）",
    content: [
      "問題定義",
      `使用者想推動「${shortTask}」，但第一版真正要驗證的是：AI 是否能把模糊需求拆成清楚決策與下一步行動。`,
      `目前主題可歸類為「${theme}」，需要避免同時處理太多平台、權限、資料庫與後台功能。`,
      "",
      "建議方案",
      "先做單頁 Web Demo：輸入需求後，依序呈現青檸檬、琥珀、朱老闆 Amy 的分析，再生成一份會議結論。",
      "技術上保留 provider abstraction，預設 mock mode，real mode 透過 OpenAI 相容 API 啟用；這樣能兼顧展示穩定性與後續擴充。",
      "展示話術要聚焦在 AI 顧問協作，而不是強調已經完成正式客服或 CRM 系統。",
      "",
      "下一步行動",
      "整理 2 到 3 個真實客戶需求作為 demo 範例。",
      "確認三位角色 prompt 是否符合品牌語氣，並建立可快速調整的 prompt 檔案。",
      "Demo 驗證後，再決定是否接 LINE、FB、n8n、資料庫與案件追蹤。"
    ].join("\n")
  };

  return {
    qingning,
    hupo,
    amy,
    unified
  };
}
