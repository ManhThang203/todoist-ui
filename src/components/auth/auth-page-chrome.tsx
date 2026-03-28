import { LayoutGrid } from "lucide-react";
import { NavLink, Navigate } from "react-router-dom";

import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";

const tabClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex-1 rounded-md px-3 py-2 text-center text-sm font-medium transition-colors",
    isActive ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
  );

export function AuthPageChrome({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const { t } = useI18n();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-muted/40 to-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <LayoutGrid className="h-7 w-7 shrink-0 text-primary" aria-hidden />
            <span className="text-lg font-semibold tracking-tight">{t("common.appName")}</span>
          </div>
          <div className="flex rounded-xl border border-border/80 bg-card/50 p-1 shadow-sm">
            <NavLink to="/login" className={tabClass} end>
              {t("auth.navLogin")}
            </NavLink>
            <NavLink to="/register" className={tabClass}>
              {t("auth.navRegister")}
            </NavLink>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
