import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/nps-new")({
  component: () => (<><PageHeader title="NPS — عملاء جدد" subtitle="4 كروت فقط: NPS، CSAT التسليم، استفسارات العملاء الجدد، عدد الوحدات المسلمة" /><ComingSoon title="NPS الجدد" /></>),
});
