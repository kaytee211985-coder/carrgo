"""Read-only catalog of freight sources supported by the integration roadmap.

This endpoint intentionally does not claim a provider is connected. Live access
requires credentials and, where applicable, written API/partner authorization.
"""

from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.models.user import User
from app.services.dat_one import dat_one_readiness
from app.services.uber_freight import uber_freight_readiness

router = APIRouter(prefix="/brokers", tags=["brokers"])

SOURCES = [
    {
        "id": "dat_one",
        "name": "DAT One",
        "category": "Load board",
        "access_mode": "Partner/API access",
        "connection_status": "not_configured",
        "setup_requirement": "DAT-approved API access and credentials",
        "notes": "Import or sync loads only through an authorized DAT integration.",
    },
    {
        "id": "truckstop",
        "name": "Truckstop",
        "category": "Load board",
        "access_mode": "Partner/API access",
        "connection_status": "not_configured",
        "setup_requirement": "Truckstop-approved API access and credentials",
        "notes": "Use an authorized account or partner integration; no portal scraping.",
    },
    {
        "id": "uber_freight",
        "name": "Uber Freight",
        "category": "Digital freight network",
        "access_mode": "Partner/account access",
        "connection_status": "not_configured",
        "setup_requirement": "Eligible Uber Freight account and approved integration access",
        "notes": "Official developer portal offers quote, shipment, tracking/visibility, and document APIs. Testing and production access require Uber Freight approval and provisioning.",
    },
    {
        "id": "ch_robinson",
        "name": "C.H. Robinson",
        "category": "Freight brokerage",
        "access_mode": "Direct account / approved API",
        "connection_status": "not_configured",
        "setup_requirement": "Active business relationship and approved integration access",
        "notes": "No automated portal access is enabled by this catalog.",
    },
    {
        "id": "tql",
        "name": "TQL",
        "category": "Freight brokerage",
        "access_mode": "Direct account / approved API",
        "connection_status": "not_configured",
        "setup_requirement": "Active business relationship and approved integration access",
        "notes": "Provider authorization is required before automating data exchange.",
    },
    {
        "id": "rxo",
        "name": "RXO",
        "category": "Freight brokerage",
        "access_mode": "Direct account / approved API",
        "connection_status": "not_configured",
        "setup_requirement": "Active business relationship and approved integration access",
        "notes": "Provider authorization is required before automating data exchange.",
    },
    {
        "id": "coyote",
        "name": "Coyote Logistics",
        "category": "Freight brokerage",
        "access_mode": "Direct account / approved API",
        "connection_status": "not_configured",
        "setup_requirement": "Active business relationship and approved integration access",
        "notes": "Provider authorization is required before automating data exchange.",
    },
    {
        "id": "echo",
        "name": "Echo Global Logistics",
        "category": "Freight brokerage",
        "access_mode": "Direct account / approved API",
        "connection_status": "not_configured",
        "setup_requirement": "Active business relationship and approved integration access",
        "notes": "Provider authorization is required before automating data exchange.",
    },
    {
        "id": "manual",
        "name": "Manual load entry / CSV",
        "category": "Universal import",
        "access_mode": "Available now",
        "connection_status": "available",
        "setup_requirement": "No provider credentials required",
        "notes": "Use manual entry or an exported file where the provider permits it.",
    },
]


@router.get("/dat/status")
async def get_dat_status(
    current_user: User = Depends(get_current_user),
):
    """Return safe DAT setup status; never return credential values."""
    return dat_one_readiness()


@router.get("/uber-freight/status")
async def get_uber_freight_status(
    current_user: User = Depends(get_current_user),
):
    """Return safe Uber Freight setup status; never return credential values."""
    return uber_freight_readiness()


@router.get("/sources")
async def list_broker_sources(
    current_user: User = Depends(get_current_user),
):
    """Return supported source options without exposing or storing credentials."""
    return {
        "items": SOURCES,
        "live_connections_enabled": False,
        "notice": (
            "Sources marked not_configured are catalog entries, not live "
            "connections. API access must be obtained from each provider. "
            "Carrgo will not scrape broker portals or bypass access controls."
        ),
    }
