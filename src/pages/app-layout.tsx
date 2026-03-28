import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { ProjectFormDialog } from "@/components/project/project-form-dialog";
import { TaskFormSheet } from "@/components/task/task-form-sheet";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { resolveProjectFromRouteParam } from "@/lib/project-route";
import { useAppStore } from "@/stores/use-app-store";
import type { Project, Task } from "@/types";

export function AppLayout() {
  const location = useLocation();
  const { t } = useI18n();
  const projects = useAppStore((s) => s.projects);
  const allTasks = useAppStore((s) => s.tasks);

  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [taskSheetOpen, setTaskSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultProjectId, setDefaultProjectId] = useState<string | undefined>();
  const [defaultParentTaskId, setDefaultParentTaskId] = useState<string | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("todoist-sidebar-collapsed") === "1") setSidebarCollapsed(true);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("todoist-sidebar-collapsed", sidebarCollapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [sidebarCollapsed]);

  const matchProject = location.pathname.match(/^\/project\/([^/]+)/);
  const routeParam = matchProject?.[1];
  const currentProject = routeParam ? resolveProjectFromRouteParam(projects, routeParam) : undefined;

  function openNewTask() {
    setEditingTask(null);
    setDefaultParentTaskId(null);
    setDefaultProjectId(currentProject?.id ?? projects[0]?.id);
    setTaskSheetOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setDefaultParentTaskId(null);
    setDefaultProjectId(undefined);
    setTaskSheetOpen(true);
  }

  function openAddSubtask(parent: Task) {
    setEditingTask(null);
    setDefaultParentTaskId(parent.id);
    setDefaultProjectId(parent.projectId);
    setTaskSheetOpen(true);
  }

  function openEditProject(project: Project) {
    setEditingProject(project);
    setProjectDialogOpen(true);
  }

  const title = useMemo(() => {
    const p = location.pathname;
    if (p === "/" || p === "/today") return t("layout.titleToday");
    if (p.startsWith("/upcoming")) return t("layout.titleUpcoming");
    if (p.startsWith("/overdue")) return t("layout.titleOverdue");
    if (p.startsWith("/search")) return t("layout.titleSearch");
    if (p.startsWith("/settings")) return t("layout.titleSettings");
    if (currentProject) {
      return currentProject.name;
    }
    return t("layout.titleHome");
  }, [location.pathname, currentProject, t]);

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((c) => !c)}
        onAddProject={() => {
          setEditingProject(null);
          setProjectDialogOpen(true);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader sidebarCollapsed={sidebarCollapsed} onToggleSidebar={() => setSidebarCollapsed((c) => !c)} />
        <div className="flex items-center justify-between gap-4 border-b border-border/60 px-4 py-3 md:px-6">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {!location.pathname.startsWith("/settings") && (
            <Button type="button" size="sm" className="gap-2" onClick={openNewTask}>
              <Plus className="h-4 w-4" />
              {t("layout.addTask")}
            </Button>
          )}
        </div>
        <main className="flex-1">
          <Outlet
            context={{
              projectsById,
              tasks: allTasks,
              openEditTask,
              openAddSubtask,
              openNewTask,
              openEditProject,
            }}
          />
        </main>
      </div>

      <ProjectFormDialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen} project={editingProject} />

      <TaskFormSheet
        open={taskSheetOpen}
        onOpenChange={setTaskSheetOpen}
        task={editingTask}
        defaultProjectId={defaultProjectId}
        defaultParentTaskId={defaultParentTaskId}
      />
    </div>
  );
}
