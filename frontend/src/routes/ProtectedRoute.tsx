import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import type { PerfilUsuario } from "../types/auth.types";

interface ProtectedRouteProps {
  allowedRoles?: PerfilUsuario[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <main className="route-loading" role="status">
        Verificando sessão...
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.perfil))) {
    return (
      <main className="access-denied" role="alert">
        <h1>Acesso Negado</h1>
        <p>Seu perfil não tem permissão para acessar esta página.</p>
      </main>
    );
  }

  return <Outlet />;
}
