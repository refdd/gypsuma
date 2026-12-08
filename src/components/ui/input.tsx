import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-border-field bg-cream px-4 py-3.5 text-[15px] text-ink outline-none placeholder:text-stone focus:border-khaki",
        className,
      )}
      {...props}
    />
  );
}
