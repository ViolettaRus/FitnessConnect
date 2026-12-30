import React from "react";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import App from "./App";
import { createAppStore } from "./store/store";

let mockRemoteUnavailable = false;
jest.mock("./test/mfeMock", () => ({
  __esModule: true,
  default: () => {
    if (mockRemoteUnavailable) throw new Error("Remote unavailable");
    return <p>Remote loaded</p>;
  },
}));

function renderAsClient(path: string) {
  window.history.replaceState({}, "", path);
  globalThis.fetch = jest.fn().mockImplementation(async (url: string) => ({
    ok: true,
    json: async () => url === "/api/session" ? { id: "client", email: "client@example.com", role: "client" } : {},
  }));
  return render(<Provider store={createAppStore()}><App /></Provider>);
}

test("the client chat entry does not expose nested coach routes", async () => {
  renderAsClient("/me/trainer/add");
  expect(await screen.findByRole("heading", { name: "Личный кабинет" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/me");
  expect(screen.queryByText("Remote loaded")).not.toBeInTheDocument();
});

test("a failing remote leaves the navigation and the recovery action available", async () => {
  mockRemoteUnavailable = true;
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    renderAsClient("/me/progress");
    expect(await screen.findByRole("alert")).toHaveTextContent("Раздел временно недоступен");
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Перезагрузить страницу" })).toBeInTheDocument();
  } finally {
    mockRemoteUnavailable = false;
    log.mockRestore();
  }
});
