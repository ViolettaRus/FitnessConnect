import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db, get, run } from "./db.mjs";
import { invalidQuestionnaireMetric, isDate, saveInitialMeasurements } from "./measurements.mjs";

const derive = promisify(scrypt);
const digest = (token) => createHash("sha256").update(token).digest("hex");
const lifetime = 60 * 60 * 24 * 7;
const cookieName = "fitnessconnect_session";
const secure = process.env.SECURE_COOKIES !== "0";
const attempts = new Map();

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function requireInput(condition, message = "Проверьте введённые данные") {
  if (!condition) throw new HttpError(400, message);
}

export function secret() {
  return randomBytes(32).toString("base64url");
}

async function hashPassword(password, salt = secret()) {
  const key = await derive(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

const sessionView = ({ id, role, email }) => ({ id, role, email });
const incomingToken = (request) => (request.headers.cookie ?? "")
  .split(";").map((part) => part.trim())
  .find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);

function setCookie(response, token, maxAge) {
  response.setHeader("Set-Cookie",
    `${cookieName}=${token}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=${maxAge}${secure ? "; Secure" : ""}`);
}

export function currentUser(request) {
  const token = incomingToken(request);
  if (!token) return null;
  return get(`SELECT users.* FROM users JOIN sessions ON users.id = sessions.user_id
              WHERE sessions.token = ? AND sessions.expires > ?`, digest(token), Date.now()) ?? null;
}

function startSession(request, response, user) {
  const previous = incomingToken(request);
  if (previous) run("DELETE FROM sessions WHERE token = ?", digest(previous));
  const token = secret();
  run("DELETE FROM sessions WHERE expires <= ?", Date.now());
  run("INSERT INTO sessions VALUES (?, ?, ?)", digest(token), user.id, Date.now() + lifetime * 1000);
  setCookie(response, token, lifetime);
  return sessionView(user);
}

export function logout(request, response) {
  const token = incomingToken(request);
  if (token) run("DELETE FROM sessions WHERE token = ?", digest(token));
  setCookie(response, "", 0);
  return null;
}

function checkRate(request) {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const key = request.socket.remoteAddress;
  const entry = attempts.get(key) ?? { count: 0, expires: now + 60_000 };
  if (entry.count >= 20) throw new HttpError(429, "Слишком много попыток. Попробуйте через минуту.");
  entry.count++;
  attempts.set(key, entry);
}

export async function login(request, response, input) {
  checkRate(request);
  requireInput(typeof input.email === "string" && input.email.length <= 254 &&
    typeof input.password === "string" && input.password.length <= 128);
  const user = get("SELECT * FROM users WHERE email = ?", input.email.trim().toLowerCase());
  const [salt, expected] = user?.password.split(":") ?? ["missing-account", "0".repeat(128)];
  const [, actual] = (await hashPassword(input.password, salt)).split(":");
  if (!timingSafeEqual(Buffer.from(actual, "hex"), Buffer.from(expected, "hex")) || !user) {
    throw new HttpError(401, "Неверный Email или пароль");
  }
  return startSession(request, response, user);
}

export function validImage(value) {
  return typeof value === "string" && value.length <= 2_000_050 &&
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export async function register(request, response, input) {
  checkRate(request);
  const { email, password, questionnaire, photos = [], invitation = "", registrationDate } = input;
  requireInput(typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    "Укажите корректный email");
  requireInput(typeof password === "string" && password.length >= 8 && password.length <= 128,
    "Пароль должен содержать от 8 до 128 символов");
  requireInput(questionnaire && typeof questionnaire.name === "string" && questionnaire.name.trim() &&
    Object.values(questionnaire).every((value) => typeof value === "string" && value.length <= 2000));
  requireInput(!invalidQuestionnaireMetric(questionnaire),
    "Укажите возраст и замеры положительными числами, а процент жира — не выше 100");
  requireInput(registrationDate === undefined || isDate(registrationDate), "Укажите корректную дату замеров");
  requireInput(Array.isArray(photos) && photos.length <= 3 && photos.every(validImage), "Допустимо до трёх фотографий");
  requireInput(typeof invitation === "string" && invitation.length <= 100);
  const user = { id: randomUUID(), role: "client", email: email.trim().toLowerCase() };
  const passwordHash = await hashPassword(password);
  const savedAt = new Date().toISOString();
  const date = registrationDate ?? savedAt.slice(0, 10);
  db.exec("BEGIN IMMEDIATE");
  try {
    if (get("SELECT id FROM users WHERE email = ?", user.email)) {
      throw new HttpError(409, "Аккаунт с таким email уже существует");
    }
    const invited = invitation && get("SELECT id FROM clients WHERE invitation = ? AND user_id IS NULL", digest(invitation.trim()));
    if (invitation && !invited) throw new HttpError(400, "Код приглашения недействителен");
    run("INSERT INTO users VALUES (?, ?, ?, ?, ?)", user.id, user.email, user.role, passwordHash,
      JSON.stringify({
        firstName: questionnaire.name.trim(), lastName: questionnaire.lastName?.trim() ?? "",
        phone: questionnaire.phone?.trim() ?? "", email: user.email, questionnaire, photos,
        age: questionnaire.age ?? "", registrationDate: date,
      }));
    saveInitialMeasurements(user.id, questionnaire, date, savedAt);
    if (invited) run("UPDATE clients SET user_id = ?, invitation = NULL WHERE id = ?", user.id, invited.id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return startSession(request, response, user);
}

export const getSession = (request) => {
  const user = currentUser(request);
  return user && sessionView(user);
};

export const hashInvitation = digest;

export async function provisionCoach() {
  const email = process.env.COACH_EMAIL?.trim().toLowerCase();
  const password = process.env.COACH_PASSWORD;
  if (!email && !password) return;
  if (!email || !password || password.length < 8 || password.length > 128) {
    throw new Error("Provide COACH_EMAIL and COACH_PASSWORD (8–128 characters)");
  }
  const existing = get("SELECT role FROM users WHERE email = ?", email);
  if (existing?.role === "coach") return;
  if (existing) throw new Error("The configured coach email belongs to a client");
  run("INSERT INTO users VALUES (?, ?, 'coach', ?, '{}')", randomUUID(), email, await hashPassword(password));
}
