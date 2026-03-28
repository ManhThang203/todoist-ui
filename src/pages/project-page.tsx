import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { toast } from "sonner";

import { TaskListView } from "@/components/task/task-list-view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { resolveProjectFromRouteParam } from "@/lib/project-route";
import { useAppStore } from "@/stores/use-app-store";

import type { AppOutletContext } from "./app-outlet-context";

export function ProjectPage() {
  const { projectSlug } = useParams<{ projectSlug: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  const projects = useAppStore((s) => s.projects);
  const { projectsById, openEditTask, openAddSubtask, openNewTask, openEditProject } =
    useOutletContext<AppOutletContext>();
  const deleteProject = useAppStore((s) => s.deleteProject);
  const allTasks = useAppStore((s) => s.tasks);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const project = useMemo(
    () => resolveProjectFromRouteParam(projects, projectSlug),
    [projects, projectSlug]
  );

  useEffect(() => {
    if (project && projectSlug === project.id) {
      navigate(`/project/${project.slug}`, { replace: true });
    }
  }, [project, projectSlug, navigate]);

  const rootTasks = useMemo(
    () =>
      project
        ? allTasks
            .filter((t) => t.projectId === project.id && t.parentTaskId === null)
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : [],
    [allTasks, project]
  );

  if (!projectSlug || !project) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        {t("project.notFound")}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap justify-end gap-2 border-b border-border/50 px-4 py-2 md:px-6">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={() => openEditProject(project)}
        >
          <Pencil className="h-4 w-4" />
          {t("project.editProject")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-2 text-destructive hover:text-destructive"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="h-4 w-4" />
          {t("project.deleteProject")}
        </Button>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("project.deleteTitle")}</DialogTitle>
            <DialogDescription>{t("project.deleteDescription")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                void deleteProject(project.id)
                  .then(() => {
                    toast.success(t("project.deleteToast"));
                    navigate("/", { replace: true });
                    setConfirmDelete(false);
                  })
                  .catch((e) => {
                    toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
                  });
              }}
            >
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <TaskListView
        tasks={rootTasks}
        projectsById={projectsById}
        emptyTitle={t("project.emptyTitle")}
        emptyHint={t("project.emptyHint")}
        showProject={false}
        onEdit={openEditTask}
        onAddSubtask={openAddSubtask}
        onAddTask={openNewTask}
      />
    </div>
  );
}
