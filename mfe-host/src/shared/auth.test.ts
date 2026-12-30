import {
  clearAuthSession,
  getAuthSession,
  getDefaultRouteByRole,
} from "./auth";

describe("auth API helpers", () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => null });
  });

  it("restores the session only from the server", async () => {
    localStorage.setItem("fitnessconnect-auth", '{"role":"coach"}');
    await expect(getAuthSession()).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledWith("/api/session", expect.objectContaining({ method: "GET" }));
    localStorage.clear();
  });

  it("invalidates the session on the server", async () => {
    await clearAuthSession();
    expect(fetch).toHaveBeenCalledWith("/api/logout", expect.objectContaining({ method: "POST" }));
  });

  it("returns role based default routes", () => {
    expect(getDefaultRouteByRole("client")).toBe("/me");
    expect(getDefaultRouteByRole("coach")).toBe("/admin");
  });
});
