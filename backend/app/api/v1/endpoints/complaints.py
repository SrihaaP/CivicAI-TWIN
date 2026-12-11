import uuid
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User, Role
from app.models.department import Department
from app.models.complaint import Complaint, SubProblem, ComplaintStatus, ComplaintPriority
from app.models.ai_result import AIResult
from app.schemas.complaint import ComplaintCreate, ComplaintRead
from app.api.deps import get_current_user, require_roles, log_audit
from app.services.ai.factory import get_ai_service

router = APIRouter()


@router.post("/", response_model=ComplaintRead, status_code=status.HTTP_201_CREATED)
def submit_complaint(
    payload: ComplaintCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Submit a civic complaint with automated multimodal AI verification, duplicate detection,
    multi-problem decomposition, and department routing."""
    # Fetch recent active complaints to run proximity duplicate detection
    recent_complaints = db.query(Complaint).order_by(Complaint.created_at.desc()).limit(100).all()
    existing_items = [
        {"id": c.id, "title": c.title, "category": c.category, "latitude": c.latitude, "longitude": c.longitude}
        for c in recent_complaints
    ]

    # Run AI Analysis Service
    ai_service = get_ai_service()
    ai_analysis = ai_service.analyze_complaint(
        title=payload.title,
        description=payload.description,
        category=payload.category,
        media_urls=payload.media_urls,
        voice_url=payload.voice_recording_url,
        latitude=payload.latitude,
        longitude=payload.longitude,
        existing_complaints=existing_items,
    )

    # Determine initial status and priority
    initial_status = ComplaintStatus.VERIFIED
    if ai_analysis.is_duplicate:
        initial_status = ComplaintStatus.DUPLICATE
    elif ai_analysis.is_fake:
        initial_status = ComplaintStatus.REJECTED

    priority_map = {
        "low": ComplaintPriority.LOW,
        "medium": ComplaintPriority.MEDIUM,
        "high": ComplaintPriority.HIGH,
        "critical": ComplaintPriority.CRITICAL,
    }
    assigned_priority = priority_map.get(ai_analysis.suggested_priority.lower(), ComplaintPriority.MEDIUM)

    # Resolve target department
    target_department = None
    if ai_analysis.suggested_department_name:
        target_department = db.query(Department).filter(
            (Department.code == ai_analysis.suggested_department_name) |
            (Department.name.ilike(f"%{ai_analysis.suggested_department_name}%"))
        ).first()

    tracking_id = f"CIV-{uuid.uuid4().hex[:8].upper()}"

    complaint = Complaint(
        tracking_id=tracking_id,
        title=payload.title,
        description=payload.description,
        citizen_id=current_user.id,
        department_id=target_department.id if target_department else None,
        status=initial_status,
        priority=assigned_priority,
        category=ai_analysis.categories[0] if ai_analysis.categories else (payload.category or "General"),
        latitude=payload.latitude,
        longitude=payload.longitude,
        address=payload.address,
        ward=payload.ward or "Ward 12",
        media_urls=payload.media_urls,
        voice_recording_url=payload.voice_recording_url,
    )
    db.add(complaint)
    db.flush()

    # Save AI Result record
    ai_record = AIResult(
        complaint_id=complaint.id,
        detected_categories=ai_analysis.categories,
        confidence_score=ai_analysis.confidence_score,
        fake_probability=ai_analysis.fake_probability,
        is_flagged_fake=ai_analysis.is_fake,
        duplicate_probability=ai_analysis.duplicate_probability,
        duplicate_of_complaint_id=ai_analysis.duplicate_complaint_id,
        risk_score=ai_analysis.risk_score,
        reasoning_notes=ai_analysis.reasoning,
        multi_problem_count=len(ai_analysis.sub_problems) or 1,
    )
    db.add(ai_record)

    # Save multi-problems if detected
    for sub in ai_analysis.sub_problems:
        sub_dept = db.query(Department).filter(Department.code == sub.suggested_department_code).first()
        sub_problem = SubProblem(
            complaint_id=complaint.id,
            title=sub.title,
            description=sub.description,
            detected_department_id=sub_dept.id if sub_dept else None,
            confidence_score=sub.confidence,
            priority=priority_map.get(sub.priority.lower(), ComplaintPriority.MEDIUM),
            status=initial_status,
        )
        db.add(sub_problem)

    db.commit()
    db.refresh(complaint)

    # Log audit event
    log_audit(
        db=db,
        action="COMPLAINT_CREATED",
        resource_type="complaint",
        resource_id=str(complaint.id),
        details={"tracking_id": tracking_id, "status": initial_status.value, "priority": assigned_priority.value},
        user=current_user,
        request=request,
    )

    return ComplaintRead.model_validate(complaint)


@router.get("/", response_model=List[ComplaintRead])
def list_complaints(
    status_filter: Optional[ComplaintStatus] = None,
    priority_filter: Optional[ComplaintPriority] = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List complaints according to the caller's role permissions."""
    query = db.query(Complaint)

    # Role-based visibility isolation
    if current_user.role == Role.CITIZEN:
        query = query.filter(Complaint.citizen_id == current_user.id)
    elif current_user.role == Role.MUNICIPAL_AUTHORITY:
        if current_user.department_id:
            query = query.filter(Complaint.department_id == current_user.department_id)

    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if priority_filter:
        query = query.filter(Complaint.priority == priority_filter)

    complaints = query.order_by(Complaint.created_at.desc()).offset(offset).limit(limit).all()
    return [ComplaintRead.model_validate(c) for c in complaints]


@router.get("/{complaint_id}", response_model=ComplaintRead)
def get_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve details of a specific complaint."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found")

    if current_user.role == Role.CITIZEN and complaint.citizen_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return ComplaintRead.model_validate(complaint)


@router.patch("/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    new_status: ComplaintStatus,
    engineer_id: Optional[int] = None,
    request: Request = None,
    current_user: User = Depends(require_roles([Role.MUNICIPAL_AUTHORITY, Role.ADMIN])),
    db: Session = Depends(get_db),
):
    """Municipal Authority endpoint to update status or assign engineer."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found")

    old_status = complaint.status.value
    complaint.status = new_status
    if engineer_id is not None:
        complaint.engineer_id = engineer_id

    if new_status == ComplaintStatus.RESOLVED:
        complaint.resolved_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(complaint)

    log_audit(
        db=db,
        action="COMPLAINT_STATUS_UPDATED",
        resource_type="complaint",
        resource_id=str(complaint.id),
        details={"old_status": old_status, "new_status": new_status.value, "engineer_id": engineer_id},
        user=current_user,
        request=request,
    )

    return {"success": True, "message": f"Complaint updated to {new_status.value}", "complaint_id": complaint.id}
