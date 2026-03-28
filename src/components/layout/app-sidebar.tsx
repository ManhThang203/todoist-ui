import * as React from "react";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "box-border flex w-full min-w-0 max-w-none items-center justify-start gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary/10 text-primary"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );

export function AppSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const projects = useAppStore((s) => s.projects);
  const sorted = [...projects].sort((a, b) => a.sortOrder - b.sortOrder);
  const { t } = useI18n();
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-2 px-2 pb-4">
      <div className="pt-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("sidebar.shortcuts")}
        </p>
        <nav className="mt-2 grid w-full min-w-0 grid-cols-1 gap-px">
          <NavLink to="/today" end className={navClass} onClick={onNavigate}>
            <CalendarDays className="h-4 w-4 shrink-0" />
            {t("sidebar.today")}
          </NavLink>
          <NavLink to="/upcoming" className={navClass} onClick={onNavigate}>
            <CalendarClock className="h-4 w-4 shrink-0" />
            {t("sidebar.upcoming")}
          </NavLink>
          <NavLink to="/overdue" className={navClass} onClick={onNavigate}>
            <AlertCircle className="h-4 w-4 shrink-0" />
            {t("sidebar.overdue")}
          </NavLink>
          <NavLink to="/search" className={navClass} onClick={onNavigate}>
            <Search className="h-4 w-4 shrink-0" />
            {t("sidebar.search")}
          </NavLink>
          <NavLink to="/settings" className={navClass} onClick={onNavigate}>
            <Settings className="h-4 w-4 shrink-0" />
            {t("sidebar.settings")}
          </NavLink>
        </nav>
      </div>
      <Separator />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("sidebar.projects")}
        </p>
        <ScrollArea className="mt-2 min-h-0 min-w-0 flex-1 pr-1">
          <div className="flex w-full min-w-0 flex-col gap-px pr-1.5">
            {sorted.map((p) => (
              <NavLink
                key={p.id}
                to={`/project/${p.slug}`}
                className={navClass}
                onClick={onNavigate}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: p.color }}
                  aria-hidden
                />
                <span className="truncate">{p.name}</span>
              </NavLink>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

export function AppSidebar({
  collapsed,
  onToggleCollapsed,
  onAddProject,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onAddProject: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const { t } = useI18n();

  return (
    <>
      <div
        className={cn(
          "relative hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out md:block",
          collapsed ? "w-0" : "w-60",
        )}
      >
        <aside className="absolute left-0 top-0 flex h-full w-60 flex-col border-r border-border bg-card/30">
          <div className="flex items-center justify-between gap-1 border-b border-border px-2 py-2 pr-1">
            <div className="flex min-w-0 items-center gap-2 px-1">
              <LayoutGrid
                className="h-7 w-7 shrink-0 text-primary"
                aria-hidden
              />
              <span className="truncate font-semibold tracking-tight">
                {t("common.appName")}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={onToggleCollapsed}
              aria-label={t("sidebar.collapseSidebar")}
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <AppSidebarContent />
          </div>
          <div className="border-t border-border p-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={onAddProject}
            >
              <Plus className="h-4 w-4" />
              {t("sidebar.addProject")}
            </Button>
          </div>
        </aside>
      </div>

      <div className="flex items-center border-b border-border bg-card/30 px-2 py-2.5 md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("common.openMenu")}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="flex flex-row items-center gap-2 space-y-0 border-b border-border px-4 py-3 text-left">
              <LayoutGrid
                className="h-5 w-5 shrink-0 text-primary"
                aria-hidden
              />
              <SheetTitle className="text-base font-semibold leading-none">
                {t("common.menu")}
              </SheetTitle>
              <SheetDescription className="sr-only">
                {t("common.menuDescription")}
              </SheetDescription>
            </SheetHeader>
            <AppSidebarContent onNavigate={() => setOpen(false)} />
            <div className="border-t border-border p-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={() => {
                  onAddProject();
                  setOpen(false);
                }}
              >
                <Plus className="h-4 w-4" />
                {t("sidebar.addProject")}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
