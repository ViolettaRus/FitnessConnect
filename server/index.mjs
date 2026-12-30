import { createServer } from "node:http";
import { HttpError, provisionCoach } from "./auth.mjs";
import { route } from "./routes.mjs";
import { restoreInitialMeasurements } from "./measurements.mjs";

const maxBody = 7_000_000;

async function readJson(request) {
  if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
    throw new HttpError(415, "Ожидается JSON");
  }
  if (Number(request.headers["content-length"]) > maxBody) {
    request.resume();
    throw new HttpError(413, "Слишком большой запрос");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBody) {
      request.resume();
      throw new HttpError(413, "Слишком большой запрос");
    }
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Некорректный JSON");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new HttpError(400, "Ожидается объект JSON");
  return input;
}

await provisionCoach();
restoreInitialMeasurements();
export const server = createServer(async (request, response) => {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  try {
    const path = new URL(request.url, "http://localhost").pathname;
    if (!path.startsWith("/api/")) throw new HttpError(404, "Запись не найдена");
    if (!["GET", "POST"].includes(request.method)) throw new HttpError(405, "Метод не поддерживается");
    if (request.method === "POST" && ["cross-site", "same-site"].includes(request.headers["sec-fetch-site"])) {
      throw new HttpError(403, "Запрос с другого сайта отклонён");
    }
    const input = request.method === "POST" ? await readJson(request) : {};
    response.end(JSON.stringify(await route(request, response, path.slice(4), input)));
  } catch (error) {
    response.statusCode = error instanceof HttpError ? error.status : 500;
    if (response.statusCode === 500) console.error(error);
    response.end(JSON.stringify({ error: response.statusCode === 500 ? "Не удалось выполнить операцию" : error.message }));
  }
});

server.listen(Number(process.env.PORT ?? 8080), "0.0.0.0");
