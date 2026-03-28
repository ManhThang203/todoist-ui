import type { Project, Task } from "@/types";

export interface AppOutletContext {
  projectsById: Map<string, Project>;
  tasks: Task[];
  openEditTask: (task: Task) => void;
  openAddSubtask: (parent: Task) => void;
  openNewTask: () => void;
  openEditProject: (project: Project) => void;
}
