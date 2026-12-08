import { cn } from "@/lib/utils";

/** Small uppercase section label used above headings. */
export function Kicker({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "text-xs uppercase tracking-[0.24em] text-taupe",
        className,
      )}
      {...props}
    />
  );
}
