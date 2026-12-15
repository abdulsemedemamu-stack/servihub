CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email varchar(254) NOT NULL UNIQUE, password_hash text NOT NULL,
 role varchar(20) NOT NULL CHECK(role IN ('customer','provider','admin')), full_name varchar(120) NOT NULL,
 phone varchar(25), active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS service_categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name varchar(100) NOT NULL UNIQUE, description text,
 starting_price_etb numeric(12,2) NOT NULL DEFAULT 0 CHECK(starting_price_etb>=0), active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS provider_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 business_name varchar(140) NOT NULL, phone varchar(25) NOT NULL, location varchar(180) NOT NULL,
 category_id uuid NOT NULL REFERENCES service_categories(id), experience_years int NOT NULL DEFAULT 0 CHECK(experience_years BETWEEN 0 AND 80),
 description text, approval_status varchar(20) NOT NULL DEFAULT 'pending' CHECK(approval_status IN ('pending','approved','rejected','suspended')),
 average_rating numeric(3,2) NOT NULL DEFAULT 0, review_count int NOT NULL DEFAULT 0,
 reviewed_at timestamptz, reviewed_by uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS provider_verifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_id uuid NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
 document_type varchar(50) NOT NULL, storage_key text NOT NULL, status varchar(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 submitted_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz, reviewed_by uuid REFERENCES users(id), rejection_reason text
);
CREATE TABLE IF NOT EXISTS provider_services (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_id uuid NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
 category_id uuid NOT NULL REFERENCES service_categories(id), title varchar(140) NOT NULL, description text,
 price_etb numeric(12,2) NOT NULL CHECK(price_etb>=0), active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(provider_id,title)
);
CREATE TABLE IF NOT EXISTS bookings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES users(id), provider_id uuid NOT NULL REFERENCES provider_profiles(id),
 category_id uuid NOT NULL REFERENCES service_categories(id), service_title varchar(140) NOT NULL, scheduled_at timestamptz NOT NULL,
 address varchar(300) NOT NULL, phone varchar(25) NOT NULL, notes text, price_etb numeric(12,2) NOT NULL CHECK(price_etb>=0),
 status varchar(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','in_progress','completed','cancelled','rejected')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS booking_status_history (
 id bigserial PRIMARY KEY, booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
 changed_by uuid NOT NULL REFERENCES users(id), status varchar(20) NOT NULL, changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
 customer_id uuid NOT NULL REFERENCES users(id), provider_id uuid NOT NULL REFERENCES provider_profiles(id), rating int NOT NULL CHECK(rating BETWEEN 1 AND 5), comment text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 title varchar(160) NOT NULL, body text NOT NULL, read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_created ON bookings(customer_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_provider_status ON bookings(provider_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_provider_approval ON provider_profiles(approval_status,created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_verifications_provider ON provider_verifications(provider_id,status);


-- Additive release migrations. Safe to run repeatedly on an existing database.
ALTER TABLE provider_services ADD COLUMN IF NOT EXISTS estimated_minutes integer CHECK (estimated_minutes IS NULL OR estimated_minutes BETWEEN 5 AND 1440);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS service_id uuid REFERENCES provider_services(id) ON DELETE SET NULL;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method varchar(20) NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash','online'));
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status varchar(20) NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','pending','paid','failed','refunded'));
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS paid_at timestamptz;

CREATE TABLE IF NOT EXISTS provider_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
  weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_time > start_time),
  UNIQUE(provider_id, weekday)
);

CREATE INDEX IF NOT EXISTS idx_provider_services_active ON provider_services(provider_id, active);
CREATE INDEX IF NOT EXISTS idx_reviews_provider_created ON reviews(provider_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_availability_provider_weekday ON provider_availability(provider_id, weekday);
