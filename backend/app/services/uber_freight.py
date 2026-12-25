"""Uber Freight integration readiness checks.

This is setup scaffolding only. The public developer portal requires account
registration and staff approval/provisioning before API testing. Do not infer
production endpoints, scopes, or authentication behavior from third-party
catalogs; implement against the approved provider documentation.
"""

from app.config import settings


def uber_freight_readiness() -> dict:
    credentials_configured = bool(
        settings.uber_freight_client_id and settings.uber_freight_client_secret
    )
    approved = settings.uber_freight_api_access_approved
    return {
        "provider": "Uber Freight",
        "status": "credentials_configured" if approved and credentials_configured else "setup_required",
        "api_access_approved": approved,
        "client_credentials_configured": credentials_configured,
        "live_api_enabled": False,
        "missing_requirements": [
            item
            for condition, item in [
                (approved, "Uber Freight API access approval and organization provisioning"),
                (credentials_configured, "Uber Freight-issued integration credentials"),
            ]
            if not condition
        ],
        "notice": (
            "This readiness check does not authenticate with Uber Freight. Live requests "
            "remain disabled until the approved API documentation, environment, scopes, "
            "and certification requirements are confirmed and implemented."
        ),
    }
