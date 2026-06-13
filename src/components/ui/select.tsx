import { cn } from "@/lib/utils";

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-xl border border-border-field bg-cream px-4 py-3.5 text-[15px] text-ink outline-none focus:border-khaki",
        className,
      )}
      {...props}
    />
  );
}
