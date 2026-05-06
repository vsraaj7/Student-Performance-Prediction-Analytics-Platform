-- EduPredict AI — PostgreSQL Init Script

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users
CREATE TABLE IF NOT EXISTS users (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email       VARCHAR(255) UNIQUE NOT NULL,
    hashed_pw   TEXT NOT NULL,
    name        VARCHAR(255) NOT NULL,
    role        VARCHAR(20) NOT NULL CHECK (role IN ('student','faculty','hod','admin')),
    department  VARCHAR(100),
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

-- Students
CREATE TABLE IF NOT EXISTS students (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID REFERENCES users(id),
    roll_number   VARCHAR(20) UNIQUE NOT NULL,
    name          VARCHAR(255) NOT NULL,
    department    VARCHAR(100) NOT NULL,
    semester      INTEGER NOT NULL,
    gender        VARCHAR(20),
    residence     VARCHAR(50),
    family_income VARCHAR(30),
    current_cgpa  FLOAT DEFAULT 0.0,
    created_at    TIMESTAMP DEFAULT NOW()
);

-- Academic Records
CREATE TABLE IF NOT EXISTS academic_records (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id      UUID NOT NULL REFERENCES students(id),
    semester        INTEGER NOT NULL,
    attendance_pct  FLOAT,
    assignment_pct  FLOAT,
    internal_avg    FLOAT,
    lab_score       FLOAT,
    study_hours     FLOAT,
    participation   INTEGER,
    extracurricular INTEGER,
    backlogs        INTEGER DEFAULT 0,
    cgpa            FLOAT,
    grade           VARCHAR(5),
    at_risk         BOOLEAN DEFAULT FALSE,
    subjects_json   JSONB,
    academic_year   VARCHAR(10),
    created_at      TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_records_student ON academic_records(student_id);
CREATE INDEX idx_records_semester ON academic_records(semester);

-- Prediction Logs
CREATE TABLE IF NOT EXISTS prediction_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id      UUID NOT NULL REFERENCES students(id),
    task            VARCHAR(20) NOT NULL,
    model_used      VARCHAR(100),
    input_features  JSONB,
    predicted_cgpa  FLOAT,
    predicted_grade VARCHAR(5),
    at_risk         BOOLEAN,
    confidence      FLOAT,
    actual_cgpa     FLOAT,
    created_at      TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_preds_student  ON prediction_logs(student_id);
CREATE INDEX idx_preds_created  ON prediction_logs(created_at);

-- ML Model Registry
CREATE TABLE IF NOT EXISTS ml_model_registry (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task          VARCHAR(30) NOT NULL,
    model_name    VARCHAR(100) NOT NULL,
    version       VARCHAR(20) DEFAULT '1.0.0',
    metrics       JSONB,
    is_active     BOOLEAN DEFAULT TRUE,
    model_path    TEXT,
    trained_at    TIMESTAMP DEFAULT NOW(),
    training_rows INTEGER
);

-- Seed demo users
INSERT INTO users (email, hashed_pw, name, role, department) VALUES
  ('student@edu.in','$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/pWGQv8u.wqvNmhcry','Rajan Subramaniam','student','CSE'),
  ('faculty@edu.in','$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/pWGQv8u.wqvNmhcry','Dr. Priya Venkatesh','faculty','CSE'),
  ('hod@edu.in',    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/pWGQv8u.wqvNmhcry','Prof. K. Annamalai','hod','CSE'),
  ('admin@edu.in',  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/pWGQv8u.wqvNmhcry','Dr. R. Selvakumar','admin',NULL)
ON CONFLICT (email) DO NOTHING;
