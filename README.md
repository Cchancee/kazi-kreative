# Kazi Kreative

Kazi Kreative is a unified platform that combines interactive e-learning with professional career guidance, all in one place.

# Deliverables:
Demo Video: [Demo video](https://drive.google.com/file/d/1eHh7XpXVc-Fg6HggajESWZzD-ymRTk01/view?usp=sharing)

Report Document: [Analysis Report](https://docs.google.com/document/d/17gSGIXs879_axIBheai1-_aM1SMNMTzVhYuPtwhe7Go/edit?usp=sharing)

Deployed version: [Deployed platform](https://kazi-kreative.onrender.com/)



## 1. Current Scope (Implemented)

- Multi-role platform: Learner, Trainer, Recruiter, Admin.
- Authentication and onboarding with Firebase Auth (signup, login, forgot password, role selection).
- Learner workspace:
  - Course discovery and enrollment.
  - Structured course viewing (chapters, modules, lessons, exercises).
  - Job browsing and job applications.
  - Career readiness alerts powered by ML.
- Trainer workspace:
  - Course creation and management.
  - AI-assisted course analysis (skills taught, suggested prerequisites, top career categories).
  - Trainer messaging/inbox pages.
- Recruiter workspace:
  - Job posting and management.
  - ML-assisted skill extraction from job descriptions.
- Admin and registrar dashboards for user/role governance workflows.
- Gamification features (XP, levels, streaks, badges, leaderboard, daily challenges).
- Profile and portfolio building components for learner career visibility.
- In-app messaging components and message widgets across dashboard views.

## 2. System Architecture

- Frontend: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS.
- Data/Auth/Storage: Firebase (Auth, Firestore, Storage).
- Media uploads: Cloudinary.
- ML service: FastAPI + scikit-learn artifacts (`ml/main.py`).
- Embeddings endpoint in Next API: `app/api/embed/route.ts` (Hugging Face inference).

## 3. Deployment / Package Links

- Frontend (Web App): [https://kazi-kreative.onrender.com/](https://kazi-kreative.onrender.com/)
- ML API (deployed): [https://kazi-ml.onrender.com](https://kazi-ml.onrender.com)



## 4. Prerequisites

- Node.js 20+
- npm 10+
- Python 3.10+
- Firebase project
- Cloudinary account
- Hugging Face API token (only needed for embedding-related endpoints)

## 5. Step-by-Step Setup and Run

### 5.1 Clone and install the Next.js app

```bash
git clone git@github.com:24chance/kazi-kreative.git
cd kazi-kreative
npm install
```

### 5.2 Configure environment variables (root `.env.local`)

Create a file named `.env.local` in the project root:

```env
# Firebase client configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# ML service wiring
# Internal server-to-server proxy target
ML_SERVICE_URL=http://localhost:8000
# Frontend target (recommended local setting)
NEXT_PUBLIC_ML_SERVICE_URL=http://localhost:3000/api

# Hugging Face token for /api/embed
HF_API_KEY=
```

### 5.3 Start the Python ML service

```bash
cd ml
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

ML service will run on: `http://localhost:8000`

### 5.4 Start the Next.js app 

```bash
cd kazi-kreative
npm run dev
```

Web app will run on: `http://localhost:3000`

### 5.5 Quick verification

- Open `http://localhost:3000` for the web app.
- Open `http://localhost:8000/docs` for FastAPI docs.
- Open `http://localhost:8000/health` for ML health status.

## 6. ML Endpoints in `ml/main.py`

- `GET /health`
- `POST /readiness/all`
- `POST /readiness/for-category`
- `POST /readiness/missing-skills`
- `POST /skills/extract`
- `POST /courses/analyze`


## 7. Scripts

```bash
npm run dev     # Start Next.js in development
npm run build   # Production build
npm run start   # Run production server
npm run lint    # Lint codebase
```

## 8. Repository Structure (Relevant)

```text
app/            Next.js routes and API routes
components/     UI and feature components
lib/            Firebase and service-layer utilities
ml/             FastAPI ML service + model artifacts
public/         Static assets
```
