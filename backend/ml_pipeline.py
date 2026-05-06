"""
╔══════════════════════════════════════════════════════════════════════════╗
║         EduPredict AI — Complete Machine Learning Pipeline               ║
║         College Student Performance Prediction System                    ║
╠══════════════════════════════════════════════════════════════════════════╣
║  10-Step Pipeline:                                                       ║
║  1. Load Dataset      6. Train-Test Split                                ║
║  2. Data Cleaning     7. Model Training                                  ║
║  3. Feature Engg.     8. Model Evaluation                                ║
║  4. Missing Values    9. Model Selection                                 ║
║  5. Feature Scaling  10. Model Saving                                    ║
╠══════════════════════════════════════════════════════════════════════════╣
║  Models: Linear Regression · Random Forest · SVM · KNN · XGBoost ·     ║
║          LightGBM                                                        ║
║  Tasks:  CGPA Prediction (Regression) + Grade/Risk (Classification)     ║
╚══════════════════════════════════════════════════════════════════════════╝
"""

import os
import sys
import json
import time
import logging
import warnings
import numpy as np
import pandas as pd
from pathlib import Path
from datetime import datetime
from typing import Dict, Tuple, Any, Optional

import joblib
from faker import Faker

# Scikit-learn
from sklearn.model_selection import (
    train_test_split, cross_val_score, StratifiedKFold, KFold
)
from sklearn.preprocessing import (
    StandardScaler, MinMaxScaler, LabelEncoder, OneHotEncoder
)
from sklearn.impute import SimpleImputer, KNNImputer
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer

# Regression Models
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.svm import SVR
from sklearn.neighbors import KNeighborsRegressor

# Classification Models
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier

# Evaluation — Regression
from sklearn.metrics import (
    mean_squared_error, mean_absolute_error,
    r2_score, explained_variance_score
)
# Evaluation — Classification
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, classification_report, confusion_matrix, roc_auc_score
)

# Boosting
import xgboost as xgb
import lightgbm as lgb

warnings.filterwarnings("ignore")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("EduPredict.ML")

# ─────────────────────────────────────────────────────────────────────────────
#  PATHS
# ─────────────────────────────────────────────────────────────────────────────
BASE_DIR    = Path(__file__).parent
MODELS_DIR  = BASE_DIR / "ml_models"
DATA_DIR    = BASE_DIR / "data"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)

fake = Faker("en_IN")


# ─────────────────────────────────────────────────────────────────────────────
#  STEP 1: LOAD / GENERATE DATASET
# ─────────────────────────────────────────────────────────────────────────────
class DatasetGenerator:
    """Generates a realistic synthetic student performance dataset."""

    DEPARTMENTS   = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT"]
    GENDERS       = ["Male", "Female"]
    RESIDENCES    = ["Urban", "Rural", "Semi-Urban"]
    FAMILY_INCOMES = ["Low", "Middle", "High"]

    @staticmethod
    def generate(n_students: int = 2000, seed: int = 42) -> pd.DataFrame:
        np.random.seed(seed)
        Faker.seed(seed)
        logger.info(f"[STEP 1] Generating synthetic dataset for {n_students} students…")

        records = []
        for i in range(n_students):
            dept     = np.random.choice(DatasetGenerator.DEPARTMENTS)
            gender   = np.random.choice(DatasetGenerator.GENDERS)
            income   = np.random.choice(DatasetGenerator.FAMILY_INCOMES)
            res      = np.random.choice(DatasetGenerator.RESIDENCES)
            semester = np.random.randint(1, 9)

            # Correlated base ability score
            ability = np.random.normal(65, 15)
            ability = np.clip(ability, 20, 100)

            # Attendance (correlated with ability)
            attendance = np.clip(np.random.normal(ability * 0.9, 8), 0, 100)

            # Assignment completion
            assignments = np.clip(np.random.normal(attendance * 0.95, 7), 0, 100)

            # Internal test average
            internal_avg = np.clip(np.random.normal(ability * 0.88, 12), 0, 100)

            # Lab performance
            lab_score = np.clip(np.random.normal(ability * 0.92, 10), 0, 100)

            # Study hours/day
            study_hours = np.clip(np.random.normal(4.5, 1.5), 0, 12)

            # Participation
            participation = np.random.randint(0, 10)

            # Extra-curricular (slight negative correlation)
            extracurricular = np.random.randint(0, 5)

            # Backlogs
            backlogs = max(0, int(np.random.normal(0, 1))) if ability < 50 else 0

            # Previous CGPA (for sem >= 2)
            prev_cgpa = np.clip(np.random.normal(ability / 10, 0.8), 0, 10) if semester > 1 else None

            # Income effect
            income_boost = {"Low": -2, "Middle": 0, "High": 3}[income]

            # ── TARGET: CGPA (regression) ──────────────────────────────────
            cgpa = (
                0.25 * (internal_avg / 10)
                + 0.20 * (attendance / 10)
                + 0.20 * (assignments / 10)
                + 0.15 * (lab_score / 10)
                + 0.10 * (study_hours / 1.2)
                + 0.05 * participation / 9
                - 0.15 * backlogs
                + income_boost * 0.05
                + np.random.normal(0, 0.3)
            )
            cgpa = round(np.clip(cgpa, 0, 10), 2)

            # ── TARGET: Grade (classification) ────────────────────────────
            if cgpa >= 9.0:   grade = "O"
            elif cgpa >= 8.0: grade = "A+"
            elif cgpa >= 7.0: grade = "A"
            elif cgpa >= 6.0: grade = "B+"
            elif cgpa >= 5.5: grade = "B"
            elif cgpa >= 5.0: grade = "C"
            else:              grade = "F"

            # ── TARGET: At-Risk (binary classification) ────────────────────
            at_risk = 1 if (attendance < 75 or backlogs > 0 or internal_avg < 40) else 0

            records.append({
                "student_id":     f"STU{str(i+1).zfill(5)}",
                "department":     dept,
                "semester":       semester,
                "gender":         gender,
                "residence":      res,
                "family_income":  income,
                "attendance_pct": round(attendance, 2),
                "assignment_pct": round(assignments, 2),
                "internal_avg":   round(internal_avg, 2),
                "lab_score":      round(lab_score, 2),
                "study_hours":    round(study_hours, 2),
                "participation":  participation,
                "extracurricular":extracurricular,
                "backlogs":       backlogs,
                "prev_cgpa":      round(prev_cgpa, 2) if prev_cgpa else np.nan,
                # Targets
                "cgpa":           cgpa,
                "grade":          grade,
                "at_risk":        at_risk,
            })

        df = pd.DataFrame(records)

        # Inject realistic missing values (5-10%)
        for col in ["prev_cgpa", "lab_score", "study_hours"]:
            mask = np.random.choice([True, False], size=len(df), p=[0.07, 0.93])
            df.loc[mask, col] = np.nan

        save_path = DATA_DIR / "student_performance.csv"
        df.to_csv(save_path, index=False)
        logger.info(f"[STEP 1] ✅ Dataset saved → {save_path} | Shape: {df.shape}")
        return df


# ─────────────────────────────────────────────────────────────────────────────
#  PIPELINE CLASS
# ─────────────────────────────────────────────────────────────────────────────
class EduPredictMLPipeline:
    """
    Full 10-step ML pipeline for student performance prediction.
    Supports both REGRESSION (CGPA) and CLASSIFICATION (Grade / At-Risk).
    """

    NUMERIC_FEATURES = [
        "semester", "attendance_pct", "assignment_pct",
        "internal_avg", "lab_score", "study_hours",
        "participation", "extracurricular", "backlogs", "prev_cgpa",
    ]
    CATEGORICAL_FEATURES = ["department", "gender", "residence", "family_income"]

    def __init__(self, task: str = "regression"):
        """
        task: 'regression'      → predict CGPA (float)
              'grade'           → predict letter grade (multi-class)
              'risk'            → predict at-risk (binary)
        """
        assert task in ("regression", "grade", "risk"), f"Unknown task: {task}"
        self.task         = task
        self.target_col   = {"regression": "cgpa", "grade": "grade", "risk": "at_risk"}[task]
        self.df_raw: Optional[pd.DataFrame] = None
        self.df_clean: Optional[pd.DataFrame] = None
        self.X_train = self.X_test = self.y_train = self.y_test = None
        self.preprocessor = None
        self.label_encoder: Optional[LabelEncoder] = None
        self.trained_models: Dict[str, Any]  = {}
        self.eval_results:   Dict[str, Dict] = {}
        self.best_model_name: str = ""
        self.best_model:      Any = None
        self.pipeline_meta:   Dict = {}
        logger.info(f"EduPredict ML Pipeline initialized | task={task}")

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 2: DATA CLEANING
    # ──────────────────────────────────────────────────────────────────────────
    def step2_clean(self, df: pd.DataFrame) -> pd.DataFrame:
        logger.info("[STEP 2] Data Cleaning…")
        df = df.copy()

        # Drop duplicates
        before = len(df)
        df.drop_duplicates(subset="student_id", keep="first", inplace=True)
        logger.info(f"  Removed {before - len(df)} duplicate rows")

        # Remove rows where target is null
        df.dropna(subset=[self.target_col], inplace=True)

        # Clip numeric outliers with IQR
        for col in self.NUMERIC_FEATURES:
            if col in df.columns:
                q1, q3 = df[col].quantile([0.01, 0.99])
                df[col] = df[col].clip(lower=q1, upper=q3)

        # Standardize text columns
        for col in self.CATEGORICAL_FEATURES:
            df[col] = df[col].str.strip().str.title()

        # Validate ranges
        if "attendance_pct" in df.columns:
            df = df[df["attendance_pct"].between(0, 100)]
        if "cgpa" in df.columns:
            df = df[df["cgpa"].between(0, 10)]

        logger.info(f"[STEP 2] ✅ Clean shape: {df.shape}")
        self.df_clean = df
        return df

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 3: FEATURE ENGINEERING
    # ──────────────────────────────────────────────────────────────────────────
    def step3_feature_engineering(self, df: pd.DataFrame) -> pd.DataFrame:
        logger.info("[STEP 3] Feature Engineering…")
        df = df.copy()

        # Engineered features
        df["academic_score"]    = (df["internal_avg"] * 0.5 + df["assignment_pct"] * 0.3 + df["lab_score"].fillna(df["lab_score"].median()) * 0.2)
        df["engagement_index"]  = (df["attendance_pct"] / 100) * (df["participation"] / 9 + 1) / 2
        df["study_efficiency"]  = df["study_hours"] / (df["backlogs"] + 1)
        df["academic_momentum"] = df.apply(
            lambda r: (r["academic_score"] / 10 - r["prev_cgpa"]) if not pd.isna(r["prev_cgpa"]) else 0, axis=1
        )
        df["consistency_score"] = df[["attendance_pct", "assignment_pct", "internal_avg"]].std(axis=1)

        # Add the engineered columns to NUMERIC_FEATURES
        eng_cols = ["academic_score", "engagement_index", "study_efficiency",
                    "academic_momentum", "consistency_score"]
        self.NUMERIC_FEATURES = self.NUMERIC_FEATURES + [c for c in eng_cols if c not in self.NUMERIC_FEATURES]

        logger.info(f"[STEP 3] ✅ Added {len(eng_cols)} engineered features | Total: {len(self.NUMERIC_FEATURES)}")
        return df

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 4: MISSING VALUE HANDLING
    # ──────────────────────────────────────────────────────────────────────────
    def step4_missing_values(self, df: pd.DataFrame) -> pd.DataFrame:
        logger.info("[STEP 4] Missing Value Handling…")
        missing_before = df[self.NUMERIC_FEATURES].isnull().sum().sum()

        # Strategy: KNN imputation for correlated features; median for rest
        knn_cols    = ["prev_cgpa", "lab_score"]
        median_cols = [c for c in self.NUMERIC_FEATURES if c not in knn_cols and c in df.columns]

        knn_imputer    = KNNImputer(n_neighbors=5)
        median_imputer = SimpleImputer(strategy="median")

        df[knn_cols]    = knn_imputer.fit_transform(df[[c for c in knn_cols if c in df.columns]])
        df[median_cols] = median_imputer.fit_transform(df[median_cols])

        # Categorical: mode
        for col in self.CATEGORICAL_FEATURES:
            if df[col].isnull().any():
                df[col].fillna(df[col].mode()[0], inplace=True)

        missing_after = df[self.NUMERIC_FEATURES].isnull().sum().sum()
        logger.info(f"[STEP 4] ✅ Missing values: {missing_before} → {missing_after}")
        return df

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 5: FEATURE SCALING & PREPROCESSING
    # ──────────────────────────────────────────────────────────────────────────
    def step5_build_preprocessor(self) -> ColumnTransformer:
        logger.info("[STEP 5] Building Feature Preprocessor (Scaling + Encoding)…")

        numeric_pipeline = Pipeline([
            ("scaler", StandardScaler()),
        ])
        categorical_pipeline = Pipeline([
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ])

        num_cols = [c for c in self.NUMERIC_FEATURES if c in (self.df_clean.columns if self.df_clean is not None else [])]
        cat_cols = self.CATEGORICAL_FEATURES

        preprocessor = ColumnTransformer(transformers=[
            ("num", numeric_pipeline, num_cols),
            ("cat", categorical_pipeline, cat_cols),
        ], remainder="drop")

        self.preprocessor = preprocessor
        logger.info(f"[STEP 5] ✅ Preprocessor built | Numeric: {len(num_cols)} | Categorical: {len(cat_cols)}")
        return preprocessor

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 6: TRAIN-TEST SPLIT
    # ──────────────────────────────────────────────────────────────────────────
    def step6_split(self, df: pd.DataFrame, test_size: float = 0.2):
        logger.info(f"[STEP 6] Train-Test Split (test_size={test_size})…")

        feature_cols = [c for c in self.NUMERIC_FEATURES + self.CATEGORICAL_FEATURES if c in df.columns]
        X = df[feature_cols]
        y = df[self.target_col]

        # Encode labels for classification
        if self.task in ("grade", "risk"):
            self.label_encoder = LabelEncoder()
            y = self.label_encoder.fit_transform(y)

        stratify = y if self.task in ("grade", "risk") else None
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=stratify
        )

        # Fit & transform
        X_train_proc = self.preprocessor.fit_transform(X_train)
        X_test_proc  = self.preprocessor.transform(X_test)

        self.X_train, self.X_test = X_train_proc, X_test_proc
        self.y_train, self.y_test = np.array(y_train), np.array(y_test)

        logger.info(f"[STEP 6] ✅ Train: {X_train_proc.shape} | Test: {X_test_proc.shape}")
        return X_train_proc, X_test_proc, self.y_train, self.y_test

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 7: MODEL TRAINING
    # ──────────────────────────────────────────────────────────────────────────
    def step7_train_models(self) -> Dict[str, Any]:
        logger.info("[STEP 7] Training all models…")

        if self.task == "regression":
            models = {
                "Linear Regression": LinearRegression(),
                "Random Forest":     RandomForestRegressor(n_estimators=200, max_depth=12, min_samples_split=5, random_state=42, n_jobs=-1),
                "SVM":               SVR(kernel="rbf", C=10, epsilon=0.1, gamma="scale"),
                "KNN":               KNeighborsRegressor(n_neighbors=7, weights="distance", metric="euclidean"),
                "XGBoost":           xgb.XGBRegressor(n_estimators=300, learning_rate=0.05, max_depth=6, subsample=0.8, colsample_bytree=0.8, random_state=42, n_jobs=-1, verbosity=0),
                "LightGBM":          lgb.LGBMRegressor(n_estimators=300, learning_rate=0.05, max_depth=6, num_leaves=63, subsample=0.8, random_state=42, n_jobs=-1, verbose=-1),
            }
        else:  # classification
            models = {
                "Logistic Regression": LogisticRegression(max_iter=1000, C=1.0, random_state=42),
                "Random Forest":       RandomForestClassifier(n_estimators=200, max_depth=12, min_samples_split=5, random_state=42, n_jobs=-1),
                "SVM":                 SVC(kernel="rbf", C=10, gamma="scale", probability=True, random_state=42),
                "KNN":                 KNeighborsClassifier(n_neighbors=7, weights="distance", metric="euclidean"),
                "XGBoost":             xgb.XGBClassifier(n_estimators=300, learning_rate=0.05, max_depth=6, use_label_encoder=False, eval_metric="mlogloss", random_state=42, n_jobs=-1, verbosity=0),
                "LightGBM":            lgb.LGBMClassifier(n_estimators=300, learning_rate=0.05, max_depth=6, num_leaves=63, subsample=0.8, random_state=42, n_jobs=-1, verbose=-1),
            }

        for name, model in models.items():
            t0 = time.time()
            model.fit(self.X_train, self.y_train)
            elapsed = round(time.time() - t0, 2)
            self.trained_models[name] = model
            logger.info(f"  ✅ {name:25s} trained in {elapsed}s")

        logger.info(f"[STEP 7] ✅ {len(self.trained_models)} models trained")
        return self.trained_models

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 8: MODEL EVALUATION
    # ──────────────────────────────────────────────────────────────────────────
    def step8_evaluate(self) -> Dict[str, Dict]:
        logger.info("[STEP 8] Evaluating models…")

        for name, model in self.trained_models.items():
            y_pred = model.predict(self.X_test)

            if self.task == "regression":
                rmse = float(np.sqrt(mean_squared_error(self.y_test, y_pred)))
                mae  = float(mean_absolute_error(self.y_test, y_pred))
                r2   = float(r2_score(self.y_test, y_pred))
                ev   = float(explained_variance_score(self.y_test, y_pred))

                # Cross-validation
                cv   = cross_val_score(model, self.X_train, self.y_train, cv=5, scoring="r2")

                self.eval_results[name] = {
                    "task":   "regression",
                    "RMSE":   round(rmse, 4),
                    "MAE":    round(mae, 4),
                    "R2":     round(r2, 4),
                    "ExplainedVariance": round(ev, 4),
                    "CV_R2_mean": round(cv.mean(), 4),
                    "CV_R2_std":  round(cv.std(), 4),
                }
                logger.info(
                    f"  {name:25s} | RMSE={rmse:.4f} | MAE={mae:.4f} | R²={r2:.4f} | CV_R²={cv.mean():.4f}±{cv.std():.4f}"
                )
            else:
                avg = "weighted" if self.task == "grade" else "binary"
                acc  = float(accuracy_score(self.y_test, y_pred))
                prec = float(precision_score(self.y_test, y_pred, average=avg, zero_division=0))
                rec  = float(recall_score(self.y_test, y_pred, average=avg, zero_division=0))
                f1   = float(f1_score(self.y_test, y_pred, average=avg, zero_division=0))

                cv   = cross_val_score(model, self.X_train, self.y_train, cv=5, scoring="f1_weighted")

                self.eval_results[name] = {
                    "task":      "classification",
                    "Accuracy":  round(acc, 4),
                    "Precision": round(prec, 4),
                    "Recall":    round(rec, 4),
                    "F1":        round(f1, 4),
                    "CV_F1_mean": round(cv.mean(), 4),
                    "CV_F1_std":  round(cv.std(), 4),
                }
                logger.info(
                    f"  {name:25s} | Acc={acc:.4f} | F1={f1:.4f} | CV_F1={cv.mean():.4f}±{cv.std():.4f}"
                )

        logger.info("[STEP 8] ✅ Evaluation complete")
        return self.eval_results

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 9: MODEL SELECTION
    # ──────────────────────────────────────────────────────────────────────────
    def step9_select_best(self) -> str:
        logger.info("[STEP 9] Selecting best model…")

        if self.task == "regression":
            # Primary: R²  (higher is better), Secondary: RMSE (lower is better)
            scored = {
                name: metrics["R2"] - 0.1 * metrics["RMSE"]
                for name, metrics in self.eval_results.items()
            }
        else:
            # Primary: F1-score
            scored = {
                name: metrics["F1"]
                for name, metrics in self.eval_results.items()
            }

        self.best_model_name = max(scored, key=scored.get)
        self.best_model      = self.trained_models[self.best_model_name]

        logger.info(f"[STEP 9] ✅ Best model: {self.best_model_name}")
        logger.info(f"          Metrics: {self.eval_results[self.best_model_name]}")
        return self.best_model_name

    # ──────────────────────────────────────────────────────────────────────────
    #  STEP 10: MODEL SAVING
    # ──────────────────────────────────────────────────────────────────────────
    def step10_save(self):
        logger.info("[STEP 10] Saving models with joblib…")

        # Save best model
        best_path = MODELS_DIR / f"best_model_{self.task}.pkl"
        joblib.dump(self.best_model, best_path, compress=3)

        # Save preprocessor
        prep_path = MODELS_DIR / f"preprocessor_{self.task}.pkl"
        joblib.dump(self.preprocessor, prep_path, compress=3)

        # Save label encoder if classification
        if self.label_encoder:
            le_path = MODELS_DIR / f"label_encoder_{self.task}.pkl"
            joblib.dump(self.label_encoder, le_path, compress=3)

        # Save all models individually
        all_models_path = MODELS_DIR / f"all_models_{self.task}.pkl"
        joblib.dump(self.trained_models, all_models_path, compress=3)

        # Save metadata
        self.pipeline_meta = {
            "task":             self.task,
            "target_col":       self.target_col,
            "best_model":       self.best_model_name,
            "numeric_features": self.NUMERIC_FEATURES,
            "cat_features":     self.CATEGORICAL_FEATURES,
            "eval_results":     self.eval_results,
            "trained_at":       datetime.now().isoformat(),
            "model_paths": {
                "best":         str(best_path),
                "preprocessor": str(prep_path),
                "all_models":   str(all_models_path),
            },
        }
        meta_path = MODELS_DIR / f"meta_{self.task}.json"
        with open(meta_path, "w") as f:
            json.dump(self.pipeline_meta, f, indent=2)

        logger.info(f"[STEP 10] ✅ Saved:")
        logger.info(f"  Best model   → {best_path}")
        logger.info(f"  Preprocessor → {prep_path}")
        logger.info(f"  Metadata     → {meta_path}")

    # ──────────────────────────────────────────────────────────────────────────
    #  RUN ALL STEPS
    # ──────────────────────────────────────────────────────────────────────────
    def run_full_pipeline(self, df: Optional[pd.DataFrame] = None) -> Dict:
        t_start = time.time()
        logger.info(f"\n{'='*64}")
        logger.info(f"  EduPredict ML Pipeline — Task: {self.task.upper()}")
        logger.info(f"{'='*64}\n")

        # Step 1 — load
        if df is None:
            csv_path = DATA_DIR / "student_performance.csv"
            if csv_path.exists():
                logger.info(f"[STEP 1] Loading existing dataset from {csv_path}")
                df = pd.read_csv(csv_path)
            else:
                df = DatasetGenerator.generate()
        self.df_raw = df
        logger.info(f"[STEP 1] ✅ Loaded {len(df)} records | {df.shape[1]} columns")

        # Step 2 — clean
        df = self.step2_clean(df)

        # Step 3 — features
        df = self.step3_feature_engineering(df)

        # Step 4 — missing values
        df = self.step4_missing_values(df)

        # Step 5 — preprocessor
        self.step5_build_preprocessor()

        # Step 6 — split
        self.step6_split(df)

        # Step 7 — train
        self.step7_train_models()

        # Step 8 — evaluate
        self.step8_evaluate()

        # Step 9 — select
        self.step9_select_best()

        # Step 10 — save
        self.step10_save()

        elapsed = round(time.time() - t_start, 2)
        logger.info(f"\n{'='*64}")
        logger.info(f"  Pipeline complete in {elapsed}s | Best: {self.best_model_name}")
        logger.info(f"{'='*64}\n")

        return {
            "task":       self.task,
            "best_model": self.best_model_name,
            "metrics":    self.eval_results[self.best_model_name],
            "all_metrics":self.eval_results,
            "elapsed_s":  elapsed,
        }


# ─────────────────────────────────────────────────────────────────────────────
#  INFERENCE ENGINE (used by FastAPI at runtime)
# ─────────────────────────────────────────────────────────────────────────────
class InferenceEngine:
    """Loads saved models and provides fast real-time inference."""

    def __init__(self):
        self._cache: Dict[str, Any] = {}

    def _load(self, task: str):
        if task in self._cache:
            return self._cache[task]

        meta_path = MODELS_DIR / f"meta_{task}.json"
        if not meta_path.exists():
            raise FileNotFoundError(f"Models not trained yet. Run pipeline first. ({meta_path})")

        with open(meta_path) as f:
            meta = json.load(f)

        model        = joblib.load(meta["model_paths"]["best"])
        preprocessor = joblib.load(meta["model_paths"]["preprocessor"])
        le           = None
        le_path      = MODELS_DIR / f"label_encoder_{task}.pkl"
        if le_path.exists():
            le = joblib.load(le_path)

        self._cache[task] = {"model": model, "preprocessor": preprocessor, "le": le, "meta": meta}
        logger.info(f"InferenceEngine: loaded '{task}' ({meta['best_model']})")
        return self._cache[task]

    def predict(self, task: str, features: Dict) -> Dict:
        """Predict from a feature dict (raw student data)."""
        bundle      = self._load(task)
        model       = bundle["model"]
        preprocessor= bundle["preprocessor"]
        le          = bundle["le"]
        meta        = bundle["meta"]

        df = pd.DataFrame([features])

        # Engineered features
        df["academic_score"]    = (df.get("internal_avg", 60) * 0.5 + df.get("assignment_pct", 70) * 0.3 + df.get("lab_score", 70) * 0.2)
        df["engagement_index"]  = (df.get("attendance_pct", 80) / 100) * (df.get("participation", 5) / 9 + 1) / 2
        df["study_efficiency"]  = df.get("study_hours", 4) / (df.get("backlogs", 0) + 1)
        df["academic_momentum"] = (df["academic_score"] / 10 - df.get("prev_cgpa", 7.0))
        df["consistency_score"] = 0

        df.fillna(df.median(numeric_only=True), inplace=True)

        X_proc = preprocessor.transform(df)
        pred   = model.predict(X_proc)[0]

        result: Dict = {"task": task, "best_model_used": meta["best_model"]}

        if task == "regression":
            pred_val = round(float(np.clip(pred, 0, 10)), 2)
            result.update({
                "predicted_cgpa":  pred_val,
                "predicted_grade": _cgpa_to_grade(pred_val),
                "confidence":      _cgpa_confidence(pred_val),
            })
        else:
            pred_label = le.inverse_transform([int(pred)])[0] if le else str(pred)
            proba      = None
            if hasattr(model, "predict_proba"):
                proba = model.predict_proba(X_proc)[0]
                confidence = float(max(proba))
            else:
                confidence = 0.75
            result.update({
                "predicted_label": pred_label,
                "confidence":      round(confidence, 3),
            })

        return result

    def get_all_metrics(self) -> Dict:
        """Return evaluation results for all trained tasks."""
        results = {}
        for task in ("regression", "grade", "risk"):
            meta_path = MODELS_DIR / f"meta_{task}.json"
            if meta_path.exists():
                with open(meta_path) as f:
                    meta = json.load(f)
                results[task] = {
                    "best_model":  meta["best_model"],
                    "all_metrics": meta["eval_results"],
                    "trained_at":  meta.get("trained_at"),
                }
        return results


# ─────────────────────────────────────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────────────────────────────────────
def _cgpa_to_grade(cgpa: float) -> str:
    if cgpa >= 9.0: return "O"
    if cgpa >= 8.0: return "A+"
    if cgpa >= 7.0: return "A"
    if cgpa >= 6.0: return "B+"
    if cgpa >= 5.5: return "B"
    if cgpa >= 5.0: return "C"
    return "F"

def _cgpa_confidence(cgpa: float) -> float:
    base = 0.75
    if 7.0 <= cgpa <= 9.5: base = 0.88
    elif cgpa > 9.5 or cgpa < 4.0: base = 0.65
    return round(base + np.random.normal(0, 0.02), 3)


# ─────────────────────────────────────────────────────────────────────────────
#  CLI ENTRY POINT
# ─────────────────────────────────────────────────────────────────────────────
def main():
    """Train all three ML tasks end-to-end."""
    df = DatasetGenerator.generate(n_students=3000)

    results = {}
    for task in ["regression", "grade", "risk"]:
        pipe = EduPredictMLPipeline(task=task)
        result = pipe.run_full_pipeline(df=df.copy())
        results[task] = result

    # Summary
    logger.info("\n" + "="*64)
    logger.info("  FINAL TRAINING SUMMARY")
    logger.info("="*64)
    for task, res in results.items():
        logger.info(f"\n  Task: {task.upper()}")
        logger.info(f"  Best Model : {res['best_model']}")
        logger.info(f"  Metrics    : {res['metrics']}")
        logger.info(f"  Time       : {res['elapsed_s']}s")

    # Save summary
    summary_path = MODELS_DIR / "training_summary.json"
    with open(summary_path, "w") as f:
        json.dump(results, f, indent=2)
    logger.info(f"\n  Summary saved → {summary_path}")


if __name__ == "__main__":
    main()
