import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./stores/useAuthSore"; 
import { HomePage } from "@/pages/home/homePage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { UnlockLinkPage } from "./pages/links/UnlockLinkPage";
import { ParticleBg } from "./components/ParticleBg";
import { Navbar } from "./components/Navbar";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export function App() {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-zinc-950 text-zinc-100">
        <ParticleBg />
        <div className="relative z-10">
          <Navbar />
          <Routes>
            <Route path="/home" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardPage/>
                </PrivateRoute>
              }
            />
            <Route path="/unlock/:code" element={<UnlockLinkPage/>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}