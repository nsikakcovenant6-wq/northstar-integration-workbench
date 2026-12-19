import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalogue, toConstructorItems } from '../src/catalogue.js';
const good = { id:'SKU-1', name:'Trail Shoe', brand:'Northstar', category:'Shoes', color:'Black', price:89.99, description:'Trail shoe', image:'https://example.com/shoe.jpg', in_stock:true };
test('catalogue validator accepts a well-formed product',()=>{const report=validateCatalogue([good]);assert.equal(report.valid,true);assert.equal(report.invalid_count,0)});
test('catalogue validator reports duplicate identifiers and invalid prices',()=>{const report=validateCatalogue([good,{...good,price:-1}]);assert.equal(report.valid,false);assert.ok(report.issues.some(x=>x.code==='DUPLICATE_ID'));assert.ok(report.issues.some(x=>x.code==='INVALID_PRICE'))});
test('Constructor mapper emits stable id, name and data fields',()=>{const [item]=toConstructorItems([good]);assert.equal(item.id,'SKU-1');assert.equal(item.name,'Trail Shoe');assert.equal(item.data.price,89.99);assert.equal(item.data.brand,'Northstar')});
test('Constructor mapper blocks invalid catalogues',()=>{assert.throws(()=>toConstructorItems([{...good,id:''}]),/validation failed/i)});
test('site-relative product images are accepted and made absolute for Constructor ingestion',()=>{const prior=process.env.PUBLIC_SITE_URL;process.env.PUBLIC_SITE_URL='https://northstar-demo.vercel.app';const [item]=toConstructorItems([{...good,image:'/images/trail-runner.webp'}]);assert.equal(item.data.image_url,'https://northstar-demo.vercel.app/images/trail-runner.webp');if(prior===undefined)delete process.env.PUBLIC_SITE_URL;else process.env.PUBLIC_SITE_URL=prior});
