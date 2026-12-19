import test from 'node:test';
import assert from 'node:assert/strict';
import { searchProducts } from '../src/search.js';
const products=[
{id:'1',name:'Marlow Hiking Boot',brand:'Marlow',category:'Shoes',color:'Black',price:100,description:'Trail boot',in_stock:true},
{id:'2',name:'Kestrel Rain Jacket',brand:'Kestrel',category:'Outerwear',color:'Blue',price:150,description:'Waterproof shell',in_stock:true},
{id:'3',name:'Marlow Trail Shoes',brand:'Marlow',category:'Shoes',color:'Blue',price:75,description:'Lightweight running shoe',in_stock:false},
{id:'4',name:'Fieldwork Daypack',brand:'Fieldwork',category:'Bags',color:'Black',price:55,description:'Everyday pack',in_stock:true}
];
test('empty query returns all products and paginates',()=>{const r=searchProducts(products,{num_results_per_page:2});assert.equal(r.total,4);assert.equal(r.results.length,2);assert.equal(r.total_pages,2)});
test('search is case insensitive and handles simple plurals',()=>{assert.equal(searchProducts(products,{term:'BOOTS'}).total,1)});
test('name matches rank above description matches',()=>{const r=searchProducts(products,{term:'boot'});assert.equal(r.results[0].id,'1')});
test('filters use OR within a field and AND across fields',()=>{const r=searchProducts(products,{filters:{category:['Shoes','Bags'],color:['Black']}});assert.deepEqual(r.results.map(p=>p.id).sort(),['1','4'])});
test('facets are returned from query and price constrained catalogue',()=>{const r=searchProducts(products,{term:'',min_price:70,max_price:120});assert.equal(r.total,2);assert.ok(r.facets.category.some(f=>f.value==='Shoes'&&f.count===2))});
test('price sort works',()=>{const r=searchProducts(products,{sort_by:'price_asc'});assert.deepEqual(r.results.map(p=>p.price),[55,75,100,150])});
test('pagination does not overlap',()=>{const a=searchProducts(products,{page:1,num_results_per_page:2});const b=searchProducts(products,{page:2,num_results_per_page:2});assert.equal(a.results[1].id!==b.results[0].id,true)});
test('invalid sort is rejected',()=>{assert.throws(()=>searchProducts(products,{sort_by:'random'}),/sort_by/)});
test('invalid price range is rejected',()=>{assert.throws(()=>searchProducts(products,{min_price:100,max_price:20}),/cannot exceed/)});
