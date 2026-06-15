import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/call-center")({
  component: () => (<><PageHeader title="مركز الاتصالات" subtitle="6 كروت: متوسط ثواني الرد، عدد المكالمات، معدل الرد %، تعليقات السوشل، الشكاوي، العملاء المحتملون" /><ComingSoon title="مركز الاتصالات" /></>),
});
