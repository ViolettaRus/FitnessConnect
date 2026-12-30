import { all, run } from "./db.mjs";

export const metrics = ["age", "weight", "height", "bodyFat", "chest", "waist", "hips", "arm", "leg"];

export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
}

function readMetric(key, value) {
  const normalized = typeof value === "string" ? value.trim().replace(",", ".") : "";
  if (!normalized || !/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const result = Number(normalized);
  if (!Number.isFinite(result) || result <= 0 || (key === "bodyFat" && result > 100)) return null;
  return result;
}

export function invalidQuestionnaireMetric(questionnaire) {
  return metrics.find((key) => questionnaire[key]?.trim() && readMetric(key, questionnaire[key]) === null);
}

export function saveInitialMeasurements(userId, questionnaire, date, savedAt) {
  if (!questionnaire) return;
  const values = Object.fromEntries(metrics.map((key) => [key, readMetric(key, questionnaire[key])]));
  if (!metrics.some((key) => key !== "age" && values[key] !== null)) return;
  run("INSERT OR IGNORE INTO records VALUES (?, 'measurements', 'questionnaire', ?)",
    userId, JSON.stringify({ ...values, date, savedAt, source: "questionnaire" }));
}

export function restoreInitialMeasurements() {
  const savedAt = new Date().toISOString();
  const clients = all(`SELECT id, profile FROM users
    WHERE role = 'client' AND NOT EXISTS (
      SELECT 1 FROM records WHERE user_id = users.id AND kind = 'measurements' AND id = 'questionnaire'
    )`);
  for (const { id, profile } of clients) {
    const data = JSON.parse(profile);
    const date = isDate(data.registrationDate) ? data.registrationDate : savedAt.slice(0, 10);
    saveInitialMeasurements(id, data.questionnaire, date, savedAt);
  }
}
