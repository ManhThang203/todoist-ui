import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import { ProtectedRoute } from "@/components/protected-route";
import { AppLayout } from "@/pages/app-layout";
import { LoginPage } from "@/pages/login-page";
import { OverduePage } from "@/pages/overdue-page";
import { ProjectPage } from "@/pages/project-page";
import { RegisterPage } from "@/pages/register-page";
import { SearchPage } from "@/pages/search-page";
import { SettingsPage } from "@/pages/settings-page";
import { TodayPage } from "@/pages/today-page";
import { UpcomingPage } from "@/pages/upcoming-page";
import { useAppStore } from "@/stores/use-app-store";

import "@/lib/api-client";

function AppRoutes() {
  const navigate = useNavigate();
  const bootstrap = useAppStore((s) => s.bootstrap);
  const logout = useAppStore((s) => s.logout);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const on401 = () => {
      logout();
      navigate("/login", { replace: true });
    };
    window.addEventListener("todoist:unauthorized", on401);
    return () => window.removeEventListener("todoist:unauthorized", on401);
  }, [logout, navigate]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/today" replace />} />
          <Route path="today" element={<TodayPage />} />
          <Route path="upcoming" element={<UpcomingPage />} />
          <Route path="overdue" element={<OverduePage />} />
          <Route path="project/:projectSlug" element={<ProjectPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <AppRoutes />;
}
