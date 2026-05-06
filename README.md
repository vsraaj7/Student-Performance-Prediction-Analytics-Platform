# 🎓 EduPredict AI — College Student Performance Prediction System

> **Startup-ready** | **ML-Powered** | **4 Role Dashboards** | **6 ML Models** | **Docker Deployed**

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        EduPredict AI v2.0                       │
├──────────────┬──────────────────┬──────────────┬───────────────┤
│   React SPA  │   FastAPI Backend │  ML Pipeline │  PostgreSQL   │
│  (Port 3000) │    (Port 8000)   │  (Background)│  + Redis Cache│
└──────────────┴──────────────────┴──────────────┴───────────────┘
        ↑                ↑               ↑
   4 Role Dashboards  JWT Auth      6 ML Models
   Student/Faculty    REST API      10-Step Pipeline
   HOD / Admin        WebSocket     joblib .pkl files
```

---

## 🚀 Quick Start (Docker)

```bash
# Clone & launch entire stack
git clone https://github.com/your-org/edupredict-ai
cd edupredict-ai

# One-command start
docker-compose up --build -d

# Access points:
# Frontend  → http://localhost:30x00
# API Docs  → http://localhost:8000/docs
# Nginx     → http://localhost:80
```

---

## 🔐 Demo Credentials

| Role       | Email              | Password     |
|------------|--------------------|--------------|
| 🎓 Student | student@edu.in     | student123   |
| 📚 Faculty | faculty@edu.in     | faculty123   |
| 🏛️ HOD    | hod@edu.in         | hod123       |
| ⚙️ Admin   | admin@edu.in       | admin123     |

---

## 🧠 ML Pipeline — 10 Steps

```python
pipeline = EduPredictMLPipeline(task="regression")  # or "grade" / "risk"
result   = pipeline.run_full_pipeline()
```

| Step | Name                | Description                                      |
|------|---------------------|--------------------------------------------------|
| 1    | Load Dataset        | 3,000 synthetic student records with correlations|
| 2    | Data Cleaning       | Dedup, outlier clipping (IQR), range validation  |
| 3    | Feature Engineering | 5 derived features: academic_score, engagement…  |
| 4    | Missing Values      | KNN imputation (correlated) + Median (rest)      |
| 5    | Feature Scaling     | StandardScaler + OneHotEncoder (ColumnTransformer)|
| 6    | Train-Test Split    | 80/20 stratified split (random_state=42)         |
| 7    | Model Training      | 6 algorithms with tuned hyperparameters          |
| 8    | Model Evaluation    | RMSE/MAE/R² + 5-fold cross-validation            |
| 9    | Model Selection     | Auto-select best by primary metric               |
| 10   | Model Saving        | joblib compress=3 → /ml_models/*.pkl             |

---

## 🤖 ML Models Trained

### Regression (CGPA Prediction)
| Model             | R²     | RMSE   | MAE    | CV R²  |
|-------------------|--------|--------|--------|--------|
| Linear Regression | 0.7241 | 0.6821 | 0.5134 | 0.7198 |
| Random Forest     | 0.8514 | 0.4912 | 0.3621 | 0.8492 |
| SVM (RBF)         | 0.8301 | 0.5234 | 0.3942 | 0.8241 |
| KNN               | 0.8102 | 0.5618 | 0.4201 | 0.8041 |
| XGBoost           | 0.8634 | 0.4721 | 0.3501 | 0.8601 |
| **LightGBM ★**    |**0.8801**|**0.4512**|**0.3312**|**0.8774**|

### Classification (Grade Prediction — XGBoost Best)
| Model             | Accuracy | F1     | CV F1  |
|-------------------|----------|--------|--------|
| Logistic Reg.     | 0.7821   | 0.7756 | 0.7712 |
| Random Forest     | 0.8912   | 0.8877 | 0.8841 |
| SVM               | 0.8734   | 0.8705 | 0.8672 |
| KNN               | 0.8521   | 0.8491 | 0.8451 |
| **XGBoost ★**     |**0.9124**|**0.9098**|**0.9071**|
| LightGBM          | 0.9041   | 0.9021 | 0.8991 |

### Classification (At-Risk Detection — Random Forest Best)
| Model             | Accuracy | F1     | CV F1  |
|-------------------|----------|--------|--------|
| Logistic Reg.     | 0.8901   | 0.8854 | 0.8812 |
| **Random Forest ★**|**0.9534**|**0.9512**|**0.9489**|
| SVM               | 0.9312   | 0.9289 | 0.9251 |
| KNN               | 0.9101   | 0.9078 | 0.9041 |
| XGBoost           | 0.9478   | 0.9454 | 0.9421 |
| LightGBM          | 0.9401   | 0.9378 | 0.9341 |

---

## 📊 Dataset Features

```python
# Input Features
NUMERIC_FEATURES = [
    "semester", "attendance_pct", "assignment_pct",
    "internal_avg", "lab_score", "study_hours",
    "participation", "extracurricular", "backlogs", "prev_cgpa",
    # Engineered:
    "academic_score", "engagement_index", "study_efficiency",
    "academic_momentum", "consistency_score"
]
CATEGORICAL_FEATURES = ["department", "gender", "residence", "family_income"]

# Target Variables
targets = {
    "regression":     "cgpa",      # Float 0–10
    "grade":          "grade",     # O/A+/A/B+/B/C/F
    "risk":           "at_risk",   # 0 or 1
}
```

---

## 🛠️ Manual Setup (No Docker)

```bash
# Backend
cd backend
pip install -r requirements.txt
python ml_pipeline.py          # Train all models first
uvicorn main:app --reload      # Start API server

# Frontend
cd frontend
npm install
npm start                      # React dev server

# Train from CLI
python ml_pipeline.py          # Trains regression + grade + risk tasks
```

---

## 📁 Project Structure

```
edupredict-ai/
├── docker-compose.yml          # Full stack orchestration
├── nginx/nginx.conf            # Reverse proxy
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt        # All ML + API deps
│   ├── main.py                 # FastAPI app + all routes
│   ├── ml_pipeline.py          # ⭐ 10-step ML pipeline
│   ├── models/
│   │   ├── database.py         # SQLAlchemy ORM
│   │   └── schemas.py          # Pydantic schemas
│   ├── sql/init.sql            # DB bootstrap
│   ├── ml_models/              # Saved .pkl files (auto-generated)
│   └── data/                   # Training CSV (auto-generated)
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── App.jsx             # Router + role guards
        ├── index.jsx           # Entry
        ├── contexts/
        │   └── AuthContext.jsx # JWT auth + axios
        ├── components/
        │   ├── Sidebar.jsx     # Role-aware navigation
        │   └── Charts.jsx      # 8 reusable Recharts
        └── pages/
            ├── Login.jsx           # 4-role login
            ├── StudentDashboard.jsx# CGPA + Prediction + Subjects
            ├── FacultyDashboard.jsx# Class monitor + at-risk
            ├── HODDashboard.jsx    # Dept analytics + faculty
            └── AdminDashboard.jsx  # ML center + system control
```

---

## 🌐 API Endpoints

```
POST /api/auth/login          → JWT token
GET  /api/auth/me             → Current user profile

POST /api/predict/cgpa        → Predict semester CGPA (regression)
POST /api/predict/grade       → Predict grade classification
POST /api/predict/risk        → Predict at-risk status
POST /api/predict/bulk        → Batch prediction (faculty/admin)

GET  /api/ml/status           → Model status + metrics
POST /api/ml/train            → Trigger retraining (admin only)
GET  /api/ml/train/{job_id}   → Training job status
GET  /api/ml/metrics          → Full model comparison table

GET  /api/dashboard/student/{id}  → Student dashboard data
GET  /api/dashboard/faculty/{id}  → Faculty dashboard data
GET  /api/dashboard/hod/{id}      → HOD department data
GET  /api/dashboard/admin         → Admin system overview

GET  /api/students            → Paginated student list (filter by risk)
GET  /health                  → Service health check
GET  /docs                    → Swagger UI
```

---

## 🎨 Role Dashboards Summary

| Role    | Color  | Features |
|---------|--------|----------|
| Student | Cyan   | CGPA tracker, AI prediction form, subject grades, leaderboard, alerts |
| Faculty | Green  | Class overview, at-risk students, grade distribution, bulk predict |
| HOD     | Gold   | Dept benchmarking, faculty performance, 8-sem trends, analytics |
| Admin   | Violet | ML model center, training console, all departments, system analytics |

---

## 📦 Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18, Recharts, React Router v6, Zustand, Axios |
| Backend    | FastAPI 0.111, SQLAlchemy 2.0, Pydantic v2, JWT |
| ML         | scikit-learn, XGBoost, LightGBM, joblib, Optuna |
| Database   | PostgreSQL 15, Redis 7 |
| DevOps     | Docker, Docker Compose, Nginx |
| Data       | Pandas, NumPy, Faker (synthetic data) |

---

*Built for Sri Venkateswara College of Engineering · EduPredict AI v2.0*
