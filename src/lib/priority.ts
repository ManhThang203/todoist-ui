/** 1 = cao nhất (P1) … 4 = P4 */
export function priorityLabel(p: number): string {
  return `P${p}`;
}

export function priorityBadgeClass(p: number): string {
  switch (p) {
    case 1:
      return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30";
    case 2:
      return "bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/30";
    case 3:
      return "bg-blue-500/15 text-blue-800 dark:text-blue-400 border-blue-500/30";
    case 4:
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}
