import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const seed=JSON.parse(await readFile(path.join(root,'data','products.seed.json'),'utf8'));
await mkdir(path.join(root,'data'),{recursive:true});
await writeFile(path.join(root,'data','products.json'),JSON.stringify(seed,null,2));
console.log(`Prepared ${seed.length} Northstar demo products.`);
