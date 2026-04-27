import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await auth.login(form);
      const next = location.state?.from?.pathname || "/";
      navigate(next, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-grid">
      <section className="hero-card auth-hero">
        <p className="eyebrow">Вход в систему</p>
        <h1>Вернитесь в центр управления событиями.</h1>
        <p>
          Отсюда вы сможете управлять бронированиями, публиковать события, контролировать места и
          работать с административной панелью.
        </p>
      </section>

      <section className="form-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Авторизация</p>
            <h2>Войти</h2>
          </div>
        </div>
        {error && <div className="message error">{error}</div>}
        <form className="panel-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email">Электронная почта</label>
            <input
              id="login-email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="name@company.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Пароль</label>
            <input
              id="login-password"
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              placeholder="Минимум 8 символов"
              required
            />
          </div>
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Входим..." : "Войти"}
          </button>
        </form>
      </section>
    </div>
  );
}
