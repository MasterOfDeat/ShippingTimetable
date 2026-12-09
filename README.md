
# ShippingTimetable

Сервис поиска расписаний морских перевозчиков с фильтрацией рейсов, историей данных и просмотром маршрутов.

## Функциональность

- Поиск расписаний по портам отправления и прибытия.
- Автодополнение при выборе портов.
- Фильтрация по датам отправления и прибытия.
- Фильтрация по перевозчикам, пересадкам и продолжительности перевозки.
- Сортировка и пагинация результатов поиска.
- Просмотр подробной информации о рейсе.
- Отображение информации об актуальности расписаний.
- Получение истории изменений рейсов через API.

## Технологии

- Frontend: Next.js, React, TypeScript, CSS Modules.
- Backend: NestJS, TypeScript.
- Database: PostgreSQL 18.
- Infrastructure: Docker, Docker Compose.
- Version control: Git, GitHub.

## Структура проекта

```text
ShippingTimetable/
├── database/
│   ├── init.sh
│   ├── schedules.dump
│   └── views.sql
├── docs/
│   ├── API_CONTRACT.md
│   └── examples_clean.json
├── schedule-backend/
├── schedule-frontend/
├── .env.example
├── .gitattributes
├── .gitignore
├── compose.yaml
└── README.md
```

Файл schedules.dump не входит в репозиторий и предоставляется отдельно.

## Запуск через Docker Compose

### Требования

- Git.
- Docker.
- Docker Compose.

Для Windows рекомендуется Docker Desktop с использованием WSL 2.

### 1. Подготовка проекта

Клонируйте репозиторий и перейдите в папку ShippingTimetable.

### 2. Подготовка базы данных

Получите дамп PostgreSQL у команды, ответственной за сбор расписаний.

Поместите файл в папку database:

```text
database/schedules.dump
```

При первом запуске дамп автоматически восстанавливается с помощью скрипта database/init.sh.

### 3. Настройка переменных окружения

Создайте файл .env на основе .env.example:

```bash
cp .env.example .env
```

Пример конфигурации:

```env
DB_USER=shipping
DB_PASSWORD=change_me
DB_NAME=schedules
```

При необходимости измените пароль перед первым запуском.

### 4. Запуск приложения

В корневой папке проекта выполните:

```bash
docker compose up -d --build
```

Docker Compose автоматически запустит три сервиса:

- db — PostgreSQL;
- backend — NestJS API;
- frontend — Next.js.

### 5. Проверка состояния сервисов

```bash
docker compose ps
```

### 6. Доступ к приложению

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

PostgreSQL доступен внутри сети Docker.

## API

Основные endpoints:

| Метод | Endpoint | Назначение |
| --- | --- | --- |
| GET | /api/ports | Поиск портов |
| GET | /api/sailings | Поиск расписаний |
| GET | /api/sailings/:id | Информация о рейсе |
| GET | /api/sailings/:id/history | История изменений рейса |
| GET | /api/fetch-status | Статус обновления расписаний |

Подробное описание API находится в документе [API_CONTRACT.md](docs/API_CONTRACT.md).

Пример запроса:

```text
http://localhost:3001/api/sailings?origin=CNSHA&destination=NLRTM
```

## Управление контейнерами

Просмотр логов:

```bash
docker compose logs -f
```

Остановка проекта:

```bash
docker compose down
```

Повторный запуск:

```bash
docker compose up -d
```

Пересборка после изменения исходного кода:

```bash
docker compose up -d --build
```

## Хранение данных

Для PostgreSQL используется постоянное хранилище postgres_data.

Данные сохраняются при остановке и повторном создании контейнеров.

Дамп восстанавливается только при первой инициализации пустой базы данных.

Команда docker compose down -v удаляет постоянное хранилище вместе с данными PostgreSQL. Используйте её только при необходимости полного сброса демонстрационной базы.

## Демонстрационное тестирование

Проверены:

- Сборка образов frontend и backend.
- Совместный запуск сервисов через Docker Compose.
- Автоматическое восстановление дампа PostgreSQL.
- Подключение backend к базе данных.
- Взаимодействие frontend с API.
- Поиск, фильтрация и сортировка расписаний.
- Просмотр подробной информации о рейсе.
- Сохранность данных после повторного создания контейнеров.

Количество записей в таблице sailings до и после повторного запуска составило 541.

Демонстрационный запуск выполнен на сохранённом дампе базы данных. Получение новых расписаний и их автоматическое сохранение требуют отдельной проверки совместно с модулем сбора данных.
