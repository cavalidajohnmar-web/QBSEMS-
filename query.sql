
-- Create QBSEMS database
CREATE DATABASE IF NOT EXISTS qbsems_db;

-- Select the database
USE qbsems_db;

-- Display available databases
SHOW DATABASES;


USE qbsems_db;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM(
        'Administrator',
        'Registrar Staff',
        'Nurse Staff',
        'MIS Staff'
    ) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. STUDENTS TABLE
CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(150) NOT NULL,
    course_program VARCHAR(100),
    student_type ENUM(
        'Freshman',
        'Old Student'
    ) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. OFFICES TABLE
CREATE TABLE IF NOT EXISTS offices (
    office_id INT AUTO_INCREMENT PRIMARY KEY,
    office_name VARCHAR(50) NOT NULL UNIQUE,
    queue_prefix VARCHAR(5) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

INSERT IGNORE INTO offices (office_name, queue_prefix)
VALUES
('Registrar', 'R'),
('Nurse', 'N'),
('MIS', 'M');

-- 4. QUEUE TICKETS TABLE
CREATE TABLE IF NOT EXISTS queue_tickets (
    ticket_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(20) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    office_id INT NOT NULL,
    queue_status ENUM(
        'Waiting',
        'Serving',
        'Completed',
        'Skipped',
        'Cancelled'
    ) DEFAULT 'Waiting',
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    called_at DATETIME NULL,
    completed_at DATETIME NULL,

    FOREIGN KEY (student_id)
        REFERENCES students(student_id),

    FOREIGN KEY (office_id)
        REFERENCES offices(office_id),

    INDEX idx_office_queue (
        office_id,
        queue_status,
        issued_at
    )
);

-- 5. MEDICAL REQUIREMENTS TABLE
CREATE TABLE IF NOT EXISTS medical_requirements (
    requirement_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL UNIQUE,
    physical_examination BOOLEAN DEFAULT FALSE,
    laboratory_results BOOLEAN DEFAULT FALSE,
    chest_xray BOOLEAN DEFAULT FALSE,
    other_documents BOOLEAN DEFAULT FALSE,
    screening_status ENUM(
        'Documents Under Review',
        'Requirements Complete',
        'Needs Additional Documents'
    ) DEFAULT 'Documents Under Review',
    student_notes TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (ticket_id)
        REFERENCES queue_tickets(ticket_id)
);

-- 6. QUEUE HISTORY TABLE
CREATE TABLE IF NOT EXISTS queue_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL,
    user_id INT NULL,
    action ENUM(
        'Issued',
        'Called',
        'Completed',
        'Skipped',
        'Recalled',
        'Transferred',
        'Cancelled'
    ) NOT NULL,
    action_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    remarks TEXT,

    FOREIGN KEY (ticket_id)
        REFERENCES queue_tickets(ticket_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);

-- 8. SYSTEM SETTINGS TABLE
CREATE TABLE IF NOT EXISTS system_settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO system_settings
(setting_key, setting_value)
VALUES
('reset_daily', 'true'),
('digit_padding', '3'),
('start_number', '1'),
('tts_volume', '100'),
('tts_speed', '0.9');

-- VERIFY ALL TABLES
SHOW TABLES;
