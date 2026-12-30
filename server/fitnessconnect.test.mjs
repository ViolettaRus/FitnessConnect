import assert from "node:assert/strict";
import { once } from "node:events";
import { after, test } from "node:test";

process.env.PORT = "0";
process.env.DB_PATH = ":memory:";
process.env.SECURE_COOKIES = "0";
process.env.COACH_EMAIL = "coach@example.test";
process.env.COACH_PASSWORD = "coach-test-password";
const { server } = await import("./index.mjs");
if (!server.listening) await once(server, "listening");
const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
after(() => server.close());

const { run } = await import("./db.mjs");
const { restoreInitialMeasurements } = await import("./measurements.mjs");

function browserSession() {
  let cookie = "";
  return async (path, body, expectedStatus = 200) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { Cookie: cookie, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json();
    assert.equal(response.status, expectedStatus, `${path}: ${JSON.stringify(data)}`);
    const sessionCookie = response.headers.get("set-cookie");
    if (sessionCookie) {
      assert.match(sessionCookie, /HttpOnly; SameSite=Lax/);
      cookie = sessionCookie.split(";")[0];
    }
    return data;
  };
}

test("registered clients see only their own data and reports are snapshots for the requested period", async () => {
  const client = browserSession();
  const other = browserSession();
  const email = "client@example.test";
  const password = "client-test-password";
  const photos = ["data:image/png;base64,AA=="];
  const registration = { email, password, questionnaire: { name: "Client", goal: "Build strength" }, photos };
  await client("/reports", undefined, 401);
  const session = await client("/register", registration);
  await other("/register", { ...registration, email: "other@example.test", questionnaire: { name: "Other" }, photos: [] });
  assert.equal(session.role, "client");
  assert.deepEqual((await client("/profile")).photos, photos);
  assert.equal((await client("/profile")).questionnaire.goal, "Build strength");
  await client("/profile", { phone: "+789" });
  assert.equal((await other("/profile")).phone, "");
  const metrics = { age: 30, weight: 76, height: 180, bodyFat: 23, chest: 91, waist: 80, hips: 90, arm: 28, leg: 50 };
  await client("/measurements", { ...metrics, date: "2026-04-30" });
  await client("/measurements", { ...metrics, date: "2026-05-01", weight: 75 });
  const meal = { name: "Breakfast", time: "08:00", calories: 300, protein: 10, fat: 10, carbs: 42 };
  await client("/meals", { ...meal, date: "2026-04-30" });
  await client("/meals", { ...meal, calories: 400, date: "2026-05-01" });
  const report = { title: "May", type: "Индивидуальный", dateFrom: "2026-05-01", dateTo: "2026-05-01" };
  assert.deepEqual((await client("/reports", { ...report, dateFrom: "2026-05-02" }, 400)).error,
    "Укажите название и корректный период отчёта");
  const saved = await client("/reports", report);
  assert.deepEqual(saved.measurements.map(({ weight }) => weight), [75]);
  assert.equal(saved.nutrition.calories, 400);
  const empty = await client("/reports", { ...report, dateFrom: "2026-05-03", dateTo: "2026-05-03" });
  assert.deepEqual(empty.measurements, []);
  await client("/measurements", { ...metrics, date: "2026-05-01", weight: 72 });
  assert.equal((await client(`/reports/${saved.id}`)).measurements[0].weight, 75);
  const activity = await client("/activity");
  assert.ok(activity.some((entry) => entry.kind === "reports" && entry.id === saved.id));
  assert.ok(activity.some((entry) => entry.kind === "meals" && entry.label === meal.name));
  assert.deepEqual(activity.map(({ occurredAt }) => occurredAt), activity.map(({ occurredAt }) => occurredAt).sort().reverse());
  assert.deepEqual(await other("/activity"), []);
  assert.deepEqual(await other("/measurements"), []);
  assert.deepEqual(await other("/meals"), []);
  await other(`/reports/${saved.id}`, undefined, 404);
  await client("/logout", {});
  assert.equal(await client("/session"), null);
  assert.deepEqual(await client("/login", { email, password }), session);
});

test("coach-created clients can receive plans and exchange messages with their own coach", async () => {
  const coach = browserSession();
  const client = browserSession();
  const outsider = browserSession();
  await coach("/login", { email: "coach@example.test", password: "coach-test-password" });
  const { id, invitation } = await coach("/clients", { name: "New client", goal: "Strength", nextSession: "—", status: "active" });
  const { id: otherId } = await coach("/clients", { name: "Other client", goal: "Endurance", nextSession: "—", status: "active" });
  await client("/register", { email: "recruit@example.test", password: "client-password", questionnaire: { name: "New client" }, invitation });
  await outsider("/register", { email: "outsider@example.test", password: "client-password", questionnaire: { name: "Outsider" } });
  await outsider("/my-invitation", { invitation }, 400);
  assert.equal((await coach(`/clients/${id}`)).client.name, "New client");
  assert.equal((await coach(`/clients/${otherId}`)).client.name, "Other client");
  await client(`/clients/${id}`, undefined, 403);
  const plan = {
    name: "Strength day", date: "2026-05-01", targetCalories: 2000,
    meals: [{ type: "Breakfast", name: "Oats", calories: 300, protein: 12, fat: 10, carbs: 40 }],
  };
  const { id: planId } = await coach("/plans", plan);
  assert.equal((await coach("/plans"))[0].id, planId);
  const period = { startDate: "2026-05-01", endDate: "2026-05-03" };
  await client("/assignments", { clientId: id, planId, ...period }, 403);
  await coach("/assignments", { clientId: id, planId, ...period });
  assert.equal((await coach(`/clients/${id}/assignments`))[0].plan.id, planId);
  assert.deepEqual((await client("/my-assignments"))[0].plan, { ...plan, id: planId });
  assert.deepEqual(await outsider("/my-assignments"), []);
  await coach(`/clients/${id}/chat`, { text: "Coach message" });
  await client("/my-chat", { text: "Client message" });
  const { messages } = await client("/my-chat");
  assert.deepEqual(messages.map(({ sender }) => sender), ["coach", "client"]);
  assert.deepEqual((await coach(`/clients/${otherId}/chat`)).messages, []);
  assert.equal(await outsider("/my-chat"), null);
  const activity = await client("/activity");
  assert.equal(activity.filter((entry) => entry.kind === "message").length, 1);
  assert.equal(activity.find((entry) => entry.kind === "assignment").label, plan.name);
  assert.deepEqual(await outsider("/activity"), []);
  await coach("/activity", undefined, 403);
  await coach(`/clients/${id}/comments`, { text: "Coach note" });
  assert.equal((await coach(`/clients/${id}`)).comments[0].text, "Coach note");
});

test("registration and startup restore questionnaire measurements without inventing missing metrics", async () => {
  const client = browserSession();
  const registrationDate = "2026-05-02";
  const { id } = await client("/register", {
    email: "onboarding@example.test", password: "client-password", registrationDate,
    questionnaire: { name: "Anna", lastName: "Example", phone: "+79001234567", age: "29", height: "170", waist: "71,5" },
  });
  const [initial] = await client("/measurements");
  assert.equal(initial.date, registrationDate);
  assert.equal(initial.source, "questionnaire");
  assert.equal(initial.waist, 71.5);
  assert.equal(initial.height, 170);
  assert.equal(initial.weight, null);
  const profile = await client("/profile");
  assert.equal(profile.lastName, "Example");
  assert.equal(profile.phone, "+79001234567");

  // Simulate an existing profile created before questionnaire measurements were saved.
  run("UPDATE users SET profile = ? WHERE id = ?", JSON.stringify({ questionnaire: { name: "Anna", chest: "92" } }), id);
  run("DELETE FROM records WHERE user_id = ? AND id = 'questionnaire'", id);
  await client("/measurements", {
    date: registrationDate, weight: 67, age: null, height: null, bodyFat: null, chest: null,
    waist: null, hips: null, arm: null, leg: null,
  });
  restoreInitialMeasurements();
  restoreInitialMeasurements();
  const restored = await client("/measurements");
  assert.equal(restored.length, 2);
  assert.equal(restored.find((entry) => entry.source === "questionnaire").chest, 92);
  assert.equal(restored.find((entry) => entry.id === registrationDate).weight, 67);
});
