// Coverage for the generative-wallpaper redesign: the small corner Glint
// object and the earlier CSS-only aurora/progress-lights were replaced by a
// deterministic set of full-canvas blobs/ribbons rendered from core.js's
// composition(). See docs/ATMOSPHERE.md for the design rationale.
const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),{harness}=require('./dom-harness.cjs');
const key='2026-12-30';
function add(h,text){h.find('#intention').value=text;h.submit('#intention-form');}

test('no small decorative corner object exists; the canvas carries the composition instead',()=>{
 const h=harness();
 assert.equal(h.all('.glint-light').length,0);
 assert.equal(h.all('.glint-mist').length,0);
 assert.equal(h.all('.glint-core').length,0);
 assert.equal(h.all('.progress-lights').length,0);
 assert.equal(h.all('#ambient .art-layer').length,1);
 assert.equal(h.all('#ambient .atmosphere__horizon').length,1);
 assert.equal(h.all('#ambient .atmosphere__grain').length,0);
});

test('current canvas uses quiet clock lighting without geometric blobs',()=>{const h=harness();assert.equal(h.all('#ambient .art-blob').length,0);assert(h.document.body.getAttribute('style').includes('--clock-bg:'));});
test('completed intentions keep persistent green stars without background reward shapes',()=>{const h=harness();add(h,'One meaningful thing');h.click('[data-toggle]');assert.equal(h.all('#ambient .art-ribbon').length,0);assert(h.find('.progress-stars').textContent.includes('★'));});

test('puzzle completion shows a text badge on the Daily screen, not a color-only cue',()=>{
 const h=harness(),p=G.puzzle(key);
 h.click('[data-page="daily"]');
 assert(!h.find('.puzzle-badge'));
 p.givens.forEach((n,i)=>{if(!n){h.click('[data-cell="'+i+'"]');h.click('[data-number="'+p.solution[i]+'"]');}});
 assert(h.find('.puzzle-badge'));
 assert(h.find('.puzzle-badge').textContent.includes('Solved'));
 // and it persists across an ordinary re-render (e.g. revisiting the tab)
 h.click('[data-page="today"]');h.click('[data-page="daily"]');
 assert(h.find('.puzzle-badge'));
});

test('Today has no puzzle-badge or Daily Discovery; both live on the Daily tab',()=>{
 const h=harness();
 assert(!h.find('#main').innerHTML.includes('puzzle-badge'));
 assert(!h.find('#main').innerHTML.includes('DAILY DISCOVERY'));
});

test('energy produces a wide, clearly separated luminosity/saturation range (widened for recognizability)',()=>{
 const date=hr=>new Date(2026,11,30,hr,0,0);
 const d=G.blankDay();
 d.metrics.energy='low';const low=G.lighting(d,date(12));
 d.metrics.energy='bright';const bright=G.lighting(d,date(12));
 assert(bright.luminosity/low.luminosity>2.5);
 assert(bright.saturation>low.saturation*2.5);
});

test('local time-of-day anchors still rank correctly after widening amplitude',()=>{
 const date=hr=>new Date(2026,11,30,hr,0,0);
 assert(G.daylight(date(12)).light>G.daylight(date(0)).light);
 assert(G.daylight(date(19)).warmth>G.daylight(date(8)).warmth);
 assert(G.daylight(date(0)).depth>G.daylight(date(12)).depth);
});

test('new journal day tiles use ambient artwork, not mood-dependent geometry',()=>{const h=harness();add(h,'Something meaningful');h.click('[data-page="history"]');assert(h.find('.day-tile.recorded'));assert(h.find('.day-tile.recorded .ambient-field'));assert.equal(h.all('.day-tile.recorded .art-blob').length,0);});
