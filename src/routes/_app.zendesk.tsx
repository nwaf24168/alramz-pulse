import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/zendesk")({
  component: () => (<><PageHeader title="تذاكر Zendesk" subtitle="12 كرت + جدول 11 موظف + قائمة التذاكر مع تصنيف ذكي" /><ComingSoon title="Zendesk" /></>),
});
