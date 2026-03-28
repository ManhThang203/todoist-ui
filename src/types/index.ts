/** IDs as string for JSON-safe BigInt (see docs/database.md) */
export type Id = string;

export type UserRole = "USER" | "ADMIN";

export interface User {
  id: Id;
  email: string;
  username: string;
  timezone: string;
  /** Đường dẫn public từ API, ví dụ /uploads/avatars/... */
  avatar: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: Id;
  userId: Id;
  name: string;
  /** Đường dẫn URL: /project/{slug} */
  slug: string;
  color: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: Id;
  projectId: Id;
  parentTaskId: Id | null;
  title: string;
  description: string | null;
  /** ISO date YYYY-MM-DD */
  dueDate: string | null;
  /** HH:mm 24h */
  dueTime: string | null;
  /** 1 = P1 (cao nhất) … 4 = P4 */
  priority: number;
  completedAt: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskViewFilter = "today" | "upcoming" | "overdue";
