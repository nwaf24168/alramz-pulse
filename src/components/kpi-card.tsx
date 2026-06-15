import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "default",
  loading,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  accent?: "default" | "gold" | "success" | "warning" | "danger";
  loading?: boolean;
}) {
  const accentMap = {
    default: "text-foreground",
    gold: "text-primary",
    success: "text-emerald-500",
    warning: "text-amber-500",
    danger: "text-red-500",
  } as const;
  return (
    <Card className="relative overflow-hidden border-border/60">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate">{label}</p>
            <div className={cn("mt-2 text-2xl font-bold tabular-nums", accentMap[accent])}>
              {loading ? <span className="inline-block h-7 w-20 rounded bg-muted animate-pulse" /> : value}
            </div>
            {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
          </div>
          {Icon && (
            <div className="rounded-md bg-primary/10 p-2 text-primary shrink-0">
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiGrid({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 | 6 }) {
  const map = {
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    6: "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
  } as const;
  return <div className={cn("grid gap-3 mb-6", map[cols])}>{children}</div>;
}
