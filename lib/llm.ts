import type { DemoMode, LLMMessage, LLMProvider } from "@/types/workflow";

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

export function resolveRequestedMode(mode?: DemoMode): DemoMode {
  if (mode === "mock" || mode === "real") {
    return mode;
  }

  return process.env.DEMO_MODE === "real" ? "real" : "mock";
}

export class OpenAICompatibleProvider implements LLMProvider {
  private readonly baseUrl: string;
  private readonly apiKey: string | undefined;
  private readonly model: string;

  constructor() {
    this.baseUrl = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
    this.apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  }

  async complete(messages: LLMMessage[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY is not configured.");
    }

    const endpoint = `${this.baseUrl.replace(/\/$/, "")}/chat/completions`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.35
      })
    });

    const payload = (await response.json().catch(() => ({}))) as OpenAIChatResponse;

    if (!response.ok) {
      throw new Error(payload.error?.message || `LLM request failed: ${response.status}`);
    }

    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error("LLM response was empty.");
    }

    return content;
  }
}
