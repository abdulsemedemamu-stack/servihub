-- Apply after the original schema.sql. This migration is idempotent.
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
