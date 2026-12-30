(function(root,factory){
  const api=factory();
  if(typeof module==='object')module.exports=api;
  else root.GlintV1=api;
}
)(typeof globalThis!=='undefined'?globalThis:this,()=>{
  'use strict';
  const VERSION=1;
  const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+
  1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const puzzleKey=(d=new Date())=>d.toISOString().slice(0,10);
  const dateIndex=k=>Math.floor(Date.parse(k+
  'T00:00:00Z')/86400000);
  function rng(seed){
    let s=seed>>>0;
    return()=>{
      s+=0x6D2B79F5;
      let t=s;
      t=Math.imul(t^t>>>15,t|1);
      t^=t+
      Math.imul(t^t>>>7,t|61);
      return((t^t>>>14)>>>0)/4294967296;
    }
    ;
  }
  function shuffle(a,r){
    a=[...a];
    for(let i=a.length-1;
    i>0;
    i--){
      let j=Math.floor(r()*(i+
      1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function candidates(b,i){
    const row=i>>2,col=i%4;
    return [1,2,3,4].filter(n=>!b.some((v,j)=>v===n&&((j>>2)===row||j%4===col||Math.floor((j>>2)/2)===Math.floor(row/2)&&Math.floor(j%4/2)===Math.floor(col/2))));
  }
  function validComplete(b){
    return Array.isArray(b)&&b.length===16&&b.every(n=>Number.isInteger(n)&&n>=1&&n<=4)&&b.every((v,i)=>{
      let a=b.slice();
      a[i]=0;
      return candidates(a,i).includes(v);
    }
    );
  }
  function solutions(board,limit=2){
    let count=0,first=null;
    function solve(b){
      if(count>=limit)return;
      let idx=-1,opts=null;
      for(let i=0;
      i<16;
      i++)if(!b[i]){
        const c=candidates(b,i);
        if(!c.length)return;
        if(!opts||c.length<opts.length){
          idx=i;
          opts=c;
        }
      }
      if(idx===-1){
        if(!validComplete(b))return;
        count++;
        first=first||b.slice();
        return;
      }
      for(const n of opts){
        b[idx]=n;
        solve(b);
        b[idx]=0;
      }
    }
    solve(board.slice());
    return {
      count,first
    }
    ;
  }
  function puzzle(key){
    const r=rng(dateIndex(key)^0x474C494E),digits=shuffle([1,2,3,4],r),bands=shuffle([0,1],r),stacks=shuffle([0,1],r);
    const rows=bands.flatMap(b=>shuffle([b*2,b*2+
    1],r)),cols=stacks.flatMap(b=>shuffle([b*2,b*2+
    1],r));
    const solution=rows.flatMap(y=>cols.map(x=>digits[(y*2+
    Math.floor(y/2)+
    x)%4]));
    const givens=solution.slice();
    for(const i of shuffle([...Array(16).keys()],r)){
      let v=givens[i];
      givens[i]=0;
      if(solutions(givens).count!==1)givens[i]=v;
      if(givens.filter(Boolean).length<=7)break;
    }
    return {
      key,givens,solution
    }
    ;
  }
  function blankDay(){
    return {
      intentions:[],metrics:{
      }
      ,state:'',note:'',sessions:[]
    }
    ;
  }
  function empty(){
    return {
      version:VERSION,days:{
      }
      ,puzzles:{
      }
      ,active:null,settings:{
        theme:'auto',retention:0,trackers:['energy','sleep','water','caffeine']
      }
    }
    ;
  }
  function elapsed(a,now=Date.now()){
    return Math.max(0,a.accumulated+
    (a.started===null?0:Math.max(0,now-a.started)));
  }
  function atmosphere(d){
    const m=d.metrics||{
    }
    ,s=d.state||'';
    let primary='neutral',secondary='neutral',words=[];
    if(s==='resting'){
      primary='blue';
      words.push('Space for rest');
    }
    else if(s==='winding'){
      primary='lavender';
      words.push('Winding down');
    }
    else if(s==='busy'){
      primary='amber';
      words.push('A demanding rhythm');
    }
    else if(s==='settled'){
      primary='sage';
      words.push('Feeling settled');
    }
    else if(m.energy==='low'){
      primary='amber';
      words.push('Low energy, as you reported');
    }
    else if(m.energy==='steady'){
      primary='sage';
      words.push('Steady energy');
    }
    else if(m.energy==='bright'){
      primary='peach';
      words.push('Bright energy');
    }
    const done=(d.intentions||[]).filter(i=>i.done).length;
    if(done){
      secondary='emerald';
      words.push(done+
      ' meaningful '+
      (done===1?'intention':'intentions')+
      ' completed');
    }
    if(!words.length)words.push('An open day. Nothing to measure.');
    return {
      primary,secondary,words:words.join(' · ')
    }
    ;
  }
  function assert(ok,msg){
    if(!ok)throw Error(msg);
  }
  const text=(v,max)=>typeof v==='string'&&v.length<=max;
  const validDate=k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(dateIndex(k))&&new Date(k+
  'T00:00:00Z').toISOString().slice(0,10)===k;
  function validate(raw){
    assert(raw&&typeof raw==='object'&&!Array.isArray(raw),'Expected a Glint backup object.');
    assert(raw.version===1,'Unsupported backup version. Your existing data has not changed.');
    const out=empty();
    assert(raw.days&&typeof raw.days==='object'&&!Array.isArray(raw.days),'Missing days.');
    assert(Object.keys(raw.days).length<=20000,'Too many days.');
    for(const [key,d]of Object.entries(raw.days)){
      assert(validDate(key),'Invalid day date.');
      assert(d&&Array.isArray(d.intentions)&&d.intentions.length<=100,'Invalid intentions.');
      const clean=blankDay();
      let ids=new Set();
      for(const i of d.intentions){
        assert(i&&text(i.id,100)&&!ids.has(i.id)&&text(i.text,240)&&typeof i.done==='boolean','Invalid intention.');
        ids.add(i.id);
        clean.intentions.push({
          id:i.id,text:i.text,done:i.done
        }
        );
      }
      assert(['','resting','winding','busy','settled'].includes(d.state||''),'Invalid rhythm.');
      clean.state=d.state||'';
      assert(text(d.note||'',4000),'Note is too long.');
      clean.note=d.note||'';
      const m=d.metrics||{
      }
      ;
      for(const [k,v]of Object.entries(m)){
        if(k==='energy'){
          assert(['low','steady','bright'].includes(v),'Invalid energy.');
          clean.metrics[k]=v;
        }
        else{
          const bounds={
            sleep:24,water:20000,caffeine:3000
          }
          ;
          assert(k in bounds&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=bounds[k],'Invalid tracker value.');
          clean.metrics[k]=v;
        }
      }
      assert(Array.isArray(d.sessions||[])&&(d.sessions||[]).length<=1000,'Invalid sessions.');
      for(const s of d.sessions||[]){
        assert(s&&text(s.label,80)&&Number.isFinite(s.ms)&&s.ms>=0&&s.ms<=604800000,'Invalid focus session.');
        clean.sessions.push({
          label:s.label,ms:s.ms
        }
        );
      }
      out.days[key]=clean;
    }
    const p=raw.puzzles||{
    }
    ;
    assert(typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length<=20000,'Invalid puzzles.');
    for(const [key,v]of Object.entries(p)){
      assert(validDate(key)&&v&&Array.isArray(v.board)&&v.board.length===16&&v.board.every(n=>Number.isInteger(n)&&n>=0&&n<=4),'Invalid puzzle board.');
      const gen=puzzle(key);
      assert(gen.givens.every((n,i)=>!n||v.board[i]===n),'Puzzle clues were altered.');
      assert(Number.isFinite(v.ms)&&v.ms>=0&&v.ms<=31536000000&&typeof v.complete==='boolean','Invalid puzzle result.');
      assert(!v.complete||validComplete(v.board),'Invalid puzzle completion.');
      out.puzzles[key]={
        board:v.board.slice(),ms:v.ms,complete:v.complete
      }
      ;
    }
    const s=raw.settings||{
    }
    ;
    assert(['auto','light','dark'].includes(s.theme||'auto'),'Invalid theme.');
    assert([0,7,30].includes(s.retention||0),'Invalid retention.');
    assert(Array.isArray(s.trackers||[])&&(s.trackers||[]).every(k=>['energy','sleep','water','caffeine'].includes(k)),'Invalid visible trackers.');
    out.settings={
      theme:s.theme||'auto',retention:s.retention||0,trackers:[...new Set(s.trackers||[])]
    }
    ;
    if(raw.active){
      const a=raw.active;
      assert(text(a.label,80)&&validDate(a.day)&&Number.isFinite(a.accumulated)&&a.accumulated>=0&&a.accumulated<=604800000&&(a.started===null||Number.isFinite(a.started)&&a.started>0),'Invalid active session.');
      out.active={
        label:a.label,day:a.day,accumulated:a.accumulated,started:a.started
      }
      ;
    }
    return out;
  }
  function migrate(raw){
    if(raw.version===1)return validate(raw);
    throw Error('This data version needs a compatible Glint. Nothing was overwritten.');
  }
  function expired(db,today){
    if(!db.settings.retention)return[];
    const cutoff=dateIndex(today)-db.settings.retention+
    1;
    return [...new Set([...Object.keys(db.days),...Object.keys(db.puzzles)])].filter(k=>dateIndex(k)<cutoff&&db.active?.day!==k).sort();
  }
  function discovery(key,entries){
    return entries[((dateIndex(key)%entries.length)+
    entries.length)%entries.length];
  }
  return {
    VERSION,dayKey,puzzleKey,dateIndex,rng,puzzle,candidates,solutions,validComplete,blankDay,empty,elapsed,atmosphere,validate,migrate,expired,discovery
  }
  ;
}
);
