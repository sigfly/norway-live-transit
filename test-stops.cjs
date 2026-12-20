const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('index.html','utf8');
const start=source.indexOf('function stopRows(');
const rows=new Function(source.slice(start,source.indexOf('function updateStops(',start))+';return stopRows')();
const stops=['North','Centre','South'].map((name,i)=>({name,id:'NSR:Quay:'+i}));
const report={stopRef:stops[1].id,stop:'Centre',at:false};
const mid=[['Previous stop','North'],['At','Centre'],['Next scheduled','South']];
assert.deepEqual(rows(report,stops),[['Previous stop','Centre'],['Next scheduled','South']]);
assert.deepEqual(rows({...report,at:true},stops),mid);
assert.deepEqual(rows({at:true,stopRef:stops[0].id},stops),[['At','North'],['Next scheduled','Centre']]);
assert.deepEqual(rows({at:true,stopRef:stops[2].id},stops),[['Previous stop','Centre'],['At','South']]);
assert.deepEqual(rows({stop:' centre ',at:true},stops),mid);
assert.deepEqual(rows({...report,at:undefined},stops),[['Reported stop','Centre']]);
assert.deepEqual(rows(report),[['Previous stop','Centre']]);
assert.deepEqual(rows(report,[...stops,stops[1]]),[['Previous stop','Centre']]);
assert.deepEqual(rows({...report,stopRef:'NSR:Quay:999'},stops),[['Previous stop','Centre']]);
assert.deepEqual(rows({gtStop:{id:stops[1].id,status:1}},stops),mid);
for(const status of [0,2]){
 assert.deepEqual(rows({gtStop:{id:stops[1].id,status}},stops),[['Previous stop','North'],['Next scheduled','Centre']]);
}
assert.deepEqual(rows({},stops),[]);
console.log('Stop checks passed');
