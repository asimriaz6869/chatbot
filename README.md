# Chat Admin Console

```
chat-admin-console-main/
├── backend/                          # Laravel API + MongoDB + Sanctum
└── lovable_UI/                       # React admin console (Lovable)
```

## Auth API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/login` | No | Sign in, returns Bearer token |
| GET | `/api/v1/auth/me` | Bearer | Current admin user |
| POST | `/api/v1/auth/logout` | Bearer | Revoke current token |
| POST | `/api/v1/auth/logout-all` | Bearer | Revoke all tokens |

### Demo credentials

- Email: `admin@gmail.com`
- Password: `admin123`

### Stack

- Backend: Laravel 13 + Sanctum + MongoDB (`loconet_admin`)
- Frontend: Vite React (`lovable_UI`)

### Run locally

```bash
# Backend (MongoDB must be running on localhost:27017)
cd backend
php artisan db:seed
php artisan serve

# Frontend
cd lovable_UI
npm run dev
```

Frontend env (`lovable_UI/.env`):

```
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```
