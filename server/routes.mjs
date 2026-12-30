import { randomUUID } from "node:crypto";
import { all, get, run, unpack } from "./db.mjs";
import { currentUser, getSession, hashInvitation, HttpError, login, logout, register, requireInput, secret, validImage } from "./auth.mjs";
import { isDate as date, metrics } from "./measurements.mjs";

const notFound = () => { throw new HttpError(404, "Запись не найдена"); };
const allowed = (condition) => {
  if (!condition) throw new HttpError(403, "Недостаточно прав");
};
const text = (value, limit = 2000) => typeof value === "string" && value.trim().length > 0 && value.length <= limit;
const number = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
const period = (start, end) => date(start) && date(end) && start <= end;
const macros = ["calories", "protein", "fat", "carbs"];
const byMeasurementDate = (left, right) =>
  left.date.localeCompare(right.date) || left.savedAt.localeCompare(right.savedAt);

function visibleClient(row) {
  return { ...unpack(row), linked: Boolean(row.user_id) };
}

function records(userId, kind) {
  return userId ? all("SELECT id, details FROM records WHERE user_id = ? AND kind = ? ORDER BY rowid DESC", userId, kind).map(unpack) : [];
}

function recentActivity(userId) {
  return all(`
    SELECT kind, id, label, occurredAt FROM (
      SELECT kind, id,
        CASE kind
          WHEN 'measurements' THEN json_extract(details, '$.source')
          WHEN 'meals' THEN json_extract(details, '$.name')
          ELSE json_extract(details, '$.title')
        END AS label,
        COALESCE(json_extract(details, '$.savedAt'), json_extract(details, '$.createdAt'),
                 json_extract(details, '$.date')) AS occurredAt
      FROM records
      WHERE user_id = ? AND kind IN ('measurements', 'meals', 'reports')
      UNION ALL
      SELECT 'assignment', assignments.id, json_extract(plans.details, '$.name'),
        COALESCE(assignments.created_at, assignments.start_date)
      FROM assignments JOIN clients ON clients.id = assignments.client_id
      JOIN plans ON plans.id = assignments.plan_id
      WHERE clients.user_id = ?
      UNION ALL
      SELECT 'message', conversations.id, NULL, conversations.created_at
      FROM conversations JOIN clients ON clients.id = conversations.client_id
      WHERE clients.user_id = ? AND conversations.kind = 'chat' AND conversations.sender = 'coach'
    ) ORDER BY occurredAt DESC, kind, id DESC LIMIT 8
  `, userId, userId, userId);
}

function assignments(clientId) {
  return all(`SELECT assignments.id, start_date AS startDate, end_date AS endDate, plans.id AS planId, plans.details
    FROM assignments JOIN plans ON plans.id = assignments.plan_id
    WHERE client_id = ? ORDER BY start_date DESC, assignments.rowid DESC`, clientId)
    .map(({ id, startDate, endDate, planId, details }) => ({
      id, startDate, endDate, plan: unpack({ id: planId, details }),
    }));
}

function chat(client, user, method, input) {
  const target = user.role === "coach"
    ? visibleClient(client).name
    : JSON.parse(get("SELECT profile FROM users WHERE id = ?", client.coach_id).profile).name || "Тренер";
  if (method === "POST") {
    requireInput(text(input.text), "Введите сообщение (до 2000 символов)");
    run("INSERT INTO conversations VALUES (?, ?, 'chat', ?, ?, ?)",
      randomUUID(), client.id, user.role, input.text.trim(), new Date().toISOString());
  }
  const messages = all(`SELECT id, sender, text, created_at AS createdAt FROM conversations
    WHERE client_id = ? AND kind = 'chat' ORDER BY rowid`, client.id);
  return { target, role: user.role, messages };
}

function clientRoutes(user, method, id, action, input) {
  const client = get("SELECT * FROM clients WHERE id = ? AND coach_id = ?", id, user.id);
  if (!client) return notFound();
  if (action === "chat") return chat(client, user, method, input);
  if (method === "POST" && action === "invitation") {
    if (client.user_id) throw new HttpError(409, "Аккаунт клиента уже подключён");
    const invitation = secret();
    run("UPDATE clients SET invitation = ? WHERE id = ?", hashInvitation(invitation), client.id);
    return { invitation };
  }
  if (method === "POST" && action === "comments") {
    requireInput(text(input.text), "Введите комментарий (до 2000 символов)");
    run("INSERT INTO conversations VALUES (?, ?, 'comment', 'coach', ?, ?)",
      randomUUID(), client.id, input.text.trim(), new Date().toISOString());
  } else if (method !== "GET") return notFound();
  if (action === "assignments") return assignments(client.id);
  if (action && action !== "comments") return notFound();
  const linkedUser = client.user_id && get("SELECT profile FROM users WHERE id = ?", client.user_id);
  const profile = linkedUser ? JSON.parse(linkedUser.profile) : {};
  const comments = all(`SELECT id, text, created_at AS createdAt FROM conversations
    WHERE client_id = ? AND kind = 'comment' ORDER BY rowid DESC`, client.id);
  return {
    client: visibleClient(client), profile, comments,
    measurements: records(client.user_id, "measurements").sort(byMeasurementDate),
    reports: records(client.user_id, "reports"),
  };
}

function personalRecord(user, method, kind, id, input) {
  allowed(user.role === "client");
  if (method === "GET") {
    if (!id) return records(user.id, kind);
    const row = get("SELECT id, details FROM records WHERE user_id = ? AND kind = ? AND id = ?", user.id, kind, id);
    return row ? unpack(row) : notFound();
  }
  if (id) return notFound();
  let newId = randomUUID();
  let details;
  if (kind === "measurements") {
    requireInput(date(input.date) && metrics.every((key) => (key !== "weight" && input[key] === null) || number(input[key])) &&
      input.weight > 0 && (input.bodyFat === null || input.bodyFat <= 100) && (input.notes === undefined ||
        typeof input.notes === "string" && input.notes.length <= 2000),
    "Укажите дату, положительный вес и корректные замеры");
    newId = input.date;
    details = { ...input, savedAt: new Date().toISOString() };
  } else if (kind === "meals") {
    requireInput(text(input.name, 250) && date(input.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(input.time) &&
      macros.every((key) => number(input[key])), "Укажите название, дату, время и корректные значения БЖУ");
    details = { ...input, savedAt: new Date().toISOString() };
  } else {
    requireInput(text(input.title, 250) && ["Недельный", "Месячный", "Индивидуальный"].includes(input.type) &&
      period(input.dateFrom, input.dateTo), "Укажите название и корректный период отчёта");
    const inPeriod = (record) => record.date >= input.dateFrom && record.date <= input.dateTo;
    const measurements = records(user.id, "measurements").filter(inPeriod).sort(byMeasurementDate);
    const meals = records(user.id, "meals").filter(inPeriod);
    const nutrition = Object.fromEntries(macros.map((key) => [key, meals.reduce((total, meal) => total + meal[key], 0)]));
    details = { title: input.title.trim(), type: input.type, dateFrom: input.dateFrom, dateTo: input.dateTo,
      measurements, nutrition, createdAt: new Date().toISOString() };
  }
  run(`INSERT INTO records VALUES (?, ?, ?, ?) ON CONFLICT (user_id, kind, id)
    DO UPDATE SET details = excluded.details`, user.id, kind, newId, JSON.stringify(details));
  return { ...details, id: newId };
}

export async function route(request, response, path, input) {
  const { method } = request;
  if (path === "/health" && method === "GET") return { ok: true };
  if (path === "/session" && method === "GET") return getSession(request);
  if (path === "/login" && method === "POST") return login(request, response, input);
  if (path === "/register" && method === "POST") return register(request, response, input);
  if (path === "/logout" && method === "POST") return logout(request, response);

  const user = currentUser(request);
  if (!user) throw new HttpError(401, "Войдите в аккаунт");
  const [, resource, id, action, extra] = path.split("/");
  if (extra !== undefined) return notFound();
  if (path === "/activity" && method === "GET") {
    allowed(user.role === "client");
    return recentActivity(user.id);
  }
  if (["meals", "measurements", "reports"].includes(resource) && !action) {
    return personalRecord(user, method, resource, id, input);
  }
  if (path === "/profile") {
    const profile = JSON.parse(user.profile);
    if (method === "GET") return { ...profile, email: profile.email ?? user.email };
    const fieldNames = user.role === "coach"
      ? ["name", "email", "phone", "telegram", "whatsapp"]
      : ["firstName", "lastName", "email", "phone", "age"];
    for (const [field, value] of Object.entries(input)) {
      requireInput((field === "avatar" && validImage(value)) ||
        (fieldNames.includes(field) && typeof value === "string" && value.length <= 254));
      profile[field] = value;
    }
    run("UPDATE users SET profile = ? WHERE id = ?", JSON.stringify(profile), user.id);
    return profile;
  }
  if (path === "/my-chat" || path === "/my-assignments") {
    allowed(user.role === "client");
    const client = get("SELECT * FROM clients WHERE user_id = ?", user.id);
    if (path === "/my-assignments" && method === "GET") return client ? assignments(client.id) : [];
    if (path !== "/my-chat") return notFound();
    if (!client && method === "GET") return null;
    if (!client) return notFound();
    return chat(client, user, method, input);
  }
  if (path === "/my-invitation" && method === "POST") {
    allowed(user.role === "client");
    requireInput(text(input.invitation, 100), "Введите код приглашения");
    if (get("SELECT id FROM clients WHERE user_id = ?", user.id)) {
      throw new HttpError(409, "У вас уже есть тренер");
    }
    const result = run("UPDATE clients SET user_id = ?, invitation = NULL WHERE invitation = ? AND user_id IS NULL",
      user.id, hashInvitation(input.invitation.trim()));
    if (!result.changes) throw new HttpError(400, "Код приглашения недействителен");
    return { linked: true };
  }
  allowed(user.role === "coach");
  if (resource === "clients" && id) return clientRoutes(user, method, id, action, input);
  if (path === "/clients") {
    if (method === "GET") return all("SELECT * FROM clients WHERE coach_id = ? ORDER BY rowid DESC", user.id).map(visibleClient);
    requireInput(text(input.name, 250) && text(input.goal) && ["active", "inactive"].includes(input.status) &&
      typeof input.nextSession === "string" && input.nextSession.length <= 100);
    const name = input.name.trim();
    const details = { name, goal: input.goal.trim(), status: input.status, nextSession: input.nextSession,
      avatar: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() };
    const invitation = secret();
    const clientId = randomUUID();
    run("INSERT INTO clients VALUES (?, ?, NULL, ?, ?)", clientId, user.id, hashInvitation(invitation), JSON.stringify(details));
    return { id: clientId, invitation };
  }
  if (path === "/plans") {
    if (method === "GET") return all("SELECT id, details FROM plans WHERE coach_id = ? ORDER BY rowid DESC", user.id).map(unpack);
    requireInput(text(input.name, 250) && date(input.date) && number(input.targetCalories) &&
      Array.isArray(input.meals) && input.meals.length > 0 && input.meals.length <= 30 &&
      input.meals.every((meal) => meal && text(meal.name, 250) && text(meal.type, 100) &&
        macros.every((key) => number(meal[key]))), "Заполните план и добавьте хотя бы одно блюдо");
    const planId = randomUUID();
    run("INSERT INTO plans VALUES (?, ?, ?)", planId, user.id, JSON.stringify(input));
    return { id: planId };
  }
  if (path === "/categories") {
    if (method === "GET") return records(user.id, "categories");
    requireInput(text(input.name, 250), "Введите название категории");
    const name = input.name.trim();
    const id = name.toLocaleLowerCase("ru-RU");
    const result = run("INSERT OR IGNORE INTO records VALUES (?, 'categories', ?, ?)",
      user.id, id, JSON.stringify({ name }));
    if (!result.changes) throw new HttpError(409, "Категория с таким названием уже есть");
    return { id, name };
  }
  if (path === "/assignments" && method === "POST") {
    requireInput(text(input.clientId, 100) && text(input.planId, 100) && period(input.startDate, input.endDate),
      "Выберите клиента, план и корректный период");
    const client = get("SELECT id FROM clients WHERE id = ? AND coach_id = ?", input.clientId, user.id);
    const plan = get("SELECT id FROM plans WHERE id = ? AND coach_id = ?", input.planId, user.id);
    if (!client || !plan) return notFound();
    const assignmentId = randomUUID();
    run(`INSERT INTO assignments (id, plan_id, client_id, start_date, end_date, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`,
    assignmentId, plan.id, client.id, input.startDate, input.endDate, new Date().toISOString());
    return { id: assignmentId };
  }
  return notFound();
}
