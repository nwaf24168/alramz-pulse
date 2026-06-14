import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";

export const Route = createFileRoute("/_app/")({
  component: () => (
    <>
      <PageHeader title="لوحة القيادة" subtitle="نظرة شاملة على كل مؤشرات راحة العميل" />
      <ComingSoon title="لوحة القيادة" description="ستتضمن: محدد المصدر، الفلاتر العلوية، كروت KPI من كل المصادر، خط زمني NPS/CSAT، توزيعات، Heatmap، وأبرز المشاكل المتكررة." />
    </>
  ),
});
