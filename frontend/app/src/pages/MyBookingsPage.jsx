import { RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { api, extractCollection } from "../lib/api";
import { formatBookingStatus, formatDate, formatMoney } from "../lib/format";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await api.getMyBookings({ page: 1, limit: 50 });
      setBookings(extractCollection(response, ["bookings", "items"]));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCancel(id) {
    try {
      await api.cancelBooking(id);
      await load();
    } catch (cancelError) {
      setError(cancelError.message);
    }
  }

  return (
    <div className="panel-stack">
      <section className="hero-card">
        <p className="eyebrow">Личный кабинет</p>
        <h1>Мои бронирования</h1>
        <p>Проверяйте свои заказы, статусы оплаты и отменяйте брони там, где это разрешено backend.</p>
      </section>

      {error && <div className="message error">{error}</div>}

      <section className="table-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Заказы</p>
            <h2>История билетов</h2>
          </div>
          <button className="secondary-button" onClick={load}>
            <RefreshCcw size={16} />
            Обновить
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Загружаем бронирования...</div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">У вас пока нет бронирований.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Событие</th>
                  <th>Места</th>
                  <th>Суммы</th>
                  <th>Статус</th>
                  <th>Создано</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.event_title || booking.event_id}</strong>
                    </td>
                    <td>
                      {(booking.seats ?? []).map((seat) => `${seat.row_number}-${seat.seat_number}`).join(", ")}
                    </td>
                    <td>
                      <strong>{formatMoney(booking.final_amount)}</strong>
                      <div className="muted">Исходная сумма {formatMoney(booking.total_amount)}</div>
                    </td>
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
                    <td>{formatDate(booking.created_at)}</td>
                    <td>
                      {(booking.status === "pending" || booking.status === "confirmed") && (
                        <button className="ghost-button" onClick={() => handleCancel(booking.id)}>
                          Отменить
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
