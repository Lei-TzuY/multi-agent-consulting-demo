export type DemoMode = "mock" | "real";

export const roleOrder = ["qingning", "hupo", "amy", "unified"] as const;

export type RoleKey = (typeof roleOrder)[number];

export type AdvisorResult = {
  id: RoleKey;
  title: string;
  roleName: string;
  content: string;
};

export type WorkflowResults = {
  qingning: AdvisorResult;
  hupo: AdvisorResult;
  amy: AdvisorResult;
  unified: AdvisorResult;
};

export type WorkflowRequest = {
  task: string;
  mode?: DemoMode;
};

export type WorkflowResponse = {
  requestedMode: DemoMode;
  modeUsed: DemoMode;
  fallbackUsed: boolean;
  fallbackReason?: string;
  results: WorkflowResults;
};

export type LLMMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LLMProvider = {
  complete(messages: LLMMessage[]): Promise<string>;
};
