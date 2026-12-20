import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Service", "Details", "Payment", "Confirmation"] as const;

/**
 * Booking flow progress indicator (Bold Modern build, step 10):
 * Service → Details → Payment → Confirmation. The public forms cover
 * Service + Details; payment and confirmation happen on the success
 * panel and in the customer's account.
 */
export function ProgressSteps({ active }: { active: 0 | 1 }) {
  return (
    <ol className="flex items-center justify-center gap-1 sm:gap-2" aria-label="Progress">
      {STEPS.map((label, i) => {
        const done = i < active;
        const current = i === active;
        return (
          <li key={label} className="flex items-center gap-1 sm:gap-2">
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 sm:h-7 sm:w-7 items-center justify-center rounded-full border text-xs font-extrabold",
                done && "border-cyan-500 bg-cyan-500 text-slate-950",
                current && "border-cyan-400 text-cyan-300",
                !done && !current && "border-slate-700 text-slate-500",
              )}
              aria-current={current ? "step" : undefined}
            >
              {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
            </span>
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wide sm:text-sm",
                current ? "text-cyan-300" : done ? "text-slate-200" : "text-slate-500",
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="mx-0.5 h-px w-2 bg-slate-700 sm:mx-1 sm:w-8" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
