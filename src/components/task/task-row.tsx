import { format, parseISO } from "date-fns";
import { enUS } from "date-fns/locale";
import { vi as dateFnsVi } from "date-fns/locale";
import { ChevronRight, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import type { Locale } from "@/stores/use-locale-store";
import type { Task } from "@/types";

import { PriorityBadge } from "./priority-badge";

function formatDue(task: Task, locale: Locale): string | null {
  if (!task.dueDate) return null;
  try {
    const d = parseISO(`${task.dueDate}T12:00:00`);
    const loc = locale === "vi" ? dateFnsVi : enUS;
    const datePart = format(d, "EEE d MMM", { locale: loc });
    if (task.dueTime) return `${datePart} · ${task.dueTime}`;
    return datePart;
  } catch {
    return task.dueDate;
  }
}

export interface TaskRowProps {
  task: Task;
  projectName?: string;
  showProject?: boolean;
  depth?: number;
  onEdit: (task: Task) => void;
  onAddSubtask: (parent: Task) => void;
}

export function TaskRow({
  task,
  projectName,
  showProject,
  depth = 0,
  onEdit,
  onAddSubtask,
}: TaskRowProps) {
  const { t, locale } = useI18n();
  const toggleTaskComplete = useAppStore((s) => s.toggleTaskComplete);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const deleteTaskTree = useAppStore((s) => s.deleteTaskTree);
  const allTasks = useAppStore((s) => s.tasks);
  const subtasks = useMemo(
    () =>
      allTasks
        .filter((x) => x.parentTaskId === task.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [allTasks, task.id]
  );
  const [expanded, setExpanded] = useState(subtasks.length > 0);
  const [confirmTreeOpen, setConfirmTreeOpen] = useState(false);

  const dueStr = formatDue(task, locale);
  const done = Boolean(task.completedAt);
  const hasChildren = subtasks.length > 0;

  return (
    <div className={cn("animate-in fade-in-50 duration-200", depth > 0 && "ml-6 border-l border-border/60 pl-3")}>
      <div
        className={cn(
          "group flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-muted/40",
          done && "opacity-60"
        )}
      >
        <div className="flex shrink-0 items-center">
          <Checkbox
            checked={done}
            onCheckedChange={() => {
              void toggleTaskComplete(task.id).catch((e) => {
                toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
              });
            }}
            aria-label={done ? t("taskRow.markIncomplete") : t("taskRow.markComplete")}
          />
        </div>
        <button
          type="button"
          className="min-w-0 flex-1 text-left"
          onClick={() => onEdit(task)}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("font-medium leading-snug", done && "line-through")}>{task.title}</span>
            <PriorityBadge priority={task.priority} />
            {showProject && projectName && (
              <span className="text-xs text-muted-foreground">· {projectName}</span>
            )}
          </div>
          {dueStr && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("taskRow.duePrefix")} {dueStr}
            </p>
          )}
        </button>
        <div className="flex shrink-0 items-center gap-1">
          {hasChildren && (
            <button
              type="button"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8")}
              aria-expanded={expanded}
              aria-label={expanded ? t("taskRow.collapse") : t("taskRow.expand")}
              onClick={() => setExpanded((e) => !e)}
            >
              <ChevronRight className={cn("h-4 w-4 transition-transform", expanded && "rotate-90")} />
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              type="button"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8")}
              aria-label={t("taskRow.actions")}
            >
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Pencil className="mr-2 h-4 w-4" />
                {t("taskRow.edit")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddSubtask(task)}>
                <Plus className="mr-2 h-4 w-4" />
                {t("taskRow.addSubtask")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => {
                  void deleteTask(task.id)
                    .then((ok) => {
                      if (!ok) toast.error(t("taskRow.deleteToastRestrict"), { duration: 5000 });
                      else toast.success(t("common.toastTaskDeleted"));
                    })
                    .catch((e) => {
                      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
                    });
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("taskRow.delete")}
              </DropdownMenuItem>
              {hasChildren && (
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setConfirmTreeOpen(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("taskRow.deleteGroup")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={confirmTreeOpen} onOpenChange={setConfirmTreeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("taskRow.dialogDeleteGroupTitle")}</DialogTitle>
            <DialogDescription>{t("taskRow.dialogDeleteGroupDesc", { title: task.title })}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setConfirmTreeOpen(false)}>
              {t("taskRow.dialogCancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                void deleteTaskTree(task.id)
                  .then(() => {
                    setConfirmTreeOpen(false);
                    toast.success(t("taskRow.deleteGroupToast"));
                  })
                  .catch((e) => {
                    toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
                  });
              }}
            >
              {t("taskRow.dialogConfirmDelete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {expanded &&
        subtasks.map((st) => (
          <TaskRow
            key={st.id}
            task={st}
            projectName={projectName}
            showProject={showProject}
            depth={depth + 1}
            onEdit={onEdit}
            onAddSubtask={onAddSubtask}
          />
        ))}
    </div>
  );
}
