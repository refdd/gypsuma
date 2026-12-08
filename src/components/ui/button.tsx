import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-all duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-ink text-cream hover:bg-ink-soft",
        outline: "border border-khaki bg-transparent text-ink hover:bg-[#F0E9DB]",
        soft: "bg-sand text-ink hover:bg-ink hover:text-cream",
        accent: "bg-clay font-semibold text-[#FFFDF9] hover:bg-clay-deep",
        ghost: "rounded-none p-0 text-stone hover:text-ink",
        link: "rounded-none border-b border-ink p-0 pb-1 text-ink",
      },
      size: {
        sm: "px-4 py-2 text-[13px]",
        md: "px-6 py-3 text-sm",
        lg: "px-8 py-4 text-[15px]",
        xl: "px-9 py-[17px] text-[15.5px]",
        bare: "",
      },
    },
    defaultVariants: { variant: "primary", size: "lg" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
