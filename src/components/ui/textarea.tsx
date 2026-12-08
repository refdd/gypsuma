import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full resize-y rounded-xl border border-border-field bg-cream px-4 py-3.5 text-[15px] text-ink outline-none placeholder:text-stone focus:border-khaki",
        className,
      )}
      {...props}
    />
  );
}
