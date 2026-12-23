-- Hệ thống đăng ký tình nguyện viên sự kiện
-- MySQL 8. Chạy: mysql -u root -p < database/schema.sql
-- Mã BR ở chú thích là quy tắc nghiệp vụ trong báo cáo (Chương 2).

SET NAMES utf8mb4;
DROP DATABASE IF EXISTS volunteer_db;
CREATE DATABASE volunteer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE volunteer_db;

CREATE TABLE users (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  student_code   VARCHAR(20)  NULL,
  email          VARCHAR(120) NOT NULL UNIQUE,
  password_hash  VARCHAR(100) NOT NULL,
  role           ENUM('student','organizer','admin') NOT NULL DEFAULT 'student',
  no_show_count  INT NOT NULL DEFAULT 0,          -- BR05: số lần vắng không báo
  locked_until   DATETIME NULL,                   -- BR05: bị khóa đăng ký đến thời điểm này
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  organizer_id  INT NOT NULL,
  name          VARCHAR(150) NOT NULL,
  location      VARCHAR(150) NOT NULL,
  description   TEXT NULL,
  start_at      DATETIME NOT NULL,
  end_at        DATETIME NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES users(id),
  CONSTRAINT chk_events_time CHECK (end_at > start_at)
);

CREATE TABLE shifts (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  event_id  INT NOT NULL,
  name      VARCHAR(100) NOT NULL,
  start_at  DATETIME NOT NULL,
  end_at    DATETIME NOT NULL,
  capacity  INT NOT NULL,                         -- BR01: số chỗ tối đa
  CONSTRAINT fk_shifts_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT chk_shifts_time CHECK (end_at > start_at),
  CONSTRAINT chk_shifts_capacity CHECK (capacity > 0)
);

CREATE TABLE registrations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  shift_id      INT NOT NULL,
  user_id       INT NOT NULL,
  status        ENUM('registered','cancelled','absent','completed') NOT NULL DEFAULT 'registered',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_at  DATETIME NULL,                    -- BR03
  CONSTRAINT uq_registration UNIQUE (shift_id, user_id),
  CONSTRAINT fk_reg_shift FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE,
  CONSTRAINT fk_reg_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE attendance (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  registration_id  INT NOT NULL UNIQUE,
  check_in_at      DATETIME NOT NULL,             -- BR04
  check_out_at     DATETIME NULL,
  hours            DECIMAL(5,2) NULL,             -- BR06: chỉ có khi đủ vào và ra
  CONSTRAINT fk_att_reg FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);

CREATE TABLE qr_tokens (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  shift_id  INT NOT NULL,
  type      ENUM('in','out') NOT NULL,
  token     CHAR(32) NOT NULL UNIQUE,
  CONSTRAINT uq_qr UNIQUE (shift_id, type),
  CONSTRAINT fk_qr_shift FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE
);
