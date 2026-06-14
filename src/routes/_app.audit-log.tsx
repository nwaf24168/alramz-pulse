import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/audit-log")({
  component: () => (<><PageHeader title="التنبيهات (Audit Log)" subtitle="سجل كل الإجراءات على المنصة مع diff قبل/بعد" /><ComingSoon title="Audit Log" /></>),
});
