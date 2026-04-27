import {
  BadgeDollarSign,
  CalendarRange,
  LayoutDashboard,
  ShieldCheck,
  Ticket,
  UserCircle2
} from "lucide-react";
import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { formatRelativeRole, initials } from "./lib/format";
import { AdminPage } from "./pages/AdminPage";
import { EventCatalogPage } from "./pages/EventCatalogPage";
import { EventDetailsPage } from "./pages/EventDetailsPage";
import { LoginPage } from "./pages/LoginPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";
import { OrganizerPage } from "./pages/OrganizerPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";

function LoadingScreen() {
  return (
    <div className="screen-center">
      <div className="loading-card">
        <div className="loading-spinner" />
        <p>Загружаем рабочее пространство StellarTickets...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.bootstrapping) {
    return <LoadingScreen />;
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function RoleRoute({ roles, children }) {
  const auth = useAuth();

  if (auth.bootstrapping) {
    return <LoadingScreen />;
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(auth.user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppShell({ children }) {
  const auth = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          StellarTickets
        </NavLink>
        <nav className="topnav">
          <NavLink to="/">События</NavLink>
          {auth.isAuthenticated && <NavLink to="/bookings">Мои брони</NavLink>}
          {auth.isOrganizer && <NavLink to="/organizer">Организатор</NavLink>}
          {auth.isAdmin && <NavLink to="/admin">Админ</NavLink>}
        </nav>
        <div className="topbar-actions">
          {auth.isAuthenticated ? (
            <>
              <NavLink to="/account" className="profile-chip">
                <span className="avatar-badge">{initials(auth.user?.name)}</span>
                <span>
                  <strong>{auth.user?.name}</strong>
                  <small>{formatRelativeRole(auth.user?.role)}</small>
                </span>
              </NavLink>
              <button className="ghost-button" onClick={auth.logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="ghost-button nav-button">
                Войти
              </NavLink>
              <NavLink to="/register" className="primary-button nav-button">
                Создать аккаунт
              </NavLink>
            </>
          )}
        </div>
      </header>
      <main className="page-shell">{children}</main>
    </div>
  );
}

function WorkspaceShell({ title, description, items, children }) {
  return (
    <AppShell>
      <div className="workspace-layout">
        <aside className="workspace-sidebar">
          <div className="workspace-sidebar-card">
            <p className="eyebrow">Центр управления</p>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <nav className="workspace-links">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className="workspace-link">
                <item.icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="workspace-content">{children}</section>
      </div>
    </AppShell>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppShell>
            <EventCatalogPage />
          </AppShell>
        }
      />
      <Route
        path="/events/:eventId"
        element={
          <AppShell>
            <EventDetailsPage />
          </AppShell>
        }
      />
      <Route
        path="/login"
        element={
          <AppShell>
            <LoginPage />
          </AppShell>
        }
      />
      <Route
        path="/register"
        element={
          <AppShell>
            <RegisterPage />
          </AppShell>
        }
      />
      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <AppShell>
              <ProfilePage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <AppShell>
              <MyBookingsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/organizer"
        element={
          <RoleRoute roles={["organizer", "admin"]}>
            <WorkspaceShell
              title="Кабинет организатора"
              description="Создавайте события, настраивайте схему мест и управляйте промокодами через интерфейс."
              items={[
                { to: "/organizer", label: "События и промокоды", icon: CalendarRange, end: true },
                { to: "/bookings", label: "Мои заказы", icon: Ticket },
                { to: "/account", label: "Профиль", icon: UserCircle2 }
              ]}
            >
              <OrganizerPage />
            </WorkspaceShell>
          </RoleRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <RoleRoute roles={["admin"]}>
            <WorkspaceShell
              title="Панель администратора"
              description="Управляйте пользователями, событиями, бронированиями и промокодами из одного интерфейса."
              items={[
                { to: "/admin", label: "Дашборд", icon: LayoutDashboard, end: true },
                { to: "/organizer", label: "Организатор", icon: CalendarRange },
                { to: "/account", label: "Аккаунт", icon: ShieldCheck },
                { to: "/bookings", label: "Брони", icon: BadgeDollarSign }
              ]}
            >
              <AdminPage />
            </WorkspaceShell>
          </RoleRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
