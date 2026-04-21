import { amyPrompt, buildAmyUserPrompt } from "@/prompts/amy";
import { hupoPrompt, buildHupoUserPrompt } from "@/prompts/hupo";
import { buildQingningUserPrompt, qingningPrompt } from "@/prompts/qingning";
import { buildUnifiedUserPrompt, unifiedPrompt } from "@/prompts/unified";
import type { AdvisorResult, DemoMode, LLMProvider, WorkflowResponse } from "@/types/workflow";
import { OpenAICompatibleProvider, resolveRequestedMode } from "./llm";
import { buildMockWorkflow } from "./mock";

function asAdvisorResult(
  id: AdvisorResult["id"],
  title: string,
  roleName: string,
  content: string
): AdvisorResult {
  return {
    id,
    title,
    roleName,
    content: content.trim()
  };
}

async function runRealWorkflow(task: string, provider: LLMProvider) {
  const qingningContent = await provider.complete([
    { role: "system", content: qingningPrompt },
    { role: "user", content: buildQingningUserPrompt(task) }
  ]);

  const hupoContent = await provider.complete([
    { role: "system", content: hupoPrompt },
    { role: "user", content: buildHupoUserPrompt(task, qingningContent) }
  ]);

  const amyContent = await provider.complete([
    { role: "system", content: amyPrompt },
    { role: "user", content: buildAmyUserPrompt(task, qingningContent, hupoContent) }
  ]);

  const unifiedContent = await provider.complete([
    { role: "system", content: unifiedPrompt },
    { role: "user", content: buildUnifiedUserPrompt(task, qingningContent, hupoContent, amyContent) }
  ]);

  return {
    qingning: asAdvisorResult(
      "qingning",
      "需求拆解與風險掃描",
      "青檸檬（監察總管）",
      qingningContent
    ),
    hupo: asAdvisorResult("hupo", "MVP 執行方案", "琥珀（執行先鋒）", hupoContent),
    amy: asAdvisorResult("amy", "主策劃拍板建議", "朱老闆 Amy（主策劃）", amyContent),
    unified: asAdvisorResult("unified", "會議結論", "整合輸出（Unified Output）", unifiedContent)
  };
}

export async function runAdvisoryWorkflow(
  task: string,
  requestedModeInput?: DemoMode
): Promise<WorkflowResponse> {
  const requestedMode = resolveRequestedMode(requestedModeInput);

  if (requestedMode === "mock") {
    return {
      requestedMode,
      modeUsed: "mock",
      fallbackUsed: false,
      results: buildMockWorkflow(task)
    };
  }

  try {
    const provider = new OpenAICompatibleProvider();
    const results = await runRealWorkflow(task, provider);

    return {
      requestedMode,
      modeUsed: "real",
      fallbackUsed: false,
      results
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown LLM error";

    return {
      requestedMode,
      modeUsed: "mock",
      fallbackUsed: true,
      fallbackReason: reason,
      results: buildMockWorkflow(task)
    };
  }
}
