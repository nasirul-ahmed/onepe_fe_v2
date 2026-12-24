const DAY_FORMAT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const TIME_FORMAT = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

/** "23 Dec 2026" */
export const formatDate = (date: Date | string) => SHORT_DATE_FORMAT.format(new Date(date));

/** "4:05 pm" */
export const formatTime = (date: Date | string) => TIME_FORMAT.format(new Date(date));

/** "23 Dec 2026, 4:05 pm" */
export const formatDateTime = (date: Date | string) => `${formatDate(date)}, ${formatTime(date)}`;

/** "Today", "Yesterday" or "23 December 2026", in the phone's time zone. */
export function formatDay(date: Date | string, now = new Date()): string {
  const day = new Date(date).toDateString();
  if (day === now.toDateString()) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (day === yesterday.toDateString()) return "Yesterday";

  return DAY_FORMAT.format(new Date(date));
}

export interface DayGroup<T> {
  day: string;
  items: T[];
}

/** Splits a list that is already sorted by date into one group per day. */
export function groupByDay<T extends { createdAt: Date | string }>(items: T[], now = new Date()): DayGroup<T>[] {
  const groups: DayGroup<T>[] = [];
  for (const item of items) {
    const day = formatDay(item.createdAt, now);
    const current = groups.at(-1);
    if (current?.day === day) current.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}
