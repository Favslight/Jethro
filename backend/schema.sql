-- Enable UUID extension (built-in in PostgreSQL 13+, but good for documentation/compat)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admins
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Appointment Categories
CREATE TABLE appointment_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    duration_minutes INTEGER DEFAULT 30,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Appointments
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id VARCHAR(20) UNIQUE NOT NULL, -- Format: JMD-XXXX-XXXX (Secure, non-incremental alphanumeric)
    visitor_name VARCHAR(255) NOT NULL,
    visitor_email VARCHAR(255) NOT NULL,
    visitor_phone VARCHAR(50) NOT NULL,
    visitor_organization VARCHAR(255),
    category_id INTEGER REFERENCES appointment_categories(id) ON DELETE SET NULL,
    preferred_date DATE NOT NULL,
    preferred_time_slot VARCHAR(50) NOT NULL, -- e.g. "09:00 - 09:30"
    message TEXT,
    status VARCHAR(50) DEFAULT 'PENDING' NOT NULL, -- PENDING, APPROVED, REJECTED, RESCHEDULED, CANCELLED, COMPLETED, MISSED
    rejection_reason TEXT,
    approved_date DATE,
    approved_time_slot VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Blocked Dates (Admin settings)
CREATE TABLE blocked_dates (
    id SERIAL PRIMARY KEY,
    blocked_date DATE UNIQUE NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Blocked Time Slots (Admin settings for specific dates)
CREATE TABLE blocked_time_slots (
    id SERIAL PRIMARY KEY,
    blocked_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(blocked_date, time_slot)
);

-- 6. Appointment OTPs (Short-lived, rate-limited tracking)
CREATE TABLE appointment_otps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id VARCHAR(20) NOT NULL,
    otp_code VARCHAR(255) NOT NULL, -- Stores the hashed 6-digit verification code
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Email Logs (Audit trail for outgoing messages)
CREATE TABLE email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient VARCHAR(255) NOT NULL,
    email_type VARCHAR(100) NOT NULL, -- booking_received, approved, rejected, rescheduled, otp
    status VARCHAR(50) NOT NULL, -- SENT, FAILED
    resend_id VARCHAR(255),
    error_message TEXT,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Audit Logs (Admin activity logs)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES admins(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- LOGIN, LOGOUT, APPROVE, REJECT, RESCHEDULE, BLOCK_DATE, BLOCK_SLOT, etc.
    details JSONB,
    ip_address VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Social Links (Public profile links managed by admin)
CREATE TABLE social_links (
    platform VARCHAR(30) PRIMARY KEY,
    url TEXT NOT NULL DEFAULT '',
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO social_links (platform, url, is_active)
VALUES
    ('facebook', '', TRUE),
    ('instagram', '', TRUE),
    ('x', '', TRUE),
    ('tiktok', '', TRUE)
ON CONFLICT (platform) DO NOTHING;

-- Indexes for fast queries
CREATE INDEX idx_appointments_booking_id ON appointments(booking_id);
CREATE INDEX idx_appointments_visitor_email ON appointments(visitor_email);
CREATE INDEX idx_appointments_preferred_date ON appointments(preferred_date);
CREATE INDEX idx_appointment_otps_booking_id ON appointment_otps(booking_id);
CREATE INDEX idx_blocked_time_slots_date ON blocked_time_slots(blocked_date);
