import { displayDate, localDate } from "../../../shared/api";

import type { Measurement } from "../../../shared/api";
export type { Measurement as StoredProgressRecord } from "../../../shared/api";

export const byDate = (left: Measurement, right: Measurement) =>
  left.date.localeCompare(right.date) || left.savedAt.localeCompare(right.savedAt);

export const formatDelta = (current: number, previous: number, unit: string) => {
  const diff = current - previous;
  return {
    value: `${diff > 0 ? "+" : ""}${diff.toFixed(1)} ${unit}`,
    tone: diff <= 0 ? "good" : "bad",
  } as const;
};

interface SummaryRow {
  label: string;
  value: string;
  period: string;
  tone?: "good" | "bad";
}

export function buildProgressSummary(records: Measurement[], today = new Date()): SummaryRow[] {
  const ordered = [...records].sort(byDate);
  const since = new Date(today);
  since.setDate(since.getDate() - 29);
  const recent = ordered.filter((record) => record.date >= localDate(since) && record.date <= localDate(today));
  const metrics = [
    { key: "weight", label: "Изменение веса", unit: "кг" },
    { key: "bodyFat", label: "Жировая масса", unit: "%" },
  ] as const;

  const summarize = (subset: Measurement[], recentOnly: boolean) => metrics.map(({ key, label, unit }) => {
    const observed = subset.flatMap((record) => {
      const value = record[key];
      return value === null ? [] : [{ value, date: record.date }];
    });
    const title = recentOnly ? `${label} (30 дней)` : label;
    if (observed.length < 2) return { label: title, value: "—", period: "недостаточно замеров" };
    const first = observed[0];
    const last = observed[observed.length - 1];
    return {
      label: title, ...formatDelta(last.value, first.value, unit),
      period: recentOnly ? "за последние 30 дней" : `с ${displayDate(first.date)} по ${displayDate(last.date)}`,
    };
  });
  return [...summarize(ordered, false), ...summarize(recent, true)];
}
