import { DemoApp } from "@/components/DemoApp";
import type { DemoMode } from "@/types/workflow";

export default function Home() {
  const initialMode: DemoMode = process.env.DEMO_MODE === "real" ? "real" : "mock";

  return <DemoApp initialMode={initialMode} />;
}
