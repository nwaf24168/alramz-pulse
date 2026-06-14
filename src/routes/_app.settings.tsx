import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/page-shell";
export const Route = createFileRoute("/_app/settings")({
  component: () => (<><PageHeader title="الإعدادات" subtitle="11 تبويبًا: الحساب، المستخدمون، الصلاحيات، الأدوار، المشاريع، المؤشرات اليدوية، البيانات، التقارير، الرفع، النظام، المظهر" /><ComingSoon title="الإعدادات" /></>),
});
