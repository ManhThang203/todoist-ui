import { apiClient } from "@/lib/api-client";
import type { Id, Project, Task, User } from "@/types";

export interface PaginatedTasks {
  data: Task[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export async function authLogin(email: string, password: string): Promise<{ token: string; user: User }> {
  const { data } = await apiClient.post<{ token: string; user: User }>("/auth/login", { email, password });
  return data;
}

export async function authRegister(
  username: string,
  email: string,
  password: string
): Promise<{ token: string; user: User }> {
  const { data } = await apiClient.post<{ token: string; user: User }>("/auth/register", { username, email, password });
  return data;
}

export async function authCheckAvailability(params: {
  email?: string;
  username?: string;
}): Promise<{ available: boolean }> {
  const { data } = await apiClient.get<{ available: boolean }>("/auth/availability", { params });
  return data;
}

export async function fetchMe(): Promise<User> {
  const { data } = await apiClient.get<User>("/me");
  return data;
}

export type PatchMeInput = Partial<Pick<User, "username" | "timezone">> & { avatar?: null };

export async function patchMe(patch: PatchMeInput, options?: { avatarFile?: File }): Promise<User> {
  if (options?.avatarFile) {
    const fd = new FormData();
    fd.append("avatar", options.avatarFile);
    if (patch.timezone) fd.append("timezone", patch.timezone);
    if (patch.username) fd.append("username", patch.username);
    const { data } = await apiClient.patch<User>("/me", fd);
    return data;
  }
  const { data } = await apiClient.patch<User>("/me", patch);
  return data;
}

export async function fetchProjects(): Promise<Project[]> {
  const { data } = await apiClient.get<{ data: Project[] }>("/projects");
  return data.data;
}

export async function createProject(body: Pick<Project, "name" | "color">): Promise<Project> {
  const { data } = await apiClient.post<Project>("/projects", body);
  return data;
}

export async function updateProject(
  id: Id,
  patch: Partial<Pick<Project, "name" | "color" | "sortOrder">>
): Promise<Project> {
  const { data } = await apiClient.patch<Project>(`/projects/${id}`, patch);
  return data;
}

export async function deleteProject(id: Id): Promise<void> {
  await apiClient.delete(`/projects/${id}`);
}

export async function fetchTasksPage(params: {
  page?: number;
  limit?: number;
  projectId?: Id;
  view?: "today" | "upcoming" | "overdue";
  q?: string;
}): Promise<PaginatedTasks> {
  const { data } = await apiClient.get<PaginatedTasks>("/tasks", { params });
  return data;
}

/** Tải toàn bộ task (phân trang nội bộ). */
export async function fetchAllTasks(): Promise<Task[]> {
  const all: Task[] = [];
  let page = 1;
  const limit = 100;
  while (true) {
    const { data, meta } = await fetchTasksPage({ page, limit });
    all.push(...data);
    if (page >= meta.totalPages || data.length === 0) break;
    page += 1;
  }
  return all;
}

export async function fetchTasksSearch(q: string): Promise<Task[]> {
  const all: Task[] = [];
  let page = 1;
  const limit = 100;
  while (true) {
    const { data, meta } = await fetchTasksPage({ q, page, limit });
    all.push(...data);
    if (page >= meta.totalPages || data.length === 0) break;
    page += 1;
  }
  return all;
}

export async function createTask(body: {
  projectId: Id;
  parentTaskId?: Id | null;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  dueTime?: string | null;
  priority: number;
}): Promise<Task> {
  const { data } = await apiClient.post<Task>("/tasks", {
    projectId: body.projectId,
    parentTaskId: body.parentTaskId ?? null,
    title: body.title,
    description: body.description,
    dueDate: body.dueDate,
    dueTime: body.dueTime,
    priority: body.priority,
  });
  return data;
}

export async function updateTask(id: Id, patch: Partial<Omit<Task, "id" | "createdAt">>): Promise<Task> {
  const body: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) body[k] = v;
  }
  const { data } = await apiClient.patch<Task>(`/tasks/${id}`, body);
  return data;
}

export async function toggleTaskComplete(id: Id): Promise<Task> {
  const { data } = await apiClient.post<Task>(`/tasks/${id}/toggle-complete`);
  return data;
}

export async function deleteTask(id: Id): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}

export async function deleteTaskTree(id: Id): Promise<void> {
  await apiClient.delete(`/tasks/${id}/tree`);
}
