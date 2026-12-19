# Provider Adapter Status

The first Constructor-specific adapter is now implemented behind server-side environment configuration. It supports a local fallback so the project remains usable without a Constructor account.

## Implemented

- `validateCatalogue(records)` — required-field, duplicate-ID, price, stock and URL checks.
- `toConstructorItems(records)` — maps the Northstar catalogue to Constructor item records.
- `uploadCatalogue(records)` — submits a batch through the documented `PUT /v2/items` endpoint using a private catalogue API token.
- `searchConstructor(query)` — requests live search results through the documented `/v1/search/{search_query}` endpoint, with a Constructor-issued backend security token and forwarded request context.
- Storefront result mapping — adapts Constructor result objects to the storefront's internal product-card shape.
- Beacon-ready instrumentation — item and add-to-cart data attributes, plus the `cnstrc-data` request/result ID handoff. The actual site-specific beacon URL must be supplied by Constructor and loads only after the visitor enables tracking.

## Still dependent on account access / deployment

- Real catalogue ingestion task acceptance and completion against a Constructor test index.
- Live search request/response validation against that index.
- Actual beacon event receipt and QA with Constructor's Data Attributes Validator Extension.
- Production facet configuration and field mapping with Constructor's integration team.
- Consent management integration, production auth, durable event storage, monitoring and rate limiting.

## Stable internal contract

The storefront can use the local search provider or select Constructor live search. Provider-specific response mapping remains isolated in `src/constructor.js` and the storefront adapter code.

## Credential separation

- API key: selects the index and is not secret.
- API token: authorizes catalogue management operations.
- Constructor-issued security token: authorizes backend search requests; distinct from the API token.
- Site-specific beacon URL: provided by Constructor for web behavioural tracking.

Never expose private tokens in frontend code or commit `.env`.
