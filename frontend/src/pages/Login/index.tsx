import { useState, type FormEvent } from "react";
import axios from "axios";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { PerfilUsuario } from "../../types/auth.types";
import "./login.css";

type PerfilLogin = Exclude<PerfilUsuario, "ADMINISTRADOR">;

function mensagemErro(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Login ou senha inválidos. Confira seus dados e tente novamente.";
    }

    if (!error.response) {
      return "Não foi possível conectar à API. Verifique sua conexão e tente novamente.";
    }
  }

  return "Não foi possível entrar. Tente novamente em instantes.";
}

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState<PerfilLogin>("OPERADOR");
  const [loginValue, setLoginValue] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/cargas" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setIsSubmitting(true);

    try {
      await login({ login: loginValue, senha }, perfil);
      navigate("/cargas", { replace: true });
    } catch (error: unknown) {
      setErro(mensagemErro(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <header className="login-header">
          <span className="login-brand">QuimiPort</span>
          <h1 id="login-title">Acesse sua conta</h1>
          <p>Entre para acompanhar as operações portuárias.</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="perfil">Perfil</label>
          <select
            id="perfil"
            autoComplete="organization-title"
            value={perfil}
            onChange={(event) => {
              const selectedProfile = event.target.value
              if (
                selectedProfile === 'OPERADOR' ||
                selectedProfile === 'DESPACHANTE'
              ) {
                setPerfil(selectedProfile)
              }
            }}
            disabled={isSubmitting}
          >
            <option value="OPERADOR">Operador</option>
            <option value="DESPACHANTE">Despachante</option>
          </select>

          <label htmlFor="login">Login</label>
          <input
            id="login"
            name="login"
            type="text"
            autoComplete="username"
            value={loginValue}
            onChange={(event) => setLoginValue(event.target.value)}
            required
            disabled={isSubmitting}
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            required
            disabled={isSubmitting}
          />

          {erro && (
            <p className="login-error" role="alert">
              {erro}
            </p>
          )}

          <button type="submit" disabled={isSubmitting || isLoading}>
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </section>
    </main>
  );
}
