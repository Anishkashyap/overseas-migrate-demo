import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = file => readFileSync(file,'utf8');
new Function(read('js/main.js'));
for (const page of ['index.html','about.html','contact.html']) {
  const html = read(page);
  for (const part of ['name="consent" required','id="verification"','id="submit-btn" disabled'])
    assert.ok(html.includes(part),page);
  assert.match(html, /id="f-phone"[^>]*minlength="10" maxlength="10" pattern="\[0-9\]\{10\}"/);
}
const rows = [];
const sheet = {
  getLastRow:()=>rows.length, appendRow:r=>rows.push(r), setFrozenRows(){},
  getRange:()=>({
    setFontWeight(){return this}, setBackground(){return this}, setFontColor(){},
    setDataValidation(){},setNumberFormat(){},setValues:([r])=>rows.push(r),
    createTextFinder(id){this.id=id;return this},matchEntireCell(){return this},
    findNext(){return rows.some(r=>r[8]===this.id)}
  })
};
const cache = new Map();
const env = { LEAD_SECRET:'x'.repeat(64), TURNSTILE_SECRET_KEY:'test', TURNSTILE_SITE_KEY:'public',
  SHEET_URL:'https://script.google.com/macros/s/test/exec' };
const mocks = {
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>env[k]})},
  ContentService:{createTextOutput:s=>({setMimeType:()=>JSON.parse(s)}),MimeType:{}},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){},
    newDataValidation:()=>({requireValueInList(){return this},setAllowInvalid(){return this},build(){}})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  Utilities:{formatDate:()=> 'IST'}
};
const post = new Function(...Object.keys(mocks),read('google-sheets/Code.gs')+';return doPost')(...Object.values(mocks));
const origin = 'https://example.com';
let verified=true, outage=false;
const mockFetch = async (url,opts)=>{
  if (url!==env.SHEET_URL) return Response.json({success:verified,hostname:'example.com',action:'consultation'});
  if (outage) return new Response('Login required');
  return Response.json(post({postData:{contents:opts.body}}));
};
const handler = new Function('fetch',read('functions/api/leads.js').replace('export ','')+';return onRequest')(mockFetch);
const sample = {name:'Test Person',email:'sample@example.com',phone:'0123456789',reason:'Other',
  qualification:'Other',country:'Canada',page:'/',consent:true,id:crypto.randomUUID(),token:'dummy'};
async function submit(changes={},config=env){
  const body=JSON.stringify({...sample,...changes});
  const request=new Request(origin+'/api/leads',{method:'POST',body,
    headers:{origin,'content-type':'application/json','content-length':String(Buffer.byteLength(body))}});
  return (await handler({request,env:config})).status;
}
assert.equal(await submit({},{}),503);
assert.equal(await submit({consent:false}),400);
for (const phone of ['', '123456789', '12345678901', '+911234567890', '12345 67890', '12345-6789', '123456789a', ' 0123456789 ', 1234567890]) {
  assert.equal(await submit({phone}),400);
}
assert.equal(await submit({website:'spam'}),400);
verified=false;
assert.equal(await submit(),403);
verified=true; outage=true;
assert.equal(await submit(),502);
outage=false;
assert.equal(await submit({},{...env,LEAD_SECRET:'z'.repeat(64)}),502);
assert.equal(rows.length,0);
assert.equal(await submit(),200);
assert.equal(await submit(),200);
assert.equal(rows.length,2);
assert.equal(rows[1][9],'New');
assert.equal(rows[1][3],sample.phone);
for(const expected of [200,200,429]) assert.equal(await submit({id:crypto.randomUUID()}),expected);
console.log('Lead tests passed');
