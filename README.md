# 圓夢客系統 Demo

一個可本地展示的 Next.js MVP，模擬「三位 AI 顧問在同一個系統中協作」：

1. 青檸檬（監察總管）拆解需求與風險
2. 琥珀（執行先鋒）提出可落地方案
3. 朱老闆 Amy（主策劃）做商業定調
4. Unified Output 整合成會議結論

## 技術棧

- Next.js 14
- TypeScript
- Tailwind CSS
- Next.js API Route
- LLM provider abstraction
- 預設 mock mode，可切 real mode

## 安裝

```bash
npm install
```

## 啟動

```bash
npm run dev
```

開啟：

```text
http://localhost:3000
```

## Mock mode

預設使用 mock mode，不需要 API key。

`.env.local`：

```env
DEMO_MODE=mock
```

也可以直接在畫面右上方的 mode switch 切換 mock / real。

## Real mode

建立 `.env.local`：

```env
DEMO_MODE=real
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_API_KEY=你的_API_KEY
OPENAI_MODEL=gpt-4o-mini
```

此專案使用 OpenAI-compatible `/chat/completions` API，因此也可以換成其他相容服務：

```env
OPENAI_BASE_URL=https://your-provider.example.com/v1
OPENAI_API_KEY=your_key
OPENAI_MODEL=your_model
```

如果 real mode 呼叫失敗，API 會自動 fallback 到 mock mode，避免 demo 現場中斷。

## 專案結構

```text
app/
  api/workflow/route.ts      # API route
  globals.css                # Tailwind + global style
  layout.tsx
  page.tsx
components/
  DemoApp.tsx                # 單頁互動 UI
lib/
  llm.ts                     # LLM provider abstraction
  mock.ts                    # mock response generator
  orchestrator.ts            # sequential orchestration
prompts/
  amy.ts
  hupo.ts
  qingning.ts
  unified.ts
types/
  workflow.ts
```

## 後續擴充方向

- 接 LINE / FB：新增 channel adapter，把外部訊息轉成目前 API 的 `task` 輸入，再把 `unified` 或完整結果送回渠道。
- 接 n8n：讓 n8n Webhook 呼叫 `/api/workflow`，或把 orchestrator 拆成獨立 service 給 n8n 節點使用。
- 加資料庫：新增案件表、顧問回覆表、名單狀態表，先保存每次 workflow response。
- 加後台：基於已保存的案件結果做搜尋、篩選、人工補充與狀態追蹤。
- 加更多角色：新增 `prompts/new-role.ts`，再在 `lib/orchestrator.ts` 插入新的 sequential step。

## 常用指令

```bash
npm run dev
npm run typecheck
npm run build
```
