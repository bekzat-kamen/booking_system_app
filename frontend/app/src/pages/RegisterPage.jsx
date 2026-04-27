import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await auth.register(form);
      setSuccess("Аккаунт создан. Теперь можно войти.");
      setTimeout(() => navigate("/login"), 900);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-grid">
      <section className="hero-card auth-hero">
        <p className="eyebrow">Регистрация</p>
        <h1>Создайте аккаунт клиента с возможностью перейти к роли организатора или администратора.</h1>
        <p>
          Форма регистрации соответствует контракту backend: имя, email и пароль.
        </p>
      </section>

      <section className="form-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Присоединяйтесь к StellarTickets</p>
            <h2>Создать аккаунт</h2>
          </div>
        </div>
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}
        <form className="panel-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="register-name">Полное имя</label>
            <input
              id="register-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Александр Стеллар"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="register-email">Электронная почта</label>
            <input
              id="register-email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="alex@stellar.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="register-password">Пароль</label>
            <input
              id="register-password"
              type="password"
              minLength={8}
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              placeholder="Не менее 8 символов"
              required
            />
          </div>
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Создаём..." : "Создать аккаунт"}
          </button>
        </form>
      </section>
    </div>
  );
}
