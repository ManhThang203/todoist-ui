import { CalendarPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/hooks/use-i18n";
import type { Project, Task } from "@/types";

import { TaskRow } from "./task-row";

export interface TaskListViewProps {
  tasks: Task[];
  projectsById: Map<string, Project>;
  isLoading?: boolean;
  emptyTitle: string;
  emptyHint: string;
  showProject?: boolean;
  onEdit: (task: Task) => void;
  onAddSubtask: (parent: Task) => void;
  onAddTask?: () => void;
  /** Ghi đè nhãn nút empty state */
  addTaskLabel?: string;
}

export function TaskListView({
  tasks,
  projectsById,
  isLoading,
  emptyTitle,
  emptyHint,
  showProject,
  onEdit,
  onAddSubtask,
  onAddTask,
  addTaskLabel,
}: TaskListViewProps) {
  const { t } = useI18n();
  const emptyAddLabel = addTaskLabel ?? t("taskList.addTask");
  if (isLoading) {
    return (
      <div className="space-y-3 p-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-20 text-center">
        <div className="rounded-full bg-muted p-4">
          <CalendarPlus className="h-10 w-10 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">{emptyTitle}</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{emptyHint}</p>
        </div>
        {onAddTask && (
          <Button type="button" onClick={onAddTask}>
            {emptyAddLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="divide-y divide-border/50 px-2 py-2">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          projectName={projectsById.get(task.projectId)?.name}
          showProject={showProject}
          onEdit={onEdit}
          onAddSubtask={onAddSubtask}
        />
      ))}
    </div>
  );
}
