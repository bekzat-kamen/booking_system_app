import { CalendarCheck2, Percent, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { api, extractCollection } from "../lib/api";
import {
  formatDate,
  formatDiscountType,
  formatEventStatus,
  formatMoney
} from "../lib/format";

function toDateTimeLocal(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

const blankEvent = {
  title: "",
  description: "",
  venue: "",
  event_date: "",
  total_seats: 50,
  price: 49,
  image_url: ""
};

const blankPromocode = {
  code: "",
  description: "",
  discount_type: "percent",
  discount_value: 10,
  min_amount: 0,
  max_uses: 100,
  valid_until: ""
};

export function OrganizerPage() {
  const [tab, setTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [promocodes, setPromocodes] = useState([]);
  const [eventForm, setEventForm] = useState(blankEvent);
  const [promoForm, setPromoForm] = useState(blankPromocode);
  const [editingEventId, setEditingEventId] = useState("");
  const [editingPromocodeId, setEditingPromocodeId] = useState("");
  const [seatForm, setSeatForm] = useState({
    eventId: "",
    total_rows: 6,
    seats_per_row: 12,
    base_price: 59
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [eventsResponse, promocodesResponse] = await Promise.all([
        api.getOrganizerEvents({ page: 1, limit: 100 }),
        api.getPromocodes({ page: 1, limit: 100 })
      ]);
      setEvents(extractCollection(eventsResponse, ["items", "events"]));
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

  function startEventEdit(event) {
    setEditingEventId(event.id);
    setEventForm({
      title: event.title,
      description: event.description || "",
      venue: event.venue,
      event_date: toDateTimeLocal(event.event_date),
      total_seats: event.total_seats,
      price: event.price,
      image_url: event.image_url || ""
    });
  }

  function startPromocodeEdit(promocode) {
    setEditingPromocodeId(promocode.id);
    setPromoForm({
      code: promocode.code,
      description: promocode.description || "",
      discount_type: promocode.discount_type,
      discount_value: promocode.discount_value,
      min_amount: promocode.min_amount,
      max_uses: promocode.max_uses,
      valid_until: toDateTimeLocal(promocode.valid_until)
    });
  }

  async function submitEvent(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...eventForm,
        event_date: new Date(eventForm.event_date).toISOString()
      };
      if (editingEventId) {
        await api.updateEvent(editingEventId, payload);
        setSuccess("Событие обновлено.");
      } else {
        await api.createEvent(payload);
        setSuccess("Событие создано.");
      }
      setEventForm(blankEvent);
      setEditingEventId("");
      await load();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function submitSeatGeneration(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.generateSeats(seatForm.eventId, {
        total_rows: Number(seatForm.total_rows),
        seats_per_row: Number(seatForm.seats_per_row),
        base_price: Number(seatForm.base_price)
      });
      setSuccess("Схема мест успешно создана.");
      await load();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function submitPromocode(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingPromocodeId) {
        await api.updatePromocode(editingPromocodeId, {
          description: promoForm.description,
          discount_value: Number(promoForm.discount_value),
          min_amount: Number(promoForm.min_amount),
          max_uses: Number(promoForm.max_uses),
          valid_until: promoForm.valid_until ? new Date(promoForm.valid_until).toISOString() : ""
        });
        setSuccess("Промокод обновлён.");
      } else {
        await api.createPromocode({
          ...promoForm,
          discount_value: Number(promoForm.discount_value),
          min_amount: Number(promoForm.min_amount),
          max_uses: Number(promoForm.max_uses),
          valid_until: promoForm.valid_until ? new Date(promoForm.valid_until).toISOString() : ""
        });
        setSuccess("Промокод создан.");
      }
      setPromoForm(blankPromocode);
      setEditingPromocodeId("");
      await load();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function withReload(action, message) {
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

  const eventRevenuePreview = events.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <div className="panel-stack">
      <section className="hero-card">
        <p className="eyebrow">Кабинет организатора</p>
        <h1>Создавайте события, настраивайте места и запускайте промокоды.</h1>
        <p>
          Интерфейс подключен к organizer-эндпоинтам backend: создание и публикация событий,
          генерация посадочных мест и управление промокодами.
        </p>
      </section>

      <div className="grid cols-3">
        <div className="stat-card">
          <span className="badge primary">
            <CalendarCheck2 size={14} />
            События
          </span>
          <span className="value">{events.length}</span>
          <div className="muted">Всего событий организатора</div>
        </div>
        <div className="stat-card">
          <span className="badge success">
            <Percent size={14} />
            Промокоды
          </span>
          <span className="value">{promocodes.length}</span>
          <div className="muted">Активные маркетинговые предложения</div>
        </div>
        <div className="stat-card">
          <span className="badge warning">
            <Sparkles size={14} />
            Ценовой срез
          </span>
          <span className="value">{formatMoney(eventRevenuePreview)}</span>
          <div className="muted">Сумма базовых цен по всем событиям</div>
        </div>
      </div>

      <div className="inline-actions">
        <button
          className={tab === "events" ? "primary-button" : "secondary-button"}
          onClick={() => setTab("events")}
        >
          События
        </button>
        <button
          className={tab === "promocodes" ? "primary-button" : "secondary-button"}
          onClick={() => setTab("promocodes")}
        >
          Промокоды
        </button>
      </div>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {loading ? (
        <div className="empty-state">Загружаем кабинет организатора...</div>
      ) : tab === "events" ? (
        <>
          <section className="form-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Редактор события</p>
                <h2>{editingEventId ? "Изменить событие" : "Создать событие"}</h2>
              </div>
            </div>
            <form className="field-grid" onSubmit={submitEvent}>
              <div className="field">
                <label>Название</label>
                <input
                  value={eventForm.title}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, title: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="field">
                <label>Площадка</label>
                <input
                  value={eventForm.venue}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, venue: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="field">
                <label>Дата и время</label>
                <input
                  type="datetime-local"
                  value={eventForm.event_date}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, event_date: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="field">
                <label>Всего мест</label>
                <input
                  type="number"
                  min="1"
                  value={eventForm.total_seats}
                  onChange={(event) =>
                    setEventForm((current) => ({
                      ...current,
                      total_seats: Number(event.target.value)
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>Цена</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={eventForm.price}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, price: Number(event.target.value) }))
                  }
                />
              </div>
              <div className="field">
                <label>Ссылка на изображение</label>
                <input
                  value={eventForm.image_url}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, image_url: event.target.value }))
                  }
                />
              </div>
              <div className="field-full">
                <label>Описание</label>
                <textarea
                  value={eventForm.description}
                  onChange={(event) =>
                    setEventForm((current) => ({ ...current, description: event.target.value }))
                  }
                />
              </div>
              <div className="field-full form-actions">
                {editingEventId && (
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={() => {
                      setEditingEventId("");
                      setEventForm(blankEvent);
                    }}
                  >
                    Сбросить
                  </button>
                )}
                <button className="primary-button" type="submit">
                  {editingEventId ? "Сохранить событие" : "Создать событие"}
                </button>
              </div>
            </form>
          </section>

          <section className="form-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Генератор мест</p>
                <h2>Создать схему зала</h2>
              </div>
            </div>
            <form className="field-grid" onSubmit={submitSeatGeneration}>
              <div className="field">
                <label>Событие</label>
                <select
                  value={seatForm.eventId}
                  onChange={(event) =>
                    setSeatForm((current) => ({ ...current, eventId: event.target.value }))
                  }
                  required
                >
                  <option value="">Выберите событие</option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Количество рядов</label>
                <input
                  type="number"
                  min="1"
                  value={seatForm.total_rows}
                  onChange={(event) =>
                    setSeatForm((current) => ({ ...current, total_rows: Number(event.target.value) }))
                  }
                />
              </div>
              <div className="field">
                <label>Мест в ряду</label>
                <input
                  type="number"
                  min="1"
                  value={seatForm.seats_per_row}
                  onChange={(event) =>
                    setSeatForm((current) => ({
                      ...current,
                      seats_per_row: Number(event.target.value)
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>Базовая цена</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={seatForm.base_price}
                  onChange={(event) =>
                    setSeatForm((current) => ({ ...current, base_price: Number(event.target.value) }))
                  }
                />
              </div>
              <div className="field-full form-actions">
                <button className="secondary-button" type="submit">
                  Сгенерировать места
                </button>
              </div>
            </form>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Инвентарь</p>
                <h2>События организатора</h2>
              </div>
            </div>
            {events.length === 0 ? (
              <div className="empty-state">У вас пока нет созданных событий.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Событие</th>
                      <th>Дата</th>
                      <th>Места</th>
                      <th>Цена</th>
                      <th>Статус</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => (
                      <tr key={event.id}>
                        <td>
                          <strong>{event.title}</strong>
                          <div className="muted">{event.venue}</div>
                        </td>
                        <td>{formatDate(event.event_date)}</td>
                        <td>
                          {event.available_seats}/{event.total_seats}
                        </td>
                        <td>{formatMoney(event.price)}</td>
                        <td>
                          <span className={`badge ${event.status === "published" ? "success" : "warning"}`}>
                            {formatEventStatus(event.status)}
                          </span>
                        </td>
                        <td>
                          <div className="inline-actions">
                            <button className="ghost-button" onClick={() => startEventEdit(event)}>
                              Изменить
                            </button>
                            <button
                              className="secondary-button"
                              onClick={() =>
                                withReload(() => api.publishEvent(event.id), "Событие опубликовано.")
                              }
                            >
                              Опубликовать
                            </button>
                            <button
                              className="danger-button"
                              onClick={() =>
                                withReload(() => api.deleteEvent(event.id), "Событие удалено.")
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
            )}
          </section>
        </>
      ) : (
        <>
          <section className="form-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Конструктор кампаний</p>
                <h2>{editingPromocodeId ? "Изменить промокод" : "Создать промокод"}</h2>
              </div>
            </div>
            <form className="field-grid" onSubmit={submitPromocode}>
              <div className="field">
                <label>Код</label>
                <input
                  value={promoForm.code}
                  readOnly={Boolean(editingPromocodeId)}
                  onChange={(event) =>
                    setPromoForm((current) => ({
                      ...current,
                      code: event.target.value.toUpperCase()
                    }))
                  }
                  required
                />
              </div>
              <div className="field">
                <label>Тип скидки</label>
                <select
                  value={promoForm.discount_type}
                  disabled={Boolean(editingPromocodeId)}
                  onChange={(event) =>
                    setPromoForm((current) => ({ ...current, discount_type: event.target.value }))
                  }
                >
                  <option value="percent">Процент</option>
                  <option value="fixed">Фиксированная</option>
                </select>
              </div>
              <div className="field">
                <label>Размер скидки</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={promoForm.discount_value}
                  onChange={(event) =>
                    setPromoForm((current) => ({
                      ...current,
                      discount_value: Number(event.target.value)
                    }))
                  }
                />
              </div>
              <div className="field">
                <label>Минимальная сумма</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={promoForm.min_amount}
                  onChange={(event) =>
                    setPromoForm((current) => ({ ...current, min_amount: Number(event.target.value) }))
                  }
                />
              </div>
              <div className="field">
                <label>Максимум использований</label>
                <input
                  type="number"
                  min="0"
                  value={promoForm.max_uses}
                  onChange={(event) =>
                    setPromoForm((current) => ({ ...current, max_uses: Number(event.target.value) }))
                  }
                />
              </div>
              <div className="field">
                <label>Действует до</label>
                <input
                  type="datetime-local"
                  value={promoForm.valid_until}
                  onChange={(event) =>
                    setPromoForm((current) => ({ ...current, valid_until: event.target.value }))
                  }
                />
              </div>
              <div className="field-full">
                <label>Описание</label>
                <textarea
                  value={promoForm.description}
                  onChange={(event) =>
                    setPromoForm((current) => ({ ...current, description: event.target.value }))
                  }
                />
              </div>
              <div className="field-full form-actions">
                {editingPromocodeId && (
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={() => {
                      setEditingPromocodeId("");
                      setPromoForm(blankPromocode);
                    }}
                  >
                    Сбросить
                  </button>
                )}
                <button className="primary-button" type="submit">
                  {editingPromocodeId ? "Сохранить промокод" : "Создать промокод"}
                </button>
              </div>
            </form>
          </section>

          <section className="table-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Журнал кампаний</p>
                <h2>Список промокодов</h2>
              </div>
            </div>
            {promocodes.length === 0 ? (
              <div className="empty-state">Промокоды пока не созданы.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Код</th>
                      <th>Предложение</th>
                      <th>Использование</th>
                      <th>Срок действия</th>
                      <th>Статус</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {promocodes.map((promocode) => (
                      <tr key={promocode.id}>
                        <td>
                          <strong>{promocode.code}</strong>
                          <div className="muted">{promocode.description}</div>
                        </td>
                        <td>
                          {formatDiscountType(promocode.discount_type)} / {promocode.discount_value}
                        </td>
                        <td>
                          {promocode.used_count} / {promocode.max_uses || "без ограничений"}
                        </td>
                        <td>{promocode.valid_until ? formatDate(promocode.valid_until) : "Без срока"}</td>
                        <td>
                          <span className={`badge ${promocode.is_active ? "success" : "danger"}`}>
                            {promocode.is_active ? "Активен" : "Неактивен"}
                          </span>
                        </td>
                        <td>
                          <div className="inline-actions">
                            <button className="ghost-button" onClick={() => startPromocodeEdit(promocode)}>
                              Изменить
                            </button>
                            <button
                              className="secondary-button"
                              onClick={() =>
                                withReload(
                                  () => api.deactivatePromocode(promocode.id),
                                  "Промокод деактивирован."
                                )
                              }
                            >
                              Деактивировать
                            </button>
                            <button
                              className="danger-button"
                              onClick={() =>
                                withReload(() => api.deletePromocode(promocode.id), "Промокод удалён.")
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
            )}
          </section>
        </>
      )}
    </div>
  );
}
