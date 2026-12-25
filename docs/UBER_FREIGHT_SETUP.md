# Uber Freight integration setup

Carrgo's Uber Freight work is currently a **readiness foundation**, not a live API connector.

## Official developer access

1. Create or sign in to an account at the [Uber Freight Developer Portal](https://developer.uberfreight.com/get-started).
2. Register and specify which APIs Carrgo needs. The official portal lists Quotes, Shipments, Tracking and Visibility, and Documents.
3. Complete email verification. Viewing public API information does not grant permission to test or connect.
4. Contact [Uber Freight API Support](mailto:ufapisupport@uberfreight.com). Ask for organization setup (if this is the first account), API approval, provisioning, test-environment access, current API specifications, and any certification or commercial requirements.

Uber Freight's official getting-started page says accounts must be approved and provisioned by Uber Freight staff before connecting/testing. If this is the organization's first account, an Uber Freight representative may need to set up the organization first.

## API Evangelist repository

The supplied [api-evangelist/uber-freight repository](https://github.com/api-evangelist/uber-freight) is an independent third-party API profile. Its own README says it is not Uber Freight's API implementation and contains no software. Treat it as a discovery/reference catalog only. Do not copy unverified endpoint paths, scopes, token URLs, or payload schemas into production code.

## Store credentials safely

After Uber Freight provisions the integration, add the issued client ID and secret only to the backend hosting provider's environment variables:

- `UBER_FREIGHT_API_ACCESS_APPROVED=true` only after Uber Freight confirms approval.
- `UBER_FREIGHT_CLIENT_ID`
- `UBER_FREIGHT_CLIENT_SECRET`

Never put secrets in frontend/Vercel client-side variables, GitHub source, screenshots, chat messages, or public issue comments.

## Carrgo readiness endpoint

The authenticated endpoint `GET /api/brokers/uber-freight/status` reports whether the approval flag and credential fields are configured. It never returns secret values. A configured status is not a successful authentication test.

## Implementation sequence after approval

1. Review the account-specific official API documentation and confirm exact auth grant, token URL, scopes, base URLs, and sandbox/production environments.
2. Implement token handling and secure secret storage using the approved spec.
3. Test read-only quote/shipment lookups in the approved test environment, with request IDs, redacted logs, rate-limit handling, retries, and audit records.
4. Add shipment tendering, booking, cancellation, tracking updates, or document operations only where explicitly approved and gated by Carrgo user permissions and confirmation.

Carrgo must not scrape the developer portal, bypass access controls, or represent simulated/demo data as live provider data.
