/* Isolated, in-memory specification model. Never loaded by the personal app. */
(function(root,factory){
  const api=factory(typeof module==='object'?require('./core.js'):root.Glint);
  if(typeof module==='object')module.exports=api;
  else root.GlintSocialMock=api;
}
)(typeof globalThis!=='undefined'?globalThis:this,(Core)=>{
  const id=()=>crypto.randomUUID();
  function assert(value,message){
    if(!value)throw Error(message);
  }
  class MockNetwork{
    constructor(){
      this.users=new Map();
      this.requests=new Map();
      this.friends=new Set();
      this.blocks=new Set();
      this.circles=new Map();
      this.invites=new Map();
      this.snapshots=new Map();
      this.challenges=new Map();
      this.challengeResults=new Map();
    }
    pair(a,b){
      return[a,b].sort().join(':');
    }
    user(name){
      assert(typeof name==='string'&&name.trim().length>0&&name.length<=40,'Display name must be 1–40 characters.');
      const u={
        id:id(),name:name.trim(),code:id()
      }
      ;
      this.users.set(u.id,u);
      return {
        ...u
      }
      ;
    }
    valid(a,b){
      assert(this.users.has(a)&&this.users.has(b),'Unknown identity.');
      assert(a!==b,'Choose another person.');
      assert(!this.blocks.has(a+
      ':'+
      b)&&!this.blocks.has(b+
      ':'+
      a),'This connection is unavailable.');
    }
    request(a,code){
      const b=[...this.users.values()].find(u=>u.code===code)?.id;
      this.valid(a,b);
      assert(!this.friends.has(this.pair(a,b)),'Already friends.');
      const key=this.pair(a,b);
      assert(![...this.requests.values()].some(r=>this.pair(r.from,r.to)===key),'A request already exists.');
      const r={
        id:id(),from:a,to:b
      }
      ;
      this.requests.set(r.id,r);
      return r.id;
    }
    accept(actor,request){
      const r=this.requests.get(request);
      assert(r&&r.to===actor,'Only the recipient may accept.');
      this.valid(r.from,r.to);
      this.friends.add(this.pair(r.from,r.to));
      this.requests.delete(request);
    }
    decline(actor,request){
      const r=this.requests.get(request);
      assert(r&&r.to===actor,'Only the recipient may decline.');
      this.requests.delete(request);
    }
    remove(a,b){
      this.valid(a,b);
      this.friends.delete(this.pair(a,b));
    }
    block(a,b){
      assert(this.users.has(a)&&this.users.has(b)&&a!==b,'Unknown identity.');
      this.blocks.add(a+
      ':'+
      b);
      this.friends.delete(this.pair(a,b));
      for(const [k,r]of this.requests)if(this.pair(r.from,r.to)===this.pair(a,b))this.requests.delete(k);
    }
    circle(owner,name){
      assert(this.users.has(owner)&&typeof name==='string'&&name.length>0&&name.length<=60,'Invalid circle.');
      const c={
        id:id(),owner,name,members:new Set([owner])
      }
      ;
      this.circles.set(c.id,c);
      return c.id;
    }
    invite(actor,circle){
      const c=this.circles.get(circle);
      assert(c?.owner===actor,'Only the owner may invite.');
      const code=id();
      this.invites.set(code,{
        circle,expires:Date.now()+
        86400000
      }
      );
      return code;
    }
    revoke(actor,code){
      const i=this.invites.get(code);
      assert(i&&this.circles.get(i.circle)?.owner===actor,'Only the owner may revoke.');
      this.invites.delete(code);
    }
    join(actor,code){
      assert(this.users.has(actor),'Unknown identity.');
      const i=this.invites.get(code);
      assert(i&&i.expires>Date.now(),'Invitation unavailable.');
      const c=this.circles.get(i.circle);
      assert(c,'Circle unavailable.');
      for(const member of c.members)if(member!==actor)this.valid(member,actor);
      c.members.add(actor);
      this.invites.delete(code);
    }
    leave(actor,circle){
      const c=this.circles.get(circle);
      assert(c?.members.has(actor),'Not a member.');
      this.clearCircleChallenges(actor,circle,c.owner===actor);
      if(c.owner===actor){
        this.circles.delete(circle);
        for(const[k,v]of this.invites)if(v.circle===circle)this.invites.delete(k);
      }
      else c.members.delete(actor);
    }
    challenge(actor, circle, name, resultType, better) {
      const c = this.circles.get(circle);
      assert(c?.owner === actor, 'Only the circle owner may create a challenge.');
      assert(typeof name === 'string' && name.trim().length > 0 && name.length <= 60, 'Invalid challenge name.');
      assert(['attempts','score','time','completion'].includes(resultType), 'Invalid recreational result type.');
      assert(['lower','higher','none'].includes(better), 'Invalid result ordering.');
      assert(resultType !== 'completion' || better === 'none', 'Completion challenges are not ranked.');
      const challenge = {id:id(), owner:actor, circle, name:name.trim(), resultType, better, participants:new Set([actor])};
      this.challenges.set(challenge.id, challenge);
      return challenge.id;
    }
    challengeAccess(actor, challengeId, requireParticipation = true) {
      const challenge = this.challenges.get(challengeId);
      assert(challenge && this.circles.get(challenge.circle)?.members.has(actor), 'Private circle challenge.');
      if (actor !== challenge.owner) this.valid(actor, challenge.owner);
      assert(!requireParticipation || challenge.participants.has(actor), 'Join this challenge before viewing or reporting results.');
      return challenge;
    }
    participate(actor, challengeId) {
      this.challengeAccess(actor, challengeId, false).participants.add(actor);
    }
    report(actor, challengeId, result, sharedDate = Core.puzzleKey()) {
      const challenge = this.challengeAccess(actor, challengeId);
      assert(/^\d{4}-\d{2}-\d{2}$/.test(sharedDate) &&
        new Date(sharedDate+'T00:00:00Z').toISOString().slice(0,10) === sharedDate, 'Invalid shared day.');
      assert(result && Object.keys(result).every(k=>['value','complete','elapsedMs'].includes(k)), 'Only recreational result fields are allowed.');
      assert(typeof result.complete === 'boolean', 'Choose a completion state.');
      const value = result.value ?? null;
      if (challenge.resultType === 'completion') assert(value === null, 'No score for completion-only challenges.');
      else {
        assert(Number.isFinite(value) && value >= 0 && value <= 1e9, 'Invalid result value.');
        if (challenge.resultType === 'attempts') assert(Number.isInteger(value) && value >= 1 && value <= 999, 'Attempts must be a positive count.');
      }
      const elapsedMs = result.elapsedMs ?? null;
      assert(elapsedMs === null || Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs <= 31536000000, 'Invalid elapsed time.');
      const record = {actor, challenge:challengeId, date:sharedDate, policy:Core.RESET.policy, value, complete:result.complete, elapsedMs};
      this.challengeResults.set(challengeId+':'+sharedDate+':'+actor, record);
      return structuredClone(record);
    }
    results(actor, challengeId, sharedDate = Core.puzzleKey()) {
      const challenge = this.challengeAccess(actor, challengeId);
      const rows = [...this.challengeResults.values()].filter(r =>
        r.challenge === challengeId && r.date === sharedDate && challenge.participants.has(r.actor) &&
        this.circles.get(challenge.circle)?.members.has(r.actor) &&
        !this.blocks.has(actor+':'+r.actor) && !this.blocks.has(r.actor+':'+actor)
      ).map(r=>({...structuredClone(r), name:this.users.get(r.actor)?.name}));
      if (challenge.better !== 'none') rows.sort((a,b) =>
        Number(b.complete)-Number(a.complete) || (challenge.better==='lower'?a.value-b.value:b.value-a.value));
      return rows;
    }
    withdrawChallenge(actor, challengeId) {
      const challenge = this.challengeAccess(actor, challengeId, false);
      challenge.participants.delete(actor);
      for (const [key,row] of this.challengeResults) if (row.challenge===challengeId && row.actor===actor) this.challengeResults.delete(key);
    }
    clearCircleChallenges(actor, circle, dissolve = false) {
      for (const [key,challenge] of this.challenges) if (challenge.circle === circle) {
        challenge.participants.delete(actor);
        for (const [resultId,row] of this.challengeResults)
          if (row.challenge === key && (dissolve || row.actor===actor)) this.challengeResults.delete(resultId);
        if (dissolve) this.challenges.delete(key);
      }
    }
    members(actor,circle){
      const c=this.circles.get(circle);
      assert(c?.members.has(actor),'Private circle.');
      return[...c.members].filter(u=>!this.blocks.has(actor+
      ':'+
      u)&&!this.blocks.has(u+
      ':'+
      actor)).map(u=>({
        id:u,name:this.users.get(u).name
      }
      ));
    }
    share(actor,fields,now=Date.now()){
      assert(this.users.has(actor),'Unknown identity.');
      const allowed=['status','atmosphere','intention','puzzle'];
      assert(Object.keys(fields).every(k=>allowed.includes(k)),'Private fields may not be uploaded.');
      const snapshot={
        at:now
      }
      ;
      if(fields.status!==undefined){
        assert(['Studying','Working','Reading','Focusing','Resting','Winding down','Finished for today'].includes(fields.status),'Invalid status.');
        snapshot.status=fields.status;
      }
      if(fields.atmosphere!==undefined){
        assert(['neutral','sage','amber','blue','lavender','peach'].includes(fields.atmosphere),'Invalid atmosphere.');
        snapshot.atmosphere=fields.atmosphere;
      }
      if(fields.intention!==undefined){
        assert(typeof fields.intention==='string'&&fields.intention.length<=240,'Invalid shared intention.');
        snapshot.intention=fields.intention;
      }
      if(fields.puzzle!==undefined){
        const p=fields.puzzle;
        assert(p&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&typeof p.complete==='boolean'&&Number.isFinite(p.ms)&&p.ms>=0,'Invalid puzzle result.');
        snapshot.puzzle={
          date:p.date,complete:p.complete,ms:p.ms
        }
        ;
      }
      this.snapshots.set(actor,snapshot);
      return {
        ...snapshot
      }
      ;
    }
    view(actor,subject,now=Date.now()){
      this.valid(actor,subject);
      assert(this.friends.has(this.pair(actor,subject)),'An accepted friendship is required.');
      const s=this.snapshots.get(subject);
      if(!s)return null;
      const age=Math.max(0,now-s.at);
      if(age>=86400000)return null;
      return {
        ...structuredClone(s),ageMs:age,stale:age>=4*3600000,live:false
      }
      ;
    }
    unshare(actor){
      assert(this.users.has(actor),'Unknown identity.');
      this.snapshots.delete(actor);
    }
    deleteIdentity(actor){
      assert(this.users.has(actor),'Unknown identity.');
      for (const [circle,c] of this.circles) this.clearCircleChallenges(actor,circle,c.owner===actor);
      this.users.delete(actor);
      this.snapshots.delete(actor);
      for(const[k,r]of this.requests)if(r.from===actor||r.to===actor)this.requests.delete(k);
      for(const key of this.friends)if(key.split(':').includes(actor))this.friends.delete(key);
      for(const key of this.blocks)if(key.split(':').includes(actor))this.blocks.delete(key);
      for(const[k,c]of this.circles)if(c.owner===actor){
        this.circles.delete(k);
        for(const[code,i]of this.invites)if(i.circle===k)this.invites.delete(code);
      }
      else c.members.delete(actor);
    }
  }
  return {
    MockNetwork
  }
  ;
}
);
