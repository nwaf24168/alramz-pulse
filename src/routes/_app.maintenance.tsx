import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/maintenance")({
  component: () => (<><PageHeader title="طلبات الصيانة — مركز آثار" subtitle="3 تبويبات: المؤشرات، الطلبات، الفنيون" /><ComingSoon title="مركز الصيانة" /></>),
});
