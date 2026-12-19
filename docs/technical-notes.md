# Technical Notes

## Integration boundary

The application supports two search providers: the local demonstration engine and an optional Constructor adapter. The storefront maps both result formats into a shared product-card model. Provider credentials remain server-side.

## Diagnostic workflow

1. Confirm service health with `GET /api/health`.
2. Validate the catalogue with `POST /api/catalogue/validate`.
3. Inspect the mapped Constructor payload with `GET /api/catalogue/constructor-export`.
4. Reproduce a local query with `GET /api/search` or run `GET /api/diagnostics/search?term=...` for zero-result analysis.
5. Check Constructor configuration with `GET /api/constructor/status`.
6. After credentials and a populated test index are available, compare live Constructor response data with the storefront rendering.
7. Inspect event instrumentation and verify result IDs and visitor/session identity match the live response.
8. Add a regression test before closing an issue.

## Production hardening checklist

- Durable catalogue and event storage
- Full authentication and authorization for ingestion operations
- CSRF protection, rate limiting and audit logs
- Structured logs, metrics and tracing
- Input schema validation and API versioning
- Idempotent ingestion, bounded retries and task-status polling
- Provider-specific contract tests against a test index
- Privacy controls, retention policy and consent management for behavioural events
- CI pipeline and deployment checks
