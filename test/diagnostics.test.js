import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnoseSearch } from '../src/diagnostics.js';
const products=[{id:'1',name:'Apex Trail Runner',brand:'Northstar',category:'Footwear',color:'Black',description:'Lightweight trail shoe',price:129}];
test('search diagnostics identify a successful query',()=>{const result=diagnoseSearch(products,'trail');assert.equal(result.status,'results-found');assert.equal(result.result_count,1)});
test('search diagnostics explain zero-result queries and suggest checks',()=>{const result=diagnoseSearch(products,'waterproof backpack');assert.equal(result.status,'zero-results');assert.ok(result.recommended_actions.length>=3);assert.ok(result.checks.some(x=>x.name==='Token coverage'))});
