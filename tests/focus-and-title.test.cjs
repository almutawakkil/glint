// Coverage for named focus sessions linked to an intention, and the live
// browser-tab title that lets you glance at elapsed focus time without
// reopening Glint.
const {test}=require('node:test'),assert=require('node:assert/strict'),{harness}=require('./dom-harness.cjs');
const key='2026-12-30';
function add(h,text){h.find('#intention').value=text;h.submit('#intention-form');}

test('starting a focus session offers today\'s unfinished intentions as a subject',()=>{
 const h=harness();add(h,'Finish a translation chapter');
 h.click('#start-focus');
 const select=h.find('#editor-fields select[name="subject"]');
 assert(select);
 assert(select.children.some(o=>o.textContent==='Finish a translation chapter'));
});

test('choosing an intention as the subject labels the session and records the link, without completing the intention',()=>{
 const h=harness();add(h,'Finish a translation chapter');
 const id=h.db().days[key].intentions[0].id;
 h.click('#start-focus');
 h.find('#editor-fields select[name="subject"]').value=id;
 h.find('#editor-fields select[name="subject"]').dispatchEvent({type:'change'});
 h.submit('#editor-form');
 assert.equal(h.db().active.label,'Finish a translation chapter');
 assert.equal(h.db().active.intentionId,id);
 assert.equal(h.db().days[key].intentions[0].done,false);
 h.advance(60000);
 h.click('#finish-focus');
 h.submit('#editor-form');
 assert.equal(h.db().days[key].sessions[0].intentionId,id);
 assert.equal(h.db().days[key].intentions[0].done,false);
});

test('a custom label works with no intentions present, and stores no subject link',()=>{
 const h=harness();
 assert(!$find(h));
 h.click('#start-focus');
 h.find('#editor-fields input[name="label"]').value='Reading';
 h.submit('#editor-form');
 assert.equal(h.db().active.label,'Reading');
 assert.equal(h.db().active.intentionId,null);
 function $find(hh){return hh.find('#editor-fields select[name="subject"]');}
});

test('the browser tab title shows live elapsed time and the session name while a session runs, and restores the base title when finished',()=>{
 const h=harness();
 const base=h.document.title;
 h.click('#start-focus');
 h.find('#editor-fields input[name="label"]').value='Deep work';
 h.submit('#editor-form');
 h.advance(65000);
 h.intervals.find(x=>x.ms===1000).fn();
 assert(h.document.title.includes('Deep work'));
 assert(h.document.title.includes('01:05'));
 h.click('#finish-focus');
 h.submit('#editor-form');
 h.intervals.filter(x=>x.ms===1000).forEach(x=>x.fn());
 assert.equal(h.document.title,base);
});

test('the title-name setting hides the session label, showing only generic "Focus"',()=>{
 const h=harness();
 h.click('#open-settings');
 h.find('#title-name').checked=false;
 h.find('#title-name').dispatchEvent({type:'change'});
 h.find('#settings').close();
 h.click('#start-focus');
 h.find('#editor-fields input[name="label"]').value='Private project name';
 h.submit('#editor-form');
 h.intervals.find(x=>x.ms===1000).fn();
 assert(!h.document.title.includes('Private project name'));
 assert(h.document.title.includes('Focus'));
 assert.equal(h.db().settings.titleName,false);
});
