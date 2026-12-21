const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('index.html','utf8');
const logic=source.slice(source.indexOf('function viaStops('),source.indexOf("const board=$('board')"));
const fresh=source.slice(source.indexOf('function fresh('),source.indexOf('function merge('));
const language=source.slice(source.indexOf('const bokmal='),source.indexOf('// Capture only the original UI'));
const load=new Function('norwegianUI',language+fresh+logic+
 ';return {departureRows,splitDirections,directionText,countdown,matchDeparture,destinationOptions,matchingDepartures,displayedVia}');
const {departureRows,splitDirections,directionText,countdown,matchDeparture,destinationOptions,matchingDepartures,displayedVia}=load(false);

const now=Date.parse('2026-01-01T23:55:00+01:00');
const at=seconds=>new Date(now+seconds*1000).toISOString();
const place={name:'Centre',latitude:60,longitude:10};
function call(seconds,lat=61){
 return {
  aimedDepartureTime:at(seconds),expectedDepartureTime:at(seconds),realtime:true,forBoarding:true,
  quay:{id:'A',publicCode:'4'},serviceJourney:{directionType:'unknown',operator:{name:'VY'},line:{publicCode:'L1'}},
  serviceJourneyEstimatedCalls:{next:['North','Centre','Local','Hub','Junction','Skipped','Last'].map(name=>({
   cancellation:name==='Skipped',quay:{name,latitude:lat,longitude:10,
    stopPlace:{stopInterchangePriority:name==='Hub'?'preferred':name==='Junction'?'recommended':'allowed'}}
  }))},
  destinationDisplay:{frontText:'Different headsign',via:['North']}
 }
}
const delayed={...call(-60),expectedDepartureTime:at(330)};
const rows=departureRows([delayed,call(250),call(-61),
 {...call(80),forBoarding:false},{...call(70),cancellation:true},{...call(60),actualDepartureTime:at(-2)},
 {...call(500,59),expectedDepartureTime:null,realtime:false}],place,now);
assert.deepEqual(rows.map(r=>r.expected-now),[250000,330000,500000]);
assert.equal(rows[1].scheduled,now-60000);
assert.equal(rows[2].live,false);
assert.deepEqual(rows[0].via,['North','Hub','Junction']);
assert.equal(rows[0].end,'Last');
assert.equal(rows[0].line,'L1');
assert.equal(rows[0].provider,'VY');
assert.equal(rows[0].track,'4');
const rail=splitDirections(rows,true);
assert.equal(rail.axis,'y');
assert.deepEqual(rail.groups.map(g=>g.length),[2,1]);
assert.match(directionText(rail.groups[1],rail.axis,1),/Southbound/);
assert.match(load(true).directionText(rail.groups[1],rail.axis,1),/^Sørover · Mot Last$/);

const short=call(90);
short.serviceJourneyEstimatedCalls.next=short.serviceJourneyEstimatedCalls.next.slice(-1);
assert.deepEqual(departureRows([short],place,now)[0].via,[]);
const buses=rows.map((r,i)=>({...r,quay:i===1?'B':'A',direction:'inbound'}));
const split=splitDirections(buses,false);
assert.deepEqual(split.groups.map(g=>g.length),[2,1]);
assert.deepEqual(splitDirections(buses.slice(1),false,split.axis).groups,[[buses[2]],[buses[1]]]);
const terminal=buses.map((r,i)=>({...r,quay:String(i),direction:i?'outbound':'inbound'}));
assert.deepEqual(splitDirections(terminal,false).groups.map(g=>g.length),[1,2]);
assert.deepEqual(splitDirections([],false).groups,[[],[]]);

// The options and the nine filtered rows both come from the whole direction.
const branches=Array.from({length:30},(_,i)=>({
 expected:now+i*1000,end:i<10?'Oslo S':i%2?'Ås':'Ski',y:1
}));
for(const row of branches)row.destinations=[row.end];
const [north,south]=splitDirections([...branches,{end:'Moss',destinations:['Moss'],y:-1}],true,'y').groups;
const all=new Set(),selected=new Set(['Ski','Ås']);
assert.deepEqual(destinationOptions(north,all).map(o=>o.name),['Oslo S','Ski','Ås']);
assert.deepEqual(destinationOptions(south,all),[{name:'Moss',available:true}]);
assert.deepEqual(matchingDepartures(north,all),branches.slice(0,9));
assert.deepEqual(matchingDepartures(north,selected),branches.slice(10,19));
assert.deepEqual(matchingDepartures(north,new Set(['Ski'])),branches.filter(r=>r.end==='Ski').slice(0,9));
assert.deepEqual(matchingDepartures(south,selected),[]);
assert.deepEqual(destinationOptions([{end:'—',destinations:[]}],new Set(['Ski'])),[{name:'Ski',available:false}]);
assert.deepEqual(matchingDepartures(rows,new Set(['Last'])).map(r=>r.expected-now),[250000,330000,500000]);
const express=call(80);
express.serviceJourneyEstimatedCalls.next[2].forAlighting=false;
const mixed=departureRows([express,call(110)],place,now);
assert.deepEqual(destinationOptions(mixed,all).map(o=>o.name),['Hub','Junction','Last','Local','North']);
assert.deepEqual(matchingDepartures(mixed,new Set(['Local'])),[mixed[1]]);
assert.deepEqual(matchingDepartures(mixed,new Set(['Local','Last'])),mixed);
assert.deepEqual(matchingDepartures(mixed,new Set(['Skipped','Centre'])),[]);
assert.ok(displayedVia(mixed[1],new Set(['Local'])).includes('Local'));
assert.equal(displayedVia(mixed[1],new Set(['Local'])).length,3);
assert.deepEqual(departureRows([{...call(90),serviceJourneyEstimatedCalls:null}],place,now)[0].destinations,['Different headsign']);

for(const [seconds,text] of [[-60,'-01:00'],[-59,'-00:59'],[-1,'-00:01'],[0,'00:00'],[0.1,'00:01'],[65,'01:05'],[3599,'59:59'],
 [3600,'1:00:00'],[3661,'1:01:01'],[90000,'25:00:00']]){
 assert.equal(countdown(now+seconds*1000,now),text)
}
const trip=call(500);
trip.date='2026-01-01';
trip.serviceJourney.id='VYG:ServiceJourney:123';
trip.datedServiceJourney={id:'VYG:DatedServiceJourney:123_26-01-01'};
const [row]=departureRows([trip],place,now);
const train={id:'train',time:now-5000,journey:trip.datedServiceJourney.id,line:'L1'};
const other={...train,id:'other',journey:'VYG:ServiceJourney:456'};
const gtfs={...train,journey:trip.serviceJourney.id,serviceDate:'20260101'};
assert.equal(matchDeparture(row,[other,train],now),train);
assert.equal(matchDeparture(row,[gtfs],now),gtfs);
assert.equal(matchDeparture(row,[{...gtfs,serviceDate:'2026-01-02'}],now),null);
assert.equal(matchDeparture(row,[{...gtfs,serviceDate:''}],now).id,'train');
assert.equal(matchDeparture(row,[other],now),null);
assert.equal(matchDeparture(row,[train,{...gtfs,id:'duplicate'}],now),null);
assert.equal(matchDeparture(row,[{...train,time:now-120000}],now),null);
assert.equal(matchDeparture(row,[{...train,until:now-1}],now),null);
assert.equal(matchDeparture({...row,expected:now},[train],now),train);
assert.equal(matchDeparture({...row,expected:now-61000},[train],now),null);
assert.equal(matchDeparture(rows[0],[train],now),null);
const recent=departureRows([call(-61),call(-60),{...call(-1),actualDepartureTime:at(-1)},call(0)],place,now);
assert.deepEqual(recent.map(r=>r.expected-now),[-60000,-1000,0]);
const held=departureRows([],place,now+15000,recent);
assert.deepEqual(held,recent.slice(1));
assert.equal(departureRows([],place,now+60999,held).length,1);
assert.equal(departureRows([],place,now+61000,held).length,0);
const updated=departureRows([{...call(-1),cancellation:true},{...call(0),expectedDepartureTime:at(90)}],place,now+15000,held);
assert.deepEqual(updated.map(r=>r.expected-now),[90000]);
console.log('Departure checks passed');
