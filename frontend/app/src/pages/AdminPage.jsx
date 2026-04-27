import { useEffect, useMemo, useState } from "react";
import { api, extractCollection } from "../lib/api";
import {
  formatBookingStatus,
  formatDate,
  formatDiscountType,
  formatEventStatus,
  formatMoney,
  formatRelativeRole,
  formatUserStatus
} from "../lib/format";

const roleOptions = [
  { value: "user", label: "Пользователь" },
  { value: "organizer", label: "Организатор" },
  { value: "moderator", label: "Модератор" },
  { value: "admin", label: "Администратор" }
];

export function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [promocodes, setPromocodes] = useState([]);
  const [selectedPromocodes, setSelectedPromocodes] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [dashboardResponse, usersResponse, eventsResponse, bookingsResponse, promocodesResponse] =
        await Promise.all([
          api.getAdminDashboard(),
          api.getAdminUsers({ page: 1, limit: 50 }),
          api.getAdminEvents({ page: 1, limit: 50 }),
          api.getAdminBookings({ page: 1, limit: 50 }),
          api.getAdminPromocodes({ page: 1, limit: 50 })
        ]);

      setDashboard(dashboardResponse);
      setUsers(extractCollection(usersResponse, ["users", "items"]));
      setEvents(extractCollection(eventsResponse, ["events", "items"]));
      setBookings(extractCollection(bookingsResponse, ["bookings", "items"]));
      setPromocodes(extractCollection(promocodesResponse, ["promocodes", "items"]));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function run(action, message) {
    setError("");
    setSuccess("");
    try {
      await action();
      setSuccess(message);
      await load();
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  const topStats = useMemo(() => {
    const stats = dashboard?.stats;
    if (!stats) {
      return [];
    }

    return [
      { label: "Общая выручка", value: formatMoney(stats.total_revenue) },
      { label: "Подтверждённые брони", value: stats.confirmed_bookings },
      { label: "Активные промокоды", value: stats.active_promocodes },
      { label: "Всего пользователей", value: stats.total_users }
    ];
  }, [dashboard]);

  return (
    <div className="panel-stack">
      <section className="hero-card">
        <p className="eyebrow">Панель администратора</p>
        <h1>Операционный контроль над всей билетной системой.</h1>
        <p>
          Управляйте пользователями, событиями, бронированиями и промокодами напрямую через
          административные эндпоинты вашего Go backend.
        </p>
      </section>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {loading ? (
        <div className="empty-state">Загружаем административную панель...</div>
      ) : (
        <>
          <div className="grid cols-4">
            {topStats.map((item) => (
              <div className="stat-card" key={item.label}>
                <div className="muted">{item.label}</div>
                <span className="value">{item.value}</span>
              </div>
            ))}
          </div>

          <section className="panel">
            <div className="section-header">
              <div>
                <p className="eyebrow">График выручки</p>
                <h2>Дневной ритм дохода</h2>
              </div>
            </div>
            <div className="mini-chart">
              {(dashboard?.revenue_chart ?? []).map((point) => (
                <div className="mini-bar" key={point.date}>
                  <span style={{ height: `${Math.max(12, Number(point.amount || 0) / 10)}px` }} />
                  <small>{point.date.slice(5)}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Пользователи</p>
                <h2>Управление доступом</h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Пользователь</th>
                    <th>Роль</th>
                    <th>Статус</th>
                    <th>Создан</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.name}</strong>
                        <div className="muted">{user.email}</div>
                      </td>
                      <td>
                        <select
                          value={user.role}
                          onChange={(event) =>
                            run(
                              () => api.updateAdminUserRole(user.id, event.target.value),
                              "Роль пользователя обновлена."
                            )
                          }
                        >
                          {roleOptions.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${user.status === "active" ? "success" : "danger"}`}>
                          {formatUserStatus(user.status)}
                        </span>
                      </td>
                      <td>{formatDate(user.created_at)}</td>
                      <td>
                        <div className="inline-actions">
                          {user.status === "blocked" ? (
                            <button
                              className="secondary-button"
                              onClick={() =>
                                run(() => api.unblockAdminUser(user.id), "Пользователь разблокирован.")
                              }
                            >
                              Разблокировать
                            </button>
                          ) : (
                            <button
                              className="danger-button"
                              onClick={() => run(() => api.blockAdminUser(user.id), "Пользователь заблокирован.")}
                            >
                              Заблокировать
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">События</p>
                <h2>Стол публикации</h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Событие</th>
                    <th>Организатор</th>
                    <th>Места</th>
                    <th>Статус</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <strong>{event.title}</strong>
                        <div className="muted">{formatDate(event.event_date)}</div>
                      </td>
                      <td>{event.organizer_email || event.created_by}</td>
                      <td>
                        {event.available_seats}/{event.total_seats}
                      </td>
                      <td>
                        <span className={`badge ${event.status === "published" ? "success" : "warning"}`}>
                          {formatEventStatus(event.status)}
                        </span>
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              run(() => api.publishAdminEvent(event.id), "Событие опубликовано администратором.")
                            }
                          >
                            Опубликовать
                          </button>
                          <button
                            className="danger-button"
                            onClick={() =>
                              run(() => api.deleteAdminEvent(event.id), "Событие отменено администратором.")
                            }
                          >
                            Отменить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Бронирования</p>
                <h2>Управление заказами</h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Бронь</th>
                    <th>Пользователь</th>
                    <th>Событие</th>
                    <th>Сумма</th>
                    <th>Статус</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.id.slice(0, 8)}</strong>
                        <div className="muted">{formatDate(booking.created_at)}</div>
                      </td>
                      <td>{booking.user_email || booking.email || booking.user_id}</td>
                      <td>{booking.event_title || booking.event_id}</td>
                      <td>{formatMoney(booking.final_amount)}</td>
                      <td>
                        <span
                          className={`badge ${
                            booking.status === "confirmed"
                              ? "success"
                              : booking.status === "cancelled"
                                ? "danger"
                                : "warning"
                          }`}
                        >
                          {formatBookingStatus(booking.status)}
                        </span>
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              run(
                                () => api.cancelAdminBooking(booking.id, true),
                                "Бронирование отменено с флагом возврата."
                              )
                            }
                          >
                            Отменить и вернуть
                          </button>
                          <button
                            className="ghost-button"
                            onClick={() =>
                              run(() => api.refundAdminBooking(booking.id), "Возврат выполнен.")
                            }
                          >
                            Только возврат
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Промокоды</p>
                <h2>Управление кампаниями</h2>
              </div>
              <button
                className="danger-button"
                disabled={selectedPromocodes.length === 0}
                onClick={() =>
                  run(
                    () => api.bulkDeactivateAdminPromocodes(selectedPromocodes),
                    "Выбранные промокоды деактивированы."
                  )
                }
              >
                Массовая деактивация
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>Код</th>
                    <th>Предложение</th>
                    <th>Использования</th>
                    <th>Статус</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {promocodes.map((promocode) => (
                    <tr key={promocode.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedPromocodes.includes(promocode.id)}
                          onChange={(event) =>
                            setSelectedPromocodes((current) =>
                              event.target.checked
                                ? [...current, promocode.id]
                                : current.filter((item) => item !== promocode.id)
                            )
                          }
                        />
                      </td>
                      <td>
                        <strong>{promocode.code}</strong>
                        <div className="muted">{promocode.description}</div>
                      </td>
                      <td>
                        {formatDiscountType(promocode.discount_type)} / {promocode.discount_value}
                      </td>
                      <td>
                        {promocode.used_count}/{promocode.max_uses || "без ограничений"}
                      </td>
                      <td>
                        <span className={`badge ${promocode.is_active ? "success" : "danger"}`}>
                          {promocode.is_active ? "Активен" : "Неактивен"}
                        </span>
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="secondary-button"
                            onClick={() =>
                              run(
                                () =>
                                  api.updateAdminPromocode(promocode.id, {
                                    is_active: !promocode.is_active
                                  }),
                                "Статус промокода обновлён."
                              )
                            }
                          >
                            Переключить статус
                          </button>
                          <button
                            className="danger-button"
                            onClick={() =>
                              run(() => api.deleteAdminPromocode(promocode.id), "Промокод удалён администратором.")
                            }
                          >
                            Удалить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
