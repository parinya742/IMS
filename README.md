# IMS

Laravel API backend + React (Vite + TypeScript + shadcn/ui) frontend, PostgreSQL, Redis, all wired up for Docker.

## Structure

```
backend/    Laravel 12 API (Sanctum auth, PostgreSQL, Redis cache/session/queue)
frontend/   React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui
docker/     Shared Dockerfiles/configs (PHP-FPM image, nginx config for the API)
```

## Quick start (Docker)

Requires Docker Desktop.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

- Frontend (Vite dev server): http://localhost:5174
- Backend API: http://localhost:8010
- Postgres: localhost:5433 (`ims` / `secret` / db `ims`)
- Redis: localhost:6380

> Ports were shifted off the 8000/5173/5432/6379 defaults because this
> machine already runs other local services on those ports (see the
> `postone-finance` project). Adjust `docker-compose.yml` and the `.env`
> files if your environment is different.

The `app` container's entrypoint (`docker/php/entrypoint.sh`) installs Composer
dependencies if `vendor/` is missing, generates `APP_KEY` if needed, waits for
Postgres, and runs migrations automatically on every start.

## Quick start (without Docker)

Requires PHP 8.3+, Composer, Node 22+, and a local PostgreSQL + Redis instance.

```bash
# Backend
cd backend
cp .env.example .env   # adjust DB_*/REDIS_* to point at your local services
composer install
php artisan key:generate
php artisan migrate
php artisan serve --port=8010   # http://localhost:8010

# Frontend (separate shell)
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5174
```

## Secondary database (`n8n_database`)

The app also connects to an external PostgreSQL database at `192.168.88.6`
(config name `n8n`, see `config/database.php`), used for read access to
existing business data (Shopee/Lazada/TikTok/WooCommerce sync tables, etc.).
It's a separate server, not something this Docker stack manages.

```php
DB::connection('n8n')->table('shopee_orders')->first();
```

Credentials live in `DB_N8N_*` env vars — set them in `backend/.env` for
local dev, or in the repo-root `.env` for `docker-compose.prod.yml`.

## Adding shadcn/ui components

```bash
cd frontend
npx shadcn@latest add <component>
```

## Production

`docker-compose.prod.yml` builds optimized images (Composer `--no-dev`, Vite
production build served by its own nginx) and expects a `.env` in the repo
root — see `.env.example` for the required variables.

```bash
cp .env.example .env   # fill in APP_KEY, DB_*, FRONTEND_URL, BACKEND_URL, etc.
docker compose -f docker-compose.prod.yml up --build -d
```

Generate `APP_KEY` once with `php artisan key:generate --show` (run locally
or inside a throwaway container) and paste it into the root `.env`.

## CI/CD

`.github/workflows/ci.yml` runs on every push/PR to `main`:

- **backend**: Composer install, migrate against a real Postgres service container, `php artisan test`
- **frontend**: `npm ci`, lint, `npm run build`
- **docker**: builds both production Docker images to catch Dockerfile breakage early
