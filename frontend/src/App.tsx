import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import { useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/Login";
import ProtectedRoute from "./routes/ProtectedRoute";

function ProtectedPage({ title }: { title: string }) {
  const { user, logout } = useAuth();
  return (
    <main className="protected-page">
      <header className="protected-page__header">
        <div>
          <p>QuimiPort</p>
          <span>Olá, {user?.login}</span>
        </div>
        <button type="button" onClick={logout}>
          Sair
        </button>
      </header>
      <section className="protected-page__content">
        <h1>{title}</h1>
        <p>Esta área está protegida e disponível para usuários autenticados.</p>
      </section>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/cargas"
            element={<ProtectedPage title="Cargas Químicas" />}
          />
          <Route
            path="/produtos"
            element={<ProtectedPage title="Produtos Químicos" />}
          />
        </Route>
        <Route path="/" element={<Navigate to="/cargas" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
