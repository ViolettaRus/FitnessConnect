import { displayDate, localDate } from "../../../shared/api";

export interface StoredProgressRecord {
  id: string;
  date: string;
  age: number;
  weight: number;
  height: number;
  bodyFat: number;
  chest: number;
  waist: number;
  hips: number;
  arm: number;
  leg: number;
  notes?: string;
  savedAt: string;
}

export const byDate = (left: StoredProgressRecord, right: StoredProgressRecord) =>
  left.date.localeCompare(right.date);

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

export function buildProgressSummary(records: StoredProgressRecord[], today = new Date()): SummaryRow[] {
  const ordered = [...records].sort(byDate);
  const since = new Date(today);
  since.setDate(since.getDate() - 29);
  const recent = ordered.filter((record) => record.date >= localDate(since) && record.date <= localDate(today));
  const metrics = [
    { key: "weight", label: "Изменение веса", unit: "кг" },
    { key: "bodyFat", label: "Жировая масса", unit: "%" },
  ] as const;

  const summarize = (subset: StoredProgressRecord[], recentOnly: boolean) => metrics.map(({ key, label, unit }) => {
    const first = subset[0];
    const last = subset[subset.length - 1];
    const title = recentOnly ? `${label} (30 дней)` : label;
    if (subset.length < 2) return { label: title, value: "—", period: "недостаточно замеров" };
    return {
      label: title, ...formatDelta(last[key], first[key], unit),
      period: recentOnly ? "за последние 30 дней" : `с ${displayDate(first.date)} по ${displayDate(last.date)}`,
    };
  });
  return [...summarize(ordered, false), ...summarize(recent, true)];
}
