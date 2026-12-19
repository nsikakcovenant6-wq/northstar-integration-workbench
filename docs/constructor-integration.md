# Constructor integration adapter

This project now contains a server-side adapter for three separate Constructor workflows. It remains in local-demo mode until real account credentials and a test index are configured.

## Credential separation

- `CONSTRUCTOR_API_KEY`: public index identifier. It selects the Constructor index.
- `CONSTRUCTOR_API_TOKEN`: private API token used for catalogue management requests. The current upload adapter uses HTTP Basic authentication with the token as the username and an empty password.
- `CONSTRUCTOR_SECURITY_TOKEN`: separate Constructor-issued security token required for backend search requests. It is not the catalogue API token.
- `CONSTRUCTOR_BEACON_URL`: optional site-specific JavaScript beacon URL supplied by Constructor. Do not guess this URL. The browser loads it only after the visitor explicitly enables tracking in the demo.

Copy `.env.example` to `.env`, set a strong `INTEGRATION_ADMIN_TOKEN`, then populate the Constructor values obtained from your account/contact. Never commit `.env`, place private tokens in browser code, or expose them in screenshots or recordings.

## Catalogue workflow

1. `POST /api/catalogue/validate` validates the local product feed.
2. `GET /api/catalogue/constructor-export` maps records to Constructor's item payload shape for inspection.
3. `POST /api/constructor/catalog-upload` submits the mapped records to `PUT https://ac.cnstrc.com/v2/items?key=...&section=...`.
4. Constructor processes catalog updates asynchronously. The response contains a task reference; inspect processing status using the account's documented task workflow/dashboard. A successful HTTP response means accepted, not necessarily fully indexed.

The upload route also requires the `x-integration-admin-token` request header to match `INTEGRATION_ADMIN_TOKEN`. The upload route blocks ingestion when required fields, duplicate IDs, invalid prices, stock types or invalid image/product URLs are detected. Missing description/image values and placeholder `.example` product URLs are advisory warnings during local validation. Before a real upload, `PUBLIC_SITE_URL` must point to your deployed storefront so each product URL resolves to a real product page. Missing description/image values are advisory warnings.

## Search workflow

`GET /api/constructor/search` calls Constructor's public search results endpoint from the server. It requires the index API key and Constructor-issued backend security token. The adapter forwards the browser User-Agent and client IP and passes client/session identifiers, query, pagination and configured facet filters. Search results are not cached.

The browser's storefront has a provider selector: Local demo engine or Constructor live API. The live option will return a configuration error until the required credentials and a populated test index are available.

## Behavioural tracking

The local event store continues to record demo search, result-click and add-to-cart events. For Constructor tracking, the storefront exposes product ID/name/price and add-to-cart data attributes and passes `request` plus `result_id` in the `cnstrc-data` JSON script when live Constructor search results are displayed. The visitor must explicitly enable tracking, and the site-specific beacon URL must be supplied by Constructor. The beacon is not fabricated or loaded by default.

Before production, configure the site's consent management platform and follow Constructor's tracking-consent requirements. Confirm search/browse result-load and click event payloads using Constructor's Data Attributes Validator Extension and integration team's QA guidance.

## Useful endpoints

- `GET /api/diagnostics/search?term=waterproof%20backpack`
- `GET /api/constructor/status`
- `POST /api/catalogue/validate`
- `GET /api/catalogue/constructor-export`
- `POST /api/constructor/catalog-upload`
- `GET /api/constructor/search?term=trail%20shoe`

## References

- Constructor authentication: https://docs.constructor.com/reference/main-authentication
- Create or replace items: https://docs.constructor.com/reference/v2-items-create-or-replace-items
- Search results: https://docs.constructor.com/reference/v1-search-get-search-results
- Product catalog guidance: https://docs.constructor.com/docs/integrating-with-constructor-product-catalog
- Backend integration options: https://docs.constructor.com/docs/integrating-with-constructor-retrieving-results-integration-approaches-backend-integration-options
- Behavioral tracking: https://docs.constructor.com/docs/integrating-with-constructor-behavioral-tracking

### Identity and consent alignment

The live-search UI requires the visitor to enable tracking and the configured Constructor beacon to establish `ConstructorioID_client_id` and `ConstructorioID_session_id` cookies. The backend search adapter forwards those identifiers. It does not invent a browser identity when the beacon cookies are absent. In a real deployment, integrate this flow with the merchant's consent management platform and follow Constructor's separate no-consent backend guidance rather than treating this demo checkbox as a production consent manager.


## Product image URLs

The demo stores sample product imagery under `public/images/` and keeps site-relative paths in its local catalogue. Before Constructor catalogue ingestion, set `PUBLIC_SITE_URL` to the deployed HTTPS origin. The adapter converts those paths into absolute HTTPS image URLs. Sample product photography is AI-generated for demonstration and must be replaced with merchant-approved product assets for a real customer integration.
