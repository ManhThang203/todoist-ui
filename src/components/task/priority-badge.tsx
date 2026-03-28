import { cn } from "@/lib/utils";
import { priorityBadgeClass, priorityLabel } from "@/lib/priority";

export function PriorityBadge({ priority, className }: { priority: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        priorityBadgeClass(priority),
        className
      )}
    >
      {priorityLabel(priority)}
    </span>
  );
}
