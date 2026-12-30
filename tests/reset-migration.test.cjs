const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),V1=require('../src/legacy-v1.js'),{harness}=require('./dom-harness.cjs');
test('03:30 Chicago boundary in standard and daylight time',()=>{
for(const [before,after,key] of [
 ['2027-01-10T09:29:59.999Z','2027-01-10T09:30:00Z','2027-01-10'],
 ['2027-07-10T08:29:59.999Z','2027-07-10T08:30:00Z','2027-07-10'],
 ['2027-03-14T08:29:59.999Z','2027-03-14T08:30:00Z','2027-03-14'],
 ['2027-11-07T09:29:59.999Z','2027-11-07T09:30:00Z','2027-11-07']
]){
 assert.equal(G.puzzleKey(new Date(before)),new Date(Date.parse(key+'T00:00:00Z')-86400000).toISOString().slice(0,10));
 assert.equal(G.puzzleKey(new Date(after)),key);
}
});
test('spring gap and both occurrences of fall 01:30 retain previous shared day',()=>{
for(const instant of ['2027-03-14T07:59:59Z','2027-03-14T08:00:00Z'])assert.equal(G.puzzleKey(new Date(instant)),'2027-03-13');
for(const instant of ['2027-11-07T06:30:00Z','2027-11-07T07:30:00Z','2027-11-07T08:59:59Z'])assert.equal(G.puzzleKey(new Date(instant)),'2027-11-06');
});
test('same instant in Eastern, Pacific, Tokyo and UTC has one shared identity',()=>{
const instants=['2027-07-10T04:30:00-04:00','2027-07-10T01:30:00-07:00','2027-07-10T17:30:00+09:00','2027-07-10T08:30:00Z'];
for(const instant of instants)assert.equal(G.puzzleKey(new Date(instant)),'2027-07-10');
});
test('shared date is independent of process local time zone, including travel',()=>{
const old=process.env.TZ;
try{for(const tz of ['America/Chicago','America/New_York','America/Los_Angeles','Asia/Tokyo','Pacific/Auckland']){
process.env.TZ=tz;assert.equal(G.puzzleKey(new Date('2027-01-10T09:30:00Z')),'2027-01-10');
}}finally{if(old===undefined)delete process.env.TZ;else process.env.TZ=old;}
});
function legacyFixture(){
const db=V1.empty(),key='2026-12-30';db.days[key]=V1.blankDay();db.days[key].intentions=[{id:'x',text:'Read',done:true}];db.days[key].metrics={sleep:3,caffeine:92,energy:'low'};db.days[key].state='busy';db.days[key].note='Keep exactly';db.days[key].sessions=[{label:'Reading',ms:60000}];
db.puzzles[key]={board:V1.puzzle(key).solution,ms:31000,complete:true};db.active={label:'Writing',day:key,accumulated:40000,started:1800000000000};return db;
}
test('v1→canonical migration preserves all personal records and archives UTC results without collision',()=>{
const source=legacyFixture(),before=JSON.stringify(source),next=G.migrate(source);
assert.equal(JSON.stringify(source),before);assert.equal(next.version,4);assert.deepEqual(next.legacyPuzzles,source.puzzles);assert.deepEqual(next.puzzles,{});
assert.deepEqual(next.active,{...source.active,intentionId:null});assert.deepEqual(next.days['2026-12-30'],{...source.days['2026-12-30'],direction:'',manualHue:'',hour:null,sessions:[{label:'Reading',ms:60000,intentionId:null}]});assert.equal(next.settings.checkInOpen,false);
next.puzzles['2026-12-30']={board:G.puzzle('2026-12-30').givens,ms:0,complete:false};
assert.equal(G.validate(next).legacyPuzzles['2026-12-30'].complete,true);
assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(next))),next);
});
test('first migrated write retains exact original bytes in a separate local recovery key',()=>{
const raw=JSON.stringify(legacyFixture(),null,2),h=harness({raw,now:Date.parse('2026-12-30T10:00:00Z')});
assert.equal(h.values.get('glint.personal.v1'),raw);
h.find('#intention').value='New intention';h.submit('#intention-form');
assert.equal(h.values.get('glint.personal.v1.pre-rc2'),raw);assert.equal(h.db().version,4);assert.equal(h.db().legacyPuzzles['2026-12-30'].ms,31000);
});
test('v1 historical puzzle remains visible as an explicitly labeled archive',()=>{
const h=harness({raw:JSON.stringify(legacyFixture())});h.click('[data-page="history"]');
assert(h.find('.legacy-result').textContent.includes('RC1 archive · UTC 2026-12-30'));
});
test('app remaining open or reopening across reset picks new content without deleting old result',()=>{
const h=harness({now:Date.parse('2027-01-10T09:29:50Z')});h.click('[data-page="daily"]');
const board=G.puzzle('2027-01-09'),i=board.givens.findIndex(n=>!n);
h.click('[data-cell="'+i+'"]');h.click('[data-number="'+board.solution[i]+'"]');
h.document.activeElement={tagName:'BODY'};h.advance(20000);h.intervals.find(i=>i.ms===20000).fn();
assert(h.db().puzzles['2027-01-09']);assert(h.find('.daily-intro').textContent.includes('January 10'));
const reopened=harness({raw:JSON.stringify(h.db()),now:Date.parse('2027-01-10T09:31:00Z')});reopened.click('[data-page="daily"]');assert(reopened.find('.daily-intro').textContent.includes('January 10'));
});
test('greeting stable across renders, number of open intentions and tracker changes',()=>{
const d=G.blankDay(),key='2026-12-30',message=G.message(d,key);
d.metrics={sleep:2,caffeine:400,energy:'low'};assert.equal(G.message(d,key),message);
d.intentions.push({id:'a',text:'Tomorrow',done:false});assert.equal(G.message(d,key),message);
d.intentions[0].done=true;const done=G.message(d,key);
for(let i=0;i<5;i++)d.intentions.push({id:String(i),text:'Later',done:false});
assert.equal(G.message(d,key),done);
});
test('progress recognition is monotone in absolute completions and capped',()=>{
const d=G.blankDay();let last=0;
for(let n=0;n<100;n++){d.intentions.push({id:String(n),text:'Rest',done:true});const a=G.atmosphere(d);assert(a.progress>=last);assert(a.progress<=.7);last=a.progress;}
const p=G.atmosphere(d).progress;d.intentions.push({id:'later',text:'Later',done:false});assert.equal(G.atmosphere(d).progress,p);
});
test('check-in default, remembered preference, independent mood and energy',()=>{
const h=harness();assert.equal(h.find('#check-in').open,false);
h.find('#check-in').open=true;h.find('#check-in').ontoggle();h.click('[data-energy="low"]');h.click('[data-mood="content"]');
assert.equal(h.db().settings.checkInOpen,true);assert.equal(h.find('#check-in').open,true);
assert.equal(h.db().days['2026-12-30'].metrics.mood,'content');
const r=harness({raw:JSON.stringify(h.db())});assert.equal(r.find('#check-in').open,true);
});
test('queued toggle from a removed check-in cannot crash another screen',()=>{
const h=harness(),old=h.find('#check-in'),callback=old.ontoggle;old.open=true;
h.click('[data-page="daily"]');assert.doesNotThrow(()=>callback());
});
test('confirmed whole-data deletion also removes the local RC1 migration backup',async()=>{
const h=harness({raw:JSON.stringify(legacyFixture())});
h.find('#intention').value='One more';h.submit('#intention-form');assert(h.values.has('glint.personal.v1.pre-rc2'));
h.click('#open-settings');const promise=h.find('#delete-all').onclick();h.click('#confirm-yes');await promise;
assert.equal(h.values.has('glint.personal.v1.pre-rc2'),false);assert.deepEqual(h.db().days,{});assert.deepEqual(h.db().legacyPuzzles,{});
});
test('keyboard number entry keeps the same cell node and moves naturally with arrows',()=>{
const h=harness();h.click('[data-page="daily"]');const p=G.puzzle('2026-12-30'),index=p.givens.findIndex(n=>!n),node=h.find('[data-cell="'+index+'"]');
node.onclick();node.onkeydown({key:String(p.solution[index]),preventDefault(){}});
assert.equal(h.find('[data-cell="'+index+'"]'),node);assert.equal(node.textContent,String(p.solution[index]));
node.onkeydown({key:'Backspace',preventDefault(){}});assert.equal(node.textContent,'');
node.onkeydown({key:'ArrowRight',preventDefault(){}});
assert.equal(h.document.activeElement.dataset.cell,String((index>>2)*4+Math.min(3,index%4+1)));
});
test('a failed migration-backup write preserves the exact original database',()=>{
const raw=JSON.stringify(legacyFixture()),h=harness({raw,quota:true});
h.find('#intention').value='Must not overwrite';h.submit('#intention-form');
assert.equal(h.values.get('glint.personal.v1'),raw);assert.equal(h.values.has('glint.personal.v1.pre-rc2'),false);
assert(h.find('#toast').textContent.includes('Quota'));
});
test('current schema rejects malformed new dimensions and check-in settings',()=>{
for(const field of ['direction','state']){
const data=G.empty();data.days['2026-12-30']=G.blankDay();data.days['2026-12-30'][field]='diagnosed';
assert.throws(()=>G.validate(data));
}
const data=G.empty();data.days['2026-12-30']=G.blankDay();data.days['2026-12-30'].metrics.mood='invented';assert.throws(()=>G.validate(data));
const other=G.empty();other.settings.checkInOpen='yes';assert.throws(()=>G.validate(other));
});
test('equal printed dates expose distinct Chicago and original UTC result labels',()=>{
const data=G.migrate(legacyFixture()),key='2026-12-30';data.puzzles[key]={board:G.puzzle(key).givens,ms:1000,complete:false};
const h=harness({raw:JSON.stringify(data)});h.click('[data-page="history"]');
assert(h.find('.history-detail').textContent.includes('Chicago-day puzzle:'));
assert(h.find('.legacy-result').textContent.includes('RC1 archive · UTC'));
});
