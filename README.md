# ServiHub full-stack workspace

This workspace keeps the supplied Expo app in the repository root and adds an Express/PostgreSQL API plus a separate React admin web app.

## What is included

- Existing Expo Router mobile application, with two confirmed TypeScript/JSX source fixes in `src/app/home.tsx` and `src/app/services.tsx`.
- `backend/`: Express + TypeScript REST API, JWT login/register, PostgreSQL access, catalog, provider applications, booking creation/status transitions, and admin review endpoints.
- `backend/sql/schema.sql` and `backend/sql/seed.sql`: PostgreSQL schema and initial Ethiopian service categories.
- `admin/`: Vite/React administrator interface for login, metrics, provider approval/rejection and booking list.
- `mobile/src/lib/api.ts`: typed fetch helper to connect mobile screens to the API. Existing screens still use their original local storage until each flow is migrated; this avoids silently changing existing behavior.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer
- Windows PowerShell

## 1. Database

Create a database named `servihub` in PostgreSQL, then from the project root:

```powershell
psql -U postgres -d servihub -f backend/sql/schema.sql
psql -U postgres -d servihub -f backend/sql/seed.sql
```

## 2. Backend

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env and set DATABASE_URL and a unique JWT_SECRET (32+ random characters)
npm install
npm run dev
```

API health check: `http://localhost:4000/api/health`.

Create an admin account by registering a normal account with role `customer`, then run this SQL using your own email:

```sql
UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';
```

Never expose the admin password or JWT secret. The API does not provide public admin registration.

## 3. Admin dashboard

Open another PowerShell window:

```powershell
cd admin
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`) and sign in with the admin account.

## 4. Mobile app

In the project root, create `.env` from `mobile/.env.example` and set `EXPO_PUBLIC_API_URL`:

- Android emulator: `http://10.0.2.2:4000/api`
- iOS simulator: `http://localhost:4000/api`
- Physical phone: `http://YOUR_PC_LAN_IP:4000/api` (phone and PC must share Wi-Fi; allow port 4000 through Windows Firewall)

Then:

```powershell
npm install
npx expo start
```

The new API helper is at `mobile/src/lib/api.ts`. The current screens have not all been switched from AsyncStorage to API calls yet; do not treat this as a completed cloud migration. Keep the original storage keys until a tested migration is implemented.

## 5. TypeScript check

From the mobile project root:

```powershell
npx tsc --noEmit
```

Backend and admin install/build commands are listed in their package files. Run `npm install` in each folder before building.

## Current limitations — do not deploy as production yet

This is a first integration package, not a certified production release. The mobile app still needs its login, registration, booking, provider verification and provider dashboard screens migrated to API-backed state. Provider document storage/upload, customer cancellation, reviews, notification delivery, availability scheduling, payment processing, account recovery, audit logging and full automated tests are outstanding. Provider verification in the existing mobile screen is a demo interaction, not legal identity verification. Add a private object-storage provider and a reviewed document workflow before collecting identity documents. Configure HTTPS, backups, production CORS, secrets and monitoring before deployment.

## Test audit from supplied ZIP

No automated test/spec files were present in the uploaded archive, so the previously mentioned six passing booking tests could not be located or rerun. The mobile TypeScript check (`npx tsc --noEmit`) passed after the source fixes. The lint command could not complete because ESLint configuration/dependencies were missing and network access was unavailable in the inspection environment. Backend/admin dependencies were not installed or runtime-tested here; run their install/build commands on your development PC before relying on them.
