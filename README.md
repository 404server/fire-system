# Fire Dispatch API

Служба приёма вызовов пожарной охраны — «911 для пожарных».
Диспетчер принимает вызов, вызов попадает в базу со статусом `NEW`, затем на него
назначают бригады и ведут по статусам до закрытия.

Стек: Spring Boot + Spring Security (JWT) + PostgreSQL, фронтенд на React. Всё поднимается одной командой через Docker Compose.

## Запуск

```bash
cp .env.example .env
docker compose up --build
```

| Сервис     | Что это                                  | Адрес                                 |
|------------|------------------------------------------|---------------------------------------|
| `frontend` | React (Vite) + nginx                     | http://localhost:3000                 |
| `app`      | Spring Boot API                          | http://localhost:8080 (Swagger: `/swagger-ui.html`) |
| `db`       | postgres:17-alpine                       | `localhost:5432`                      |

nginx отдаёт фронт и проксирует `/api` на `app:8080`. Сервисы общаются по внутренней сети `backend` по имени сервиса.
Данные лежат в named volume `pgdata`, поэтому переживают `docker compose down`.
При первом запуске `data.sql` заполняет все таблицы (в каждой ≥ 10 записей).

Демо-пользователи (пароль у всех `password`):

| Логин        | Роль         | Что может                                                |
|--------------|--------------|----------------------------------------------------------|
| `admin`      | `ADMIN`      | всё: вызовы, удаление вызовов, раздел «Управление»       |
| `dispatcher` | `DISPATCHER` | создавать и вести вызовы, без удаления и «Управления»    |

Новый пользователь через регистрацию получает роль `DISPATCHER`.

## Переменные окружения (`.env`)

| Переменная      | Назначение                           | Default    |
|-----------------|--------------------------------------|------------|
| `DB_NAME`       | имя БД                               | firecalls  |
| `DB_USER`       | пользователь БД                      | firecalls  |
| `DB_PASSWORD`   | пароль БД                            | firecalls  |
| `APP_PORT`      | порт API на хосте                    | 8080       |
| `FRONTEND_PORT` | порт фронтенда на хосте              | 3000       |
| `JWT_SECRET`    | ключ подписи JWT, минимум 32 символа | обязателен |
| `JWT_TTL`       | время жизни токена                   | 24h        |

## Структура проекта

```
src/main/java/kz/hw1/
├── Hw1Application.java     точка входа
├── controller/             HTTP-слой: Auth-, Station-, Brigade-, Truck-, FireCallController, ApiExceptionHandler
├── security/               SecurityConfig, JwtService, JwtFilter
├── service/                FireCallService — логика вызовов
├── repository/             Spring Data JPA репозитории
├── entity/                 Station, Brigade, Truck, FireCall, CallStatus, User, Role
└── dto/                    тела запросов с правилами валидации
src/main/resources/data.sql начальные данные
frontend/src/
├── App.jsx                 все маршруты
├── api.js                  запросы к API с JWT
├── auth.jsx                текущий пользователь, RequireAuth
├── components/             шапка, общие элементы
└── pages/                  Home, AuthPage, Calls, Profile, admin/
```

## Модели и связи

```
Station 1 ──< N Brigade N >──< M FireCall
                  1
                  │
                  1
                Truck
```

- **Station → Brigade**: one-to-many, `brigade.station_id` (обязателен).
- **Brigade — Truck**: one-to-one, `brigade.truck_id` (уникален, `null` — бригада без машины).
- **FireCall ↔ Brigade**: many-to-many, таблица `call_brigade` — на крупный пожар едут несколько бригад.

| Модель     | Поля                                                                                   |
|------------|----------------------------------------------------------------------------------------|
| `Station`  | `id`, `name`, `address`                                                                |
| `Brigade`  | `id`, `name`, `crewSize`, `station`, `truck`                                           |
| `Truck`    | `id`, `plateNumber`, `model`, `waterCapacity`                                          |
| `FireCall` | `id`, `address`, `callerPhone`, `description`, `status`, `brigades`, `createdAt`       |
| `User`     | `id`, `username`, `password` (BCrypt), `role` (`DISPATCHER` / `ADMIN`)                 |

`status`: `NEW` → `DISPATCHED` → `ON_SCENE` → `CLOSED`. `createdAt` ставит сервер.

```json
{
  "id": 1,
  "address": "Abay 10, кв. 25",
  "callerPhone": "+7 777 123 45 67",
  "description": "Горит проводка на кухне, сильный дым",
  "status": "DISPATCHED",
  "brigades": [{
    "id": 1,
    "name": "Расчёт 2",
    "crewSize": 6,
    "station": { "id": 1, "name": "ПЧ-4", "address": "Толе би 101" },
    "truck": { "id": 1, "plateNumber": "101 AAA 02", "model": "АЦ-40", "waterCapacity": 4000 }
  }],
  "createdAt": "2026-10-30T12:00:00Z"
}
```

## Авторизация

1. `POST /api/auth/signup` или `POST /api/auth/login` с `{ "username", "password" }` → `{ "token": "eyJ..." }`.
2. Токен передаётся в каждом запросе: `Authorization: Bearer <token>`.
3. `JwtFilter` проверяет подпись и срок токена и кладёт пользователя в `SecurityContext`.

Без токена открыты только `GET` на `/api/stations/**`, `/api/brigades`, `/api/brigades/{id}`, `/api/trucks/**`.
Всё остальное (вызовы, профиль, любые `POST/PUT/PATCH/DELETE`) — только с токеном, иначе **401**.
Права проверяются через `@PreAuthorize("hasAuthority(...)")`, не хватает привилегии — **403**:

| Привилегия      | DISPATCHER | ADMIN | Что разрешает                          |
|-----------------|:----------:|:-----:|----------------------------------------|
| `CALL_WRITE`    | ✔          | ✔     | создавать и менять вызовы              |
| `CALL_DELETE`   |            | ✔     | удалять вызовы                         |
| `STATION_WRITE` |            | ✔     | создавать / менять / удалять части     |
| `BRIGADE_WRITE` |            | ✔     | создавать / менять / удалять бригады   |
| `TRUCK_WRITE`   |            | ✔     | создавать / менять / удалять машины    |

| Метод | URL                      | Тело                              | Ответ                                    |
|-------|--------------------------|-----------------------------------|------------------------------------------|
| POST  | `/api/auth/signup`       | `username` (3–50), `password` (6+) | 201 + `{token}` / 400 / 409 (логин занят) |
| POST  | `/api/auth/login`        | `username`, `password`            | 200 + `{token}` / 401                    |
| GET   | `/api/users/me`          | —                                 | 200 + `{id, username, role, privileges}` |
| PATCH | `/api/users/me`          | `username`                        | 200 + `{token}` (новый) / 409            |
| PATCH | `/api/users/me/password` | `currentPassword`, `newPassword`  | 204 / 400                                |

## API

Base URL: `http://localhost:8080`, формат — JSON.
Интерактивная документация (Swagger UI): `http://localhost:8080/swagger-ui.html` (кнопка Authorize — вставить токен).

### Stations

| Метод  | URL                           | Тело                  | Ответ                                 |
|--------|-------------------------------|-----------------------|---------------------------------------|
| POST   | `/api/stations`               | `name`*, `address`*   | 201 + `Station` / 400                 |
| GET    | `/api/stations`               | —                     | 200 + `Station[]`                     |
| GET    | `/api/stations/{id}`          | —                     | 200 + `Station` / 404                 |
| PUT    | `/api/stations/{id}`          | `name`*, `address`*   | 200 + `Station` / 400 / 404           |
| DELETE | `/api/stations/{id}`          | —                     | 204 / 404 / 409 (в части есть бригады) |
| GET    | `/api/stations/{id}/brigades` | —                     | 200 + `Brigade[]` / 404               |
| POST   | `/api/stations/{id}/brigades` | `name`*, `crewSize`* (> 0), `truckId` | 201 + `Brigade` / 400 / 404 / 409 |

### Brigades

| Метод  | URL                        | Тело                                  | Ответ                                   |
|--------|----------------------------|---------------------------------------|-----------------------------------------|
| GET    | `/api/brigades`            | —                                     | 200 + `Brigade[]`                       |
| GET    | `/api/brigades/{id}`       | —                                     | 200 + `Brigade` / 404                   |
| PUT    | `/api/brigades/{id}`       | `name`*, `crewSize`* (> 0), `truckId` | 200 + `Brigade` / 400 / 404 / 409 (машина занята) |
| DELETE | `/api/brigades/{id}`       | —                                     | 204 / 404 / 409 (у бригады есть вызовы) |
| GET    | `/api/brigades/{id}/calls` | —                                     | 200 + `FireCall[]` / 404                |

### Trucks

| Метод  | URL                | Тело                                              | Ответ                                    |
|--------|--------------------|---------------------------------------------------|------------------------------------------|
| POST   | `/api/trucks`      | `plateNumber`*, `model`*, `waterCapacity`* (≥ 0)  | 201 + `Truck` / 400 / 409 (номер занят)  |
| GET    | `/api/trucks`      | —                                                 | 200 + `Truck[]`                          |
| GET    | `/api/trucks/{id}` | —                                                 | 200 + `Truck` / 404                      |
| PUT    | `/api/trucks/{id}` | то же                                             | 200 + `Truck` / 400 / 404 / 409          |
| DELETE | `/api/trucks/{id}` | —                                                 | 204 / 404 / 409 (машина у бригады)       |

### Calls

| Метод  | URL               | Параметры / тело                                                  | Ответ                        |
|--------|-------------------|-------------------------------------------------------------------|------------------------------|
| POST   | `/api/calls`      | `address`*, `callerPhone`, `description`                          | 201 + `FireCall` / 400       |
| GET    | `/api/calls`      | `?status=NEW\|DISPATCHED\|ON_SCENE\|CLOSED` (необязателен)        | 200 + `FireCall[]` / 400     |
| GET    | `/api/calls/{id}` | —                                                                 | 200 + `FireCall` / 404       |
| PUT    | `/api/calls/{id}` | `address`*, `callerPhone`, `description`, `status`, `brigadeIds`  | 200 + `FireCall` / 400 / 404 |
| PATCH  | `/api/calls/{id}` | `status`*                                                         | 200 + `FireCall` / 400 / 404 |
| DELETE | `/api/calls/{id}` | —                                                                 | 204 / 404                    |

\* — обязательное поле. Новый вызов всегда получает статус `NEW`.
PUT — полная замена карточки; если `status` не передан — остаётся прежний,
`brigadeIds: []` снимает бригады, несуществующий id бригады — 404. PATCH меняет только статус.

### Ошибки

Все ошибки приходят в формате `application/problem+json`:

```json
{ "status": 400, "title": "Bad Request", "detail": "address must not be blank", "instance": "/api/calls" }
```

| Код | Когда                                                                  |
|-----|------------------------------------------------------------------------|
| 400 | не прошла валидация, битый JSON, неизвестный `status`                  |
| 401 | нет токена, токен битый или истёк, неверный логин / пароль             |
| 403 | токен есть, но у роли нет нужной привилегии                            |
| 404 | часть / бригада / машина / вызов с таким id не найдены                 |
| 409 | логин или номер машины заняты, удаление записи, на которую ссылаются другие |

### Пример сценария

```bash
H='Content-Type: application/json'
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H "$H" \
  -d '{"username":"admin","password":"password"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
A="Authorization: Bearer $TOKEN"

curl -X POST localhost:8080/api/stations -H "$H" -H "$A" -d '{"name":"ПЧ-11","address":"Толе би 100"}'
curl -X POST localhost:8080/api/stations/1/brigades -H "$H" -H "$A" -d '{"name":"Расчёт 3","crewSize":5}'
curl -X POST localhost:8080/api/calls -H "$H" -H "$A" \
  -d '{"address":"Abay 10, кв. 25","callerPhone":"+7 777 123 45 67","description":"Горит проводка"}'

# выслать бригады
curl -X PUT localhost:8080/api/calls/13 -H "$H" -H "$A" \
  -d '{"address":"Abay 10, кв. 25","status":"DISPATCHED","brigadeIds":[1,2]}'
curl -X PATCH localhost:8080/api/calls/13 -H "$H" -H "$A" -d '{"status":"ON_SCENE"}'

curl localhost:8080/api/brigades                               # открыто без токена
curl localhost:8080/api/calls                                  # 401 без токена
curl 'localhost:8080/api/calls?status=NEW' -H "$A"             # что ещё не разобрано
```

## Фронтенд

React 19 + React Router 7, папка `frontend/`. Токен хранится в `localStorage`, `api.js` добавляет его в каждый запрос.

| Маршрут             | Доступ       | Что там                                                           |
|---------------------|--------------|-------------------------------------------------------------------|
| `/`                 | все          | пожарные части, бригады и машины                                  |
| `/login`, `/signup` | все          | вход и регистрация                                                |
| `/calls`            | вошедшие     | пульт вызовов: создать, отправить бригады, сменить статус, править |
| `/profile`          | вошедшие     | данные пользователя, смена логина и пароля                        |
| `/admin`            | только ADMIN | управление частями, бригадами и машинами                          |

Защищённые маршруты в `App.jsx` вложены в `RequireAuth`: без входа — переход на `/login`,
не та роль — «Нет доступа». При ответе 401 (токен истёк) токен стирается и открывается вход.

Без Docker: `./gradlew bootRun` (нужна запущенная БД) и `cd frontend && npm install && npm run dev`
— Vite проксирует `/api` на `localhost:8080`.

## Postman

`postman_collection.json` в корне репозитория — импортировать в Postman (Import → File).
42 запроса: все эндпоинты плюс примеры ошибок 400 / 401 / 403 / 404 / 409.
Переменная `baseUrl` = `http://localhost:8080`. Запускать по порядку сверху вниз (или Run collection):
`Auth / Login as admin` сохраняет `{{token}}`, коллекция отправляет его как Bearer во все запросы;
открытые GET помечены `No Auth`. Запросы «Create …» сохраняют `stationId`, `truckId`, `brigadeId`, `callId`,
последняя папка удаляет созданное.

## Данные сохраняются

```bash
docker compose down && docker compose up   # данные на месте
docker compose down -v                     # volume удалён, база чистая
```
