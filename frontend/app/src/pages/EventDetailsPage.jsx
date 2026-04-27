import { CalendarDays, CreditCard, MapPin, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatDate, formatMoney, formatPaymentMethod } from "../lib/format";

const paymentMethods = ["card", "sbp", "cash"];

export function EventDetailsPage() {
  const { eventId } = useParams();
  const auth = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [seatMap, setSeatMap] = useState(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [promocode, setPromocode] = useState("");
  const [promoPreview, setPromoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [eventResponse, seatsResponse] = await Promise.all([
        api.getEventById(eventId),
        api.getSeatMap(eventId)
      ]);
      setEvent(eventResponse);
      setSeatMap(seatsResponse);
      setSelectedSeatIds([]);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [eventId]);

  const selectedSeats = useMemo(() => {
    const allSeats = seatMap?.seats ?? [];
    return allSeats.filter((seat) => selectedSeatIds.includes(seat.id));
  }, [seatMap, selectedSeatIds]);

  const subtotal = useMemo(
    () => selectedSeats.reduce((sum, seat) => sum + Number(seat.price || 0), 0),
    [selectedSeats]
  );

  async function handlePromoPreview() {
    setError("");
    setMessage("");
    try {
      const response = await api.validatePromocode({
        code: promocode,
        event_id: eventId,
        total_amount: subtotal
      });
      setPromoPreview(response);
    } catch (promoError) {
      setError(promoError.message);
    }
  }

  function toggleSeat(seat) {
    if (seat.status !== "available") {
      return;
    }

    setSelectedSeatIds((current) =>
      current.includes(seat.id) ? current.filter((item) => item !== seat.id) : [...current, seat.id]
    );
  }

  async function handleCheckout() {
    if (!auth.isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/events/${eventId}` } } });
      return;
    }

    if (selectedSeatIds.length === 0) {
      setError("Перед оформлением выберите хотя бы одно место.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const booking = await api.createBooking({ event_id: eventId, seat_ids: selectedSeatIds });
      const payment = await api.createPayment({
        booking_id: booking.id,
        payment_method: paymentMethod
      });
      await api.processPayment(payment.id);

      setMessage("Бронирование и оплата успешно завершены.");
      setPromoPreview(null);
      setPromocode("");
      await load();
    } catch (checkoutError) {
      setError(checkoutError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="panel-stack">
      {loading ? (
        <div className="empty-state">Загружаем страницу события...</div>
      ) : error && !event ? (
        <div className="message error">{error}</div>
      ) : (
        <>
          <section className="hero-card">
            <p className="eyebrow">Выбор мест</p>
            <h1>{event?.title}</h1>
            <p>{event?.description || "Описание события пока не добавлено."}</p>
            <div className="inline-actions">
              <span className="badge primary">
                <CalendarDays size={14} />
                {formatDate(event?.event_date)}
              </span>
              <span className="badge success">
                <MapPin size={14} />
                {event?.venue}
              </span>
            </div>
          </section>

          {message && <div className="message success">{message}</div>}
          {error && <div className="message error">{error}</div>}

          <div className="details-layout" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
            <section className="panel-stack">
              <div className="panel">
                <div className="section-header">
                  <div>
                    <p className="eyebrow">Схема зала</p>
                    <h2>Выберите свободные места</h2>
                  </div>
                  <span className="badge success">
                    {seatMap?.available ?? 0} доступно / {seatMap?.total_seats ?? 0} всего
                  </span>
                </div>
                <div className="seat-map">
                  {(seatMap?.seats ?? []).map((seat) => {
                    const selected = selectedSeatIds.includes(seat.id);
                    const tone =
                      seat.status !== "available"
                        ? "blocked"
                        : selected
                          ? "selected"
                          : "available";
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        className={`seat-button ${tone}`}
                        onClick={() => toggleSeat(seat)}
                      >
                        {seat.row_number}
                        {seat.seat_number}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="panel">
                <div className="section-header">
                  <div>
                    <p className="eyebrow">Текущий выбор</p>
                    <h3>Места в корзине</h3>
                  </div>
                </div>
                {selectedSeats.length === 0 ? (
                  <div className="empty-state">Вы пока не выбрали места.</div>
                ) : (
                  <div className="panel-stack">
                    {selectedSeats.map((seat) => (
                      <div className="split-row" key={seat.id}>
                        <span>
                          Ряд {seat.row_number}, место {seat.seat_number}
                        </span>
                        <strong>{formatMoney(seat.price)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <aside className="summary-card sticky">
              <div className="section-header">
                <div>
                  <p className="eyebrow">Сводка заказа</p>
                  <h2>Оформление</h2>
                </div>
              </div>

              <div className="panel-stack">
                <div className="split-row">
                  <span>Сумма без скидки</span>
                  <strong>{formatMoney(subtotal)}</strong>
                </div>
                <div className="field">
                  <label>Проверка промокода</label>
                  <div className="split-row">
                    <input
                      value={promocode}
                      onChange={(event) => setPromocode(event.target.value.toUpperCase())}
                      placeholder="PROMO2026"
                    />
                    <button className="secondary-button" type="button" onClick={handlePromoPreview}>
                      Проверить
                    </button>
                  </div>
                </div>
                {promoPreview && (
                  <div className={`message ${promoPreview.valid ? "success" : "error"}`}>
                    {promoPreview.valid
                      ? `Промокод даёт скидку ${formatMoney(promoPreview.discount_amount)}. Пока это только предпросмотр: итоговая сумма брони сохраняется backend без применения промокода.`
                      : promoPreview.message}
                  </div>
                )}
                <div className="field">
                  <label>Способ оплаты</label>
                  <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {formatPaymentMethod(method)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="split-row">
                  <span>К оплате</span>
                  <strong>{formatMoney(subtotal)}</strong>
                </div>
                <button className="primary-button" type="button" onClick={handleCheckout} disabled={submitting}>
                  <CreditCard size={16} />
                  {submitting ? "Обработка..." : "Забронировать и оплатить"}
                </button>
                <div className="inline-actions muted">
                  <ShieldCheck size={16} />
                  <span>Оплата проходит через текущий mock-процессинг backend.</span>
                </div>
                {!auth.isAuthenticated && (
                  <div className="message error">
                    Сначала войдите в аккаунт. <Link to="/login">Перейти ко входу</Link>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
