# Northstar Integration Lab

An independent ecommerce integration engineering workbench built to demonstrate the customer integration lifecycle relevant to a Technical Integration Specialist: catalogue modelling and validation, product discovery, API diagnostics, event instrumentation, and technical documentation.

**Important:** This is an independent portfolio project, not an official Constructor product and not a live Constructor integration unless the owner configures a real Constructor test index and credentials.

## What it demonstrates

- Product catalogue inspection and quality validation (duplicate IDs, required fields, price types, stock flags and secure asset URLs).
- Export of normalized product records to a Constructor-style item payload.
- A server-side Constructor catalogue upload adapter using the documented `PUT /v2/items` endpoint.
- A server-side live search adapter with separate API key and Constructor-issued backend security token configuration.
- Local search fallback for a zero-credential demo.
- Search, facets, sorting, pagination and shopper event simulation.
- A storefront with Constructor beacon-ready data attributes and result ID/request handoff.
- Zero-result search diagnostics with token coverage and troubleshooting recommendations.
- API explorer, integration status, troubleshooting documentation and automated tests.

## Brand and sample imagery

Northstar uses an original geometric SVG mark and favicon. The sample catalogue includes AI-generated studio product imagery stored locally under `public/images/`; these are illustrative demo assets, not photographs of inventory available for purchase. When deploying, set `PUBLIC_SITE_URL` to the deployed HTTPS origin so catalogue ingestion sends absolute image and product URLs.

## Run locally

Requirements: Node.js 20+

```bash
npm install
npm run generate
npm test
npm run check
npm start
```

Open http://localhost:3000.

## Enable Constructor test integration

1. Obtain a development/test index and API key from Constructor.
2. Obtain an API token with the required catalogue write permission for that index.
3. For backend search, request the separate Constructor-issued security token from your Constructor integration contact. The security token is not the same as the catalogue API token.
4. Obtain the site-specific beacon URL from Constructor if you want the beacon-based behavioural tracking flow.
5. Deploy the storefront and implement working `/products/:id` detail pages; set `PUBLIC_SITE_URL` to the deployed domain. The upload adapter blocks placeholder `.example` links.
6. Copy `.env.example` to `.env` and set the values, including a strong `INTEGRATION_ADMIN_TOKEN` to protect catalogue uploads. Never commit `.env`.
7. Restart the server, validate the catalogue, then upload it to the test index.
8. Check the asynchronous ingestion task result before switching the storefront to Constructor live search.
9. Enable behavioural tracking only with appropriate consent and after the beacon is configured.

See [docs/constructor-integration.md](docs/constructor-integration.md) for credential separation, endpoint details and QA guidance.

## API endpoints

- `GET /api/health`
- `GET /api/search`
- `GET /api/events`
- `POST /api/events`
- `GET /api/catalogue/summary`
- `POST /api/catalogue/validate`
- `GET /api/catalogue/constructor-export`
- `GET /api/diagnostics/search?term=waterproof%20backpack`
- `GET /api/constructor/status`
- `GET /api/constructor/search`
- `POST /api/constructor/catalog-upload`

## Security notes

Private credentials are read only from server environment variables. The API token and security token are never returned by status/config endpoints or embedded in frontend code. The upload endpoint requires `INTEGRATION_ADMIN_TOKEN`, but this lightweight demo guard is not a substitute for full production authentication, authorization, CSRF protection, rate limits and audit logging. Add those controls before public production use.

## Testing

```bash
npm test
npm run check
```

Tests cover local search and catalogue validation/mapping. Live Constructor requests require a real account and cannot be verified without its credentials and test index.
