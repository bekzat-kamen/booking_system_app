import { CalendarDays, MapPin, Search, Ticket } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, extractCollection, extractPagination } from "../lib/api";
import { formatDate, formatEventStatus, formatMoney } from "../lib/format";

export function EventCatalogPage() {
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0 });
  const [filters, setFilters] = useState({ page: 1, limit: 12, search: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await api.getEvents({ page: filters.page, limit: filters.limit });
        const nextEvents = extractCollection(response, ["items", "events"]);
        const nextMeta = extractPagination(response);
        setEvents(nextEvents);
        setMeta(
          nextMeta ?? {
            page: filters.page,
            limit: filters.limit,
            total: nextEvents.length
          }
        );
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [filters.limit, filters.page]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        !filters.search ||
        event.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
        event.venue?.toLowerCase().includes(filters.search.toLowerCase());
      const matchesStatus = !filters.status || event.status === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [events, filters.search, filters.status]);

  return (
    <div className="panel-stack">
      <section className="hero-card">
        <p className="eyebrow">Афиша событий</p>
        <h1>Полный каталог мероприятий, подключенный к вашему Go API.</h1>
        <p>
          Просматривайте опубликованные, будущие и черновые события. Интерфейс использует реальные
          данные backend и готов для дальнейшего развития.
        </p>
      </section>

      <div className="catalog-layout">
        <aside className="panel filter-panel">
          <div className="section-header">
            <div>
              <p className="eyebrow">Фильтры</p>
              <h3>Уточните выборку</h3>
            </div>
          </div>
          <div className="panel-stack">
            <div className="field">
              <label>Поиск</label>
              <input
                value={filters.search}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, search: event.target.value }))
                }
                placeholder="Название или площадка"
              />
            </div>
            <div className="field">
              <label>Статус</label>
              <select
                value={filters.status}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, status: event.target.value }))
                }
              >
                <option value="">Все статусы</option>
                <option value="published">Опубликовано</option>
                <option value="draft">Черновик</option>
                <option value="sold_out">Распродано</option>
                <option value="cancelled">Отменено</option>
                <option value="completed">Завершено</option>
              </select>
            </div>
            <div className="field">
              <label>Элементов на странице</label>
              <select
                value={filters.limit}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    page: 1,
                    limit: Number(event.target.value)
                  }))
                }
              >
                <option value={6}>6</option>
                <option value={12}>12</option>
                <option value={24}>24</option>
              </select>
            </div>
          </div>
        </aside>

        <section className="panel-stack">
          <div className="split-row">
            <div>
              <p className="eyebrow">Подборка событий</p>
              <h2>Каталог в реальном времени</h2>
            </div>
            <div className="badge primary">
              <Search size={14} />
              {meta.total ?? filteredEvents.length} всего событий
            </div>
          </div>

          {error && <div className="message error">{error}</div>}

          {loading ? (
            <div className="empty-state">Загружаем события...</div>
          ) : filteredEvents.length === 0 ? (
            <div className="empty-state">По текущим фильтрам событий не найдено.</div>
          ) : (
            <div className="card-grid">
              {filteredEvents.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-visual">
                    <span className={`badge ${event.status === "published" ? "success" : "warning"}`}>
                      <Ticket size={14} />
                      {formatEventStatus(event.status)}
                    </span>
                  </div>
                  <div className="split-row">
                    <span className="badge primary">
                      <CalendarDays size={14} />
                      {formatDate(event.event_date)}
                    </span>
                    <strong>{formatMoney(event.price)}</strong>
                  </div>
                  <div>
                    <h3>{event.title}</h3>
                    <p className="muted">{event.description || "Описание пока не добавлено."}</p>
                  </div>
                  <div className="inline-actions muted">
                    <MapPin size={16} />
                    <span>{event.venue}</span>
                  </div>
                  <div className="split-row">
                    <span className="muted">
                      Места {event.available_seats}/{event.total_seats}
                    </span>
                    <Link className="primary-button" to={`/events/${event.id}`}>
                      Открыть событие
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="split-row">
            <button
              className="secondary-button"
              disabled={filters.page <= 1}
              onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))}
            >
              Назад
            </button>
            <span className="muted">Страница {filters.page}</span>
            <button
              className="secondary-button"
              disabled={filters.page * filters.limit >= Number(meta.total || 0)}
              onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
            >
              Вперед
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
