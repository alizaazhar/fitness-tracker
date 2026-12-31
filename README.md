# Fitness Tracker (MERN)

```
Fitness-Tracker/
  frontend/   React + Vite
  backend/    Express + MongoDB (database: fitness_tracker)
```

## Run (Windows/Mac/Linux)
1. MongoDB Compass / MongoDB service running on mongodb://127.0.0.1:27017
2. In this folder:
```
npm install            (installs concurrently)
npm run setup          (installs frontend + backend)
npm run dev            (starts backend :5000 and frontend :5173 together)
```
Or in two terminals: `npm run backend` and `npm run frontend`.

Open http://localhost:5173

## MongoDB collections (database: fitness_tracker)
users, workouts, meals, progresses, reminders, notifications, tickets, follows, contactmessages

## Admin
Created automatically on first backend start from `backend/.env`:
- Email: admin@gmail.com   Password: Admin@12345
Change ADMIN_* in `backend/.env` BEFORE first start, or reset later:
`cd backend && npm run set-admin -- admin@gmail.com NewPass@123`

## Auth
- Passwords hashed with bcrypt, session = JWT in httpOnly cookie
- Roles: user / admin. /api/admin/* is admin only; /admin page is admin only
- Blocked users cannot log in

## Browser-only demo (no backend)
Create `frontend/.env` with `VITE_USE_MOCK=true`
