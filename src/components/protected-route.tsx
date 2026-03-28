import { Loader2 } from "lucide-react";
import { Navigate, Outlet } from "react-router-dom";

import { getAccessToken } from "@/lib/auth-token";
import { useAppStore } from "@/stores/use-app-store";

export function ProtectedRoute() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const isBootstrapping = useAppStore((s) => s.isBootstrapping);
  const token = getAccessToken();

  if (token && isBootstrapping) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
