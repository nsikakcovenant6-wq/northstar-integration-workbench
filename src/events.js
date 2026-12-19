import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here,'..','data','events.json');
const allowed = new Set(['search','result_click','add_to_cart']);
export async function getEvents(limit=20) {
  try { const all=JSON.parse(await readFile(file,'utf8')); return all.slice(0,Math.min(100,Math.max(1,Number(limit)||20))); }
  catch { return []; }
}
export async function recordEvent(input) {
  if (!input || !allowed.has(input.type)) throw new Error('type must be search, result_click, or add_to_cart');
  if (input.type !== 'search' && !String(input.item_id ?? '').trim()) throw new Error('item_id is required for product interaction events');
  const all = await getEvents(100);
  const event = {id:crypto.randomUUID(),type:input.type,term:String(input.term??'').slice(0,120),item_id:input.item_id?String(input.item_id).slice(0,80):null,position:Number.isFinite(Number(input.position))?Number(input.position):null,result_count:input.type==='search'&&Number.isFinite(Number(input.result_count))?Math.max(0,Number(input.result_count)):null,created_at:new Date().toISOString()};
  all.unshift(event); await mkdir(path.dirname(file),{recursive:true});
  const temp=file+'.tmp'; await writeFile(temp,JSON.stringify(all.slice(0,200),null,2)); await rename(temp,file);
  return event;
}
