export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-sm">
        ر
      </div>
      <div className="leading-tight">
        <div className="font-bold text-foreground">شركة الرمز</div>
        <div className="text-[11px] text-muted-foreground">منصة راحة العميل</div>
      </div>
    </div>
  );
}
