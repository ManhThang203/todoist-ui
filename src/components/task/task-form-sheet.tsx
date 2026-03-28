import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAppStore } from "@/stores/use-app-store";
import type { Task } from "@/types";

export type TaskFormValues = {
  title: string;
  description?: string;
  dueDate?: string;
  dueTime?: string;
  priority: number;
  projectId: string;
};

export interface TaskFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  defaultProjectId?: string;
  defaultParentTaskId?: string | null;
}

export function TaskFormSheet({
  open,
  onOpenChange,
  task,
  defaultProjectId,
  defaultParentTaskId,
}: TaskFormSheetProps) {
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);

  const formSchema = useMemo(
    () =>
      z.object({
        title: z.string().min(1, t("validation.required")).max(500),
        description: z.string().optional(),
        dueDate: z.string().optional(),
        dueTime: z.string().optional(),
        priority: z.coerce.number().min(1).max(4),
        projectId: z.string().min(1),
      }),
    [t]
  );

  const parentTask = useMemo(
    () => (defaultParentTaskId ? tasks.find((x) => x.id === defaultParentTaskId) : undefined),
    [tasks, defaultParentTaskId]
  );
  const projectLocked = Boolean(defaultParentTaskId && parentTask);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      dueDate: "",
      dueTime: "",
      priority: 4,
      projectId: defaultProjectId ?? projects[0]?.id ?? "",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (task) {
      form.reset({
        title: task.title,
        description: task.description ?? "",
        dueDate: task.dueDate ?? "",
        dueTime: task.dueTime ?? "",
        priority: task.priority,
        projectId: task.projectId,
      });
    } else {
      const pid = parentTask?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "";
      form.reset({
        title: "",
        description: "",
        dueDate: "",
        dueTime: "",
        priority: 4,
        projectId: pid,
      });
    }
  }, [open, task, defaultProjectId, form, projects, parentTask]);

  async function onSubmit(values: TaskFormValues) {
    const desc = values.description?.trim() || null;
    const dueDate = values.dueDate?.trim() || null;
    const dueTime = values.dueTime?.trim() || null;

    setSubmitting(true);
    try {
      if (task) {
        await updateTask(task.id, {
          title: values.title,
          description: desc,
          dueDate,
          dueTime,
          priority: values.priority,
          projectId: values.projectId,
        });
        toast.success(t("common.toastTaskUpdated"));
      } else {
        await addTask({
          projectId: values.projectId,
          parentTaskId: defaultParentTaskId ?? null,
          title: values.title,
          description: desc,
          dueDate,
          dueTime,
          priority: values.priority,
        });
        toast.success(t("common.toastTaskCreated"));
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  }

  const sheetDesc = task
    ? t("taskForm.descEdit")
    : defaultParentTaskId
      ? t("taskForm.descNewSub")
      : t("taskForm.descNew");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle>{task ? t("taskForm.titleEdit") : t("taskForm.titleNew")}</SheetTitle>
          <SheetDescription>{sheetDesc}</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 px-4 pb-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("taskForm.titleLabel")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("taskForm.titlePlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("taskForm.descriptionLabel")}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={t("taskForm.descriptionPlaceholder")} rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="projectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("taskForm.projectLabel")}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={projectLocked}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("taskForm.projectPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: p.color }}
                              aria-hidden
                            />
                            {p.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {projectLocked && <p className="text-xs text-muted-foreground">{t("taskForm.subtaskLocked")}</p>}
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("taskForm.dueDate")}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("taskForm.dueTime")}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("taskForm.priorityLabel")}</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={String(field.value)}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="1">{t("taskForm.p1")}</SelectItem>
                      <SelectItem value="2">{t("taskForm.p2")}</SelectItem>
                      <SelectItem value="3">{t("taskForm.p3")}</SelectItem>
                      <SelectItem value="4">{t("taskForm.p4")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <SheetFooter className="mt-auto flex-col gap-2 sm:flex-col">
              <Button type="submit" className="w-full" disabled={submitting}>
                {task ? t("taskForm.submitEdit") : t("taskForm.submitCreate")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
