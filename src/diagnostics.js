import { searchProducts } from './search.js';
const words = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(Boolean);
export function diagnoseSearch(products, term, filters = {}) {
  const query = String(term || '').trim();
  if (!query) return { term: query, status: 'needs-query', result_count: 0, checks: [{ name: 'Search term', status: 'warning', detail: 'Enter a query to run diagnostics.' }] };
  const result = searchProducts(products, { term: query, filters, num_results_per_page: 5 });
  const terms = words(query);
  const relaxed = terms.map(token => ({ token, count: products.filter(p => [p.name,p.brand,p.category,p.color,p.description].some(v => words(v).some(w => w.includes(token) || token.includes(w)))).length }));
  const suggestions = products.filter(p => terms.some(t => [p.name,p.brand,p.category,p.color].some(v => words(v).some(w => w.startsWith(t) || t.startsWith(w))))).slice(0,5).map(p => ({ id:p.id, name:p.name }));
  const checks = [
    { name: 'Catalogue availability', status: products.length ? 'pass' : 'fail', detail: `${products.length} product records loaded.` },
    { name: 'Query matching', status: result.total ? 'pass' : 'fail', detail: result.total ? `${result.total} products match the full query.` : 'No products match every query token.' },
    { name: 'Token coverage', status: relaxed.every(x => x.count > 0) ? 'pass' : 'warning', detail: relaxed.map(x => `${x.token}: ${x.count}`).join(' · ') },
    { name: 'Active filters', status: Object.values(filters).some(v => Array.isArray(v) ? v.length : Boolean(v)) ? (result.total ? 'pass' : 'warning') : 'info', detail: 'Confirm facet names and selected values when a filtered query returns zero results.' }
  ];
  return { term: query, status: result.total ? 'results-found' : 'zero-results', result_count: result.total, token_coverage: relaxed, suggestions, checks, recommended_actions: result.total ? ['Inspect top results for relevance.', 'Review result positions and shopper clicks.', 'Check whether filter counts match the intended facet configuration.'] : ['Check that products were ingested and are active.', 'Verify searchable fields and product attribute mapping.', 'Remove filters and retry to isolate a facet mismatch.', 'Review synonyms, stemming and query language configuration.', 'Confirm catalogue freshness and product availability.'] };
}
