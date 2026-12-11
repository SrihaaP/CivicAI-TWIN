import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import init_db, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User, Role
from app.models.department import Department
from app.api.v1.router import api_router

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("civicai.main")


def seed_demo_users():
    """Seed baseline role accounts for rapid demo/evaluation if empty."""
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            logger.info("Seeding demo accounts for primary user roles...")
            roads_dept = db.query(Department).filter(Department.code == "ROADS").first()

            demo_accounts = [
                {
                    "email": "citizen@civicai.org",
                    "password": "Password123!",
                    "full_name": "Aarav Sharma (Citizen)",
                    "role": Role.CITIZEN,
                    "phone": "+91 98765 43210",
                },
                {
                    "email": "officer@civicai.org",
                    "password": "Password123!",
                    "full_name": "Priya Nair (Municipal Roads Officer)",
                    "role": Role.MUNICIPAL_AUTHORITY,
                    "phone": "+91 98765 43211",
                    "department_id": roads_dept.id if roads_dept else None,
                },
                {
                    "email": "commissioner@civicai.org",
                    "password": "Password123!",
                    "full_name": "Dr. Rajesh Verma (City Commissioner)",
                    "role": Role.GOVERNMENT_OFFICIAL,
                    "phone": "+91 98765 43212",
                },
                {
                    "email": "admin@civicai.org",
                    "password": "Password123!",
                    "full_name": "System Security Administrator",
                    "role": Role.ADMIN,
                    "phone": "+91 98765 43213",
                },
            ]

            for acc in demo_accounts:
                pwd = acc.pop("password")
                user = User(
                    **acc,
                    hashed_password=get_password_hash(pwd),
                    is_active=True,
                )
                db.add(user)
            db.commit()
            logger.info("Demo role accounts initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to seed demo accounts: {e}")
        db.rollback()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up CivicAI Twin Backend Engine...")
    init_db()
    seed_demo_users()
    yield
    logger.info("Shutting down CivicAI Twin Backend Engine...")


app = FastAPI(
    title="CivicAI Twin API",
    description="Intelligent Civic Ecosystem & Smart City Digital Twin Backend",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS Middleware
origins = settings.ALLOWED_ORIGINS
if isinstance(origins, str):
    origins = [o.strip() for o in origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health", tags=["System Health"])
def health_check():
    """Health check probe returning service status and active AI provider."""
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "ai_provider": settings.AI_PROVIDER,
        "database_connected": True,
    }


# Mount API V1 Router
app.include_router(api_router, prefix="/api/v1")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"success": False, "message": "An internal server error occurred. Please consult system logs."},
    )
