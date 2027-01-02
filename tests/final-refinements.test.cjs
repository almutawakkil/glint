const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),{harness}=require('./dom-harness.cjs');
const date=h=>new Date(2026,11,30,h,0,0);
const result=(complete=true,value=3)=>({policy:'local-date-v1',complete,value,elapsedMs:null,text:''});
test('local-clock light interpolates smoothly at every anchor and midnight',()=>{
 for(const h of [0,5,8,12,16,19,22]){
  const t=date(h).getTime(),before=G.daylight(new Date(t-1000)),after=G.daylight(new Date(t+1000));
  for(const key of ['light','warmth','depth'])assert(Math.abs(before[key]-after[key])<.001);
 }
 assert(G.daylight(date(12)).light>G.daylight(date(0)).light);
 assert(G.daylight(date(19)).warmth>G.daylight(date(8)).warmth);
 assert(G.daylight(date(0)).depth>G.daylight(date(12)).depth);
});
test('clock art uses device local hours, including fractional local offsets',()=>{
 const {execFileSync}=require('node:child_process');
 const script="const G=require("+JSON.stringify(require.resolve('../src/core.js'))+");console.log(JSON.stringify(G.daylight(new Date('2026-12-30T12:00:00Z'))))";
 const utc=execFileSync(process.execPath,['-e',script],{env:{...process.env,TZ:'UTC'}}).toString();
 const nepal=execFileSync(process.execPath,['-e',script],{env:{...process.env,TZ:'Asia/Kathmandu'}}).toString();
 assert.notEqual(utc,nepal);
});
test('energy has meaningful independent art differences without changing mood/manual/progress',()=>{
 const d=G.blankDay();d.manualHue='blue';d.direction='ambitious';d.metrics.mood='sad';d.intentions=[{id:'a',text:'Rest',done:true}];
 const art=[],progress=[];
 for(const energy of ['low','steady','bright']){d.metrics.energy=energy;art.push(G.lighting(d,date(12)));const a=G.atmosphere(d);assert.equal(a.primary,'blue');assert.equal(a.secondary,'lavender');progress.push(a.progress);}
 assert(art[2].luminosity/art[0].luminosity>1.6);assert(art[2].saturation>art[0].saturation);assert(art[0].softness>art[2].softness);assert.equal(new Set(progress).size,1);
 for(const h of [0,8,12,19])assert.equal(G.atmosphere(d).progress,progress[0]);
});
test('water/caffeine are binary bounded textures with no volume reward or state inference',()=>{
 const d=G.blankDay();d.metrics={water:250,caffeine:80};
 const art=G.lighting(d,date(12),['water','caffeine']);
 d.metrics={water:20000,caffeine:3000};assert.deepEqual(G.lighting(d,date(12),['water','caffeine']),art);
 const hidden=G.lighting(d,date(12),[]);assert.equal(hidden.water,0);assert.equal(hidden.caffeine,0);
 assert.equal(G.atmosphere(d).primary,'neutral');assert.equal(G.atmosphere(d).progress,0);
 assert.equal(G.lighting(G.blankDay(),date(12),['water','caffeine']).water,0);
});
test('puzzle accent is independent from persistent intention recognition and absent without completion',()=>{
 const d=G.blankDay();assert.equal(G.lighting(d,date(12),[],false).puzzle,0);assert.equal(G.lighting(d,date(12),[],true).puzzle,.7);assert.equal(G.atmosphere(d).progress,0);
 d.intentions=[{id:'x',text:'Read',done:true}];const a=G.atmosphere(d);d.metrics.energy='low';assert.equal(G.atmosphere(d).progress,a.progress);
});
test('schema-3 migration preserves all existing data and initializes optional games',()=>{
 const old=G.empty();old.version=3;delete old.gameResults;delete old.settings.games;old.days['2026-12-30']=G.blankDay();old.days['2026-12-30'].manualHue='sage';
 const raw=JSON.stringify(old),next=G.migrate(old);assert.equal(next.version,G.VERSION);assert.deepEqual(next.days,old.days);assert.deepEqual(next.gameResults,{});assert.deepEqual(next.settings.games,[]);assert.equal(JSON.stringify(old),raw);
 const h=harness({raw});h.find('#intention').value='Keep this';h.submit('#intention-form');assert.equal(h.values.get('glint.personal.v1.pre-release'),raw);
 h.click('#open-settings');assert.equal(h.find('#migration-backup-info').hidden,false);
});
test('Wordle enforces one through six attempts or explicit unsuccessful, times in ms',()=>{
 for(let n=1;n<=6;n++)assert.equal(G.gameResult('wordle',result(true,n)).value,n);
 assert.equal(G.gameResult('wordle',result(false,null)).complete,false);
 for(const r of [result(true,0),result(true,7),result(true,1.5),result(false,3),{...result(),elapsedMs:-1},{...result(),elapsedMs:Infinity}])assert.throws(()=>G.gameResult('wordle',r));
 const r=G.gameResult('krillion',{...result(),value:null,text:'345 points'});assert.equal(r.text,'345 points');
 assert.throws(()=>G.gameResult('krillion',{...r,text:'a'.repeat(161)}));
});
test('optional games hidden by default, enabling and disabling preserves recorded history',()=>{
 const h=harness();h.click('[data-page="daily"]');assert.equal(h.find('.other-games'),null);h.click('#open-settings');
 const checks=h.all('#game-settings input');checks[0].checked=true;h.find('#game-settings').dispatchEvent({type:'change'});
 assert(h.find('.other-games'));h.click('[data-game="wordle"]');h.find('[name="attempts"]').value='4';h.find('[name="seconds"]').value='72.5';h.submit('#editor-form');
 const key=Object.keys(h.db().gameResults)[0];assert.equal(h.db().gameResults[key].wordle.value,4);assert.equal(h.db().gameResults[key].wordle.elapsedMs,72500);
 h.click('#open-settings');h.all('#game-settings input').forEach(c=>c.checked=false);h.find('#game-settings').dispatchEvent({type:'change'});assert.equal(h.find('.other-games'),null);assert(h.db().gameResults[key].wordle);
 h.click('[data-page="history"]');assert(h.find('.history-games'));h.click('[data-history-game="wordle"]');h.find('[name="attempts"]').value='X';h.submit('#editor-form');assert.equal(h.db().gameResults[key].wordle.complete,false);
 h.click('[data-history-game="wordle"]');h.find('[name="remove"]').checked=true;h.submit('#editor-form');assert.equal(h.db().gameResults[key],undefined);
});
test('external game date is explicit, not reassigned by Chicago reset; edits cannot overwrite another date',()=>{
 const db=G.empty();db.settings.games=['krillion'];db.gameResults['2026-12-30']={krillion:{...result(),value:null,text:'420 points'}};
 const h=harness({raw:JSON.stringify(db)});h.click('[data-page="daily"]');h.click('[data-game="krillion"]');
 h.find('[name="date"]').value='2026-12-29';h.find('[name="result"]').value='Yesterday 310';h.submit('#editor-form');
 assert.equal(h.db().gameResults['2026-12-30'],undefined);assert.equal(h.db().gameResults['2026-12-29'].krillion.text,'Yesterday 310');
 h.advance(20*3600000);h.intervals.find(i=>i.ms===20000).fn();assert.equal(h.db().gameResults['2026-12-29'].krillion.text,'Yesterday 310');
 assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(h.db()))).gameResults,h.db().gameResults);
});
test('external malformed records rejected, retention includes game-only days without automatic deletion',()=>{
 const db=G.empty();db.settings.retention=7;db.gameResults['2026-12-01']={wordle:result()};assert(G.expired(db,'2026-12-30').includes('2026-12-01'));assert(db.gameResults['2026-12-01']);
 for(const value of [{'2026-02-30':{wordle:result()}},{'2026-12-30':{alien:result()}},{'2026-12-30':{wordle:{...result(),policy:'chicago-0330-v1'}}}])assert.throws(()=>G.validate({...db,gameResults:value}));
});
test('time art refreshes without replacing drafts, no heavy updates while hidden',()=>{
 const h=harness();h.find('#intention').value='Unsent';const initial=h.find('#ambient').getAttribute('style');h.advance(4*3600000);h.intervals.find(i=>i.ms===20000).fn();
 assert.notEqual(h.find('#ambient').getAttribute('style'),initial);assert.equal(h.find('#intention').value,'Unsent');
});
test('editing onto an occupied date leaves both results unchanged',()=>{
 const db=G.empty();db.settings.games=['wordle'];db.gameResults={'2026-12-30':{wordle:result()},'2026-12-29':{wordle:result(true,5)}};
 const h=harness({raw:JSON.stringify(db)});h.click('[data-page="daily"]');h.click('[data-game="wordle"]');h.find('[name="date"]').value='2026-12-29';h.submit('#editor-form');
 assert.deepEqual(h.db().gameResults,db.gameResults);assert(h.find('#editor').open);assert.match(h.find('#toast').textContent,/already has a result/);
});
test('schema-3 recovery copy is protected on quota failure and included in delete-all',async()=>{
 const db=G.empty();db.version=3;delete db.gameResults;delete db.settings.games;const raw=JSON.stringify(db);
 const failed=harness({raw,quota:true});failed.find('#intention').value='Preserve';failed.submit('#intention-form');assert.equal(failed.values.get('glint.personal.v1'),raw);
 const h=harness({raw});h.find('#intention').value='New';h.submit('#intention-form');assert.equal(h.values.get('glint.personal.v1.pre-release'),raw);
 h.click('#open-settings');h.click('#delete-all');h.click('#confirm-yes');await new Promise(resolve=>setImmediate(resolve));assert.equal(h.values.has('glint.personal.v1.pre-release'),false);assert.deepEqual(h.db().gameResults,{});
});
