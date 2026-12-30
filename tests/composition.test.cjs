// Coverage for the generative-wallpaper composition engine: deterministic,
// reconstructible from stored data alone (date key + day fields + an explicit
// hour), bounded ribbon count for completions, and never a score.
const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js');

test('composition is fully deterministic for the same day key, day data and hour',()=>{
 const d=G.blankDay();d.metrics.energy='bright';d.metrics.mood='excited';
 const a=G.composition(d,'2026-12-30',14,[],false),b=G.composition(d,'2026-12-30',14,[],false);
 assert.deepEqual(a,b);
});

test('a different calendar date yields a different composition without inventing missing data',()=>{
 const d=G.blankDay();
 const a=G.composition(d,'2026-12-30',13,[],false),b=G.composition(d,'2026-12-31',13,[],false);
 assert.notDeepEqual(a.blobs,b.blobs);
});

test('composition always produces exactly five blobs regardless of day content',()=>{
 for(const d of [G.blankDay(),(()=>{const x=G.blankDay();x.intentions=[{id:'a',text:'x',done:true}];return x;})()])
  assert.equal(G.composition(d,'2026-12-30',13).blobs.length,5);
});

test('ribbons are bounded at five and track absolute completions, never a ratio',()=>{
 const d=G.blankDay();
 for(let i=0;i<8;i++)d.intentions.push({id:'i'+i,text:'t',done:i<7});
 const withSeven=G.composition(d,'2026-12-30',13);
 assert.equal(withSeven.ribbons.length,5);
 d.intentions.push({id:'unfinished',text:'more',done:false});
 const withExtraUnfinished=G.composition(d,'2026-12-30',13);
 assert.equal(withExtraUnfinished.ribbons.length,5);
 assert.deepEqual(withExtraUnfinished.ribbons,withSeven.ribbons);
});

test('a day with zero completions has zero ribbons but a full set of blobs (equally valid composition)',()=>{
 const c=G.composition(G.blankDay(),'2026-12-30',13);
 assert.equal(c.ribbons.length,0);
 assert.equal(c.blobs.length,5);
});

test('an explicit stored hour reconstructs a day\'s light independent of the current clock',()=>{
 const d=G.blankDay();
 const morning=G.composition(d,'2026-12-30',6).light,night=G.composition(d,'2026-12-30',23).light;
 assert.notEqual(morning.warmth,night.warmth);
});

test('composition never includes a numeric score or percentage field',()=>{
 const d=G.blankDay();d.intentions=[{id:'a',text:'x',done:true}];
 const c=G.composition(d,'2026-12-30',13);
 assert(!('score' in c));assert(!('percent' in c));assert(!('rank' in c));
});
