from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User, Role
from app.schemas.user import UserRead
from app.api.deps import require_roles

router = APIRouter()


@router.get("/", response_model=List[UserRead])
def list_users(
    current_user: User = Depends(require_roles([Role.ADMIN, Role.MUNICIPAL_AUTHORITY, Role.GOVERNMENT_OFFICIAL])),
    db: Session = Depends(get_db),
):
    """List registered users across departments."""
    users = db.query(User).limit(100).all()
    return [UserRead.model_validate(u) for u in users]
