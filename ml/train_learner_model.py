"""
train_learner_model.py
======================
Trains an at-risk / on-track binary classifier using the OULAD dataset
as a proxy for Kazi's learner progress data.

OULAD → Kazi feature mapping
─────────────────────────────
  OULAD (training)                 Kazi Firestore (inference)
  ────────────────────────────     ──────────────────────────────────
  VLE completion %                 enrollment.progress (0-100)
  avg CMA/TMA score                mean(userProgress.score)
  submitted / total assessments    submitted exercises / total exercises
  unique active days               unique days in userProgress.lastAccessedAt
  total VLE clicks                 count of completed userProgress entries
  weeks since registration         (now - enrolledAt) / 7

Target variable
───────────────
  at_risk = 1  →  final_result in ('Fail', 'Withdrawn')
  at_risk = 0  →  final_result in ('Pass', 'Distinction')

Usage
─────
  # 1. Download OULAD from https://analyse.kmi.open.ac.uk/open_dataset
  # 2. Extract the zip so CSVs are in ml/data/oulad/
  # 3. From the ml/ directory run:
  #       python train_learner_model.py
  #    or with custom paths:
  #       python train_learner_model.py --data-dir data/oulad --out-dir artifacts_learner
"""

import argparse
import numpy as np
import pandas as pd
from pathlib import Path

from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score
import joblib

# ── Feature columns (order must match inference endpoint) ─────────────────────
FEATURE_COLS = [
    "progress_pct",       # 0-100   course completion percentage
    "avg_score",          # 0-100   average assessment / exercise score
    "submission_rate",    # 0-1     fraction of exercises actually submitted
    "days_active",        # int     unique days the learner was active
    "total_interactions", # int     total VLE clicks / module completions
    "weeks_enrolled",     # float   weeks since first registration
]


# ── Data loading & feature engineering ───────────────────────────────────────

def load_and_prepare(data_dir: Path) -> pd.DataFrame:
    print("  Loading studentInfo.csv ...")
    student_info = pd.read_csv(data_dir / "studentInfo.csv")

    print("  Loading studentRegistration.csv ...")
    student_reg = pd.read_csv(data_dir / "studentRegistration.csv")

    print("  Loading studentAssessment.csv ...")
    student_assess = pd.read_csv(data_dir / "studentAssessment.csv")

    print("  Loading assessments.csv ...")
    assessments = pd.read_csv(data_dir / "assessments.csv")

    print("  Loading studentVle.csv  (largest file, may take a moment) ...")
    student_vle = pd.read_csv(data_dir / "studentVle.csv")

    key_cols = ["id_student", "code_module", "code_presentation"]

    # ── Target ────────────────────────────────────────────────────────────────
    student_info["at_risk"] = (
        student_info["final_result"].isin(["Fail", "Withdrawn"])
    ).astype(int)

    # ── avg_score (CMA/TMA only — no final exam, mirrors Kazi quiz scores) ───
    assess_meta = assessments[
        assessments["assessment_type"].isin(["CMA", "TMA"])
    ][["id_assessment", "code_module", "code_presentation", "assessment_type"]]

    assess_merged = student_assess.merge(assess_meta, on="id_assessment", how="inner")
    assess_scored = assess_merged.dropna(subset=["score"])

    avg_score = (
        assess_scored.groupby(key_cols)["score"]
        .mean()
        .reset_index()
        .rename(columns={"score": "avg_score"})
    )

    # ── submission_rate ────────────────────────────────────────────────────────
    total_per_module = (
        assess_meta.groupby(["code_module", "code_presentation"])
        .size()
        .reset_index(name="total_assessments")
    )
    submitted_per_student = (
        assess_merged.groupby(key_cols)
        .size()
        .reset_index(name="submitted_assessments")
    )
    sub_rate = submitted_per_student.merge(
        total_per_module, on=["code_module", "code_presentation"], how="left"
    )
    sub_rate["submission_rate"] = (
        sub_rate["submitted_assessments"] / sub_rate["total_assessments"].clip(lower=1)
    ).clip(0, 1)
    sub_rate = sub_rate[key_cols + ["submission_rate"]]

    # ── VLE: total_interactions, days_active ──────────────────────────────────
    vle_agg = (
        student_vle.groupby(key_cols)
        .agg(
            total_interactions=("sum_click", "sum"),
            days_active=("date", "nunique"),
        )
        .reset_index()
    )

    # ── progress_pct (student VLE clicks / total module VLE clicks × 100) ────
    module_total_clicks = (
        student_vle.groupby(["code_module", "code_presentation"])["sum_click"]
        .sum()
        .reset_index(name="total_module_clicks")
    )
    student_clicks = (
        student_vle.groupby(key_cols)["sum_click"]
        .sum()
        .reset_index(name="student_clicks")
    )
    progress = student_clicks.merge(
        module_total_clicks, on=["code_module", "code_presentation"], how="left"
    )
    progress["progress_pct"] = (
        progress["student_clicks"] / progress["total_module_clicks"].clip(lower=1) * 100
    ).clip(0, 100)
    progress = progress[key_cols + ["progress_pct"]]

    # ── weeks_enrolled (last active VLE day − registration day, in weeks) ─────
    last_vle_day = (
        student_vle.groupby(key_cols)["date"]
        .max()
        .reset_index()
        .rename(columns={"date": "last_active_day"})
    )
    reg_dates = student_reg[key_cols + ["date_registration"]].merge(
        last_vle_day, on=key_cols, how="left"
    )
    reg_dates["weeks_enrolled"] = (
        (reg_dates["last_active_day"] - reg_dates["date_registration"]).clip(lower=0) / 7
    )
    reg_dates = reg_dates[key_cols + ["weeks_enrolled"]]

    # ── Merge all features ────────────────────────────────────────────────────
    df = student_info[key_cols + ["at_risk"]].copy()
    for feat_df in [avg_score, sub_rate, vle_agg, progress, reg_dates]:
        df = df.merge(feat_df, on=key_cols, how="left")

    # Fill missing with conservative defaults (no activity = 0)
    defaults = {
        "avg_score": 0.0,
        "submission_rate": 0.0,
        "total_interactions": 0,
        "days_active": 0,
        "progress_pct": 0.0,
        "weeks_enrolled": 0.0,
    }
    df.fillna(defaults, inplace=True)

    return df


# ── Training ──────────────────────────────────────────────────────────────────

def train(data_dir: Path, out_dir: Path) -> None:
    print("\nLoading and preparing OULAD data...")
    df = load_and_prepare(data_dir)

    print(f"\nDataset: {len(df):,} student-module records")
    print(f"At-risk rate: {df['at_risk'].mean():.1%}  "
          f"({df['at_risk'].sum():,} at-risk, {(~df['at_risk'].astype(bool)).sum():,} on-track)")

    X = df[FEATURE_COLS].values
    y = df["at_risk"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"\nTraining on {len(X_train):,} samples, evaluating on {len(X_test):,} ...")

    pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(
            class_weight="balanced",
            max_iter=1000,
            C=0.5,
            solver="lbfgs",
        )),
    ])
    pipe.fit(X_train, y_train)

    y_pred = pipe.predict(X_test)
    y_prob = pipe.predict_proba(X_test)[:, 1]

    print("\n─── Evaluation ──────────────────────────────────────────")
    print(classification_report(y_test, y_pred, target_names=["On Track", "At Risk"]))
    print(f"ROC-AUC: {roc_auc_score(y_test, y_prob):.3f}")
    print("─────────────────────────────────────────────────────────")

    out_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipe, out_dir / "learner_risk_model.joblib")
    joblib.dump(FEATURE_COLS, out_dir / "learner_feature_cols.joblib")
    print(f"\nArtifacts saved → {out_dir}/")
    print("  learner_risk_model.joblib")
    print("  learner_feature_cols.joblib")
    print("\nDone. Restart the FastAPI server to activate the /learner/predict endpoint.")


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Kazi learner at-risk model on OULAD data")
    parser.add_argument(
        "--data-dir",
        default="data/oulad",
        help="Path to directory containing OULAD CSV files (default: data/oulad)",
    )
    parser.add_argument(
        "--out-dir",
        default="artifacts_learner",
        help="Output directory for model artifacts (default: artifacts_learner)",
    )
    args = parser.parse_args()
    train(Path(args.data_dir), Path(args.out_dir))
