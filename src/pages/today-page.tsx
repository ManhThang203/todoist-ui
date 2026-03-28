import { useOutletContext } from "react-router-dom";

import { ProjectQuickLinks } from "@/components/layout/project-quick-links";
import { TaskListView } from "@/components/task/task-list-view";
import { useI18n } from "@/hooks/use-i18n";
import { filterTasksByView } from "@/lib/date-filters";
import { useAppStore } from "@/stores/use-app-store";

import type { AppOutletContext } from "./app-outlet-context";

export function TodayPage() {
  const { projectsById, openEditTask, openAddSubtask, openNewTask } = useOutletContext<AppOutletContext>();
  const { t } = useI18n();
  const timezone = useAppStore((s) => s.user?.timezone ?? "UTC");
  const tasks = useAppStore((s) => s.tasks);

  const filtered = filterTasksByView(tasks, "today", timezone);

  return (
    <>
      <ProjectQuickLinks />
      <TaskListView
        tasks={filtered}
        projectsById={projectsById}
        emptyTitle={t("today.emptyTitle")}
        emptyHint={t("today.emptyHint")}
        showProject
        onEdit={openEditTask}
        onAddSubtask={openAddSubtask}
        onAddTask={openNewTask}
      />
    </>
  );
}
