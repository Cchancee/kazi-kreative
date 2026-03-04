from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional
import joblib
import re
import numpy as np
from scipy import sparse
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Kazi ML Service - Job Readiness + Skill Extractor")

origins = [
    "http://localhost:3000",
    "https://kazi-ml.onrender.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ART_DIR = Path(__file__).parent / "artifacts"
SKILL_DIR = Path(__file__).parent / "artifacts_skill_extractor"

# --- Load readiness artifacts ---
model = joblib.load(ART_DIR / "readiness_logreg.joblib")
ohe = joblib.load(ART_DIR / "category_ohe.joblib")
all_skills = joblib.load(ART_DIR / "skills_vocab.joblib")
cat_top_skills = joblib.load(ART_DIR / "cat_top_skills.joblib")
categories = joblib.load(ART_DIR / "categories.joblib")

# --- Load skill extractor artifacts ---
skill_vectorizer = joblib.load(SKILL_DIR / "tfidf_vectorizer.joblib")
mlb = joblib.load(SKILL_DIR / "mlb_skills.joblib")
skill_clf = joblib.load(SKILL_DIR / "ovr_logreg_multilabel.joblib")

skill_to_idx = {s: i for i, s in enumerate(all_skills)}

# -----------------------
# Helpers / Core functions
# -----------------------
def clean_text(x: str) -> str:
    x = (x or "").lower()
    x = re.sub(r"\s+", " ", x)
    x = re.sub(r"[^a-z0-9\+\#\-\_\s\./]", " ", x)
    x = re.sub(r"\s+", " ", x).strip()
    return x

def make_user_skill_vector(skills: List[str]) -> np.ndarray:
    v = np.zeros(len(all_skills), dtype=np.float32)
    for s in skills:
        s = clean_text(s)
        if s in skill_to_idx:
            v[skill_to_idx[s]] = 1.0
    return v

def coverage_ratio(user_skills: List[str], target_category: str) -> float:
    c = clean_text(target_category)
    target = cat_top_skills.get(c, [])
    if not target:
        return 0.0
    user_set = set(clean_text(s) for s in user_skills)
    overlap = sum(1 for s in target if s in user_set)
    return overlap / len(target)

def compute_missing_skills(user_skills: List[str], target_category: str, top_m: int = 10) -> List[str]:
    c = clean_text(target_category)
    target = cat_top_skills.get(c, [])
    user_set = set(clean_text(s) for s in user_skills)
    missing = [s for s in target if s not in user_set]
    return missing[:top_m]

def compute_readiness(user_skills: List[str], target_category: str) -> float:
    """
    Core readiness scoring used by BOTH:
    - API endpoints (/readiness/*)
    - Course analyzer pipeline (/courses/analyze)
    Must match the training feature order:
    [user skills vector] + [category one-hot] + [coverage feature]
    """
    c = clean_text(target_category)

    user_vec = make_user_skill_vector(user_skills)
    Xuser = sparse.csr_matrix(user_vec.reshape(1, -1))

    Xcat = ohe.transform(np.array([[c]]))

    cov = coverage_ratio(user_skills, c)
    Xcov = sparse.csr_matrix(np.array([[cov]]))

    X = sparse.hstack([Xuser, Xcat, Xcov]).tocsr()

    # Optional guard to catch future mismatch early
    expected = model.coef_.shape[1]
    if X.shape[1] != expected:
        raise ValueError(f"Feature mismatch: X has {X.shape[1]}, model expects {expected}")

    return float(model.predict_proba(X)[0, 1])

def predict_skills_from_text(text: str, top_k: int = 15, threshold: float = 0.25):
    text = clean_text(text)
    X = skill_vectorizer.transform([text])
    probs = skill_clf.predict_proba(X).ravel()
    idx = np.argsort(-probs)

    picked = []
    for i in idx[:max(top_k, 50)]:
        if probs[i] >= threshold:
            picked.append({"skill": mlb.classes_[i], "score": float(probs[i])})
        if len(picked) >= top_k:
            break
    return picked

def predict_top_categories_from_skills(skills: List[str], top_n: int = 8):
    results = []
    for c in categories:
        score = compute_readiness(skills, c)
        results.append({"category": c, "score": score, "coverage": coverage_ratio(skills, c)})
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:top_n]

# -----------------------
# Request schemas
# -----------------------
class ReadinessAllRequest(BaseModel):
    user_skills: List[str]
    top_n: int = 8

class ReadinessForCategoryRequest(BaseModel):
    user_skills: List[str]
    target_category: str

class MissingSkillsRequest(BaseModel):
    user_skills: List[str]
    target_category: str
    top_m: int = 10

class SkillExtractRequest(BaseModel):
    job_title: Optional[str] = ""
    category: Optional[str] = ""
    job_description: Optional[str] = ""
    top_k: int = 15
    threshold: float = 0.25

class CourseAnalyzeRequest(BaseModel):
    course_title: Optional[str] = ""
    course_description: Optional[str] = ""
    course_outline: Optional[str] = ""
    top_k_skills: int = 15
    skill_threshold: float = 0.25
    top_n_categories: int = 8
    prereq_top_m: int = 8

# -----------------------
# Endpoints
# -----------------------
@app.get("/health")
def health():
    return {
        "status": "ok",
        "categories": len(categories),
        "skills_vocab": len(all_skills),
        "skill_extractor_labels": len(getattr(mlb, "classes_", []))
    }

@app.post("/readiness/all")
def readiness_all(req: ReadinessAllRequest):
    results = []
    for c in categories:
        score = compute_readiness(req.user_skills, c)
        cov = coverage_ratio(req.user_skills, c)
        results.append({"category": c, "score": score, "coverage": cov})
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"results": results[: req.top_n]}

@app.post("/readiness/for-category")
def readiness_for_category(req: ReadinessForCategoryRequest):
    c = clean_text(req.target_category)
    score = compute_readiness(req.user_skills, c)
    return {"category": c, "score": score, "coverage": coverage_ratio(req.user_skills, c)}

@app.post("/readiness/missing-skills")
def missing_skills(req: MissingSkillsRequest):
    c = clean_text(req.target_category)
    missing = compute_missing_skills(req.user_skills, c, top_m=req.top_m)
    return {"category": c, "missing_skills": missing}

@app.post("/skills/extract")
def extract_skills(req: SkillExtractRequest):
    text = f"{req.job_title} {req.category} {req.job_description}"
    picked = predict_skills_from_text(text, top_k=req.top_k, threshold=req.threshold)
    return {"skills": picked}

@app.post("/courses/analyze")
def courses_analyze(req: CourseAnalyzeRequest):
    text = f"{req.course_title}\n{req.course_description}\n{req.course_outline}"

    # 1) ML: infer skills taught
    skills_scored = predict_skills_from_text(
        text, top_k=req.top_k_skills, threshold=req.skill_threshold
    )
    skills = [x["skill"] for x in skills_scored]

    # 2) ML: map those skills -> best career categories
    top_cats = predict_top_categories_from_skills(skills, top_n=req.top_n_categories)

    # 3) Heuristic: prerequisites = missing skills for the top category
    prereqs = []
    if top_cats:
        prereqs = compute_missing_skills(skills, top_cats[0]["category"], top_m=req.prereq_top_m)

    return {
        "skills_taught": skills_scored,
        "top_career_categories": top_cats,
        "suggested_prerequisites": prereqs
    }