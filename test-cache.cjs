const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const logic=html.slice(html.indexOf('function tileExpiry('),html.indexOf('const tileBuffer='));
const {TileBuffer,tileExpiry}=new Function(logic+'return {TileBuffer,tileExpiry}')();
const now=Date.parse('2026-01-01T12:00:00Z');
const headers=(policy,age=0)=>({get:key=>({'cache-control':policy,age:String(age)})[key]??null});
assert.equal(tileExpiry(headers('public, max-age=345600, s-maxage=345600'),now),now+345600000);
assert.equal(tileExpiry(headers('max-age=60',15),now),now+45000);
assert.equal(tileExpiry(headers('max-age=60',70),now)<=now,true);
for(const policy of ['no-cache, max-age=300','private, max-age=60','no-store','s-maxage=60','']){
 assert.equal(tileExpiry(headers(policy),now),0)
}

const buffer=new TileBuffer(100);
const tile=size=>({blob:{size},expires:now+60000});
buffer.set('a',tile(40));buffer.set('b',tile(50));
assert.equal(buffer.get('a',now).blob.size,40);
buffer.set('c',tile(20));
assert.equal(buffer.get('b',now),undefined);
assert.equal(buffer.bytes,60);
buffer.set('a',tile(60));
assert.equal(buffer.bytes,80);
assert.equal(buffer.get('a',now+60000),undefined);
assert.equal(buffer.bytes,20);
buffer.clear();
assert.equal(buffer.items.size,0);
assert.equal(buffer.bytes,0);

const stops=html.slice(html.indexOf('function cachedStops('),html.indexOf('function addStop('));
const stopAreas=[{area:{contains:width=>width<=20},expires:now+1000}];
const lookup=new Function('stopAreas',stops+'return cachedStops')(stopAreas);
assert.equal(lookup(10,now),stopAreas[0]);
assert.equal(lookup(25,now),undefined);
assert.equal(lookup(10,now+1000),undefined);
assert.equal(stopAreas.length,0);
console.log('Map cache checks passed');
