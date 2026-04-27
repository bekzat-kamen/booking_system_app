import { ShieldCheck, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatBoolean, formatDate, formatRelativeRole, formatUserStatus } from "../lib/format";

export function ProfilePage() {
  const auth = useAuth();
  const [profile, setProfile] = useState({
    name: auth.user?.name ?? "",
    email: auth.user?.email ?? ""
  });
  const [password, setPassword] = useState({
    current_password: "",
    new_password: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfile({
      name: auth.user?.name ?? "",
      email: auth.user?.email ?? ""
    });
  }, [auth.user?.email, auth.user?.name]);

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.updateProfile(profile);
      await auth.refreshProfile();
      setSuccess("Профиль обновлён.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.changePassword(password);
      setPassword({ current_password: "", new_password: "" });
      setSuccess("Пароль изменён.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel-stack">
      <section className="hero-card">
        <p className="eyebrow">Настройки аккаунта</p>
        <h1>Профиль и безопасность</h1>
        <p>
          Обновляйте имя, email и пароль через поля, которые уже поддерживаются вашим backend.
        </p>
      </section>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      <div className="grid cols-2">
        <section className="form-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Профиль</p>
              <h2>Основные данные</h2>
            </div>
            <span className="badge primary">
              <UserCircle2 size={14} />
              {formatRelativeRole(auth.user?.role)}
            </span>
          </div>

          <form className="panel-stack" onSubmit={saveProfile}>
            <div className="field">
              <label>Имя</label>
              <input
                value={profile.name}
                onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
              />
            </div>
            <div className="field">
              <label>Электронная почта</label>
              <input
                type="email"
                value={profile.email}
                onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))}
              />
            </div>
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? "Сохраняем..." : "Сохранить профиль"}
            </button>
          </form>
        </section>

        <section className="form-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Безопасность</p>
              <h2>Смена пароля</h2>
            </div>
            <span className="badge success">
              <ShieldCheck size={14} />
              {formatUserStatus(auth.user?.status)}
            </span>
          </div>

          <form className="panel-stack" onSubmit={savePassword}>
            <div className="field">
              <label>Текущий пароль</label>
              <input
                type="password"
                value={password.current_password}
                onChange={(event) =>
                  setPassword((current) => ({ ...current, current_password: event.target.value }))
                }
              />
            </div>
            <div className="field">
              <label>Новый пароль</label>
              <input
                type="password"
                minLength={8}
                value={password.new_password}
                onChange={(event) =>
                  setPassword((current) => ({ ...current, new_password: event.target.value }))
                }
              />
            </div>
            <button className="secondary-button" type="submit" disabled={saving}>
              Изменить пароль
            </button>
          </form>

          <div className="panel" style={{ marginTop: "1rem", background: "var(--surface-low)" }}>
            <p className="eyebrow">Снимок данных backend</p>
            <p className="muted">Создан: {formatDate(auth.user?.created_at)}</p>
            <p className="muted">Обновлён: {formatDate(auth.user?.updated_at)}</p>
            <p className="muted">Email подтверждён: {formatBoolean(auth.user?.email_verified)}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
