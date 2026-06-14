import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/reports")({
  component: () => (<><PageHeader title="التقارير" subtitle="إنشاء وجدولة تقارير ذكية بصيغة PDF و Excel" /><ComingSoon title="التقارير" /></>),
});
