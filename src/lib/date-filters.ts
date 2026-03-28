import { addDays, format, isAfter, parseISO } from "date-fns";
import { formatInTimeZone, toDate } from "date-fns-tz";

import type { Task } from "@/types";

/** “Hôm nay” theo IANA timezone (YYYY-MM-DD) */
export function todayInUserTz(now: Date, timeZone: string): string {
  return formatInTimeZone(now, timeZone, "yyyy-MM-dd");
}

function addDaysToYmd(ymd: string, days: number): string {
  return format(addDays(parseISO(`${ymd}T12:00:00`), days), "yyyy-MM-dd");
}

/** UTC instant của deadline đầy đủ trong timezone user (chỉ khi có dueDate + dueTime) */
export function dueInstantInUserTz(task: Task, timeZone: string): Date | null {
  if (!task.dueDate || !task.dueTime) return null;
  return toDate(`${task.dueDate}T${task.dueTime}:00`, { timeZone });
}

/**
 * Today: chưa xong, có dueDate, dueDate === hôm nay (theo user tz).
 */
export function isTaskInToday(task: Task, timeZone: string, now: Date = new Date()): boolean {
  if (task.completedAt) return false;
  if (!task.dueDate) return false;
  return task.dueDate === todayInUserTz(now, timeZone);
}

/**
 * Upcoming: chưa xong, có dueDate, từ ngày mai đến hết ngày (hôm nay + 7), không gồm hôm nay.
 */
export function isTaskInUpcoming(task: Task, timeZone: string, now: Date = new Date()): boolean {
  if (task.completedAt) return false;
  if (!task.dueDate) return false;
  const todayStr = todayInUserTz(now, timeZone);
  const tomorrowStr = addDaysToYmd(todayStr, 1);
  const endStr = addDaysToYmd(todayStr, 7);
  const d = task.dueDate;
  return d >= tomorrowStr && d <= endStr;
}

/**
 * Overdue: chưa xong, có dueDate.
 * - Chỉ ngày: dueDate < hôm nay.
 * - Có giờ: now > instant(deadline) trong user tz.
 */
export function isTaskOverdue(task: Task, timeZone: string, now: Date = new Date()): boolean {
  if (task.completedAt) return false;
  if (!task.dueDate) return false;
  const todayStr = todayInUserTz(now, timeZone);
  if (!task.dueTime) {
    return task.dueDate < todayStr;
  }
  const due = dueInstantInUserTz(task, timeZone);
  if (!due || Number.isNaN(due.getTime())) return task.dueDate < todayStr;
  return isAfter(now, due);
}

export function filterTasksByView(
  tasks: Task[],
  view: "today" | "upcoming" | "overdue",
  timeZone: string,
  now: Date = new Date()
): Task[] {
  const fn =
    view === "today"
      ? isTaskInToday
      : view === "upcoming"
        ? isTaskInUpcoming
        : isTaskOverdue;
  return tasks.filter((t) => fn(t, timeZone, now));
}

/** Tìm kiếm theo title / description (client-side) */
export function matchesTaskSearch(task: Task, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const inTitle = task.title.toLowerCase().includes(q);
  const inDesc = task.description?.toLowerCase().includes(q) ?? false;
  return inTitle || inDesc;
}
