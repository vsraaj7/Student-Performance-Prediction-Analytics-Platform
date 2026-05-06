"""
EduPredict AI — Pydantic Schemas
Request/Response models for all API endpoints.
"""

from __future__ import annotations
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime
from pydantic import BaseModel, Field, EmailStr, validator


# ─────────────────────────────────────────────────────────────────────────────
#  AUTH
# ─────────────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email:    str
    password: str
    role:     Literal["student", "faculty", "hod", "admin"]

class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    role:         str
    user_id:      str
    name:         str
    expires_in:   int

class UserProfile(BaseModel):
    id:         str
    name:       str
    email:      str
    role:       str
    department: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime


# ─────────────────────────────────────────────────────────────────────────────
#  STUDENT INPUT → PREDICTION
# ─────────────────────────────────────────────────────────────────────────────
class StudentFeatureInput(BaseModel):
    """Raw academic features for ML prediction."""
    student_id:      Optional[str] = None
    department:      str           = Field(..., example="CSE")
    semester:        int           = Field(..., ge=1, le=8)
    gender:          str           = Field(..., example="Male")
    residence:       str           = Field("Urban", example="Urban")
    family_income:   str           = Field("Middle", example="Middle")
    attendance_pct:  float         = Field(..., ge=0, le=100)
    assignment_pct:  float         = Field(..., ge=0, le=100)
    internal_avg:    float         = Field(..., ge=0, le=100)
    lab_score:       float         = Field(75.0, ge=0, le=100)
    study_hours:     float         = Field(4.0, ge=0, le=16)
    participation:   int           = Field(5, ge=0, le=10)
    extracurricular: int           = Field(1, ge=0, le=5)
    backlogs:        int           = Field(0, ge=0)
    prev_cgpa:       Optional[float] = Field(None, ge=0, le=10)

class PredictionResponse(BaseModel):
    task:             str
    best_model_used:  str
    predicted_cgpa:   Optional[float]  = None
    predicted_grade:  Optional[str]    = None
    predicted_label:  Optional[str]    = None
    confidence:       float
    risk_level:       Optional[str]    = None
    recommendations:  List[str]        = []
    timestamp:        datetime         = Field(default_factory=datetime.utcnow)

class BulkPredictionRequest(BaseModel):
    students: List[StudentFeatureInput]

class BulkPredictionResponse(BaseModel):
    total:       int
    results:     List[PredictionResponse]
    at_risk_count: int
    avg_predicted_cgpa: float


# ─────────────────────────────────────────────────────────────────────────────
#  STUDENT PROFILE
# ─────────────────────────────────────────────────────────────────────────────
class SubjectScore(BaseModel):
    subject_code:  str
    subject_name:  str
    internal_mark: float
    assignment:    float
    lab:           Optional[float] = None
    grade:         str
    credits:       int

class StudentAcademicRecord(BaseModel):
    student_id:   str
    name:         str
    roll_number:  str
    department:   str
    semester:     int
    cgpa:         float
    attendance:   float
    subjects:     List[SubjectScore] = []
    rank_in_batch: Optional[int]     = None
    batch_size:   Optional[int]      = None

class StudentListItem(BaseModel):
    student_id:  str
    name:        str
    roll_number: str
    cgpa:        float
    attendance:  float
    risk_level:  str
    grade:       str


# ─────────────────────────────────────────────────────────────────────────────
#  ANALYTICS
# ─────────────────────────────────────────────────────────────────────────────
class DepartmentSummary(BaseModel):
    department:    str
    total_students:int
    avg_cgpa:      float
    pass_rate:     float
    at_risk_count: int
    top_student:   Optional[str] = None

class SemesterTrend(BaseModel):
    semester:  int
    avg_cgpa:  float
    pass_rate: float
    students:  int

class ModelMetrics(BaseModel):
    model_name: str
    task:       str
    metrics:    Dict[str, float]

class MLSystemStatus(BaseModel):
    status:       str
    tasks_trained: List[str]
    models:        List[ModelMetrics]
    total_students_in_training: int
    last_trained:  Optional[str] = None

class TrainingRequest(BaseModel):
    n_students:  int  = Field(3000, ge=100, le=50000)
    retrain_all: bool = True

class TrainingStatusResponse(BaseModel):
    job_id:   str
    status:   Literal["queued", "running", "completed", "failed"]
    progress: int
    message:  str
    result:   Optional[Dict] = None


# ─────────────────────────────────────────────────────────────────────────────
#  DASHBOARD RESPONSES
# ─────────────────────────────────────────────────────────────────────────────
class StudentDashboardData(BaseModel):
    profile:           StudentAcademicRecord
    prediction:        PredictionResponse
    cgpa_history:      List[Dict[str, Any]] = []
    subject_breakdown: List[SubjectScore]   = []
    alerts:            List[str]            = []
    peer_rank:         Optional[int]        = None
    recommendations:   List[str]            = []

class FacultyDashboardData(BaseModel):
    total_students:  int
    avg_cgpa:        float
    at_risk_students: List[StudentListItem] = []
    grade_distribution: Dict[str, int]     = {}
    attendance_overview: Dict[str, float]  = {}
    performance_trend:   List[Dict]        = []

class HODDashboardData(BaseModel):
    department:         str
    total_students:     int
    faculty_count:      int
    avg_cgpa:           float
    dept_rank:          int
    dept_stats:         List[DepartmentSummary] = []
    semester_trends:    List[SemesterTrend]     = []
    placement_rate:     float                   = 0.0

class AdminDashboardData(BaseModel):
    total_students:   int
    total_faculty:    int
    total_departments:int
    system_cgpa:      float
    ml_system:        MLSystemStatus
    dept_summaries:   List[DepartmentSummary] = []
    recent_predictions: int                   = 0
    accuracy_trend:   List[Dict]              = []
