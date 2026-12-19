import test from 'node:test';
import assert from 'node:assert/strict';
import { uploadCatalogue, searchConstructor } from '../src/constructor.js';
const product={id:'NS-TEST',name:'Test Trail Shoe',brand:'Northstar',category:'Footwear',color:'Black',price:99,description:'A test shoe',url:'https://northstar-demo.com/products/ns-test',image:'https://northstar-demo.com/images/ns-test.jpg',in_stock:true};
test('catalogue upload uses the documented item endpoint and server-side Basic token',async()=>{
  const old={key:process.env.CONSTRUCTOR_API_KEY,token:process.env.CONSTRUCTOR_API_TOKEN,site:process.env.PUBLIC_SITE_URL,fetch:globalThis.fetch};
  process.env.CONSTRUCTOR_API_KEY='test-index-key';process.env.CONSTRUCTOR_API_TOKEN='private-test-token';process.env.PUBLIC_SITE_URL='https://northstar-demo.com';
  let captured;globalThis.fetch=async(url,options)=>{captured={url:String(url),options};return {ok:true,status:202,json:async()=>({task_id:'task-demo'})}};
  try{const result=await uploadCatalogue([product]);assert.equal(result.submitted,1);assert.match(captured.url,/v2\/items\?key=test-index-key/);assert.equal(captured.options.method,'PUT');assert.equal(captured.options.headers.Authorization,`Basic ${Buffer.from('private-test-token:').toString('base64')}`);assert.equal(JSON.parse(captured.options.body).items[0].id,'NS-TEST')}finally{globalThis.fetch=old.fetch;for(const [key,value] of [['CONSTRUCTOR_API_KEY',old.key],['CONSTRUCTOR_API_TOKEN',old.token],['PUBLIC_SITE_URL',old.site]])value===undefined?delete process.env[key]:process.env[key]=value}
});
test('live search requires the separate Constructor security token',async()=>{
  const old={key:process.env.CONSTRUCTOR_API_KEY,security:process.env.CONSTRUCTOR_SECURITY_TOKEN};delete process.env.CONSTRUCTOR_API_KEY;delete process.env.CONSTRUCTOR_SECURITY_TOKEN;
  try{await assert.rejects(()=>searchConstructor({term:'boots'}),/CONSTRUCTOR_SECURITY_TOKEN/i)}finally{if(old.key===undefined)delete process.env.CONSTRUCTOR_API_KEY;else process.env.CONSTRUCTOR_API_KEY=old.key;if(old.security===undefined)delete process.env.CONSTRUCTOR_SECURITY_TOKEN;else process.env.CONSTRUCTOR_SECURITY_TOKEN=old.security}
});
