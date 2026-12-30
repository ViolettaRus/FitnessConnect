# FitnessConnect

Кабинеты клиента и тренера: React 18, TypeScript, Webpack Module Federation и API на Node.js 22 с SQLite.

## Возможности проекта

| Роль | Что можно сделать |
|---|---|
| Клиент | Создать аккаунт, заполнить анкету и прикрепить до трёх фотографий. Редактировать профиль и аватар, вести дневник питания по датам, записывать замеры и смотреть динамику. Создавать отчёты за выбранный период с графиками, таблицей замеров и итогами по питанию. Кнопка «Печать / PDF» открывает диалог печати браузера. |
| Тренер | Редактировать свой профиль и контакты, добавлять клиентов и выдавать приглашения. Просматривать профиль, замеры и отчёты подключённых клиентов, оставлять комментарии в карточке. Создавать категории и дневные планы питания, назначать планы клиентам на выбранный период. |
| Клиент и тренер | Обмениваться сообщениями после подключения аккаунта клиента по приглашению. История сохраняется на сервере; входящие сообщения можно получить кнопкой «Обновить сообщения». |

На главной клиента отображаются его последние замеры, записи питания, отчёты, назначения и входящие сообщения. Восстановление пароля не реализовано.

## Запуск в Docker

```sh
docker compose up -d
```

Откройте [http://localhost:5173](http://localhost:5173). В локальном Compose уже настроен тренер `coach@example.com` / `password123`. Клиент создаёт аккаунт через форму регистрации. Чтобы задать собственный аккаунт тренера, укажите `COACH_EMAIL` и `COACH_PASSWORD` перед первым запуском с новым хранилищем. Эти переменные создают аккаунт, но не меняют пароль уже существующего.

Тренер добавляет клиента и передаёт ему одноразовый код. Новый клиент вводит код при регистрации, а зарегистрированный — в разделе «Чат». После подключения в кабинете клиента доступны назначенные планы и переписка.

## Запуск в Minikube

```sh
minikube start -p fitnessconnect --driver=docker --keep-context
docker build --target web -t fitnessconnect-web:local .
docker build --target api -t fitnessconnect-api:local .
minikube -p fitnessconnect image load fitnessconnect-web:local
minikube -p fitnessconnect image load fitnessconnect-api:local
kubectl --context fitnessconnect apply -f deploy/minikube/namespace.yaml
kubectl --context fitnessconnect -n fitnessconnect create secret generic coach-account \
  --from-literal=COACH_EMAIL=coach@example.com \
  --from-literal=COACH_PASSWORD=password123
kubectl --context fitnessconnect -n fitnessconnect apply -f deploy/minikube/app.yaml
kubectl --context fitnessconnect -n fitnessconnect rollout status deployment/api
kubectl --context fitnessconnect -n fitnessconnect rollout status deployment/web
kubectl --context fitnessconnect -n fitnessconnect port-forward --address 127.0.0.1 svc/web 5178:8080
```

Откройте [http://127.0.0.1:5178](http://127.0.0.1:5178). Используйте `127.0.0.1` для Minikube и `localhost` для Compose, чтобы браузер не смешивал сессионные cookies. Nginx раздаёт все пять production-сборок с одного адреса и проксирует `/api` в отдельный сервис. В Minikube используется своя база SQLite в PVC `api-data`; данные из Docker Compose в неё не переносятся. Secret создаётся один раз; уже существующую учётную запись он не перезаписывает. Чтобы остановить кластер с сохранением данных, выполните `minikube stop -p fitnessconnect`.

## Архитектура

[`mfe-host`](mfe-host) управляет маршрутизацией и загружает четыре удалённых модуля через `remoteEntry.js`. Redux Toolkit хранит состояние текущего пользователя для интерфейса. Хост проверяет его через `GET /api/session` при открытии приложения и когда вкладка снова становится видимой. Во время загрузки модуля отображается индикатор; при ошибке модуль показывает экран с предложением перезагрузить страницу.

Фронтенд обращается к API через общий клиент [`shared/api.ts`](shared/api.ts). Сервер проверяет сессионную cookie, роль и принадлежность данных. Аккаунты, сессии, профили, записи питания, замеры, отчёты, планы и сообщения хранятся в SQLite. При создании отчёта сервер сохраняет снимок замеров и итогов питания за указанный период.

| Сервис | Локальный порт | Маршруты |
|---|---:|---|
| `mfe-host` | 5173 | `/login`, `/register`, `/me` |
| `mfe-main` | 5174 | `/home`, `/admin` |
| `mfe-progress` | 5175 | `/me/nutrition`, `/me/progress`, `/reports` |
| `mfe-coach` | 5176 | `/coach`, `/coach/add`, `/client/:clientId`, `/client/:clientId/nutrition`, `/chat`, `/chat/:clientId`, `/me/trainer` |
| `mfe-plan` | 5177 | `/plans`, `/plans/create`, `/plans/assign`, `/plans/assign/:clientId` |

Пользовательские маршруты открываются на порту `5173`. Остальные порты обслуживают JavaScript микрофронтендов. Host проксирует `/api` на внутренний сервис. `docker compose down` останавливает проект; данные остаются в томе `api-home`. Данные старой демоверсии из общего `localStorage` не импортируются: в них не записан владелец, а в старом дневнике нет дат.

## Сценарий для демонстрации

1. Войдите как тренер, добавьте карточку клиента и скопируйте код приглашения.
2. Зарегистрируйте клиента с этим кодом. Добавьте приём пищи и замер, затем создайте отчёт за период, включающий обе записи.
3. Вернитесь в кабинет тренера, откройте карточку подключённого клиента и проверьте его замеры и отчёты. Создайте дневной план, назначьте его клиенту на выбранный период и отправьте сообщение.
4. В кабинете клиента выберите в дневнике дату из периода назначения. Проверьте план и откройте чат, чтобы увидеть сообщение.

## Разработка без Docker

Запустите API из корня проекта с Node.js 22:

```sh
SECURE_COOKIES=0 COACH_EMAIL=coach@example.com COACH_PASSWORD=password123 node server/index.mjs
```

В пяти отдельных терминалах выполните `npm ci` и `npm start` в каталогах `mfe-*`. Host по умолчанию направляет `/api` на `http://localhost:8080`; это значение можно изменить переменной `API_TARGET`.

В каждом MFE доступны `npm run typecheck` и `npm run build`. Для host также доступен `npm test -- --runInBand`. API-тесты: `node --test server/*.test.mjs`. CI выполняет эти проверки для всех приложений.

## Размещение production-сборок

Обслуживайте `mfe-host/dist` на корневом HTTPS-адресе с SPA fallback для пользовательских маршрутов. Директории `dist` остальных приложений разместите в `/remotes/main/`, `/remotes/progress/`, `/remotes/coach/` и `/remotes/plan/`. При другом размещении задайте полный URL файла `remoteEntry.js` через `MFE_MAIN_URL`, `MFE_PROGRESS_URL`, `MFE_COACH_URL` и `MFE_PLAN_URL` на этапе сборки host.

Проксируйте `/api/` на API с сохранением префикса, задайте путь к постоянной базе в `DB_PATH`, оставьте защищённые cookies включёнными и задайте собственные учётные данные тренера. Локальная конфигурация Compose предназначена для разработки.
