import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "./LoginPage";
import { createAppStore } from "../store/store";

const renderLoginPage = () =>
  render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/me" element={<div>Личный кабинет</div>} />
          <Route path="/admin" element={<div>Профиль тренера</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

describe("LoginPage", () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true, json: async () => ({ id: "client", email: "client@example.com", role: "client" }),
    });
  });

  it("keeps submit disabled until form is valid", async () => {
    renderLoginPage();

    expect(screen.getByRole("button", { name: "Войти" })).toBeDisabled();

    await userEvent.type(screen.getByPlaceholderText("Введите email"), "client@example.com");
    await userEvent.type(screen.getByPlaceholderText("Введите пароль"), "password123");

    expect(screen.getByRole("button", { name: "Войти" })).toBeEnabled();
  });

  it("shows error for invalid credentials", async () => {
    jest.mocked(fetch).mockResolvedValueOnce({
      ok: false, json: async () => ({ error: "Неверный Email или пароль" }),
    } as Response);
    renderLoginPage();

    await userEvent.type(screen.getByPlaceholderText("Введите email"), "client@example.com");
    await userEvent.type(screen.getByPlaceholderText("Введите пароль"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Неверный Email или пароль");
  });

  it("navigates after the server confirms the login", async () => {
    renderLoginPage();

    await userEvent.type(screen.getByPlaceholderText("Введите email"), "client@example.com");
    await userEvent.type(screen.getByPlaceholderText("Введите пароль"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByText("Личный кабинет")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/login", expect.objectContaining({ method: "POST" }));
  });
});
