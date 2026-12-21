const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
function section(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i);
 assert.ok(i>=0&&j>i);
 return html.slice(i,j)
}
const {isPhone,allowVehicles}=new Function(section('function isPhone(','const phone=')+
 'return {isPhone,allowVehicles}')();
assert.equal(isPhone('iPhone',false,390,true),true);
assert.equal(isPhone('Android Mobile',false,412,true),true);
assert.equal(isPhone('',true,820,true),true);
assert.equal(isPhone('',false,390,true),true);
assert.equal(isPhone('iPad',false,768,true),false);
assert.equal(isPhone('Android',false,820,true),false);
assert.equal(isPhone('Desktop',false,480,false),false);
for(const zoom of [3,12.75,13,18]){
 for(const phone of [false,true])assert.equal(allowVehicles(false,phone,zoom),false);
 assert.equal(allowVehicles(true,false,zoom),true);
 assert.equal(allowVehicles(true,true,zoom),zoom>=13)
}

// A disabled or background map must not schedule even one feed download.
const runPoll=new Function('vehiclesActive','document',
 'let requests=0,timers=0;const sync=()=>requests++,setTimeout=()=>timers++;'+
 section('const refreshMs=','function updateLiveVehicles(')+'poll();return [requests,timers]');
assert.deepEqual(runPoll(false,{hidden:false}),[0,0]);
assert.deepEqual(runPoll(true,{hidden:true}),[0,0]);
assert.deepEqual(runPoll(true,{hidden:false}),[1,1]);

const walkingPath=new Function('decodeRoute',section('function walkingPath(','const positionLayer=')+
 'return walkingPath')(encoded=>encoded?{points:[[59,10],[59.01,10]],total:120}:null);
const leg={mode:'foot',distance:129.21,pointsOnLink:{points:'route'}};
const trip=(...legs)=>({tripPatterns:[{duration:121,legs}]});
assert.deepEqual(walkingPath(trip(leg)),{points:[[59,10],[59.01,10]],minutes:2,metres:129});
assert.equal(walkingPath(trip(leg,{...leg,mode:'bus'})),null);
assert.equal(walkingPath(trip({...leg,pointsOnLink:null})),null);
assert.equal(walkingPath(trip()),null);
assert.equal(walkingPath(null),null);
console.log('Mobile data and walking route checks passed');
