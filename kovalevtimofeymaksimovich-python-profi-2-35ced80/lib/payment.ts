export const PAYMENT_COOKIE_NAME = "__Host-vibecraft-payment";
export const PAYMENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 60;

export const PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE =
  "Реквизиты для перевода не настроены. Свяжитесь с менеджером, чтобы получить данные для оплаты.";

export const COURSE_BASE_PRICE = 100_000;
export const COURSE_EARLY_BIRD_PERCENT = 10;
export const COURSE_EARLY_BIRD_DISCOUNT =
  (COURSE_BASE_PRICE * COURSE_EARLY_BIRD_PERCENT) / 100;
export const COURSE_FAST_PAYMENT_BONUS = 5_000;
export const COURSE_TOTAL_PRICE =
  COURSE_BASE_PRICE - COURSE_EARLY_BIRD_DISCOUNT - COURSE_FAST_PAYMENT_BONUS;

export const COURSE_PRICE_ROWS = [
  {
    label: "Стоимость курса",
    value: COURSE_BASE_PRICE,
    hint: "2 года · 1000 заданий",
  },
  {
    label: "Скидка раннего набора",
    value: -COURSE_EARLY_BIRD_DISCOUNT,
    hint: `−${COURSE_EARLY_BIRD_PERCENT}% для первых 100 клиентов`,
  },
  {
    label: "Бонус за оплату в первые 3 дня",
    value: -COURSE_FAST_PAYMENT_BONUS,
    hint: "фиксированный бонус",
  },
] as const;

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\s+/g, "");
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function formatRub(value: number): string {
  return `${Math.abs(value).toLocaleString("ru-RU")} ₽`;
}

export function createTransactionNumber(date: Date = new Date()): string {
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto
    .randomUUID()
    .replace(/-/g, "")
    .slice(0, 8)
    .toUpperCase();
  return `TRX-${day}-${suffix}`;
}

export function formatPaymentDateTime(value?: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
