import { api } from "../../../shared/api";
import type { AuthSession, UserRole } from "../../../shared/api";

export type { AuthSession, UserRole };
export const getAuthSession = (signal?: AbortSignal) => api<AuthSession | null>("/session", { signal });
export const clearAuthSession = () => api<null>("/logout", { body: {} });

export const getDefaultRouteByRole = (role: UserRole) =>
  role === "coach" ? "/admin" : "/me";
