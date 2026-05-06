"""
EduPredict AI — Database Models (SQLAlchemy)
"""

import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Float, Integer, Boolean, DateTime,
    ForeignKey, JSON, Text, Enum
)
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.dialects.postgresql import UUID

Base = declarative_base()


def gen_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"
    id         = Column(String, primary_key=True, default=gen_uuid)
    email      = Column(String, unique=True, nullable=False, index=True)
    hashed_pw  = Column(String, nullable=False)
    name       = Column(String, nullable=False)
    role       = Column(Enum("student","faculty","hod","admin", name="user_role"), nullable=False)
    department = Column(String, nullable=True)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Student(Base):
    __tablename__ = "students"
    id           = Column(String, primary_key=True, default=gen_uuid)
    user_id      = Column(String, ForeignKey("users.id"), nullable=True)
    roll_number  = Column(String, unique=True, nullable=False, index=True)
    name         = Column(String, nullable=False)
    department   = Column(String, nullable=False)
    semester     = Column(Integer, nullable=False)
    gender       = Column(String)
    residence    = Column(String)
    family_income= Column(String)
    current_cgpa = Column(Float, default=0.0)
    created_at   = Column(DateTime, default=datetime.utcnow)

    records = relationship("AcademicRecord", back_populates="student")
    predictions = relationship("PredictionLog", back_populates="student")


class AcademicRecord(Base):
    __tablename__ = "academic_records"
    id              = Column(String, primary_key=True, default=gen_uuid)
    student_id      = Column(String, ForeignKey("students.id"), nullable=False, index=True)
    semester        = Column(Integer, nullable=False)
    attendance_pct  = Column(Float)
    assignment_pct  = Column(Float)
    internal_avg    = Column(Float)
    lab_score       = Column(Float)
    study_hours     = Column(Float)
    participation   = Column(Integer)
    extracurricular = Column(Integer)
    backlogs        = Column(Integer, default=0)
    cgpa            = Column(Float)
    grade           = Column(String)
    at_risk         = Column(Boolean, default=False)
    subjects_json   = Column(JSON)
    academic_year   = Column(String)
    created_at      = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="records")


class PredictionLog(Base):
    __tablename__ = "prediction_logs"
    id              = Column(String, primary_key=True, default=gen_uuid)
    student_id      = Column(String, ForeignKey("students.id"), nullable=False, index=True)
    task            = Column(String, nullable=False)
    model_used      = Column(String)
    input_features  = Column(JSON)
    predicted_cgpa  = Column(Float, nullable=True)
    predicted_grade = Column(String, nullable=True)
    at_risk         = Column(Boolean, nullable=True)
    confidence      = Column(Float)
    actual_cgpa     = Column(Float, nullable=True)
    created_at      = Column(DateTime, default=datetime.utcnow, index=True)

    student = relationship("Student", back_populates="predictions")


class MLModelRegistry(Base):
    __tablename__ = "ml_model_registry"
    id            = Column(String, primary_key=True, default=gen_uuid)
    task          = Column(String, nullable=False)
    model_name    = Column(String, nullable=False)
    version       = Column(String, default="1.0.0")
    metrics       = Column(JSON)
    is_active     = Column(Boolean, default=True)
    model_path    = Column(String)
    trained_at    = Column(DateTime, default=datetime.utcnow)
    training_rows = Column(Integer)
