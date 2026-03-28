import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import type { Project } from "@/types";

const PRESET_COLORS = ["#e44332", "#4073ff", "#25b84c", "#ff9933", "#9b59b6", "#34495e", "#1abc9c"];

type FormValues = {
  name: string;
  color: string;
};

export interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
}

export function ProjectFormDialog({ open, onOpenChange, project }: ProjectFormDialogProps) {
  const addProject = useAppStore((s) => s.addProject);
  const updateProject = useAppStore((s) => s.updateProject);
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t("validation.required")).max(255),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, t("projectForm.colorInvalid")),
      }),
    [t]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", color: PRESET_COLORS[0] },
  });

  useEffect(() => {
    if (!open) return;
    if (project) {
      form.reset({ name: project.name, color: project.color });
    } else {
      form.reset({ name: "", color: PRESET_COLORS[0] });
    }
  }, [open, project, form]);

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      if (project) {
        await updateProject(project.id, { name: values.name, color: values.color });
      } else {
        await addProject({ name: values.name, color: values.color });
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{project ? t("projectForm.titleEdit") : t("projectForm.titleNew")}</DialogTitle>
          <DialogDescription>{t("projectForm.description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("projectForm.nameLabel")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("projectForm.namePlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("projectForm.colorLabel")}</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={cn(
                          "h-8 w-8 rounded-full border-2 border-transparent ring-offset-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          field.value === c && "ring-2 ring-primary"
                        )}
                        style={{ backgroundColor: c }}
                        onClick={() => field.onChange(c)}
                        aria-label={`${t("projectForm.colorLabel")} ${c}`}
                        aria-pressed={field.value === c}
                      />
                    ))}
                  </div>
                  <FormControl>
                    <Input type="text" placeholder="#RRGGBB" {...field} className="mt-2 font-mono text-sm" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={submitting}>
                {project ? t("projectForm.submitSave") : t("projectForm.submitCreate")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
