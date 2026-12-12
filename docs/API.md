# ServiHub API (initial implementation)

Base URL: `http://localhost:4000/api`. Protected requests use `Authorization: Bearer <JWT>`.

- `GET /health` — health check
- `POST /auth/register` — `{email,password,role,fullName}`; role is `customer` or `provider`
- `POST /auth/login` — `{email,password}`
- `GET /auth/me` — authenticated account
- `GET /categories` — active categories
- `GET /providers?location=Wolkite` — approved providers
- `GET /providers/:id` — approved provider details
- `POST /providers/application` — provider role; `{businessName,phone,location,categoryId,experienceYears,description?}`
- `GET /providers/me` — provider's own profile
- `GET /providers/me/bookings` — provider's bookings
- `POST /bookings` — customer role; `{providerId,categoryId,serviceTitle,scheduledAt,address,phone,notes?,priceEtb}`
- `GET /bookings/mine` — bookings belonging to signed-in customer/provider
- `PATCH /bookings/:id/status` — provider/admin; `{status}`
- `GET /admin/summary` — admin metrics
- `GET /admin/providers/pending` — pending applications
- `PATCH /admin/providers/:id/review` — `{status:"approved"|"rejected"}`
- `GET /admin/bookings` — recent bookings

Booking status transitions are enforced by the API. Customer cancellation endpoint, provider document upload, reviews, push notifications, schedules, and payments are not yet implemented in this first backend delivery.
