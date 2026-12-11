import logging
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.core.config import settings

logger = logging.getLogger("civicai.database")

# Configure database engine based on dialect
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=settings.DEBUG and not settings.DATABASE_URL.startswith("sqlite"),
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """FastAPI database session dependency."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Initialize database tables and seed baseline municipal departments."""
    # Import all models to ensure they are registered with Base metadata
    import app.models  # noqa: F401
    from app.models.department import Department

    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)

    # Seed baseline municipal departments if empty
    db = SessionLocal()
    try:
        existing = db.query(Department).first()
        if not existing:
            default_departments = [
                {"name": "Roads & Bridges", "code": "ROADS", "description": "Potholes, road damage, footpaths, signals, bridges"},
                {"name": "Water & Sewage", "code": "WATER", "description": "Water pipe leakages, low pressure, contaminated water, sewage leaks"},
                {"name": "Sanitation & Waste", "code": "SANITATION", "description": "Garbage accumulation, dead animals, illegal dumping, public toilets"},
                {"name": "Electricity & Power", "code": "POWER", "description": "Broken streetlights, fallen poles, exposed wires, transformer faults"},
                {"name": "Drainage & Flood Control", "code": "DRAINAGE", "description": "Blocked storm drains, overflowing culverts, waterlogging, flood gates"},
            ]
            for dept_data in default_departments:
                dept = Department(**dept_data)
                db.add(dept)
            db.commit()
            logger.info("Default municipal departments seeded successfully.")
    except Exception as e:
        logger.error(f"Error seeding initial database records: {e}")
        db.rollback()
    finally:
        db.close()
