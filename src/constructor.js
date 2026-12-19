import { toConstructorItems } from './catalogue.js';
const API_ROOT = 'https://ac.cnstrc.com';
const authHeader = token => `Basic ${Buffer.from(`${token}:`).toString('base64')}`;
export function constructorConfig() {
  return {
    configured: Boolean(process.env.CONSTRUCTOR_API_KEY && process.env.CONSTRUCTOR_API_TOKEN && process.env.CONSTRUCTOR_SECURITY_TOKEN),
    searchConfigured: Boolean(process.env.CONSTRUCTOR_API_KEY && process.env.CONSTRUCTOR_SECURITY_TOKEN),
    securityTokenConfigured: Boolean(process.env.CONSTRUCTOR_SECURITY_TOKEN),
    beaconConfigured: Boolean(process.env.CONSTRUCTOR_BEACON_URL),
    ingestionConfigured: Boolean(process.env.CONSTRUCTOR_API_KEY && process.env.CONSTRUCTOR_API_TOKEN),
    apiKey: process.env.CONSTRUCTOR_API_KEY || '',
    publicSiteConfigured: Boolean(process.env.PUBLIC_SITE_URL),
    section: process.env.CONSTRUCTOR_SECTION || 'Products'
  };
}
export async function uploadCatalogue(products) {
  const config = constructorConfig();
  if (!config.ingestionConfigured) { const e = new Error('Set CONSTRUCTOR_API_KEY and CONSTRUCTOR_API_TOKEN in your server environment before uploading.'); e.status = 503; throw e; }
  const publicOrigin = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL) : null;
  if (!publicOrigin || publicOrigin.protocol !== 'https:' || publicOrigin.hostname.endsWith('.example')) { const e = new Error('Set PUBLIC_SITE_URL to your real deployed HTTPS storefront domain before uploading. Constructor product links must lead to live product detail pages.'); e.status = 422; throw e; }
  const items = toConstructorItems(products);
  const url = new URL('/v2/items', API_ROOT);
  url.searchParams.set('key', config.apiKey);
  url.searchParams.set('section', config.section);
  const response = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: authHeader(process.env.CONSTRUCTOR_API_TOKEN), 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ items })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || payload.error || `Constructor catalogue upload failed with HTTP ${response.status}.`);
    error.status = response.status;
    error.provider = payload;
    throw error;
  }
  return { accepted: true, submitted: items.length, status: response.status, task: payload, message: 'Constructor accepted the catalogue request. Processing is asynchronous; check the task status in the Constructor dashboard/API.' };
}
export async function searchConstructor({ term, page = 1, perPage = 12, origin, clientId, sessionId, userAgent, forwardedFor, filters = {}, sortBy, sortOrder }) {
  const config = constructorConfig();
  if (!config.searchConfigured) { const e = new Error('Live backend search requires CONSTRUCTOR_API_KEY and the Constructor-issued CONSTRUCTOR_SECURITY_TOKEN. This is different from the catalogue API token.'); e.status = 503; throw e; }
  if (!String(term || '').trim()) { const e = new Error('A non-empty search term is required for live Constructor search.'); e.status = 400; throw e; }
  if (!clientId || !sessionId) { const e = new Error('Constructor client and session identifiers are required. Load the site beacon after consent and forward its cookies.'); e.status = 400; throw e; }
  const url = new URL(`/v1/search/${encodeURIComponent(String(term).slice(0, 120))}`, API_ROOT);
  url.searchParams.set('key', config.apiKey);
  url.searchParams.set('section', config.section);
  url.searchParams.set('page', String(Math.max(1, Number(page) || 1)));
  url.searchParams.set('num_results_per_page', String(Math.min(48, Math.max(1, Number(perPage) || 12))));
  url.searchParams.set('c', 'cio-be-web-northstar-1.0.0');
  url.searchParams.set('i', String(clientId).slice(0, 120));
  url.searchParams.set('s', String(Math.max(1, Number(sessionId) || 1))); 
  if (Object.keys(filters).length) url.searchParams.set('filters', JSON.stringify(filters));
  if (sortBy) url.searchParams.set('sort_by', sortBy);
  if (sortOrder) url.searchParams.set('sort_order', sortOrder);
  if (origin) url.searchParams.set('origin_referrer', String(origin).slice(0, 500));
  const headers = { Accept: 'application/json', 'x-cnstrc-token': process.env.CONSTRUCTOR_SECURITY_TOKEN, 'User-Agent': userAgent || 'NorthstarIntegrationLab/1.0' };
  if (forwardedFor) headers['X-Forwarded-For'] = forwardedFor;
  const response = await fetch(url, { headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(payload.message || `Constructor search failed with HTTP ${response.status}.`); error.status = response.status; error.provider = payload; throw error; }
  return payload;
}
