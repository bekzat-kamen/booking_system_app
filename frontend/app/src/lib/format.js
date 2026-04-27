export function formatDate(value) {
  if (!value) {
    return "Не указано";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function formatShortDate(value) {
  if (!value) {
    return "Не указано";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  }).format(Number(value || 0));
}

export function formatRelativeRole(role) {
  return (
    {
      guest: "Гость",
      user: "Пользователь",
      organizer: "Организатор",
      moderator: "Модератор",
      admin: "Администратор"
    }[role] || "Гость"
  );
}

export function formatUserStatus(status) {
  return (
    {
      active: "Активен",
      blocked: "Заблокирован",
      pending_verification: "Ожидает подтверждения"
    }[status] || "Неизвестно"
  );
}

export function formatEventStatus(status) {
  return (
    {
      published: "Опубликовано",
      draft: "Черновик",
      sold_out: "Распродано",
      cancelled: "Отменено",
      completed: "Завершено"
    }[status] || "Неизвестно"
  );
}

export function formatBookingStatus(status) {
  return (
    {
      pending: "Ожидает оплаты",
      confirmed: "Подтверждено",
      cancelled: "Отменено",
      expired: "Истекло"
    }[status] || "Неизвестно"
  );
}

export function formatDiscountType(type) {
  return (
    {
      percent: "Процент",
      fixed: "Фиксированная"
    }[type] || "Неизвестно"
  );
}

export function formatPaymentMethod(method) {
  return (
    {
      card: "Банковская карта",
      sbp: "СБП",
      cash: "Наличные"
    }[method] || method
  );
}

export function formatBoolean(value) {
  return value ? "Да" : "Нет";
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
