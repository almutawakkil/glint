const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),Import=require('../src/importers.js'),{harness}=require('./dom-harness.cjs');
function schema2(){const data=G.empty();data.version=2;delete data.sourceArchives;return data;}
function day2(){const day=G.blankDay();delete day.manualHue;return day;}
function claude(version=1){return {version,settings:{theme:'dark',retention:'30',hiddenTrackers:['water'],checkinExpanded:version===2},days:{'2026-12-30':{
 intentions:[{id:'a',text:'Call a friend',done:true}],trackers:{sleep:7.5,caffeine:92,water:4,energy:2,mood:4,nutrition:'OK'},
 focus:{sessions:[{label:'Reading',ms:60000,endedAt:123}],active:{label:'Writing',paused:true,accumulatedMs:90000,startedAt:1000}},
 note:'Keep this',manualAtmosphere:{hue:'blue',label:'Original wording'},puzzle:{done:true,timeMs:42000,moves:[1,2,3,4]}
}}};}
test('Codex RC2 migrates to current schema without changing compatible personal or puzzle data',()=>{
const before=schema2();before.days['2026-12-30']=day2();before.days['2026-12-30'].metrics={energy:'low',mood:'content'};before.days['2026-12-30'].intentions=[{id:'x',text:'Rest',done:true}];
before.puzzles['2026-12-30']={board:G.puzzle('2026-12-30').givens,ms:12000,complete:false};
const next=G.migrate(before);assert.equal(next.version,G.VERSION);assert.deepEqual(next.puzzles,before.puzzles);assert.deepEqual(next.days['2026-12-30'],{...before.days['2026-12-30'],manualHue:'',artVersion:'legacy'});assert.deepEqual(next.sourceArchives,[]);
});
test('Claude V1 and V2 use reviewed imports, preserve exact originals and never guess units/scales/puzzle identity',()=>{
for(const version of [1,2]){
const raw=JSON.stringify(claude(version),null,2),plan=Import.preview(raw),d=plan.data.days['2026-12-30'];
assert.equal(d.intentions[0].text,'Call a friend');assert.deepEqual(d.metrics,{sleep:7.5,caffeine:92});
assert.equal(d.manualHue,'blue');assert.equal(d.note,'Keep this');assert.equal(d.sessions[0].ms,60000);
assert.equal(plan.data.active.accumulated,90000);assert.equal(plan.data.active.started,null);
assert.deepEqual(plan.data.puzzles,{});assert.deepEqual(plan.data.legacyPuzzles,{});
assert.equal(plan.data.sourceArchives[0].raw,raw);assert(plan.warnings.some(w=>w.includes('No conversion')));
assert.equal(plan.data.settings.checkInOpen,version===2);
assert.throws(()=>G.migrate(claude(version)),/reviewed import/);
}
});
test('multiple original active sessions stay archived rather than silently choosing a live timer',()=>{
const data=claude();data.days['2026-12-29']=structuredClone(data.days['2026-12-30']);const p=Import.preview(JSON.stringify(data));
assert.equal(p.data.active,null);assert(p.warnings.some(w=>w.includes('Multiple source timers')));
});
test('reviewed import rejects malformed source values before any storage replacement',()=>{
for(const mutate of [x=>x.days['bad']=x.days['2026-12-30'],x=>x.days['2026-12-30'].trackers.caffeine=-1,x=>x.days['2026-12-30'].intentions[0].done='true',x=>x.days['2026-12-30'].manualAtmosphere.hue='invalid']){
const value=claude();mutate(value);assert.throws(()=>Import.preview(JSON.stringify(value)));
}
});
test('actual Claude import review, original history visibility, export roundtrip and whole deletion',async()=>{
const h=harness(),raw=JSON.stringify(claude(2));h.click('#open-settings');
const promise=h.find('#import').onchange({target:{files:[{size:raw.length,text:async()=>raw}],value:'source.json'}});
await new Promise(setImmediate);assert(h.find('#confirm-message').textContent.includes('Source: Claude V2'));h.click('#confirm-yes');await promise;
assert.equal(h.db().sourceArchives[0].raw,raw);h.click('[data-page="history"]');
assert(h.find('.source-day').textContent.includes('"water": 4'));
assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(h.db()))),h.db());
h.click('#open-settings');const deletion=h.find('#delete-all').onclick();h.click('#confirm-yes');await deletion;assert.deepEqual(h.db().sourceArchives,[]);
});
test('explicit imported color stays selected after unrelated measurements and completed work',()=>{
const d=G.blankDay();d.manualHue='blue';d.metrics={sleep:2,caffeine:500,energy:'bright',mood:'excited'};d.direction='ambitious';
const before=G.atmosphere(d);assert.equal(before.primary,'blue');d.intentions.push({id:'x',text:'Done',done:true});
const after=G.atmosphere(d);assert.equal(after.primary,'blue');assert(after.progress>0);assert.equal(after.secondary,'amber');
});
test('first schema-2 write retains the exact original RC2 backup',()=>{
const original=schema2(),raw=JSON.stringify(original,null,2),h=harness({raw});h.find('#intention').value='One';h.submit('#intention-form');
assert.equal(h.values.get('glint.personal.v1.pre-unified'),raw);assert.equal(h.db().version,G.VERSION);
});
test('removing a displayed original backup does not silently remove another retained original',async()=>{
const h=harness();h.values.set('glint.personal.v1.pre-rc2','{"version":1}');h.values.set('glint.personal.v1.pre-unified','{"version":2}');
h.click('#open-settings');const promise=h.find('#delete-rc1').onclick();h.click('#confirm-yes');await promise;
assert.equal(h.values.has('glint.personal.v1.pre-unified'),false);assert.equal(h.values.has('glint.personal.v1.pre-rc2'),true);
assert.equal(h.find('#migration-backup-info').hidden,false);
});
test('extensive compatible history survives a versioned roundtrip without automatic pruning',()=>{
const data=G.empty();
for(let i=0;i<1000;i++){
 const key=new Date(Date.UTC(2020,0,i+1)).toISOString().slice(0,10);
 data.days[key]={...G.blankDay(),note:'Recorded '+i,intentions:[{id:'i-'+i,text:'Read '+i,done:i%2===0}],metrics:{caffeine:i%300}};
 if(i%10===0)data.puzzles[key]={board:G.puzzle(key).givens,ms:i*1000,complete:false};
}
const restored=G.migrate(JSON.parse(JSON.stringify(data)));
assert.deepEqual(restored,data);assert.equal(Object.keys(restored.days).length,1000);assert.deepEqual(G.expired(restored,'2026-12-30'),[]);
});
