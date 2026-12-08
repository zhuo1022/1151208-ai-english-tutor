const dateTime = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const fullDate = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** 12/8 22:05 */
export function formatDateTime(d: Date) {
  return dateTime.format(d);
}

/** 2026年12月8日 週二 22:05 */
export function formatFullDate(d: Date) {
  return fullDate.format(d);
}
