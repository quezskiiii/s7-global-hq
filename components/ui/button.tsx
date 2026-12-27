import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-extrabold tracking-[-0.01em] transition-all duration-200 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-[#1E7BFF] to-[#19C2E6] text-white shadow-[0_8px_24px_-8px_rgba(30,123,255,0.55)] hover:shadow-[0_12px_28px_-8px_rgba(25,194,230,0.65)]",
        booking: "bg-[#10B981] text-white shadow-[0_8px_24px_-8px_rgba(16,185,129,0.55)] hover:bg-[#0ea271] hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.65)]",
        secondary:
          "border border-navy-600 bg-navy-800 text-slate-100 hover:border-cyan-400/60 hover:bg-navy-700",
        outline:
          "border border-navy-600 bg-transparent text-slate-100 hover:border-cyan-300/70 hover:bg-navy-800",
        ghost: "text-slate-200 hover:bg-navy-800",
        danger: "bg-red-600 text-white hover:bg-red-500",
      },
      size: {
        default: "min-h-11 px-5 py-2.5",
        sm: "min-h-9 rounded-full px-3.5 text-[13px]",
        lg: "min-h-[52px] rounded-full px-7 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
