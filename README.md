# CIVICAI TWIN
> **"Reimagining Smart Cities with AI & Digital Twin Technology"**

CivicAI Twin is an intelligent civic ecosystem that bridges citizens, municipal response crews, and government city planners. It fuses multimodal AI triage with a geospatial Smart City Digital Twin to automate civic complaint verification and forecast urban infrastructure risk cascades.

---

## 1. System Architecture Overview

```
                        ┌──────────────────────────────────────────────────────────┐
                        │                   CIVICAI TWIN PLATFORM                   │
                        └──────────────────────────────────────────────────────────┘
                                                     │
         ┌───────────────────────────────────────────┼───────────────────────────────────────────┐
         ▼                                           ▼                                           ▼
┌──────────────────┐                       ┌──────────────────┐                        ┌──────────────────┐
│  CITIZEN PORTAL  │                       │   MUNICIPALITY   │                        │ GOVERNMENT TWIN  │
│  (Multimodal)    │                       │    DASHBOARD     │                        │   & SIMULATION   │
└────────┬─────────┘                       └────────┬─────────┘                        └────────┬─────────┘
         │                                          │                                           │
         └──────────────────────────────────────────┼───────────────────────────────────────────┘
                                                    ▼
                               ┌─────────────────────────────────────────┐
                               │       FastAPI REST Engine & RBAC        │
                               │   (JWT Access + Refresh Tokens, CORS)   │
                               └────────────────────┬────────────────────┘
                                                    │
                   ┌────────────────────────────────┴────────────────────────────────┐
                   ▼                                                                 ▼
      ┌─────────────────────────┐                                       ┌─────────────────────────┐
      │     MODULAR AI LAYER    │                                       │   SMART DIGITAL TWIN    │
      │   (Swappable Providers) │                                       │    (Asset Telemetry)    │
      │ ├─ Multi-problem Split  │                                       │ ├─ Physical Asset Graph │
      │ ├─ Duplicate Detection  │                                       │ ├─ Cascade Simulation   │
      │ ├─ Fake Filter (Spam)   │                                       │ └─ Risk Prediction      │
      │ └─ Priority & Routing   │                                       └────────────┬────────────┘
      └────────────┬────────────┘                                                    │
                   │                                                                 │
                   └────────────────────────────────┬────────────────────────────────┘
                                                    ▼
                               ┌─────────────────────────────────────────┐
                               │             DATABASE LAYER              │
                               │   PostgreSQL (Prod) / SQLite (Dev)      │
                               │     SQLAlchemy 2.0 ORM & Alembic        │
                               └─────────────────────────────────────────┘
```

---

## 2. The 3 Primary User Roles & RBAC

| Role | Target User | Core Capabilities |
| :--- | :--- | :--- |
| **`CITIZEN`** | General Public | • Submit complaints via **Photo**, **Text**, and **Voice**.<br>• Real-time AI preview of detected problems, confidence score, and routing target.<br>• Live tracking timeline (`CIV-XXXXXX`) and resolution history.<br>• Automated duplicate and spam detection alerts. |
| **`MUNICIPAL_AUTHORITY`** | Department Officers & Field Engineers | • AI-prioritized operations queue filtered by department (Roads, Water, Sanitation, Power, Drainage).<br>• Emergency high-priority incident banners.<br>• Field engineer assignment and dispatch.<br>• Real-time status lifecycle management (`VERIFIED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`). |
| **`GOVERNMENT_OFFICIAL`** | City Commissioners & Urban Planners | • Interactive Digital Twin infrastructure mesh (roads, stormwater canals, 33kV substations, water pipelines).<br>• **"What-If" Innovation Simulator**: Stress-test rainfall levels, drain blockages, and power loads to forecast cascade flood risks and economic damages.<br>• Macro city SLA metrics, turnaround analytics, and predictive maintenance schedules. |
| **`ADMIN`** | System Security Staff | • Immutable audit log inspection (all login events, status overrides, and AI decisions).<br>• User role assignments and system-wide configurations. |

---

## 3. Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Bundler & Tooling**: Vite
- **Styling**: Tailwind CSS with custom glassmorphism design tokens (`slate-950`, `civic-500` glowing accents)
- **Icons**: Lucide React
- **HTTP Client**: Axios with automatic JWT bearer attachment and 401 refresh-token interceptors

### Backend
- **Framework**: Python 3.14 + FastAPI
- **Server**: Uvicorn ASGI
- **Data Persistence**: SQLAlchemy 2.0 ORM (dual support: PostgreSQL in production, zero-dependency SQLite fallback for immediate local testing)
- **Data Validation**: Pydantic v2 & Pydantic-Settings
- **Migrations**: Alembic
- **Security**: Bcrypt password hashing + PyJWT access & refresh tokens

### Modular AI Service Layer
The AI engine is built on an abstract provider pattern (`BaseAIService` in `app/services/ai/base.py`):
- **Provider Switching**: Controlled entirely via `AI_PROVIDER` environment variable (`mock`, `gemini`, `openai`, `local`).
- **Zero Hardcoded Secrets**: All API keys are loaded strictly from `.env`.
- **Heuristic Mock Provider**: High-fidelity, deterministic local testing engine providing multimodal keyword scoring, geo-proximity duplicate matching (within 75m radius), multi-problem decomposition, and cascade risk calculation.

---

## 4. Initial Database Schema Models

The schema is organized into 8 interconnected models in `backend/app/models/`:

1. **`User`**: Identity with bcrypt hashes, active state, and `Role` enum (`citizen`, `municipal_authority`, `government_official`, `admin`).
2. **`Department`**: Municipal bodies (`ROADS`, `WATER`, `SANITATION`, `POWER`, `DRAINAGE`).
3. **`Engineer`**: Field personnel with location coordinates, specialization, and availability status.
4. **`Complaint`**: Central record with unique tracking ID (`CIV-XXXXXXXX`), geo coordinates, media URLs, voice note links, status, and priority.
5. **`SubProblem`**: Child records created when AI detects multiple distinct issues within a single citizen submission.
6. **`AIResult`**: Detailed inference metadata (confidence score, fake probability, duplicate probability, target duplicate complaint ID, and risk score).
7. **`Infrastructure`**: Physical telemetry nodes (road segments, drainage canals, substations) with health scores and population impact radii.
8. **`AuditLog`**: Immutable event trail recording actor, action, resource, timestamp, and IP address.

---

## 5. Security & Authentication Architecture

1. **Password Security**: Passwords are hashed with salted bcrypt (cost factor 12). Plaintext passwords are never stored or logged.
2. **Access & Refresh Token Flow**:
   - **Access Token**: Short-lived (default 60 minutes) JWT signed with `JWT_SECRET_KEY`.
   - **Refresh Token**: Long-lived (default 7 days) JWT signed with `JWT_REFRESH_SECRET_KEY` sent to `/api/v1/auth/refresh` to renew sessions transparently.
3. **Role-Based Guards**: FastAPI dependency `require_roles([Role.MUNICIPAL_AUTHORITY, Role.ADMIN])` secures sensitive routes at the gateway level.
4. **Audit Trail**: Every authentication event, complaint status update, and administrative action is appended to `audit_logs`.

---

## 6. Getting Started & Running the Project

### Prerequisites
- Python 3.10+ (Tested on Python 3.14)
- Node.js 18+ & npm (Tested on Node v24.19)

---

### Step 1: Running the Backend

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```

2. (Optional) Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate      # Windows
   # source .venv/bin/activate # Linux/Mac
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Verify or customize `.env`:
   ```bash
   # Copy example if not present
   cp .env.example .env
   ```

5. Run the FastAPI development server:
   ```bash
   python run.py
   ```
   *The backend will automatically start on `http://localhost:8000`.*
   - **Interactive OpenAPI Documentation**: `http://localhost:8000/docs`
   - **Health Check Probe**: `http://localhost:8000/api/v1/health`

---

### Step 2: Running the Frontend

1. In a separate terminal, navigate to `frontend/`:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will launch on `http://localhost:5173`.*

---

### Step 3: Default Demo Accounts for Testing

The system automatically seeds demo accounts for immediate role evaluation on initial startup:

| Role | Email | Password | Pre-configured Context |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@civicai.org` | `Password123!` | Standard citizen profile |
| **Municipal Authority** | `officer@civicai.org` | `Password123!` | Roads Department Officer |
| **Government Official** | `commissioner@civicai.org` | `Password123!` | City Commissioner with Twin access |
| **Admin** | `admin@civicai.org` | `Password123!` | System Administrator & Audit Auditor |

*Tip: You can also use the **Role Switcher** dropdown in the top navbar to instantly test different role perspectives during demos.*
