"""FMCSA Motor Carrier Census access using the public Socrata dataset."""
from __future__ import annotations

import re
from typing import Any

import httpx

CENSUS_URL = "https://data.transportation.gov/resource/az4n-8mr2.json"
VALID_STATE_CODES = frozenset(
    "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS "
    "MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV "
    "WI WY DC PR GU VI AS MP AB BC MB NB NL NS NT NU ON PE QC SK YT".split()
)
COLUMNS = (
    "dot_number,legal_name,phone,phy_street,phy_city,phy_state,phy_zip,"
    "power_units,truck_units,total_drivers,carrier_operation,status_code,"
    "crgo_cargoothr_desc"
)
PHONE_NON_DIGITS = re.compile(r"\D")


def _integer(value: Any) -> int:
    try:
        return int(float(value or 0))
    except (TypeError, ValueError):
        return 0


def _phone(value: str | None) -> str:
    digits = PHONE_NON_DIGITS.sub("", value or "")
    if len(digits) == 11 and digits.startswith("1"):
        digits = digits[1:]
    if len(digits) == 10:
        return f"+1{digits}"
    return ""


def _validate_states(states: list[str] | None) -> list[str]:
    normalized = [state.strip().upper() for state in (states or []) if state.strip()]
    invalid = sorted(set(normalized) - VALID_STATE_CODES)
    if invalid:
        raise ValueError(f"Unrecognized state code(s): {', '.join(invalid)}")
    return list(dict.fromkeys(normalized))


async def search_fmcsa_carriers(
    states: list[str] | None = None,
    min_power_units: int = 0,
    active_only: bool = True,
    limit: int = 100,
) -> list[dict[str, Any]]:
    """Fetch a bounded page, normalize fields, filter fleet size, dedupe by DOT."""
    if min_power_units < 0:
        raise ValueError("min_power_units cannot be negative")
    states = _validate_states(states)
    if not states:
        raise ValueError("At least one state is required; nationwide scans are disabled")
    if not 1 <= limit <= 500:
        raise ValueError("limit must be between 1 and 500")

    clauses = [f"phy_state IN ({','.join(repr(s) for s in states)})"]
    if active_only:
        clauses.append("status_code='A'")
    page_size = 1000
    base_params = {
        "$select": COLUMNS,
        "$where": " AND ".join(clauses),
        "$order": "dot_number",
        "$limit": page_size,
    }
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    offset = 0
    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
        while len(results) < limit:
            response = await client.get(
                CENSUS_URL, params={**base_params, "$offset": offset}
            )
            response.raise_for_status()
            rows = response.json()
            for row in rows:
                dot = str(row.get("dot_number") or "").strip()
                if not dot or dot in seen:
                    continue
                seen.add(dot)
                units = _integer(row.get("power_units"))
                if units < min_power_units:
                    continue
                results.append({
                    "dot_number": dot,
                    "legal_name": str(row.get("legal_name") or "").strip(),
                    "phone": _phone(row.get("phone")),
                    "street": str(row.get("phy_street") or "").strip(),
                    "city": str(row.get("phy_city") or "").strip(),
                    "state": str(row.get("phy_state") or "").strip().upper(),
                    "zip_code": str(row.get("phy_zip") or "").strip(),
                    "power_units": units,
                    "truck_units": _integer(row.get("truck_units")),
                    "total_drivers": _integer(row.get("total_drivers")),
                    "cargo": str(row.get("crgo_cargoothr_desc") or "").strip(),
                    "source_status": "active" if row.get("status_code") == "A" else "inactive",
                    "qualification_status": "unverified",
                })
                if len(results) >= limit:
                    break
            if len(rows) < page_size:
                break
            offset += page_size
    return results
