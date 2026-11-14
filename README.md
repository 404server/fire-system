# Fire Dispatch API

Служба приёма вызовов пожарной охраны — «911 для пожарных».
Диспетчер принимает вызов, вызов попадает в базу со статусом `NEW`, затем на него
назначают бригаду и ведут по статусам до закрытия.

Стек: Spring Boot + PostgreSQL, всё поднимается одной командой через Docker Compose.

## Запуск

```bash
cp .env.example .env
docker compose up --build
```

Сервисы: `app` (Spring Boot, порт `APP_PORT`, по умолчанию 8080) и `db` (postgres:17-alpine).
Общаются по внутренней сети `backend` по имени сервиса — `jdbc:postgresql://db:5432/...`.
Данные лежат в named volume `pgdata`, поэтому переживают `docker compose down`.

## Переменные окружения (`.env`)

| Переменная    | Назначение               | Default   |
|---------------|--------------------------|-----------|
| `DB_NAME`     | имя БД                   | firecalls |
| `DB_USER`     | пользователь БД          | firecalls |
| `DB_PASSWORD` | пароль БД                | firecalls |
| `APP_PORT`    | порт приложения на хосте | 8080      |

## Структура проекта

```
src/main/java/kz/hw1/
├── Hw1Application.java     точка входа
├── controller/             HTTP-слой: Station-, Brigade-, FireCallController, ApiExceptionHandler
├── service/                FireCallService — логика вызовов
├── repository/             Spring Data JPA репозитории
├── entity/                 Station, Brigade, FireCall, CallStatus
└── dto/                    тела запросов с правилами валидации
```

## Модели и связи

```
Station (пожарная часть) 1 ──< N Brigade (бригада) 1 ──< N FireCall (вызов)
```

- **Station → Brigade**: one-to-many, `brigade.station_id` (обязателен).
- **Brigade → FireCall**: one-to-many, `fire_call.brigade_id` (`null`, пока бригада не назначена).

| Модель     | Поля                                                                                   |
|------------|----------------------------------------------------------------------------------------|
| `Station`  | `id`, `name`, `address`                                                                |
| `Brigade`  | `id`, `name`, `crewSize`, `station`                                                    |
| `FireCall` | `id`, `address`, `callerPhone`, `description`, `status`, `brigade`, `createdAt`        |

`status`: `NEW` → `DISPATCHED` → `ON_SCENE` → `CLOSED`. `createdAt` ставит сервер.

```json
{
  "id": 1,
  "address": "Abay 10, кв. 25",
  "callerPhone": "+7 777 123 45 67",
  "description": "Горит проводка на кухне, сильный дым",
  "status": "DISPATCHED",
  "brigade": {
    "id": 1,
    "name": "Расчёт 2",
    "crewSize": 6,
    "station": { "id": 1, "name": "ПЧ-4", "address": "Толе би 101" }
  },
  "createdAt": "2026-10-30T12:00:00Z"
}
```

## API

Base URL: `http://localhost:8080`, формат — JSON.
Интерактивная документация (Swagger UI): `http://localhost:8080/swagger-ui.html`.

### Stations

| Метод  | URL                           | Тело                  | Ответ                                 |
|--------|-------------------------------|-----------------------|---------------------------------------|
| POST   | `/api/stations`               | `name`*, `address`*   | 201 + `Station` / 400                 |
| GET    | `/api/stations`               | —                     | 200 + `Station[]`                     |
| GET    | `/api/stations/{id}`          | —                     | 200 + `Station` / 404                 |
| PUT    | `/api/stations/{id}`          | `name`*, `address`*   | 200 + `Station` / 400 / 404           |
| DELETE | `/api/stations/{id}`          | —                     | 204 / 404 / 409 (в части есть бригады) |
| GET    | `/api/stations/{id}/brigades` | —                     | 200 + `Brigade[]` / 404               |
| POST   | `/api/stations/{id}/brigades` | `name`*, `crewSize`* (> 0) | 201 + `Brigade` / 400 / 404      |

### Brigades

| Метод  | URL                        | Тело                       | Ответ                                   |
|--------|----------------------------|----------------------------|-----------------------------------------|
| GET    | `/api/brigades/{id}`       | —                          | 200 + `Brigade` / 404                   |
| PUT    | `/api/brigades/{id}`       | `name`*, `crewSize`* (> 0) | 200 + `Brigade` / 400 / 404             |
| DELETE | `/api/brigades/{id}`       | —                          | 204 / 404 / 409 (у бригады есть вызовы) |
| GET    | `/api/brigades/{id}/calls` | —                          | 200 + `FireCall[]` / 404                |

### Calls

| Метод  | URL               | Параметры / тело                                                  | Ответ                        |
|--------|-------------------|-------------------------------------------------------------------|------------------------------|
| POST   | `/api/calls`      | `address`*, `callerPhone`, `description`                          | 201 + `FireCall` / 400       |
| GET    | `/api/calls`      | `?status=NEW\|DISPATCHED\|ON_SCENE\|CLOSED` (необязателен)        | 200 + `FireCall[]` / 400     |
| GET    | `/api/calls/{id}` | —                                                                 | 200 + `FireCall` / 404       |
| PUT    | `/api/calls/{id}` | `address`*, `callerPhone`, `description`, `status`, `brigadeId`   | 200 + `FireCall` / 400 / 404 |
| DELETE | `/api/calls/{id}` | —                                                                 | 204 / 404                    |

\* — обязательное поле. Новый вызов всегда получает статус `NEW`.
PUT — полная замена карточки; если `status` не передан — остаётся прежний,
`brigadeId: null` снимает бригаду, несуществующий `brigadeId` — 404.

### Ошибки

Все ошибки приходят в формате `application/problem+json`:

```json
{ "status": 400, "title": "Bad Request", "detail": "address must not be blank", "instance": "/api/calls" }
```

| Код | Когда                                                                  |
|-----|------------------------------------------------------------------------|
| 400 | не прошла валидация, битый JSON, неизвестный `status`                  |
| 404 | часть / бригада / вызов с таким id не найдены                          |
| 409 | удаление записи, на которую ссылаются другие (часть с бригадами и т.п.) |

### Пример сценария

```bash
H='Content-Type: application/json'
curl -X POST localhost:8080/api/stations -H "$H" -d '{"name":"ПЧ-4","address":"Толе би 100"}'
curl -X POST localhost:8080/api/stations/1/brigades -H "$H" -d '{"name":"Расчёт 2","crewSize":5}'
curl -X POST localhost:8080/api/calls -H "$H" \
  -d '{"address":"Abay 10, кв. 25","callerPhone":"+7 777 123 45 67","description":"Горит проводка"}'

# выслать бригаду
curl -X PUT localhost:8080/api/calls/1 -H "$H" \
  -d '{"address":"Abay 10, кв. 25","status":"DISPATCHED","brigadeId":1}'

curl localhost:8080/api/brigades/1/calls      # вызовы бригады
curl 'localhost:8080/api/calls?status=NEW'    # что ещё не разобрано
```

## Postman

`postman_collection.json` в корне репозитория — импортировать в Postman (Import → File).
21 запрос: все 16 эндпоинтов плюс примеры ошибок 400 / 404 / 409.
Переменная `baseUrl` = `http://localhost:8080`. Запускать по порядку сверху вниз (или Run collection):
запросы «Create …» сохраняют `stationId`, `brigadeId`, `callId`, последняя папка удаляет созданное.

## Данные сохраняются

```bash
docker compose down && docker compose up   # данные на месте
docker compose down -v                     # volume удалён, база чистая
```
