import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { LandingPage } from "../pages/community/LandingPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { RoleGuard } from "./RoleGuard";

const PageShell = ({ title }: { title: string }) => (
  <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
    <section className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-semibold">{title}</h1>
    </section>
  </main>
);

const UnauthorizedPage = () => <PageShell title="Unauthorized" />;

const PublicOnlyRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  const redirectPath =
    user?.role.toUpperCase() === "ADMIN" ? "/admin/dashboard" : "/dashboard";

  return <Navigate to={redirectPath} replace />;
};

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route
      path="/login"
      element={
        <PublicOnlyRoute>
          <LoginPage />
        </PublicOnlyRoute>
      }
    />
    <Route
      path="/register"
      element={
        <PublicOnlyRoute>
          <RegisterPage />
        </PublicOnlyRoute>
      }
    />
    <Route path="/community/scams" element={<LandingPage />} />
    <Route
      path="/dashboard"
      element={<DashboardPage />}
    />
    <Route
      path="/admin/dashboard"
      element={
        <RoleGuard allowedRoles={["ADMIN"]} fallbackPath="/unauthorized">
          <AdminDashboardPage />
        </RoleGuard>
      }
    />
    <Route path="/unauthorized" element={<UnauthorizedPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
