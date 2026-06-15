import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/nps-after-year")({
  component: () => (<><PageHeader title="NPS — بعد عام" subtitle="6 كروت فقط: NPS، CSAT الصيانة، CSAT المرافق، طلبات صيانة مفتوحة/ملغاة/محلولة" /><ComingSoon title="NPS بعد عام" /></>),
});
