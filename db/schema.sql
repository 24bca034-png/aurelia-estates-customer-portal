-- Aurelia Estates Customer Account Portal — MySQL / MariaDB Schema (XAMPP compatible)

CREATE DATABASE IF NOT EXISTS aurelia_estates
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aurelia_estates;

CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(32) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  phone VARCHAR(50) NOT NULL,
  address VARCHAR(255) NOT NULL,
  member_since DATE NOT NULL,
  account_tier VARCHAR(64) NOT NULL DEFAULT 'Premier Client',
  avatar_url VARCHAR(500) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id VARCHAR(32) PRIMARY KEY,
  customer_id VARCHAR(32) NOT NULL,
  property_name VARCHAR(200) NOT NULL,
  location VARCHAR(150) NOT NULL,
  image VARCHAR(500) NOT NULL,
  booking_date DATE NOT NULL,
  price INT NOT NULL,
  status ENUM('Confirmed', 'Pending', 'Cancelled') NOT NULL,
  property_type VARCHAR(100) NOT NULL,
  bedrooms INT NOT NULL,
  bathrooms DECIMAL(3,1) NOT NULL,
  area_sq_ft INT NOT NULL,
  agent_name VARCHAR(150) NOT NULL,
  agent_phone VARCHAR(50) NOT NULL,
  payment_plan VARCHAR(150) NOT NULL,
  notes TEXT,
  INDEX idx_bookings_customer (customer_id),
  CONSTRAINT fk_bookings_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoices (
  id VARCHAR(32) PRIMARY KEY,
  customer_id VARCHAR(32) NOT NULL,
  invoice_number VARCHAR(64) NOT NULL UNIQUE,
  booking_id VARCHAR(32) NOT NULL,
  property_name VARCHAR(200) NOT NULL,
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  amount INT NOT NULL,
  status ENUM('Paid', 'Pending', 'Refunded') NOT NULL,
  description VARCHAR(255),
  INDEX idx_invoices_customer (customer_id),
  CONSTRAINT fk_invoices_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_invoices_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(32) PRIMARY KEY,
  customer_id VARCHAR(32) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  created_at DATE NOT NULL,
  status ENUM('Open', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Open',
  INDEX idx_tickets_customer (customer_id),
  CONSTRAINT fk_tickets_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS revoked_tokens (
  jti VARCHAR(64) PRIMARY KEY,
  expires_at DATETIME NOT NULL,
  INDEX idx_revoked_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_rate_limits (
  ip VARCHAR(64) PRIMARY KEY,
  attempt_count INT NOT NULL DEFAULT 1,
  reset_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
