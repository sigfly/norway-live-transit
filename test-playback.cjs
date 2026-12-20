const fs=require('node:fs'), assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'index.html','utf8');
const clock=src.slice(src.indexOf('function targetDelay('),src.indexOf('function blend('));
const load=new Function('adaptive','lag','refreshMs','tracks','L',clock+';return {remember,playTime,resetClock}');
function run(auto,arrivals,lag=20000){
 const tracks=new Map(),{remember,playTime}=load({checked:auto},lag,15000,tracks,{latLng:()=>({distanceTo:()=>15})});
 const start=1750000000000;
 const events=arrivals.map(([arrival,gps])=>[start+arrival*1000,start+gps*1000]);
 let pos=-Infinity,starved=0,first=0;
 for(let t=start;t<=start+arrivals.at(-1)[0]*1000;t+=100){
  while(events.length&&events[0][0]<=t){
   const [at,time]=events.shift();
   remember([{id:1,time,pos:[60,10],journey:'test'}],at)
  }
  const h=tracks.get(1);if(!h)continue;
  const end=h.at(-1).time,cursor=playTime(h,t);
  assert(cursor<=t-lag,'must respect the selected minimum delay');
  const visible=Math.max(h[0].time,Math.min(cursor,end));
  assert(visible>=pos,'no backwards movement');
  if(auto&&pos>0)assert(visible-pos<116,'no catch-up jump');
  assert(visible<=end,'must not predict past GPS');
  pos=visible;
  if(t>=start+30000&&cursor>end)starved++;
  if(t===start+30000)first=h.length;
 }
 return [starved/10,first]
}
const normal=[[8,0],[23,15],[38,30],[53,45],[68,60],[83,75],[98,90]];
const jitter=[[8,0],[25,15],[38,30],[54,45],[70,60],[82,75],[100,90]];
const gap=[[8,0],[23,15],[38,15],[53,15],[68,60],[83,75],[98,90]];
for(const [name,seq] of Object.entries({normal,jitter,gap})){
 const fixed=run(false,seq),auto=run(true,seq);
 console.log(name,fixed,auto);
 assert(fixed[0]>0);
 if(name==='gap')assert(auto[0]>0);
 else assert.equal(auto[0],0);
 assert.equal(auto[1],2);
 run(true,seq,60000)
}
