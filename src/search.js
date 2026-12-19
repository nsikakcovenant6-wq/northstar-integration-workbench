import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(here, '..', 'data', 'products.json');
export async function loadProducts() {
  try { return JSON.parse(await readFile(DATA_FILE, 'utf8')); }
  catch { return []; }
}
const normalise = (s='') => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim();
const tokens = s => normalise(s).split(/[^a-z0-9]+/).filter(Boolean).map(t => t.endsWith('s') && t.length > 3 ? t.slice(0,-1) : t);
function scoreProduct(product, query) {
  const terms = tokens(query); if (!terms.length) return 0;
  const fields = [[product.name,4],[product.brand,3],[product.category,2],[product.color,2],[product.description,1]];
  let score = 0;
  for (const term of terms) {
    let best = 0;
    for (const [value, weight] of fields) {
      const words = tokens(value);
      if (words.includes(term)) best = Math.max(best, weight + 1);
      else if (words.some(w => w.startsWith(term))) best = Math.max(best, weight);
    }
    if (best === 0) return 0;
    score += best;
  }
  return score;
}
function selectedValues(filters, key) {
  const raw = filters?.[key];
  return (Array.isArray(raw) ? raw : raw ? [raw] : []).map(String);
}
export function searchProducts(products, params={}) {
  const term = String(params.term ?? '').slice(0,120);
  const filters = params.filters ?? {};
  const min = params.min_price === undefined || params.min_price === null || params.min_price === '' ? -Infinity : Number(params.min_price);
  const max = params.max_price === undefined || params.max_price === null || params.max_price === '' ? Infinity : Number(params.max_price);
  if (!Number.isFinite(min) && min !== -Infinity) throw new Error('min_price must be a valid number');
  if (!Number.isFinite(max) && max !== Infinity) throw new Error('max_price must be a valid number');
  if (min > max) throw new Error('min_price cannot exceed max_price');
  const sort = params.sort_by ?? 'relevance';
  if (!['relevance','price_asc','price_desc','name_asc'].includes(sort)) throw new Error('sort_by must be relevance, price_asc, price_desc, or name_asc');
  const page = Math.max(1, Math.floor(Number(params.page ?? 1)) || 1);
  const perPage = Math.min(48, Math.max(1, Math.floor(Number(params.num_results_per_page ?? 12)) || 12));
  const facetsSource = products.filter(p => {
    const qScore = scoreProduct(p, term);
    return (!term || qScore > 0) && p.price >= min && p.price <= max;
  });
  const facets = {};
  for (const key of ['category','brand','color']) {
    const counts = {};
    for (const p of facetsSource) counts[p[key]] = (counts[p[key]] ?? 0) + 1;
    facets[key] = Object.entries(counts).sort((a,b)=>a[0].localeCompare(b[0])).map(([value,count])=>({value,count}));
  }
  let matched = facetsSource.filter(p => ['category','brand','color'].every(key => {
    const vals = selectedValues(filters,key); return !vals.length || vals.includes(p[key]);
  })).map(p => ({...p, _score: scoreProduct(p,term)}));
  if (sort === 'price_asc') matched.sort((a,b)=>a.price-b.price);
  else if (sort === 'price_desc') matched.sort((a,b)=>b.price-a.price);
  else if (sort === 'name_asc') matched.sort((a,b)=>a.name.localeCompare(b.name));
  else matched.sort((a,b)=>b._score-a._score || a.name.localeCompare(b.name));
  const total = matched.length;
  const results = matched.slice((page-1)*perPage,page*perPage).map(({_score,...p})=>({...p, ...(term ? {relevance:_score}: {})}));
  return {term, total, page, per_page:perPage, total_pages:Math.ceil(total/perPage), results, facets};
}
