# FMCSA Carrier Lead Discovery

Carrgo includes a backend integration for the public FMCSA Motor Carrier Census (Socrata dataset `az4n-8mr2`).

## Endpoints

All endpoints require a Carrgo authenticated user token.

- `POST /api/fmcsa/leads/search` — search the public census without saving results.
- `POST /api/fmcsa/leads/import` — fetch and save prospects to the signed-in user's prospect list.
- `GET /api/fmcsa/leads` — list only the signed-in user's saved prospects. Optional `?state=TX` filter.

Example request:

```json
{
  "states": ["TX"],
  "min_power_units": 10,
  "active_only": true,
  "limit": 100
}
```

The API requires one or more explicit state codes and limits a request to 500 results. Nationwide unbounded scans are disabled. The optional Socrata app token is not required for ordinary use.

## Data and safety

The census supplies DOT number, legal name, phone, physical address, power-unit/truck/driver counts and cargo information. It does not provide MC authority or insurance verification. FMCSA prospects are stored separately from the dispatch carrier table and always start with `qualification_status=unverified`. Importing or refreshing a prospect never sets authority, insurance or compliance flags to true.

This feature does not initiate calls, send email, submit broker bids, book loads, or enrich email addresses. Review each prospect and complete independent authority/insurance checks before adding a carrier to dispatch.

## Operational notes

The integration uses the existing `httpx` backend dependency and the public FMCSA Socrata endpoint. Database table creation is handled by Carrgo's existing startup metadata initialization. For production deployments, use a durable database and proper schema migrations rather than ephemeral SQLite storage.
