/* Glint UI. All personal data stays on this origin. No personal-data network requests. */
(()=>{
  'use strict';
  const G=Glint,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],KEY='glint.personal.v1';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }
  [c]));
  const uid=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+
  '-'+
  Math.random().toString(36).slice(2);
  let db=G.empty(),baseline=null,blocked=false,editingAvailable=true,storageWorks=true,page='today',today=G.dayKey(),pk=G.puzzleKey(),selected=-1,puzzleStarted=null,toastTimeout,month=new Date(today+
  'T12:00:00'),historySelected=today,installPrompt=null,intentionDraft='';
  const BASE_TITLE=document.title;
  try{
    baseline=localStorage.getItem(KEY);
    if(baseline)db=G.migrate(JSON.parse(baseline));
  }
  catch(e){
    if(baseline){
      blocked=true;
      storageAlert('Your saved data could not be read. It has been kept untouched. Export the original in Settings before restoring a backup.');
    }
    else{
      storageWorks=false;
      storageAlert('Browser storage is unavailable. This visit works in memory; export a backup before closing.');
    }
  }
  function storageAlert(message){
    $('#storage-alert').textContent=message;
    $('#storage-alert').hidden=false;
  }
  function toast(message,action,label='Undo'){
    const t=$('#toast');
    clearTimeout(toastTimeout);
    t.replaceChildren(document.createTextNode(message));
    if(action){
      const b=document.createElement('button');
      b.textContent=label;
      b.onclick=()=>{
        action();
        t.hidden=true;
      }
      ;
      t.append(b);
    }
    t.hidden=false;
    toastTimeout=setTimeout(()=>t.hidden=true,7000);
  }
  function mutate(fn,{
    allowRecovery=false
  }
  ={
  }
  ){
    if(!editingAvailable){
      toast('Another Glint window is editing. Close it and reload here to make changes.');
      return false;
    }
    if(blocked&&!allowRecovery){
      toast('Saved data is protected. Use Settings to export or restore it.');
      return false;
    }
    let next=JSON.parse(JSON.stringify(db));
    try{
      if(storageWorks){
        const current=localStorage.getItem(KEY);
        if(current!==baseline){
          storageAlert('Another Glint window changed your days. Reload this window before making changes.');
          toast('Please reload to use the latest saved data.');
          return false;
        }
      }
      fn(next);
      next=G.validate(next);
      const raw=JSON.stringify(next);
      if(storageWorks){
        if(baseline && !blocked && JSON.parse(baseline).version===6 && localStorage.getItem(KEY+'.pre-ambient')===null)localStorage.setItem(KEY+'.pre-ambient',baseline);
        if(baseline && !blocked && JSON.parse(baseline).version===5 && localStorage.getItem(KEY+'.pre-woven')===null)localStorage.setItem(KEY+'.pre-woven',baseline);
        if(baseline && !blocked && JSON.parse(baseline).version===4 && localStorage.getItem(KEY+'.pre-journal')===null)localStorage.setItem(KEY+'.pre-journal',baseline);
        if (baseline && !blocked && JSON.parse(baseline).version === 1 && localStorage.getItem(KEY+'.pre-rc2') === null)
          localStorage.setItem(KEY+'.pre-rc2',baseline);
        if(baseline && !blocked && JSON.parse(baseline).version===2 && localStorage.getItem(KEY+'.pre-unified')===null)
          localStorage.setItem(KEY+'.pre-unified',baseline);
        if(baseline && !blocked && JSON.parse(baseline).version===3 && localStorage.getItem(KEY+'.pre-release')===null)
          localStorage.setItem(KEY+'.pre-release',baseline);
        localStorage.setItem(KEY,raw);
        baseline=raw;
      }
      db=next;
      if(allowRecovery){
        blocked=false;
        $('#storage-alert').hidden=true;
      }
      return true;
    }
    catch(e){
      toast('Not saved: '+
      e.message);
      return false;
    }
  }
  function day(d=db,key=today){
    return d.days[key]||(d.days[key]=G.blankDay());
  }
  function readDay(key=today){
    return db.days[key]||G.blankDay();
  }
  function setDay(fn){
    return mutate(d=>{fn(day(d));day(d).hour=new Date().getHours();});
  }
  function composeToday(){
    return G.clockComposition(readDay(),today,new Date().getHours()+new Date().getMinutes()/60,db.settings.trackers,!!db.puzzles[pk]?.complete);
  }
  function atmStyle(c) {
    return '--hue:var(--'+c.primary+');--hue1:var(--'+c.primary+');--hue2:var(--'+c.secondary+
      ');--energy:'+c.energy+';--sat:'+c.energy+';--brightness:'+c.brightness+';--bright:'+c.brightness+
      ';--progress:'+c.progress+';--glow-opacity:'+((c.primary==='neutral'&&c.secondary==='neutral')?.3:.55);
  }
  function lightStyle(c) {
    const v=c.light;
    return '--day-light:'+v.light+';--warmth:'+v.warmth+';--depth:'+v.depth+
      ';--luminosity:'+v.luminosity+';--art-sat:'+v.saturation+';--softness:'+v.softness+
      'px;--drift:'+v.drift+'s;--water:'+v.water+';--caffeine:'+v.caffeine+';--puzzle-accent:'+v.puzzle+';';
  }
  // Renders the deterministic generative composition (see core.js: composition())
  // as a set of layered, blurred translucent forms inside #ambient — the full
  // canvas is the artwork, not one small decorative object.
  function artworkMarkup(c,{scale=1,ribbons=true}={}){
    if(c.artVersion==='ambient-v1')return ambientImage(c.artKey,c.hour,document.documentElement.dataset.theme==='dark',!ribbons);
    if(c.artVersion==='woven-v1')return GlintArt.svg(c.artKey,c.hour,document.documentElement.dataset.theme==='dark',{thumbnail:!ribbons});
    if(c.artVersion==='clock-v1'){const palette=G.clockPalette(c.hour,document.documentElement.dataset.theme==='dark');return '<i class="clock-art" style="--art-first:'+palette.first+';--art-second:'+palette.second+'"></i>';}
    const blobs=c.blobs.map(b=>'<i class="art-blob" style="--x:'+b.x+'%;--y:'+b.y+'%;--size:'+(b.size*scale)+'%;--rot:'+b.rot+'deg;--hue:var(--'+(b.hue==='primary'?c.primary:c.secondary)+')"></i>').join('');
    const bands=ribbons?c.ribbons.map(r=>'<i class="art-ribbon" style="--x:'+r.x+'%;--y:'+r.y+'%;--rot:'+r.rot+'deg;--len:'+(r.length*scale)+'%;--hue:var(--'+(r.hue==='primary'?c.primary:c.secondary)+')"></i>').join(''):'';
    return blobs+bands;
  }
  const ambientCache=new Map();
  function ambientImage(key,hour,dark,thumbnail=false){
    const stamp=key+':'+Math.floor(hour*6)+':'+dark+':'+thumbnail;
    if(!ambientCache.has(stamp)){
      try{
      const field=GlintAmbient.pixels(key,Math.floor(hour*6)/6,dark,thumbnail?72:420,thumbnail?56:300),canvas=document.createElement('canvas');
      canvas.width=field.width;canvas.height=field.height;
      const ctx=canvas.getContext('2d'),image=ctx.createImageData(field.width,field.height);image.data.set(field.data);ctx.putImageData(image,0,0);
      if(ambientCache.size>=40)ambientCache.delete(ambientCache.keys().next().value);
      ambientCache.set(stamp,canvas.toDataURL('image/png'));
      }catch{return '<i class="ambient-field" style="background:rgb('+GlintAmbient.palette(key,hour,dark).background.join(',')+')"></i>';}
    }
    return '<img class="ambient-field" alt="" data-art-version="ambient-v1" src="'+ambientCache.get(stamp)+'">';
  }
  function applyAtmosphere() {
    const c=composeToday(),ambient=$('#ambient'),date=new Date(),hour=date.getHours()+date.getMinutes()/60,dark=document.documentElement.dataset.theme==='dark',palette=GlintAmbient.palette(today,hour,dark),stamp=today+':'+Math.floor(hour*6)+':'+dark;
    ambient.setAttribute('style',atmStyle(c)+';'+lightStyle(c));
    ambient.className='atmosphere';
    document.body.setAttribute('style','--clock-bg:rgb('+palette.background.join(',')+');');
    const layer=ambient.querySelector('.art-layer');
    if(layer.dataset.stamp!==stamp){
      layer.innerHTML=ambientImage(today,hour,dark);layer.dataset.stamp=stamp;
      const particles=ambient.querySelector('.seasonal-light');
      particles.innerHTML=palette.winter>.7?Array.from({length:12},(_,i)=>'<i style="--x:'+((i*83+GlintAmbient.parameters(today).seed%71)%100)+'%;--delay:-'+(i*3.7)+'s;--fall:'+(35+i*2)+'s"></i>').join(''):'';
    }
    const greeting=$('#greeting');if(greeting)greeting.textContent=GlintAmbient.greeting(today,hour);
    const hero=$('.hero');if(hero)hero.setAttribute('style',atmStyle(c)+';'+lightStyle(c));
    const banner=$('#active-focus-banner');banner.hidden=!db.active||page==='today';$('#return-focus').onclick=()=>go('today');
  }
  function theme(){
    const setting=db.settings.theme;
    const dark=setting==='dark'||setting==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches;
    document.documentElement.dataset.theme=dark?'dark':'light';
    $('meta[name=theme-color]').content=dark?'#0f1013':'#f7f5ef';
  }
  function formatDate(k,opts={
    weekday:'long',month:'long',day:'numeric'
  }
  ){
    return new Date(k+
    'T12:00:00').toLocaleDateString(undefined,opts);
  }
  function clock(ms){
    let s=Math.floor(ms/1000);
    return (s>=3600?Math.floor(s/3600)+
    ':':'')+
    String(Math.floor(s/60)%60).padStart(2,'0')+
    ':'+
    String(s%60).padStart(2,'0');
  }
  function duration(ms){
    return Math.round(ms/60000)+
    ' min';
  }
  function openEditor(title,fields,onSave){
    $('#editor-title').textContent=title;
    $('#editor-fields').innerHTML=fields;
    $('#editor-form').onsubmit=e=>{
      e.preventDefault();
      const f=$('#editor-form');
      if(!f.reportValidity())return;
      try{
        if(onSave(new FormData(f))!==false)$('#editor').close();
      }
      catch(err){
        toast(err.message);
      }
    }
    ;
    $('#editor').showModal();
    requestAnimationFrame(()=>$('#editor-fields input, #editor-fields select')?.focus());
  }
  function confirmAction(title,message,label='Continue'){
    return new Promise(resolve=>{
      const dialog=$('#confirm');
      $('#confirm-title').textContent=title;
      $('#confirm-message').textContent=message;
      $('#confirm-yes').textContent=label;
      let result=false;
      $('#confirm-yes').onclick=()=>{
        result=true;
        dialog.close();
      }
      ;
      dialog.onclose=()=>resolve(result);
      dialog.showModal();
    }
    );
  }
  $$('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  function render(){
    const active = document.activeElement;
    const focusData = ['energy','mood','metric','add'].find(key=>active?.dataset?.[key]);
    const focusSelector = focusData ? '[data-'+focusData+'="'+active.dataset[focusData]+'"]' :
      active?.id ? '#'+active.id : null;
    theme();
    applyAtmosphere();
    $$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.page===page?'page':'false'));
    if(page==='today')renderToday();
    else if(page==='daily')renderDaily();
    else renderHistory();
    tick();
    if(focusSelector) $(focusSelector)?.focus({preventScroll:true});
  }
  function saveNote(){
    const note=$('#note');
    return !note||note.value===readDay().note||setDay(d=>d.note=note.value);
  }
  function go(next){
    if(!saveNote())return;
    flushPuzzle();
    page=next;
    selected=-1;
    history.replaceState(null,'','#'+
    next);
    render();
    $('#main').focus();
    window.scrollTo({
      top:0,behavior:'instant'
    }
    );
  }
  $$('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));
  $('.brand').onclick=e=>{
    e.preventDefault();
    go('today');
  }
  ;
  window.addEventListener('hashchange',()=>{
    const next=location.hash.slice(1);
    if(['today','daily','history'].includes(next))go(next);
  }
  );
  function discoveryMarkup() {
    const c = G.discovery(pk, GLINT_CONTENT);
    return '<article class="panel discovery-full">'+
      '<div class="discovery-header"><span class="eyebrow">DAILY DISCOVERY</span><span aria-hidden="true">✧</span></div>'+
      '<h2>'+esc(c.title)+'</h2><p class="discovery-body">'+esc(c.body)+'</p>'+
      '<div class="discovery-credit"><span>'+esc(c.kind.replace('Original ',''))+'</span>'+
      (c.sources?'<a href="'+esc(c.sources[0])+'" target="_blank" rel="noopener noreferrer">Source ↗</a>':'<span>Written for Glint</span>')+'</div>'+
      (c.proof?'<details class="discovery-proof"><summary>Why it works</summary><p class="small muted">'+esc(c.proof)+'</p></details>':'')+'</article>';
  }

  function shareArt(){
    const entry=G.discovery(pk,GLINT_CONTENT),dark=document.documentElement.dataset.theme==='dark',svg=ambientImage(today,new Date().getHours()+new Date().getMinutes()/60,dark);
    // Save a self-contained, offline-readable card. No personal fields enter it.
    const card='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Glint · '+esc(today)+'</title><style>body{margin:0;background:#151b2c;color:#eee9e3;font:18px/1.6 Georgia}main{max-width:800px;margin:auto}.ambient-field{width:100%;display:block}article{padding:32px}small{font:13px system-ui;color:#bcbac7}h1{font-size:26px;font-weight:400}</style><main>'+svg+'<article><small>GLINT · '+esc(today)+' · '+esc(entry.kind)+'</small><h1>'+esc(entry.title)+'</h1><p>'+esc(entry.body)+'</p>'+(entry.sources?'<p><small>Sources: '+entry.sources.map(s=>esc(s)).join(' · ')+'</small></p>':'')+'<small>A little brightness in your day.</small></article></main>';
    download(card,'glint-card-'+today+'.html','text/html');
    toast('Saved art and discovery only. No personal entries included.');
  }
  function renderToday() {
    const d = readDay(), a = G.clockComposition(d,today,new Date().getHours());
    const intentions = d.intentions.map(i =>
      '<li class="'+(i.done?'intention-row done':'intention-row')+'"><button class="check" data-toggle="'+esc(i.id)+
      '" aria-pressed="'+i.done+'" aria-label="'+(i.done?'Undo completion: ':'Complete: ')+esc(i.text)+'">'+
      (i.done?'✓':'')+'</button><span class="intention-text">'+esc(i.text)+'</span>'+
      '<button class="more-button" data-edit="'+esc(i.id)+'" aria-label="Edit intention: '+esc(i.text)+'">···</button></li>').join('');
    $('#main').innerHTML =
      '<section class="hero screen" style="'+atmStyle(a)+';'+lightStyle(composeToday())+'" aria-label="Your daily atmosphere">'+
      '<p class="eyebrow dateline">'+esc(formatDate(today))+'</p><h1 class="heading" id="greeting">'+esc(GlintAmbient.greeting(today,new Date().getHours()))+'</h1>'+
      (a.completed?'<p class="progress-caption"><span class="progress-stars" aria-hidden="true">'+'★'.repeat(Math.min(a.completed,5))+'</span> '+a.completed+(a.completed===1?' intention completed':' intentions completed')+'</p>':'')+
      '</section>'+
      '<section class="intentions panel"><h2 class="panel__title">Today’s intentions</h2>'+
      '<form class="add-intention" id="intention-form"><label for="intention" class="sr-only">Add an intention</label>'+
      '<input id="intention" name="intention" value="'+esc(intentionDraft)+'" placeholder="One thing on your mind…" maxlength="240" autocomplete="off" required>'+
      '<button aria-label="Add intention" type="submit">+</button></form>'+
      '<ul class="intention-list">'+intentions+'</ul>'+
      (!d.intentions.length?'<p class="empty">Add an intention if something comes to mind.</p>':'')+'</section>'+
      focusMarkup()+
      '<section class="note-area panel panel--tight" aria-labelledby="reflection-title"><h2 class="panel__title" id="reflection-title">Reflection</h2>'+
      '<label class="sr-only" for="note">Private daily note</label><textarea id="note" maxlength="4000" placeholder="A thought, a lesson, a memory — or advice to remember.">'+esc(d.note)+'</textarea><p class="note-hint" id="note-status">Only on this device.</p></section>'+
      '<details class="check-in panel panel--tight" id="check-in" '+(db.settings.checkInOpen?'open':'')+'><summary><span>Optional trackers</span><span class="summary-hint">Sleep, water & caffeine <b aria-hidden="true">+</b></span></summary><div class="check-in-body">'+trackerMarkup(d)+'<button class="text-button" id="customize">Choose what to show</button></div></details>';
    const checkIn = $('#check-in');
    checkIn.ontoggle = () => {
      if ($('#check-in') !== checkIn) return;
      const open = checkIn.open;
      if (open !== db.settings.checkInOpen) mutate(data => data.settings.checkInOpen = open);
    };
    $('#intention').oninput = e => intentionDraft = e.target.value;
    $('#intention-form').onsubmit = e => {
      e.preventDefault();
      const text = $('#intention').value.trim();
      if (!text) return;
      if (readDay().intentions.length >= 100) { toast('A little room: this day can hold up to 100 intentions.'); return; }
      if (setDay(day => day.intentions.push({id:uid(),text,done:false}))) {
        intentionDraft = '';
        render();
        $('#intention').focus();
      }
    };
    $$('[data-toggle]').forEach(button => button.onclick = () => {
      const id = button.dataset.toggle, entryDay = today;
      const completed = !readDay().intentions.find(i => i.id === id).done;
      if (setDay(day => day.intentions.find(i => i.id === id).done = completed)) {
        render();
        $('[data-toggle="'+id+'"]')?.focus();
        if (completed) $('.hero').classList.add('completion-bloom');
        toast(completed ? 'An intention, made real.' : 'Left open again.', () => {
          if (mutate(data => {
            const i = data.days[entryDay]?.intentions.find(i => i.id === id);
            if (i) i.done = !completed;
          })) render();
        });
      }
    });
    $$('[data-edit]').forEach(b => b.onclick = () => editIntention(b.dataset.edit));
    $('#customize').onclick = openSettings;
    $('#note').onchange = () => {
      if (saveNote()) $('#note-status').textContent = 'Saved. Only on this device.';
    };
    bindTrackers();
    bindFocus();
  }
  function editIntention(id){
    const i=readDay().intentions.find(i=>i.id===id);
    openEditor('Edit intention','<label>Intention<input name="text" value="'+
    esc(i.text)+
    '" required maxlength="240"></label><div class="button-row"><button type="button" class="text-button" id="carry-intention">Move to tomorrow</button><button type="button" class="text-button" id="remove-intention">Remove intention</button></div>',f=>{
      const value=f.get('text').trim();
      if(!value)return false;
      const ok=setDay(d=>d.intentions.find(i=>i.id===id).text=value);
      if(ok)render();
      return ok;
    }
    );
    $('#remove-intention').onclick=()=>{
      const old={
        ...i
      }
      ,index=readDay().intentions.findIndex(i=>i.id===id);
      if(setDay(d=>d.intentions=d.intentions.filter(i=>i.id!==id))){
        $('#editor').close();
        render();
        toast('Intention removed.',()=>{
          if(setDay(d=>d.intentions.splice(index,0,old)))render();
        }
        );
      }
    }
    ;
    $('#carry-intention').onclick=()=>{
      const tomorrow=new Date(today+
      'T12:00:00');
      tomorrow.setDate(tomorrow.getDate()+
      1);
      const key=G.dayKey(tomorrow);
      if(mutate(d=>{
        day(d).intentions=day(d).intentions.filter(x=>x.id!==id);
        day(d,key).intentions.push({
          ...i,done:false
        }
        );
      }
      )){
        $('#editor').close();
        render();
        toast('Moved to tomorrow.');
      }
    }
    ;
  }
  function trackerMarkup(d){
    const m=d.metrics;
    return db.settings.trackers.filter(k=>['sleep','water','caffeine'].includes(k)).map(k=>{
      if(k==='sleep')return '<div class="tracker-line"><span>Last night’s sleep</span><button class="text-button" data-metric="sleep">'+
      (m.sleep===undefined?'Add hours':esc(m.sleep)+
      ' h · edit')+
      '</button></div>';
      return '<div class="tracker-line"><span>'+
      (k==='water'?'Water':'Caffeine')+
      '</span><div class="tracker-controls"><button class="text-button" data-metric="'+
      k+
      '" aria-label="Edit '+
      k+
      ' total">'+
      (m[k]===undefined?'Not recorded':m[k]+
      (k==='water'?' mL':' mg'))+
      '</button><button class="chip" data-add="'+
      k+
      '" aria-label="'+
      (k==='water'?'Add 250 milliliters of water':'Record a caffeinated drink')+
      '">'+
      (k==='water'?'+ 250 mL':'+ Drink')+
      '</button></div></div>';
    }
    ).join('')||'<p class="empty">No trackers shown.</p>';
  }
  function bindTrackers(){
    $$('[data-mood]').forEach(b=>b.onclick=()=>{
      if(setDay(d=>{if(d.metrics.mood===b.dataset.mood)delete d.metrics.mood;else d.metrics.mood=b.dataset.mood;}))render();
    });

    $$('[data-metric]').forEach(b=>b.onclick=()=>editMetric(b.dataset.metric));
    $$('[data-add]').forEach(b=>b.onclick=()=>{
      if(b.dataset.add==='water'){
        const before=readDay().metrics.water;
        if(setDay(d=>d.metrics.water=(d.metrics.water||0)+
        250)){
          render();
          toast('Added 250 mL.',()=>{
            if(setDay(d=>{
              if(before===undefined)delete d.metrics.water;
              else d.metrics.water=before;
            }
            ))render();
          }
          );
        }
      }
      else editMetric('caffeine',true);
    }
    );
  }
  function editMetric(k,add=false){
    const config={
      sleep:['Last night’s sleep','hours',24,.25],water:['Water today','mL',20000,1],caffeine:[add?'A caffeinated drink':'Caffeine today','mg',3000,1]
    }
    ,[title,unit,max,step]=config[k];
    const value=add?'':readDay().metrics[k]??'';
    openEditor(title,'<label>'+
    (add?'Caffeine in this drink':'Total')+
    ' ('+
    unit+
    ')<input type="number" name="value" value="'+
    value+
    '" min="0" max="'+
    max+
    '" step="'+
    step+
    '" required inputmode="decimal"></label><p class="small muted">'+
    (k==='caffeine'?'Use the amount on the label, in milligrams. Drink sizes and caffeine amounts vary. Glint does not set a personal safe limit.':k==='sleep'?'Your estimate is enough. Sleep is recorded here without scoring your day.':'A glass is recorded as 250 mL. Edit the total to match your glass.')+
    '</p>'+
    (k==='caffeine'?'<p class="small muted">This is a record, not a recommended allowance. <a href="https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much" target="_blank" rel="noopener noreferrer">FDA caffeine information</a></p><div id="caffeine-warning" class="field-error" hidden><p>This is an unusually large entry. Large amounts of caffeine can be harmful. The amount recorded here is not a safe allowance.</p><label><input type="checkbox" name="verified" value="yes"> I checked the units and want to record this amount.</label></div>':'')+
    (!add?'<button type="button" class="text-button" id="clear-metric">Clear this entry</button>':''),f=>{
      const v=Number(f.get('value')),total=add?(readDay().metrics[k]||0)+
      v:v;
      if(!Number.isFinite(total)||total<0||total>max){
        toast('Check the total and measurement unit.');
        return false;
      }
      if(k==='caffeine'&&total>1000&&!f.get('verified')){
        $('#caffeine-warning').hidden=false;
        toast('Check the unit: caffeine is in milligrams, not drink volume. This entry is unusually large; large amounts can be harmful. See the FDA reference in this form.');
        return false;
      }
      const ok=setDay(d=>d.metrics[k]=total);
      if(ok)render();
      return ok;
    }
    );
    $('#clear-metric')?.addEventListener('click',()=>{
      if(setDay(d=>delete d.metrics[k])){
        $('#editor').close();
        render();
      }
    }
    );
  }
  function focusMarkup(){
    const a=db.active;
    return '<section class="focus-strip panel panel--tight"><div><h3>'+
    (a?esc(a.label||'Focus'):'Focus')+
    '</h3><p>'+
    (a?(a.started===null?'Paused':'Running'):'An open timer, at your pace.')+
    '</p></div>'+
    (a?'<span class="timer" id="focus-clock" aria-label="Elapsed focus time">'+
    clock(G.elapsed(a))+
    '</span><div class="button-row"><button id="pause-focus" class="button">'+
    (a.started===null?'Resume':'Pause')+
    '</button><button id="finish-focus" class="button primary">Finish</button></div>':'<button id="start-focus" class="button">Start</button>')+
    '</section>'+
    (a&&G.elapsed(a)>14400000?'<p class="focus-long">This timer has been open a while. Review or discard the elapsed time when you finish; being away needn’t count as focus.</p>':'')+
    (readDay().sessions.length?'<div class="sessions-list">'+
    readDay().sessions.map((s,i)=>'<div>'+
    esc(s.label||'Focus')+
    ' · '+
    duration(s.ms)+
    '<button data-session="'+
    i+
    '" aria-label="Edit session '+
    esc(s.label)+
    '">Edit</button></div>').join('')+
    '</div>':'');
  }
  function bindFocus(){
    $('#start-focus')?.addEventListener('click',()=>{
      const intentions=readDay().intentions.filter(i=>!i.done);
      const subjectField=intentions.length?'<label>Subject<select name="subject"><option value="">Custom label</option>'+
        intentions.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.text)+'</option>').join('')+'</select></label>':'';
      openEditor('Focus',subjectField+'<label>What are you doing? <span class="muted">(optional)</span><input name="label" maxlength="80" placeholder="Reading, working, a personal project…"></label><p class="small muted">The timer continues when Glint is closed, and shows in your browser tab. You can correct or discard it when you return.</p>',f=>{
        const subject=f.get('subject'),chosen=subject?intentions.find(i=>i.id===subject):null;
        const ok=mutate(d=>d.active={
          label:(chosen?chosen.text:f.get('label').trim()),day:today,accumulated:0,started:Date.now(),intentionId:chosen?.id||null
        }
        );
        if(ok)render();
        return ok;
      });
      if(intentions.length){
        const select=$('#editor-fields select[name="subject"]'),label=$('#editor-fields input[name="label"]');
        select.onchange=()=>{ if(select.value){label.value='';label.disabled=true;label.placeholder='Using the selected intention';} else {label.disabled=false;label.placeholder='Reading, working, a personal project…';} };
      }
    });
    $('#pause-focus')?.addEventListener('click',()=>{
      if(mutate(d=>{
        const a=d.active;
        if(a.started===null)a.started=Date.now();
        else{
          a.accumulated=Math.min(G.elapsed(a),604800000);
          a.started=null;
        }
      }
      ))render();
    }
    );
    $('#finish-focus')?.addEventListener('click',()=>{
      if(!mutate(d=>{
        d.active.accumulated=Math.min(G.elapsed(d.active),604800000);
        d.active.started=null;
      }
      ))return;
      render();
      const a=db.active;
      openEditor('Review session','<label>Session minutes<input name="minutes" type="number" min="0" max="10080" step="0.1" value="'+
      (Math.round(a.accumulated/6000)/10)+
      '" required></label><label>Label<input name="label" maxlength="80" value="'+
      esc(a.label)+
      '"></label><p class="small muted">Edit the time if you stepped away. Saved to '+
      esc(formatDate(a.day))+
      '. Cancel leaves the timer paused.</p><button type="button" class="text-button" id="discard-focus">Discard this session</button>',f=>{
        const ok=mutate(d=>{
          day(d,a.day).sessions.push({
            label:f.get('label').trim(),ms:Math.round(Number(f.get('minutes'))*60000),intentionId:a.intentionId||null
          }
          );
          d.active=null;
        }
        );
        if(ok)render();
        return ok;
      }
      );
      $('#discard-focus').onclick=()=>{
        if(mutate(d=>d.active=null)){
          $('#editor').close();
          render();
          toast('Session discarded.');
        }
      }
      ;
    }
    );
    $$('[data-session]').forEach(b=>b.onclick=()=>{
      const index=Number(b.dataset.session),s=readDay().sessions[index];
      openEditor('Adjust your session','<label>Session minutes<input name="minutes" type="number" min="0" max="10080" step="0.1" value="'+
      Math.round(s.ms/6000)/10+
      '" required></label><label>Label<input name="label" maxlength="80" value="'+
      esc(s.label)+
      '"></label><button type="button" class="text-button" id="delete-session">Remove session</button>',f=>{
        const ok=setDay(d=>d.sessions[index]={
          label:f.get('label').trim(),ms:Math.round(Number(f.get('minutes'))*60000)
        }
        );
        if(ok)render();
        return ok;
      }
      );
      $('#delete-session').onclick=()=>{
        if(setDay(d=>d.sessions.splice(index,1))){
          $('#editor').close();
          render();
        }
      }
      ;
    }
    );
  }
  function currentPuzzle(){return db.puzzles[pk]?.board.length===16?{...GlintV1.puzzle(pk),size:4,box:2,format:'mini-4-v1'}:G.puzzle(pk);}
  function puzzleRecord(){
    return db.puzzles[pk]||{
      board:currentPuzzle().givens.slice(),ms:0,complete:false
    }
    ;
  }
  function flushPuzzle(){
    if(puzzleStarted===null)return;
    const delta=Math.max(0,Date.now()-puzzleStarted);
    puzzleStarted=null;
    mutate(d=>{
      if(d.puzzles[pk])d.puzzles[pk].ms+=delta;
    }
    );
  }
  function startPuzzle(){
    if(puzzleRecord().complete||puzzleStarted!==null||document.hidden)return;
    if(!db.puzzles[pk]&&!mutate(d=>d.puzzles[pk]=puzzleRecord()))return;
    puzzleStarted=Date.now();
  }
  const gameName=g=>g==='wordle'?'Wordle':'Krillion';
  function resultText(g,r){return g==='wordle'?(r.complete?r.value+'/6':'Unsuccessful')+(r.elapsedMs===null?'':' · '+clock(r.elapsedMs)):r.text+(r.elapsedMs===null?'':' · '+clock(r.elapsedMs));}
  function otherGamesMarkup(){
    if(!db.settings.games.length)return '';
    const key=G.dayKey();
    return '<section class="panel panel--tight other-games"><h2>Other daily games</h2><p class="small muted">Manual records · local date '+esc(key)+'. Choose the date you played; separate from Glint’s shared day.</p>'+db.settings.games.map(g=>{
      const r=db.gameResults[key]?.[g];
      return '<div class="external-game"><span>'+gameName(g)+(r?' · '+esc(resultText(g,r)):'')+'</span><button class="text-button" data-game="'+g+'">'+(r?'Edit':'Add result')+'</button></div>';
    }).join('')+'</section>';
  }
  function bindOtherGames(){ $$('[data-game]').forEach(b=>b.onclick=()=>editGame(b.dataset.game,G.dayKey())); }
  function editGame(game,key){
    const r=db.gameResults[key]?.[game];
    openEditor(gameName(game)+' result',
      '<label>Played on<input type="date" name="date" required value="'+key+'"></label>'+
      (game==='wordle'?'<label>Result<select name="attempts">'+[1,2,3,4,5,6,'X'].map(n=>'<option value="'+n+'" '+((r?(r.complete?r.value:'X'):1)===n?'selected':'')+'>'+ (n==='X'?'Unsuccessful':n+' / 6')+'</option>').join('')+'</select></label>':
      '<label>Score or result<input name="result" maxlength="160" required value="'+esc(r?.text||'')+'"></label><p class="small muted">Copy your score or result in your own words. Glint does not interpret Krillion scoring.</p>')+
      '<label>Completion time in seconds (optional)<input type="number" name="seconds" min="0" max="604800" step="0.001" value="'+(r?.elapsedMs==null?'':r.elapsedMs/1000)+'"></label>'+
      (r?'<label><input type="checkbox" name="remove" value="yes"> Remove this saved result</label>':''),f=>{
        if(r && f.get('remove')){if(mutate(data=>{delete data.gameResults[key][game];if(!Object.keys(data.gameResults[key]).length)delete data.gameResults[key];}))render();else return false;return;}
        const target=f.get('date');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(target))throw Error('Choose a valid date.');
        const result=G.gameResult(game,{policy:'local-date-v1',complete:f.get('attempts')!=='X',value:game==='wordle'&&f.get('attempts')!=='X'?Number(f.get('attempts')):null,text:game==='krillion'?f.get('result'):'',elapsedMs:f.get('seconds')===''?null:Number(f.get('seconds'))*1000});
        if(target!==key && db.gameResults[target]?.[game])throw Error('That date already has a result. Edit it through History.');
        if(mutate(data=>{
          if(r){delete data.gameResults[key][game];if(!Object.keys(data.gameResults[key]).length)delete data.gameResults[key];}
          if(!f.get('remove'))(data.gameResults[target]||(data.gameResults[target]={}))[game]=result;
        }))render();else return false;
      });
  }
  function renderDaily() {
    const record = puzzleRecord(), spec=currentPuzzle(), size=spec.size;
    $('#main').innerHTML =
      '<section class="intro daily-intro"><p class="eyebrow">'+esc(formatDate(pk,{month:'long',day:'numeric'}))+' · SHARED DAY</p>'+
      '<h1 class="heading">Today’s puzzle'+(record.complete?' <span class="puzzle-badge">✓ Solved</span>':'')+'</h1></section><div class="daily-layout"><section class="puzzle-panel panel" aria-label="Daily Sudoku">'+
      '<div class="puzzle-top"><h2>'+ (size===9?'Sudoku':'Mini Sudoku · archive')+'</h2><span id="puzzle-clock" class="small muted">'+clock(record.ms)+'</span></div>'+
      '<p class="puzzle-help" id="puzzle-help">1–'+size+', once in each row, column and '+spec.box+'×'+spec.box+' box.</p>'+
      '<div class="puzzle-grid size-'+size+'" role="group" aria-label="'+size+' by '+size+' Sudoku" aria-describedby="puzzle-help">'+
      Array.from({length:size*size},(_,i)=>'<button class="cell" data-cell="'+i+'"></button>').join('')+'</div>'+
      '<div class="keypad" aria-label="Enter a number">'+[...Array.from({length:size},(_,i)=>i+1),0].map(n=>'<button data-number="'+n+'" aria-label="'+(n?'Enter '+n:'Clear selected cell')+'">'+(n||'⌫')+'</button>').join('')+'</div>'+
      '<p class="puzzle-message" id="puzzle-message" role="status"></p><div id="puzzle-complete" hidden><span aria-hidden="true">✧</span> A neat little finish.</div>'+
      '<button class="text-button" id="reset-puzzle">Clear my entries…</button>'+
      '<details class="puzzle-notes"><summary>How it works</summary><p class="small muted">Arrow keys move between squares. Use 1–'+size+' to enter; Backspace or Delete clears. Time counts while you’re here. The shared day changes at 3:30 AM America/Chicago, including daylight saving time. No rush.</p></details>'+
      '</section>'+discoveryMarkup()+'</div>'+otherGamesMarkup()+'<button id="share-art" class="text-button share-discovery">Save today’s discovery card</button>';
    $('#share-art').onclick=shareArt;
    bindOtherGames();
    $$('[data-cell]').forEach(button => {
      const index = Number(button.dataset.cell);
      button.onclick = () => {
        selected = index;
        if (!currentPuzzle().givens[index]) startPuzzle();
        paintPuzzle();
        button.focus();
      };
      button.onkeydown = event => {
        const moves = {ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]};
        if (moves[event.key]) {
          event.preventDefault();
          const [dy,dx] = moves[event.key];
          const row = Math.max(0,Math.min(size-1,Math.floor(index/size)+dy));
          const col = Math.max(0,Math.min(size-1,index%size+dx));
          selected = row*size+col;
          paintPuzzle();
          $('[data-cell="'+selected+'"]').focus();
        } else if ((/^[1-9]$/.test(event.key)&&Number(event.key)<=size) || ['Backspace','Delete','0'].includes(event.key)) {
          event.preventDefault();
          selected = index;
          enterNumber(Number(event.key)||0);
        }
      };
    });
    $$('[data-number]').forEach(b => b.onclick = () => enterNumber(Number(b.dataset.number)));
    $('#reset-puzzle').onclick = async () => {
      if (puzzleRecord().complete) return;
      if (await confirmAction('A fresh look?','Clear only your entries. Your elapsed time stays.','Clear entries')) {
        flushPuzzle();
        if(mutate(data => data.puzzles[pk] = {board:currentPuzzle().givens.slice(),ms:data.puzzles[pk]?.ms||0,complete:false})) {
          selected = -1; paintPuzzle();
        }
      }
    };
    paintPuzzle();
  }
  function paintPuzzle() {
    const record = puzzleRecord(), p = currentPuzzle();
    const firstEditable = p.givens.findIndex(n=>!n);
    let anyConflict = false;
    $$('[data-cell]').forEach(button => {
      const i = Number(button.dataset.cell), n = record.board[i], board = record.board.slice();
      board[i] = 0;
      const conflict = !!n && !G.candidates(board,i).includes(n);
      anyConflict ||= conflict;
      button.textContent = n || '';
      button.className = 'cell'+(p.givens[i]?' given':'')+(selected===i?' selected':'')+(conflict?' conflict':'');
      button.setAttribute('tabindex',i===(selected<0?firstEditable:selected)?'0':'-1');
      button.setAttribute('aria-label','Row '+(Math.floor(i/p.size)+1)+', column '+(i%p.size+1)+': '+(n||'empty')+(p.givens[i]?', fixed clue':'')+(conflict?', conflict':''));
      button.setAttribute('aria-disabled',String(!!p.givens[i]||record.complete));
    });
    $$('[data-number]').forEach(button=>button.disabled=record.complete);
    $('#puzzle-message').textContent = record.complete ? 'Complete. You can leave it here.' : anyConflict ? 'A marked square repeats a number in its row, column or box.' : 'A small puzzle. Take your time.';
    $('#puzzle-complete').hidden = !record.complete;
    $('#reset-puzzle').hidden = record.complete;
  }

  function enterNumber(n){
    const p=currentPuzzle();
    if(selected<0){
      toast('Choose an empty square first.');
      return;
    }
    if(p.givens[selected]||puzzleRecord().complete)return;
    startPuzzle();
    const delta=puzzleStarted===null?0:Math.max(0,Date.now()-puzzleStarted);
    puzzleStarted=null;
    const ok=mutate(d=>{
      const r=d.puzzles[pk]||(d.puzzles[pk]=puzzleRecord());
      r.board[selected]=n;
      r.ms+=delta;
      r.complete=G.validComplete(r.board);
    }
    );
    if(ok){
      if(!puzzleRecord().complete)puzzleStarted=Date.now();
      else{
        toast('A little puzzle, complete.');
        const heading=$('.daily-intro .heading');
        if(heading&&!heading.innerHTML.includes('puzzle-badge'))heading.innerHTML='Today’s puzzle <span class="puzzle-badge">✓ Solved</span>';
      }
      paintPuzzle();
      $('[data-cell="'+
      selected+
      '"]').focus();
    }
  }
  function renderHistory(){
    const year=month.getFullYear(),mon=month.getMonth(),first=new Date(year,mon,1),count=new Date(year,mon+
    1,0).getDate();
    let tiles=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(s=>'<span class="weekday">'+
    s+
    '</span>').join('');
    for(let i=0;
    i<first.getDay();
    i++)tiles+='<span></span>';
    for(let n=1;
    n<=count;
    n++){
      const k=G.dayKey(new Date(year,mon,n)),d=db.days[k],c=G.historyComposition(d||G.blankDay(),k,d?.hour??13),game=db.puzzles[k]||db.legacyPuzzles[k]||db.gameResults[k];
      tiles+='<button class="day-tile '+
      (d?'recorded ':'')+
      (k===today?'today':'')+
      '" style="'+
      atmStyle(c)+
      '" data-history="'+
      k+
      '" aria-label="'+
      esc(formatDate(k))+(d?.note?' · Reflection: '+esc(d.note.slice(0,80)):'')+
      '. '+
      (d?esc(c.words):'No personal entries.')+(game?' · Puzzle recorded.':'')+
      '" aria-pressed="'+
      (historySelected===k)+
      '">'+
      (d?'<span class="art-layer" aria-hidden="true">'+artworkMarkup(c,{ribbons:false})+'</span>':'')+
      '<span class="day-number">'+n+'</span>'+
      (d?'<span class="record-marker" aria-hidden="true">•</span>':'')+(game?'<span class="game-marker" aria-hidden="true">▦</span>':'')+
      '</button>';
    }
    const d=readDay(historySelected),has=!!db.days[historySelected],p=db.puzzles[historySelected],legacy=db.legacyPuzzles[historySelected];
    const detailComposition=G.historyComposition(d,historySelected,d.hour??13);
    const reflections=Object.keys(db.days).filter(k=>db.days[k].note.trim()).sort().reverse().slice(0,5);
    const journal=reflections.length?'<section class="reflection-index"><h2>Recent reflections</h2>'+reflections.map(k=>'<button class="reflection-link" data-history="'+k+'"><small>'+esc(formatDate(k))+'</small>'+esc(db.days[k].note.slice(0,100))+'</button>').join('')+'</section>':'';
    $('#main').innerHTML='<section class="intro"><p class="eyebrow">YOUR DAYS, AS THEY WERE</p><h1 class="heading">History</h1><p class="muted">Your entries, by day.</p></section>'+journal+'<div class="history-head panel__title"><button id="prev-month" class="icon-button" aria-label="Previous month">‹</button><h2>'+
    esc(first.toLocaleDateString(undefined,{
      month:'long',year:'numeric'
    }
    ))+
    '</h2><button id="next-month" class="icon-button" aria-label="Next month">›</button></div><div class="calendar month-grid panel" aria-label="Personal history calendar">'+
    tiles+
    '</div><p class="small muted">A small mark means you left an entry. Your reflections and entries stay here. Older artwork is preserved. Shared puzzles use the Chicago day.</p><section class="history-detail panel"><p class="eyebrow">'+
    esc(formatDate(historySelected).toUpperCase())+
    '</p>'+
    (has&&['legacy','woven-v1','ambient-v1'].includes(d.artVersion)?'<details class="historical-art"><summary>'+ (['woven-v1','ambient-v1'].includes(d.artVersion)?'Day’s atmosphere':'Earlier artwork')+'</summary><div class="day-artwork" aria-hidden="true" style="'+atmStyle(detailComposition)+';'+lightStyle(detailComposition)+'"><div class="art-layer">'+artworkMarkup(detailComposition)+'</div></div></details>':'')+
    '<h3>'+
    (d.note?'Reflection':has?'Your day':'No personal entries.')+
    '</h3>'+
    (!has?'<p class="muted small">No personal entries. Nothing missing.</p>':'')+
    '<ul>'+
    d.intentions.map(i=>'<li>'+
    esc(i.text)+
    ' <span class="muted small">· '+
    (i.done?'Completed':'Left open')+
    '</span></li>').join('')+
    '</ul><div class="history-metrics">'+
    Object.entries(d.metrics).map(([k,v])=>'<span>'+
    esc({
      sleep:'Sleep',water:'Water',caffeine:'Caffeine',energy:'Energy',mood:'Mood'
    }
    [k])+
    ': '+
    esc(v)+
    ({
      sleep:' h',water:' mL',caffeine:' mg',energy:'',mood:''
    }
    [k])+
    '</span>').join('')+
    '</div>'+
    (d.note?'<p class="history-note">'+
    esc(d.note)+
    '</p>':'')+
    (d.sessions.length?'<p class="small muted">'+
    d.sessions.map(s=>esc(s.label||'Focus')+
    ' · '+
    duration(s.ms)).join('<br>')+
    '</p>':'')+
    (p?'<p class="small muted">Chicago-day '+(p.board.length===81?'9×9':'4×4')+' puzzle: '+
    (p.complete?'Completed · '+
    clock(p.ms):'Visited, left open')+
    '</p>':'')+
    (has?'<button id="delete-day" class="text-button">Delete this day’s personal entries…</button>':'')+
    '</section>';
    if(p){const snapshot=document.createElement('details');snapshot.className='saved-puzzle';snapshot.innerHTML='<summary>View recorded '+(p.board.length===81?'9×9':'4×4')+' puzzle</summary><div class="archive-grid '+(p.board.length===81?'size-9':'')+'">'+p.board.map(n=>'<span>'+esc(n||'·')+'</span>').join('')+'</div>';$('.history-detail').append(snapshot);}
    const external=db.gameResults[historySelected];
    if(external){
      const box=document.createElement('div');box.className='history-games';
      box.innerHTML='<h3>Other daily games · local date</h3>'+Object.entries(external).map(([g,r])=>'<p class="small">'+gameName(g)+' · '+esc(resultText(g,r))+' <button class="text-button" data-history-game="'+g+'">Edit or remove</button></p>').join('');
      $('.history-detail').append(box);
      $$('[data-history-game]').forEach(b=>b.onclick=()=>editGame(b.dataset.historyGame,historySelected));
    }
    if(d.note){const reflection=$('.history-note');if(reflection)$('.history-detail h3').after(reflection);}
    if (legacy) {
      const archive = document.createElement('p');
      archive.className = 'small muted legacy-result';
      archive.textContent = 'RC1 archive · UTC '+historySelected+' · '+(legacy.complete?'Completed · '+clock(legacy.ms):'Left open · '+clock(legacy.ms))+'. Preserved separately from the Chicago shared day.';
      $('.history-detail').append(archive);
      const preserved = document.createElement('details');
      preserved.className = 'legacy-board';
      preserved.innerHTML = '<summary>View preserved puzzle</summary><div class="archive-grid" aria-label="RC1 puzzle snapshot">'+
        legacy.board.map((value,index)=>'<span aria-label="Row '+((index>>2)+1)+', column '+(index%4+1)+': '+(value||'empty')+'">'+(value||'·')+'</span>').join('')+
        '</div><p class="small muted">A read-only snapshot of the original board. It does not count toward this shared day.</p>';
      $('.history-detail').append(preserved);
    }
    for(const archive of db.sourceArchives || []){
      let original;
      try{original=JSON.parse(archive.raw).days?.[historySelected];}catch{continue;}
      if(!original)continue;
      const section=document.createElement('details');section.className='source-day';
      const summary=document.createElement('summary');summary.textContent=archive.label+' · original entries';
      const body=document.createElement('pre');body.textContent=JSON.stringify(original,null,2);
      section.append(summary,body);$('.history-detail').append(section);
    }
    $$('[data-history]').forEach(b=>b.onclick=()=>{
      historySelected=b.dataset.history;
      renderHistory();
    }
    );
    $('#prev-month').onclick=()=>{
      month=new Date(year,mon-1,1);
      renderHistory();
    }
    ;
    $('#next-month').onclick=()=>{
      month=new Date(year,mon+
      1,1);
      renderHistory();
    }
    ;
    $('#delete-day')?.addEventListener('click',async()=>{
      if(db.active?.day===historySelected){
        toast('Finish or discard the timer for this day first.');
        return;
      }
      if(await confirmAction('Remove this day?','This deletes the selected day’s intentions, trackers, notes and sessions. Puzzle results stay. Original import backups remain until removed in Settings. Export a backup first to keep a copy.','Delete day')){
        if(mutate(d=>delete d.days[historySelected]))renderHistory();
      }
    }
    );
  }
  function download(text,name,type='application/json'){
    const blob=new Blob([text],{
      type
    }
    ),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;
    a.download=name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportData(){
    flushPuzzle();
    download(blocked&&baseline?baseline:JSON.stringify(db,null,2),'glint-backup-'+
    G.dayKey()+
    '.json');
    toast('Backup downloaded. Keep it somewhere safe.');
  }
  function openSettings(){
    flushPuzzle();
    $('#game-settings').innerHTML=['wordle','krillion'].map(g=>'<label><input type="checkbox" value="'+g+'" '+(db.settings.games.includes(g)?'checked':'')+'>'+gameName(g)+'</label>').join('');
    $('#title-name').checked=db.settings.titleName!==false;
    $('#theme').value=db.settings.theme;
    $('#retention').value=String(db.settings.retention);
    $('#tracker-settings').innerHTML=['sleep','water','caffeine'].map(k=>'<label><input type="checkbox" value="'+
    k+
    '" '+
    (db.settings.trackers.includes(k)?'checked':'')+
    '>'+
    k[0].toUpperCase()+
    k.slice(1)+
    '</label>').join('');
    $('#edition-note').textContent=location.protocol==='file:'?'Standalone edition: no service worker or installation. File storage varies by browser and file path; export backups frequently. Moving this HTML may appear to reset your data.':'Hosted edition: data belongs to this browser and site address. It is not automatically synchronized across devices.';
    $('#settings').showModal();
    $('#migration-backup-info').hidden = !migrationBackup();
    showSourceArchives();
    reviewRetention();
  }
  function showSourceArchives(){
    const host=$('#source-archives');host.replaceChildren();
    for(const archive of db.sourceArchives || []){
      const row=document.createElement('div');row.className='settings-section';
      const label=document.createElement('p');label.className='small muted';label.textContent=archive.label+'. Individual-day deletion does not edit this original.';
      const save=document.createElement('button');save.className='text-button';save.textContent='Export original import';
      save.onclick=()=>download(archive.raw,'glint-original-'+archive.format+'.json');
      const remove=document.createElement('button');remove.className='text-button';remove.textContent='Remove original import…';
      remove.onclick=async()=>{if(await confirmAction('Remove this original import?','Converted entries stay. Original-only tracker values and source puzzle records will be removed with this backup. Export first if needed.','Remove original')){
        if(mutate(data=>data.sourceArchives=data.sourceArchives.filter(a=>a.id!==archive.id))){showSourceArchives();render();}
      }};
      row.append(label,save,document.createTextNode(' · '),remove);host.append(row);
    }
  }
  function migrationBackup() {
    try { return localStorage.getItem(KEY+'.pre-ambient')||localStorage.getItem(KEY+'.pre-woven')||localStorage.getItem(KEY+'.pre-journal')||localStorage.getItem(KEY+'.pre-release')||localStorage.getItem(KEY+'.pre-unified')||localStorage.getItem(KEY+'.pre-rc2'); } catch { return null; }
  }
  $('#export-rc1').onclick = () => {
    const raw = migrationBackup();
    if (raw) download(raw,'glint-original-schema-'+JSON.parse(raw).version+'.json');
  };
  $('#delete-rc1').onclick = async () => {
    if (await confirmAction('Remove the local migration backup?',
      'This deletes the original copy currently offered for export. Any other retained original stays available. Your current days stay. Export the original first if you want to keep it.',
      'Remove backup')) {
      try { const key=localStorage.getItem(KEY+'.pre-ambient')!==null?KEY+'.pre-ambient':localStorage.getItem(KEY+'.pre-woven')!==null?KEY+'.pre-woven':localStorage.getItem(KEY+'.pre-journal')!==null?KEY+'.pre-journal':localStorage.getItem(KEY+'.pre-release')!==null?KEY+'.pre-release':localStorage.getItem(KEY+'.pre-unified')!==null?KEY+'.pre-unified':KEY+'.pre-rc2'; localStorage.removeItem(key); $('#migration-backup-info').hidden=!migrationBackup(); toast('Local migration backup removed.'); }
      catch { toast('The browser could not remove this backup.'); }
    }
  };
  $('#open-settings').onclick=openSettings;
  $('#theme').onchange=e=>{
    if(mutate(d=>d.settings.theme=e.target.value)){
      theme();
      render();
    }
  }
  ;
  $('#game-settings').onchange=()=>{if(mutate(d=>d.settings.games=$$('#game-settings input:checked').map(i=>i.value)))render();};
  $('#title-name').onchange=e=>{if(mutate(d=>d.settings.titleName=e.target.checked))updateTitle();};
  $('#tracker-settings').onchange=()=>{
    if(mutate(d=>d.settings.trackers=[...d.settings.trackers.filter(k=>['energy','mood'].includes(k)),...$$('#tracker-settings input:checked').map(i=>i.value)]))render();
  }
  ;
  $('#retention').onchange=e=>{
    if(mutate(d=>d.settings.retention=+
    e.target.value))reviewRetention();
  }
  ;
  function reviewRetention(){
    const keys=G.expired(db,today),box=$('#retention-review');
    box.innerHTML=keys.length?'<div class="retention-box">'+
    keys.length+
    ' older date'+
    (keys.length===1?'':'s')+
    ' ready for review. Nothing has been deleted.<div class="button-row"><button class="text-button" id="remove-old">Review removal…</button></div></div>':'';
    $('#remove-old')?.addEventListener('click',async()=>{
      if(await confirmAction('Remove older days?','Remove '+
      keys.length+
      ' dates from '+
      keys[0]+
      ' through '+
      keys[keys.length-1]+
      ', including personal entries and shared/archived puzzle results. Export first if you want to keep them. Your active timer’s day is excluded.','Remove older days')){
        if(mutate(d=>{
          for(const k of keys){
            delete d.days[k];
            delete d.puzzles[k];
            delete d.gameResults[k];
            delete d.legacyPuzzles[k];
          }
        }
        )){
          render();
          reviewRetention();
        }
      }
    }
    );
  }
  $('#export').onclick=exportData;
  $('#persistent').onclick=async()=>{
    try{
      const granted=await navigator.storage?.persist?.();
      toast(granted?'Browser storage protection granted. Keep backups too.':'The browser did not grant storage protection. Backups are still available.');
    }
    catch{
      toast('Storage protection is not available here. Export a backup instead.');
    }
  }
  ;
  $('#import').onchange=async e=>{
    const f=e.target.files[0];
    if(!f)return;
    try{
      if(f.size>5*1024*1024)throw Error('Backup is larger than 5 MB.');
      const plan=GlintImport.preview(await f.text()),imported=plan.data;
      if(await confirmAction('Restore this backup?','Source: '+plan.source+'. This replaces current days; it does not merge them. Your current data will download first. '+plan.warnings.join(' '),'Back up & restore')){
        exportData();
        if(mutate(d=>{
          for(const k of Object.keys(d))delete d[k];
          Object.assign(d,imported);
        }
        ,{
          allowRecovery:true
        }
        )){
          puzzleStarted=null;
          render();
          $('#settings').close();
          toast('Backup restored. Welcome back.');
        }
      }
    }
    catch(err){
      $('#import-result').textContent='Backup not restored: '+
      err.message;
    }
    e.target.value='';
  }
  ;
  $('#delete-all').onclick=async()=>{
    if(await confirmAction('Delete your Glint data?','This permanently removes all local entries, puzzle results, settings and any running timer from this browser. Other downloads and backups are not deleted.','Delete all local data')){
      if(mutate(d=>{
        Object.assign(d,G.empty());
      }
      ,{
        allowRecovery:true
      }
      )){
        puzzleStarted=null;
        try { if(storageWorks){localStorage.removeItem(KEY+'.pre-rc2');localStorage.removeItem(KEY+'.pre-unified');localStorage.removeItem(KEY+'.pre-release');localStorage.removeItem(KEY+'.pre-journal');localStorage.removeItem(KEY+'.pre-woven');localStorage.removeItem(KEY+'.pre-ambient');} }
        catch { storageAlert('Current entries were cleared, but the browser could not remove the original pre-upgrade migration backup.'); }
        render();
        $('#settings').close();
        toast('Local data cleared. A fresh page.');
      }
    }
  }
  ;
  // A live elapsed-time title lets you glance at the browser tab strip to see
  // a running focus session without reopening Glint. It reads the same
  // authoritative session timestamps as the on-screen timer (G.elapsed), so
  // it stays correct across background throttling or the tab being
  // suspended — it just may not repaint every single second while hidden.
  function updateTitle(){
    if(db.active){
      const name=db.settings.titleName===false?'Focus':(db.active.label||'Focus');
      document.title=clock(G.elapsed(db.active))+' · '+name+' — Glint';
    }else if(document.title!==BASE_TITLE){
      document.title=BASE_TITLE;
    }
  }
  function tick(){
    if ($('#banner-focus-clock') && db.active) $('#banner-focus-clock').textContent = clock(G.elapsed(db.active));

    if($('#focus-clock')&&db.active)$('#focus-clock').textContent=clock(G.elapsed(db.active));
    if($('#puzzle-clock'))$('#puzzle-clock').textContent=clock(puzzleRecord().ms+
    (puzzleStarted===null?0:Math.max(0,Date.now()-puzzleStarted)));
    updateTitle();
  }
  // Unthrottled-as-possible title updates: unlike the on-screen clocks, the
  // tab title is exactly what you'd glance at while this tab is in the
  // background, so this interval is not gated on document.hidden. Browsers
  // may still slow a hidden tab's timers; the title catches up immediately
  // on the next tick and on visibilitychange.
  setInterval(updateTitle,1000);
  setInterval(()=>{
    if(!document.hidden)tick();
  }
  ,1000);
  setInterval(()=>{
    if(!document.hidden)applyAtmosphere();
    if(puzzleStarted!==null){
      flushPuzzle();
      if(page==='daily'&&!puzzleRecord().complete&&!document.hidden)startPuzzle();
    }
    const next=G.dayKey(),nextPuzzle=G.puzzleKey();
    if(today!==next||pk!==nextPuzzle){
      if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)||$$('dialog[open]').length)return;
      if(!saveNote())return;
      flushPuzzle();
      today=next;
      pk=nextPuzzle;
      selected=-1;
      render();
      toast('A new day, at your own pace.');
    }
  }
  ,20000);
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('inactive',document.hidden);
    if(document.hidden)flushPuzzle();
    else{
      applyAtmosphere();
      const next=G.dayKey(),nextPuzzle=G.puzzleKey();
      if(next!==today||nextPuzzle!==pk){
        if ($$('dialog[open]').length) return;
        if(!saveNote())return;
        flushPuzzle();
        today=next;
        pk=nextPuzzle;
        render();
      }
      tick();
    }
  }
  );
  window.addEventListener('pagehide',()=>{
    saveNote();
    flushPuzzle();
  }
  );
  window.addEventListener('pageshow',e=>{
    if(e.persisted)location.reload();
  }
  );
  window.addEventListener('storage',e=>{
    if(e.key===KEY&&e.newValue!==baseline)storageAlert('Another Glint window changed your days. Reload here before making changes.');
  }
  );
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    installPrompt=e;
    $('#install-app').hidden=false;
  }
  );
  $('#install-app').onclick=async()=>{
    if(installPrompt){
      await installPrompt.prompt();
      installPrompt=null;
      $('#install-app').hidden=true;
    }
  }
  ;
  async function setupWorker(){
    const wasControlled=!!navigator.serviceWorker?.controller;
    if(location.protocol==='file:'||!('serviceWorker'in navigator))return;
    try{
      const reg=await navigator.serviceWorker.register('./sw.js');
      function offer(){
        if(!reg.waiting||!navigator.serviceWorker.controller)return;
        $('#update').hidden=false;
        $('#apply-update').onclick=()=>{
          if(!storageWorks){
            toast('Export a backup before updating this in-memory visit.');
            return;
          }
          if($('#intention')?.value.trim()||$$('dialog[open]').length){
            toast('Finish or close your current entry before updating.');
            return;
          }
          const note=$('#note');
          if(note&&note.value!==readDay().note&&!setDay(d=>d.note=note.value))return;
          flushPuzzle();
          reg.waiting?.postMessage({
            type:'ACTIVATE'
          }
          );
        }
        ;
        $('#later-update').onclick=()=>$('#update').hidden=true;
      }
      offer();
      reg.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        worker?.addEventListener('statechange',()=>{
          if(worker.state==='installed')offer();
        }
        );
      }
      );
      let refreshing=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(wasControlled&&!refreshing&&navigator.serviceWorker.controller){
          refreshing=true;
          location.reload();
        }
      }
      );
    }
    catch{
      toast('Offline installation could not finish. Personal features still work.');
    }
  }
  // One writer per origin when Web Locks is supported. Read-only windows remain usable.
  if(navigator.locks?.request){
    editingAvailable=false;
    navigator.locks.request('glint-personal-v1',{
      mode:'exclusive',ifAvailable:true
    }
    ,async lock=>{
      if(!lock){
        storageAlert('Another Glint window is editing. This window is view-only; close the other window and reload here to edit.');
        return;
      }
      editingAvailable=true;
      await new Promise(resolve=>window.addEventListener('pagehide',resolve,{
        once:true
      }
      ));
    }
    ).catch(()=>{
      editingAvailable=true;
      storageAlert('Exclusive editing is unavailable. Use one window at a time; backups are recommended.');
    }
    );
  }
  if(['today','daily','history'].includes(location.hash.slice(1)))page=location.hash.slice(1);
  render();
  setupWorker();
}
)();
