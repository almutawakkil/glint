/* Reviewed, replacement-only import. Original Claude bytes are retained locally. */
(function(root,factory){
 const api=factory(typeof module==='object'?require('./core.js'):root.Glint);
 if(typeof module==='object')module.exports=api;else root.GlintImport=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(G){
 function assert(ok,message){if(!ok)throw Error(message);}
 function preview(text){
  assert(typeof text==='string'&&text.length<=5*1024*1024,'Backup is larger than 5 MB.');
  const raw=JSON.parse(text);
  assert(raw&&typeof raw==='object'&&!Array.isArray(raw),'Expected a backup object.');
  const days=raw.days;
  assert(days&&typeof days==='object'&&!Array.isArray(days),'Missing days.');
  const claude=Array.isArray(raw.settings?.hiddenTrackers)||Object.values(days).some(d=>d&&('trackers'in d||'focus'in d||'manualAtmosphere'in d));
  if(!claude)return {data:G.migrate(raw),source:'Codex Glint',warnings:[]};
  assert([1,2].includes(raw.version),'Unsupported Claude schema.');
  assert(Object.keys(days).length<=20000,'Too many dates.');
  const format=raw.version===2?'claude-v2':'claude-v1',data=G.empty(),active=[];
  const warnings=[
   'Original source bytes will be retained locally and can be exported or removed in Settings.',
   'Five-point mood/energy, water cups, nutrition and source puzzle results remain readable as original entries. No conversion or puzzle-date guess is made.'
  ];
  for(const [key,value] of Object.entries(days)){
   assert(/^\d{4}-\d{2}-\d{2}$/.test(key)&&new Date(key+'T00:00:00Z').toISOString().slice(0,10)===key,'Invalid source date.');
   assert(value&&Array.isArray(value.intentions)&&value.intentions.length<=100,'Invalid source intentions.');
   const day=G.blankDay(),ids=new Set();day.artVersion='legacy';
   for(const intention of value.intentions){
    assert(intention&&typeof intention.text==='string'&&intention.text.length<=240&&typeof intention.done==='boolean','Invalid source intention.');
    let id=typeof intention.id==='string'&&intention.id.length<=100?intention.id:'import-'+day.intentions.length;
    assert(!ids.has(id),'Duplicate source intention IDs.');ids.add(id);
    day.intentions.push({id,text:intention.text,done:intention.done});
   }
   const trackers=value.trackers||{};
   for(const name of ['sleep','caffeine'])if(trackers[name]!==null&&trackers[name]!==undefined)day.metrics[name]=trackers[name];
   assert(typeof (value.note||'')==='string'&&(value.note||'').length<=4000,'Invalid source reflection.');
   day.note=value.note||'';
   const focus=value.focus||{sessions:[],active:null};
   assert(Array.isArray(focus.sessions||[]),'Invalid source sessions.');
   day.sessions=(focus.sessions||[]).map(session=>({label:session.label||'',ms:session.ms}));
   if(focus.active){
    const a=focus.active;
    assert(typeof a.paused==='boolean','Invalid source timer state.');
    active.push({day:key,label:a.label||'',accumulated:a.accumulatedMs,started:a.paused?null:a.startedAt});
   }
   if(value.manualAtmosphere?.hue){
    assert(['neutral','sage','amber','blue','lavender','emerald'].includes(value.manualAtmosphere.hue),'Unknown source color.');
    day.manualHue=value.manualAtmosphere.hue;
   }
   data.days[key]=day;
  }
  if(active.length===1)data.active=active[0];
  if(active.length>1)warnings.push('Multiple source timers exist. They remain in the original archive; none is chosen automatically.');
  const settings=raw.settings||{};
  data.settings.theme=settings.theme||'auto';
  data.settings.retention=settings.retention==='indefinite'||settings.retention===undefined?0:Number(settings.retention);
  assert(Array.isArray(settings.hiddenTrackers||[]),'Invalid hidden trackers.');
  data.settings.trackers=data.settings.trackers.filter(name=>!(settings.hiddenTrackers||[]).includes(name));
  data.settings.checkInOpen=settings.checkinExpanded===true;
  data.sourceArchives=[{id:'source-'+format,label:raw.version===2?'Original Claude V2 import':'Original Claude V1 import',format,raw:text}];
  return {data:G.validate(data),source:raw.version===2?'Claude V2':'Claude V1',warnings};
 }
 return {preview};
});
