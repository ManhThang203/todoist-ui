import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";

export function ProjectQuickLinks() {
  const projects = useAppStore((s) => s.projects);
  const sorted = [...projects].sort((a, b) => a.sortOrder - b.sortOrder);
  const { t } = useI18n();

  if (sorted.length === 0) return null;

  return (
    <div className="border-b border-border/50 px-4 py-3 md:px-6">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("today.projectsHeading")}</p>
      <div className="flex flex-wrap gap-2">
        {sorted.map((p) => (
          <Button key={p.id} variant="secondary" size="sm" className="h-8 gap-2 px-3 font-normal" asChild>
            <Link to={`/project/${p.slug}`} className="inline-flex items-center">
              <span
                className={cn("h-2 w-2 shrink-0 rounded-full")}
                style={{ backgroundColor: p.color }}
                aria-hidden
              />
              <span className="max-w-[200px] truncate">{p.name}</span>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}
