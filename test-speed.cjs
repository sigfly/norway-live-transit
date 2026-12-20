const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('index.html','utf8');
function code(start,end){
 const i=src.indexOf('function '+start+'('),j=src.indexOf('function '+end+'(',i);
 assert(i>=0&&j>i);
 return src.slice(i,j)
}
const calculate=new Function('tracks','b','now','styleMode','available','L',
 'const pairs=new WeakMap(),matches=new WeakMap(),adaptive={checked:false},lag=20000;'+
 code('playTime','advanceClock')+code('estimateSpeed','speedText')+
 code('candidates','available')+'return estimateSpeed(b,now)');
const point=(s,y,x=0)=>({time:s*1000,pos:[y/111195,x/111195],journey:'A'});
// Local coordinates near the equator for a deterministic metric fixture.
const L={latLng:([y,x])=>({distanceTo:([a,b])=>111195*Math.hypot(y-a,x-b)})};
function estimate(history,mode='direct',now=32,route=null){
 const bus={id:1,journey:'A',mode:'Bus'};
 return calculate(new Map([[1,history]]),bus,now*1000,mode,()=>route,L)
}
const h=[point(0,0),point(16,102),point(32,306)];
assert.equal(estimate(h).kmh,46);
assert.equal(estimate(h,'soft').kmh,46);
assert.equal(estimate(h,'continuous').kmh,23);
assert.equal(estimate(h,'continuous',19),null);
assert.equal(estimate(h,'continuous',53),null);
assert.equal(estimate(h,'direct',78),null);
assert.equal(estimate([h[0]]),null);
assert.equal(estimate([h[0],h[0]]),null);
assert.equal(estimate([h[0],point(16,6)]).kmh,0);
assert.equal(estimate([h[0],point(16,1000)]),null);
assert.equal(estimate([h[0],point(61,100)],'direct',61),null);
assert.equal(estimate([h[0],{...h[1],journey:'B'}]),null);
assert.equal(estimate([h[0],{...h[1],feedTime:true}]),null);
const bend=[point(0,0),point(20,100,100)];
const route={revision:1,points:[bend[0].pos,point(10,100).pos,bend[1].pos],dist:[0,100,200]};
assert.equal(estimate(bend).kmh,25);
assert.deepEqual(estimate(bend,'direct',22,route),{kmh:36,seconds:20,routed:true});
console.log('Speed checks passed');
