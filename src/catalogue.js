import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(root, 'data', 'products.json');
const required = ['id', 'name', 'brand', 'category', 'color', 'price'];
const text = value => typeof value === 'string' ? value.trim() : '';
export async function readCatalogue() {
  return JSON.parse(await readFile(DATA_FILE, 'utf8'));
}
export function validateCatalogue(products) {
  const issues = [];
  const ids = new Map();
  if (!Array.isArray(products)) return { valid: false, total: 0, valid_count: 0, invalid_count: 1, issues: [{ row: 0, field: 'root', code: 'NOT_ARRAY', message: 'Catalogue must be an array of product records.' }] };
  products.forEach((p, index) => {
    const row = index + 1;
    if (!p || typeof p !== 'object' || Array.isArray(p)) { issues.push({ row, field: 'record', code: 'INVALID_RECORD', message: 'Each catalogue row must be an object.' }); return; }
    for (const field of required) if (p[field] === undefined || p[field] === null || (typeof p[field] === 'string' && !p[field].trim())) issues.push({ row, field, code: 'REQUIRED_FIELD', message: `${field} is required.` });
    if (p.id) { const id = String(p.id).trim(); if (ids.has(id)) issues.push({ row, field: 'id', code: 'DUPLICATE_ID', message: `Duplicate product ID ${id}; first seen on row ${ids.get(id)}.` }); else ids.set(id, row); }
    if (p.price !== undefined && (!Number.isFinite(Number(p.price)) || Number(p.price) < 0)) issues.push({ row, field: 'price', code: 'INVALID_PRICE', message: 'Price must be a non-negative number.' });
    if (p.in_stock !== undefined && typeof p.in_stock !== 'boolean') issues.push({ row, field: 'in_stock', code: 'INVALID_STOCK', message: 'in_stock must be true or false.' });
    if (p.image && !/^https:\/\//i.test(String(p.image)) && !String(p.image).startsWith('/images/')) issues.push({ row, field: 'image', code: 'INVALID_IMAGE_URL', message: 'Image URL must use HTTPS or a site-relative /images/ path.' });
    if (p.url && !/^https:\/\//i.test(String(p.url))) issues.push({ row, field: 'url', code: 'INVALID_PRODUCT_URL', message: 'Product URL must use HTTPS.' });
    if (!p.url || /\.example(?:\/|$)/i.test(String(p.url))) issues.push({ row, field: 'url', code: 'PLACEHOLDER_PRODUCT_URL', message: 'Replace the placeholder product URL with a live product detail page before real catalogue ingestion.', severity: 'warning' });
    if (!text(p.description)) issues.push({ row, field: 'description', code: 'MISSING_DESCRIPTION', message: 'Description is missing; add one to improve product context.' , severity: 'warning' });
    if (!text(p.image)) issues.push({ row, field: 'image', code: 'MISSING_IMAGE', message: 'Image URL is missing.', severity: 'warning' });
  });
  const errors = issues.filter(x => x.severity !== 'warning');
  return { valid: errors.length === 0, total: products.length, valid_count: products.length - new Set(errors.map(x => x.row)).size, invalid_count: new Set(errors.map(x => x.row)).size, warning_count: issues.filter(x => x.severity === 'warning').length, issues };
}
export function toConstructorItems(products) {
  const report = validateCatalogue(products);
  if (!report.valid) { const error = new Error('Catalogue validation failed. Resolve blocking issues before ingestion.'); error.report = report; throw error; }
  return products.map(p => ({
    id: String(p.id).trim(),
    name: String(p.name).trim(),
    data: {
      url: process.env.PUBLIC_SITE_URL ? `${process.env.PUBLIC_SITE_URL.replace(/\/$/, '')}/products/${encodeURIComponent(p.id)}` : p.url,
      image_url: p.image ? (/^https:\/\//i.test(p.image) ? p.image : (process.env.PUBLIC_SITE_URL ? `${process.env.PUBLIC_SITE_URL.replace(/\/$/, '')}${p.image.startsWith('/') ? '' : '/'}${p.image}` : p.image)) : undefined,
      description: p.description || '',
      price: Number(p.price),
      brand: p.brand,
      category: p.category,
      color: p.color,
      product_type: p.product_type || '',
      inventory_quantity: Number.isFinite(Number(p.inventory_quantity)) ? Number(p.inventory_quantity) : undefined,
      in_stock: Boolean(p.in_stock),
      availability: p.in_stock ? 'In stock' : 'Out of stock'
    }
  }));
}
