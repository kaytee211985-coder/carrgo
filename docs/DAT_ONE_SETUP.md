# DAT One integration setup

Carrgo's DAT One work is currently a **readiness foundation**, not a live API connector.

## 1. Request API access

1. Sign in or create an account at the [DAT Developer Portal](https://developer.dat.com/_/login).
2. Contact [DAT Developer Support](mailto:developersupport@dat.com) and request API access for Carrgo's TMS integration.
3. Ask DAT which API products and scopes your account is approved to use, and request the current API specification, sandbox/test environment details, authentication instructions, and certification requirements.
4. Confirm that your subscription and user seats meet the requirements for the specific operations you want.

DAT's published REST API FAQ says a REST integration uses an organization/service account plus a user identity. The user needs a DAT Connexion seat and a Load Board seat to search/post loads and trucks. Rate requests have additional RateView seat/subscription requirements. Confirm current requirements with DAT before implementation.

## 2. Store credentials safely

After DAT provisions credentials, add them only to the **backend hosting provider's environment variables**:

- `DAT_API_ACCESS_APPROVED=true` only after DAT confirms API access.
- `DAT_SERVICE_ACCOUNT_USERNAME`
- `DAT_SERVICE_ACCOUNT_PASSWORD`
- `DAT_USER_EMAIL`

Do not put DAT passwords in the frontend, GitHub source, screenshots, chat messages, or public issue comments. Do not use your ordinary DAT account password as a substitute for an integration credential.

## 3. Check Carrgo readiness

The authenticated endpoint `GET /api/brokers/dat/status` reports whether the approval flag, service-account fields, and user identity are configured. It never returns secret values.

**Important:** A configured status is not a successful authentication test. Live API calls remain disabled until the official DAT developer documentation is available to implement the correct authentication and endpoints, and DAT's certification requirements are met.

## 4. Scope of the first live milestone

Once approved documentation is supplied, implement in this order:

1. Authenticate using DAT's documented service-account and user-level flow.
2. Verify credentials against DAT's sandbox/test environment.
3. Search loads with DAT-approved filters and map responses into Carrgo's load model.
4. Add pagination, rate limits, retries, audit logs, and clear source attribution.
5. Add load posting, booking, or other write operations only if the account's approved scopes and DAT certification permit them.

Carrgo must not scrape DAT One web pages, bypass access controls, or claim simulated/demo data is live DAT data.
