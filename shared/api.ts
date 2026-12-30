export type UserRole = "client" | "coach";

export interface AuthSession {
  id: string;
  email: string;
  role: UserRole;
}

export interface Client {
  id: string;
  name: string;
  goal: string;
  nextSession: string;
  status: "active" | "inactive";
  avatar: string;
  linked: boolean;
}

export interface PlanMeal {
  type: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Plan {
  id: string;
  name: string;
  date: string;
  targetCalories: number;
  meals: PlanMeal[];
}

export interface Assignment {
  id: string;
  startDate: string;
  endDate: string;
  plan: Plan;
}

export interface Message {
  id: string;
  text: string;
  sender: UserRole;
  createdAt: string;
}

export const clientPath = (id: string) => `/clients/${encodeURIComponent(id)}`;

export function localDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function displayDate(date: string) {
  return date.split("-").reverse().join(".");
}

export async function api<T>(path: string, options: { body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const { body, signal } = options;
  const response = await fetch(`/api${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error ?? "Сервис недоступен. Попробуйте ещё раз.");
  }
  return response.json();
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Не удалось выполнить операцию";

export const readImage = (file: File): Promise<string> => {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1_500_000) {
    return Promise.reject(new Error("Выберите JPEG, PNG или WebP размером до 1,5 МБ"));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Не удалось прочитать фотографию"));
    reader.readAsDataURL(file);
  });
};
