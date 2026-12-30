import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Sidebar from "./Sidebar";
import { signIn } from "../store/authSlice";
import { createAppStore } from "../store/store";

const renderSidebar = () => {
  const store = createAppStore();
  store.dispatch(signIn({ id: "client", email: "client@example.com", role: "client" }));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("Sidebar", () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => null });
  });

  it("shows client navigation for client role", () => {
    renderSidebar();

    expect(screen.getByText("Личный кабинет")).toBeInTheDocument();
    expect(screen.getByText("Питание")).toBeInTheDocument();
    expect(screen.getByText("Чат")).toBeInTheDocument();
    expect(screen.queryByText("Профиль тренера")).not.toBeInTheDocument();
  });

  it("clears session on logout", async () => {
    const store = renderSidebar();

    await userEvent.click(screen.getByRole("button", { name: "Выйти" }));

    await waitFor(() => expect(store.getState().auth.session).toBeNull());
    expect(fetch).toHaveBeenCalledWith("/api/logout", expect.objectContaining({ method: "POST" }));
  });
});
