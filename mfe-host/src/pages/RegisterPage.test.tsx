import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RegisterPage from "./RegisterPage";
import { createAppStore } from "../store/store";

const renderRegisterPage = () =>
  render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/me" element={<div>Личный кабинет</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

describe("RegisterPage", () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true, json: async () => ({ id: "new", email: "new@example.com", role: "client" }),
    });
  });

  it("shows validation error when required fields are empty", async () => {
    renderRegisterPage();

    await userEvent.click(screen.getByRole("button", { name: "Регистрация" }));

    expect(screen.getByText("Заполните все поля")).toBeInTheDocument();
  });

  it("sends the questionnaire and navigates after creating an account", async () => {
    renderRegisterPage();

    await userEvent.type(screen.getByPlaceholderText("Имя"), "Иван");
    await userEvent.type(screen.getByPlaceholderText("Введите email"), "new@example.com");
    await userEvent.type(screen.getByPlaceholderText("Введите пароль"), "password123");
    await userEvent.type(screen.getByPlaceholderText("Повторите пароль"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Регистрация" }));

    expect(await screen.findByText("Личный кабинет")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/register", expect.objectContaining({
      method: "POST", body: expect.stringContaining('"name":"Иван"'),
    }));
  });
});
