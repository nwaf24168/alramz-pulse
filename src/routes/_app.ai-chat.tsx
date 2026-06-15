import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/ai-chat")({
  component: () => (<><PageHeader title="المحادثة الذكية" subtitle="مساعد ذكي مقيّد بقاعدة بيانات منصة الرمز" /><ComingSoon title="AI Chat (RAG)" /></>),
});
