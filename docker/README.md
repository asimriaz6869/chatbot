# Docker setup for LoCoNet Admin Console

## Services

| Service    | Container          | Host URL                    |
|------------|--------------------|-----------------------------|
| Frontend   | `loconet-frontend` | http://localhost:8080       |
| Backend    | `loconet-backend`  | http://localhost:8000/api/v1 |
| MongoDB    | `loconet-mongo`    | localhost:27017             |

## Quick start

From the **project root** (`chat-admin-console-main/`):

```bash
# Optional: customize ports / keys
cp docker/env.example .env

# Build and start everything
docker compose up --build
```

Open http://localhost:8080

### Demo login

- Email: `admin@gmail.com`
- Password: `admin123`

## How networking works

```
Browser
  ├── http://localhost:8080  → frontend container (nginx / React build)
  └── http://localhost:8000  → backend container (Laravel)
         └── mongodb://mongo:27017 → mongo container
```

Important:

- The **browser** talks to the API at `http://localhost:8000` (set as `VITE_API_BASE_URL` at frontend **build** time).
- The **backend** talks to Mongo using the Docker hostname `mongo` (`MONGODB_URI=mongodb://mongo:27017`).

## Useful commands

```bash
# Start in background
docker compose up --build -d

# Logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mongo

# Stop
docker compose down

# Stop and wipe Mongo + storage volumes
docker compose down -v

# Re-seed (inside backend container)
docker compose exec backend php artisan db:seed --force

# Shell into backend
docker compose exec backend sh
```

## Folder layout

```
docker/
├── backend/
│   ├── Dockerfile
│   └── entrypoint.sh      # wait for Mongo, seed, start Laravel
├── frontend/
│   ├── Dockerfile         # Vite build + nginx
│   └── nginx.conf         # SPA routing
├── env.example
└── README.md
docker-compose.yml         # at project root
```

## Rebuild frontend after API URL change

If you change `VITE_API_BASE_URL` in `.env`, rebuild the frontend image:

```bash
docker compose up --build -d frontend
```

## Requirements

- Docker Desktop (Windows/Mac) or Docker Engine + Compose v2
- Ports `8080`, `8000`, and `27017` free on the host
