"""DAT One integration readiness checks.

No undocumented API URLs, endpoints, or authentication flows are assumed here.
Live calls are intentionally blocked until DAT grants API access and Carrgo's
adapter is implemented against the account-specific developer documentation.
"""

from app.config import settings


def dat_one_readiness() -> dict:
    service_account_configured = bool(
        settings.dat_service_account_username
        and settings.dat_service_account_password
    )
    user_configured = bool(settings.dat_user_email)
    approved = settings.dat_api_access_approved

    ready = approved and service_account_configured and user_configured
    return {
        "provider": "DAT One",
        "status": "credentials_configured" if ready else "setup_required",
        "api_access_approved": approved,
        "service_account_configured": service_account_configured,
        "user_identity_configured": user_configured,
        "live_api_enabled": False,
        "missing_requirements": [
            item
            for condition, item in [
                (approved, "DAT API access approval"),
                (service_account_configured, "DAT service-account credentials"),
                (user_configured, "DAT user email with required Connexion and Load Board seats"),
            ]
            if not condition
        ],
        "notice": (
            "Credentials being present does not mean DAT authentication has been "
            "tested. Live API requests remain disabled until the official DAT "
            "developer documentation is reviewed and the integration is certified."
        ),
    }
