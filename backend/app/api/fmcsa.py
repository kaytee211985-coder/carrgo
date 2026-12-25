from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.database import get_db
from app.models.fmcsa_prospect import FMCSAProspect
from app.models.user import User
from app.schemas.fmcsa import FMCSASearchRequest, FMCSAProspectResponse
from app.services.fmcsa import search_fmcsa_carriers

router = APIRouter(prefix="/fmcsa", tags=["FMCSA lead discovery"])


@router.post("/leads/search")
async def search_leads(
    payload: FMCSASearchRequest,
    current_user: User = Depends(get_current_user),
):
    """Search public FMCSA census data; results are not saved or compliance-approved."""
    try:
        leads = await search_fmcsa_carriers(
            states=payload.states,
            min_power_units=payload.min_power_units,
            active_only=payload.active_only,
            limit=payload.limit,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="FMCSA census is temporarily unavailable") from exc
    return {"count": len(leads), "source": "FMCSA public motor carrier census", "leads": leads}


@router.post("/leads/import")
async def import_leads(
    payload: FMCSASearchRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Save matching prospects to this user's prospect list, deduplicated by DOT."""
    try:
        leads = await search_fmcsa_carriers(
            states=payload.states,
            min_power_units=payload.min_power_units,
            active_only=payload.active_only,
            limit=payload.limit,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="FMCSA census is temporarily unavailable") from exc

    created = 0
    updated = 0
    for lead in leads:
        existing_result = await db.execute(
            select(FMCSAProspect).where(
                FMCSAProspect.user_id == current_user.id,
                FMCSAProspect.dot_number == lead["dot_number"],
            )
        )
        prospect = existing_result.scalar_one_or_none()
        if prospect is None:
            db.add(FMCSAProspect(**lead, user_id=current_user.id))
            created += 1
        else:
            for key, value in lead.items():
                setattr(prospect, key, value)
            # Refreshing public census data must never imply compliance approval.
            prospect.qualification_status = "unverified"
            updated += 1

    await db.commit()
    return {"matched": len(leads), "created": created, "updated": updated,
            "qualification_status": "unverified"}


@router.get("/leads", response_model=list[FMCSAProspectResponse])
async def list_saved_leads(
    state: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(FMCSAProspect).where(FMCSAProspect.user_id == current_user.id)
    if state:
        query = query.where(FMCSAProspect.state == state.strip().upper())
    query = query.order_by(FMCSAProspect.legal_name)
    result = await db.execute(query)
    return list(result.scalars().all())
