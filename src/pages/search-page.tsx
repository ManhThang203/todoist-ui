import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { TaskListView } from "@/components/task/task-list-view";
import { fetchTasksSearch } from "@/api/todoist-api";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Task } from "@/types";

import type { AppOutletContext } from "./app-outlet-context";

export function SearchPage() {
  const { projectsById, openEditTask, openAddSubtask, openNewTask } = useOutletContext<AppOutletContext>();
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";
  const { t } = useI18n();

  const [results, setResults] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetchTasksSearch(q)
      .then((tasks) => {
        if (!cancelled) setResults(tasks);
      })
      .catch((e) => {
        if (!cancelled) toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, t]);

  return (
    <div>
      {!q && (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground md:px-6">
          {t("searchPage.hint", { find: t("header.searchButton") })}
        </p>
      )}
      {q && loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          {t("searchPage.loading")}
        </div>
      )}
      {q && !loading && (
        <TaskListView
          tasks={results}
          projectsById={projectsById}
          emptyTitle={t("searchPage.emptyTitle")}
          emptyHint={t("searchPage.emptyHint", { q })}
          showProject
          onEdit={openEditTask}
          onAddSubtask={openAddSubtask}
          onAddTask={openNewTask}
        />
      )}
    </div>
  );
}
