import { isAxiosError } from "axios";
import { create } from "zustand";

import type { PatchMeInput } from "@/api/todoist-api";
import * as api from "@/api/todoist-api";
import { getAccessToken, setAccessToken } from "@/lib/auth-token";
import type { Id, Project, Task, User } from "@/types";

function isoNow(): string {
  return new Date().toISOString();
}

export interface AppState {
  user: User | null;
  projects: Project[];
  tasks: Task[];
  isAuthenticated: boolean;
  isBootstrapping: boolean;

  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setUserTimezone: (tz: string) => void;
  updateUser: (patch: PatchMeInput, options?: { avatarFile?: File }) => Promise<void>;

  addProject: (input: Pick<Project, "name" | "color">) => Promise<void>;
  updateProject: (id: Id, patch: Partial<Pick<Project, "name" | "color" | "sortOrder">>) => Promise<void>;
  deleteProject: (id: Id) => Promise<void>;

  addTask: (input: {
    projectId: Id;
    parentTaskId: Id | null;
    title: string;
    description?: string | null;
    dueDate?: string | null;
    dueTime?: string | null;
    priority: number;
  }) => Promise<void>;
  updateTask: (id: Id, patch: Partial<Omit<Task, "id" | "createdAt">>) => Promise<void>;
  toggleTaskComplete: (id: Id) => Promise<void>;
  /** false nếu API 409 (còn sub-task) */
  deleteTask: (id: Id) => Promise<boolean>;
  deleteTaskTree: (id: Id) => Promise<void>;

  getProject: (id: Id) => Project | undefined;
  getSubtasks: (parentId: Id) => Task[];
  getRootTasksForProject: (projectId: Id) => Task[];
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  projects: [],
  tasks: [],
  isAuthenticated: false,
  isBootstrapping: false,

  bootstrap: async () => {
    if (!getAccessToken()) {
      set({ isAuthenticated: false, user: null, projects: [], tasks: [] });
      return;
    }
    if (get().isBootstrapping) return;
    set({ isBootstrapping: true });
    try {
      const user = await api.fetchMe();
      const [projects, tasks] = await Promise.all([api.fetchProjects(), api.fetchAllTasks()]);
      set({ user, projects, tasks, isAuthenticated: true, isBootstrapping: false });
    } catch {
      setAccessToken(null);
      set({ user: null, projects: [], tasks: [], isAuthenticated: false, isBootstrapping: false });
    }
  },

  login: async (email, password) => {
    const { token, user } = await api.authLogin(email, password);
    setAccessToken(token);
    set({ user, isAuthenticated: true });
    const [projects, tasks] = await Promise.all([api.fetchProjects(), api.fetchAllTasks()]);
    set({ projects, tasks });
  },

  register: async (username, email, password) => {
    const { token, user } = await api.authRegister(username, email, password);
    setAccessToken(token);
    set({ user, isAuthenticated: true });
    const [projects, tasks] = await Promise.all([api.fetchProjects(), api.fetchAllTasks()]);
    set({ projects, tasks });
  },

  logout: () => {
    setAccessToken(null);
    set({ user: null, projects: [], tasks: [], isAuthenticated: false });
  },

  setUserTimezone: (tz) => {
    const u = get().user;
    if (!u) return;
    set({ user: { ...u, timezone: tz, updatedAt: isoNow() } });
  },

  updateUser: async (patch, options) => {
    const user = await api.patchMe(patch, options);
    set({ user });
  },

  addProject: async ({ name, color }) => {
    const p = await api.createProject({ name, color });
    set({ projects: [...get().projects, p].sort((a, b) => a.sortOrder - b.sortOrder) });
  },

  updateProject: async (id, patch) => {
    const updated = await api.updateProject(id, patch);
    set({
      projects: get().projects.map((p) => (p.id === id ? updated : p)),
    });
  },

  deleteProject: async (id) => {
    await api.deleteProject(id);
    set({
      projects: get().projects.filter((p) => p.id !== id),
      tasks: get().tasks.filter((t) => t.projectId !== id),
    });
  },

  addTask: async (input) => {
    const t = await api.createTask(input);
    set({ tasks: [...get().tasks, t] });
  },

  updateTask: async (id, patch) => {
    const t = await api.updateTask(id, patch);
    set({
      tasks: get().tasks.map((x) => (x.id === id ? t : x)),
    });
  },

  toggleTaskComplete: async (id) => {
    const t = await api.toggleTaskComplete(id);
    set({
      tasks: get().tasks.map((x) => (x.id === id ? t : x)),
    });
  },

  deleteTask: async (id) => {
    try {
      await api.deleteTask(id);
      set({ tasks: get().tasks.filter((t) => t.id !== id) });
      return true;
    } catch (e) {
      if (isAxiosError(e) && e.response?.status === 409) return false;
      throw e;
    }
  },

  deleteTaskTree: async (rootId) => {
    await api.deleteTaskTree(rootId);
    const all = get().tasks;
    const collect = (tid: Id): Id[] => {
      const kids = all.filter((t) => t.parentTaskId === tid);
      return kids.flatMap((k) => [...collect(k.id), k.id]);
    };
    const desc = collect(rootId);
    const remove = new Set<Id>([rootId, ...desc]);
    set({ tasks: get().tasks.filter((t) => !remove.has(t.id)) });
  },

  getProject: (id) => get().projects.find((p) => p.id === id),

  getSubtasks: (parentId) =>
    get()
      .tasks.filter((t) => t.parentTaskId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder),

  getRootTasksForProject: (projectId) =>
    get()
      .tasks.filter((t) => t.projectId === projectId && t.parentTaskId === null)
      .sort((a, b) => a.sortOrder - b.sortOrder),
}));
