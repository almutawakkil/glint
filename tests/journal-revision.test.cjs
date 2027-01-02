const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),V1=require('../src/legacy-v1.js'),Nine=require('../src/sudoku9.js'),{harness}=require('./dom-harness.cjs');
const key='2026-12-30';
test('Today exposes intentions, focus, always-open reflection, then only optional sleep/water/caffeine',()=>{
 const h=harness(),main=h.find('#main'),reflection=h.find('.note-area');assert.equal(reflection.tagName,'SECTION');
 assert(main.children.indexOf(h.find('.intentions'))<main.children.indexOf(h.find('.focus-strip')));assert(main.children.indexOf(h.find('.focus-strip'))<main.children.indexOf(reflection));assert(main.children.indexOf(reflection)<main.children.indexOf(h.find('#check-in')));
 for(const selector of ['[data-energy]','[data-mood]','#shape-direction','#shape-state','#shape-hue','.atmosphere-key'])assert.equal(h.find(selector),null,selector);
 h.click('#open-settings');assert.deepEqual(h.all('#tracker-settings input').map(n=>n.value),['sleep','water','caffeine']);
});
test('clock canvas cannot be changed by old mood/energy/manual color, health entries or completed work',()=>{
 const a=G.blankDay(),b=G.blankDay();b.metrics={mood:'sad',energy:'bright',sleep:1,water:20000,caffeine:3000};b.manualHue='amber';b.direction='ambitious';b.state='busy';
 assert.deepEqual(G.clockComposition(a,key,12),G.clockComposition(b,key,12));
 const h=harness();const initial=h.document.body.getAttribute('style');h.find('#intention').value='Rest';h.submit('#intention-form');h.click('[data-toggle]');assert.equal(h.document.body.getAttribute('style'),initial);assert(h.find('.progress-stars').textContent.includes('★'));
});
test('clock palettes differ at morning/noon/evening/night; midnight joins continuously',()=>{
 for(const dark of [false,true]){
 const values=[8,12,19,23].map(h=>G.clockPalette(h,dark).bg);assert.equal(new Set(values).size,4);assert.deepEqual(G.clockPalette(0,dark),G.clockPalette(24,dark));
 const a=G.clockPalette(23.9999,dark).bg,b=G.clockPalette(.0001,dark).bg;assert.equal(a,b);
 }
 const night=G.clockPalette(23,true).bg;assert(parseInt(night.slice(1,3),16)<25);
});
test('schema-4 migration preserves historic feelings, colors, hour, focus links and exact source recovery',()=>{
 const old=G.empty();old.version=4;const day=G.blankDay();delete day.artVersion;day.metrics={mood:'sad',energy:'low',sleep:3};day.direction='ambitious';day.state='busy';day.manualHue='sage';day.hour=19;day.note='A reflection';day.sessions=[{label:'Translation',ms:123000,intentionId:'intent'}];old.days[key]=day;
 const raw=JSON.stringify(old),next=G.migrate(old);assert.equal(next.version,G.VERSION);assert.deepEqual(next.days[key],{...day,artVersion:'legacy'});assert.equal(JSON.stringify(old),raw);
 assert.deepEqual(G.historyComposition(next.days[key],key,19),G.composition(day,key,19));
 const h=harness({raw});h.find('#note').value='A later reflection';h.find('#note').dispatchEvent({type:'change'});assert.equal(h.values.get('glint.personal.v1.pre-journal'),raw);assert.equal(h.db().days[key].metrics.mood,'sad');h.click('[data-page="history"]');assert(h.find('.historical-art'));assert(h.find('.reflection-link').textContent.includes('A later reflection'));
});
test('new days use versioned ambient art, while changing visible trackers keeps hidden historic preferences',()=>{
 const db=G.empty();db.settings.trackers=['mood','energy','sleep','water','caffeine'];const h=harness({raw:JSON.stringify(db)});h.click('#open-settings');h.all('#tracker-settings input').find(n=>n.value==='water').checked=false;h.find('#tracker-settings').dispatchEvent({type:'change'});assert(h.db().settings.trackers.includes('mood'));assert(h.db().settings.trackers.includes('energy'));assert(!h.db().settings.trackers.includes('water'));h.find('#note').value='My journal';h.find('#note').dispatchEvent({type:'change'});assert.equal(h.db().days[key].artVersion,'ambient-v1');
});
test('Chicago shared reset introduces classic Sudoku on January 2, retaining the January 1 miniature',()=>{
 assert.equal(G.SUDOKU_TRANSITION,'2027-01-02');assert.equal(G.puzzle(G.puzzleKey(new Date('2027-01-02T09:29:59Z'))).givens.length,16);assert.equal(G.puzzle(G.puzzleKey(new Date('2027-01-02T09:30:00Z'))).givens.length,81);
 assert.deepEqual(G.puzzle('2027-01-01').givens,V1.puzzle('2027-01-01').givens);
});
test('1,000 future daily classics are deterministic, unique and solvable by naked singles with 44 clues',()=>{
 for(let n=0;n<1000;n++){
  const k=new Date(Date.UTC(2027,0,2+n)).toISOString().slice(0,10),p=Nine.puzzle(k),l=Nine.logical(p.givens),s=Nine.solutions(p.givens);
  assert.equal(p.givens.filter(Boolean).length,44,k);assert(l.solved,k);assert.equal(s.count,1,k);assert.deepEqual(s.first,p.solution);assert.deepEqual(l.board,p.solution);assert.deepEqual(Nine.puzzle(k),p);
 }
});
test('classic solver rejects contradictions and identifies multiple solutions',()=>{assert.equal(Nine.solutions(Array(81).fill(1)).count,0);assert.equal(Nine.solutions(Array(81).fill(0)).count,2);assert(!Nine.logical(Array(81).fill(0)).solved);});
test('classic and mini records roundtrip together, including mini future-date imports and independent UTC archives',()=>{
 const db=G.empty(),classic=G.puzzle('2027-01-03'),mini=V1.puzzle('2027-01-04');db.puzzles['2027-01-03']={format:'classic-9-v1',board:classic.solution,ms:123000,complete:true};db.puzzles['2027-01-04']={board:mini.givens,ms:43000,complete:false};db.legacyPuzzles[key]={board:V1.puzzle(key).solution,ms:2000,complete:true};assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(db))),db);
 const changed=JSON.parse(JSON.stringify(db)),i=classic.givens.findIndex(Boolean);changed.puzzles['2027-01-03'].board[i]=classic.givens[i]%9+1;assert.throws(()=>G.validate(changed));
 const h=harness({raw:JSON.stringify(db),now:Date.parse('2027-01-04T12:00:00Z')});h.click('[data-page="daily"]');assert.equal(h.all('[data-cell]').length,16);assert(h.find('.puzzle-top').textContent.includes('archive'));
});
test('actual classic UI records digits through nine and preserves all 81 cells across reload',()=>{
 const h=harness({now:Date.parse('2027-01-03T12:00:00Z')}),p=G.puzzle('2027-01-03');h.click('[data-page="daily"]');assert.equal(h.all('[data-cell]').length,81);assert(h.find('[data-number="9"]'));
 for(let i=0;i<81;i++)if(!p.givens[i]){h.click('[data-cell="'+i+'"]');h.click('[data-number="'+p.solution[i]+'"]');}
 assert(h.db().puzzles['2027-01-03'].complete);const reopened=harness({raw:JSON.stringify(h.db()),now:Date.parse('2027-01-03T12:00:00Z')});reopened.click('[data-page="daily"]');assert(reopened.find('.puzzle-badge'));reopened.click('[data-page="history"]');assert.equal(reopened.all('.saved-puzzle .archive-grid span').length,81);
});
