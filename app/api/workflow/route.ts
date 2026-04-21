import { NextResponse } from "next/server";
import { runAdvisoryWorkflow } from "@/lib/orchestrator";
import type { DemoMode, WorkflowRequest } from "@/types/workflow";

export const runtime = "nodejs";

function normalizeMode(mode: unknown): DemoMode | undefined {
  return mode === "mock" || mode === "real" ? mode : undefined;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<WorkflowRequest>;
    const task = typeof body.task === "string" ? body.task.trim() : "";

    if (!task) {
      return NextResponse.json({ error: "請先輸入需求內容。" }, { status: 400 });
    }

    const response = await runAdvisoryWorkflow(task, normalizeMode(body.mode));
    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "系統暫時無法處理，請稍後再試。" },
      { status: 500 }
    );
  }
}
