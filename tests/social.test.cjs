const {test}=require('node:test'),assert=require('node:assert/strict'),{MockNetwork}=require('../src/social-mock.js');
function setup(){const n=new MockNetwork(),a=n.user('Amina'),b=n.user('Sam'),c=n.user('Noor');return {n,a,b,c};}
test('two anonymous users add one another, join multiple circles, share aged snapshots',()=>{const {n,a,b}=setup();const request=n.request(a.id,b.code);assert.throws(()=>n.view(a.id,b.id));n.accept(b.id,request);const c1=n.circle(a.id,'Family'),c2=n.circle(b.id,'Study');n.join(b.id,n.invite(a.id,c1));n.join(a.id,n.invite(b.id,c2));assert.equal(n.members(a.id,c1).length,2);assert.equal(n.members(b.id,c2).length,2);n.share(a.id,{status:'Studying',intention:'Read a chapter'},10000);const snapshot=n.view(b.id,a.id,18010000);assert.equal(snapshot.ageMs,18000000);assert.equal(snapshot.stale,true);assert.equal(snapshot.live,false);assert.equal(n.view(b.id,a.id,86410000),null);});
test('circle membership does not grant snapshot permission; display name grants nothing',()=>{const{n,a,b,c}=setup();const circle=n.circle(a.id,'Family');n.join(c.id,n.invite(a.id,circle));n.share(a.id,{status:'Resting'});assert.throws(()=>n.view(c.id,a.id));assert.throws(()=>n.members(b.id,circle));assert.throws(()=>n.request(b.id,a.name));});
test('no self-friend, request duplication, impersonated acceptance or private field upload',()=>{const{n,a,b,c}=setup();assert.throws(()=>n.request(a.id,a.code));const r=n.request(a.id,b.code);assert.throws(()=>n.request(a.id,b.code));assert.throws(()=>n.accept(c.id,r));for(const k of ['sleep','caffeine','notes','metrics','focus','days'])assert.throws(()=>n.share(a.id,{[k]:'secret'}));});
test('removal, blocking, revoked/one-use invites and unsharing take effect',()=>{const{n,a,b}=setup();n.accept(b.id,n.request(a.id,b.code));n.share(a.id,{status:'Working'});assert(n.view(b.id,a.id));n.unshare(a.id);assert.equal(n.view(b.id,a.id),null);const c=n.circle(a.id,'Family'),code=n.invite(a.id,c);n.revoke(a.id,code);assert.throws(()=>n.join(b.id,code));const once=n.invite(a.id,c);n.join(b.id,once);assert.throws(()=>n.join(b.id,once));n.remove(a.id,b.id);assert.throws(()=>n.view(b.id,a.id));n.accept(b.id,n.request(a.id,b.code));n.block(a.id,b.id);assert.throws(()=>n.view(b.id,a.id));assert.throws(()=>n.request(b.id,a.code));assert.equal(n.members(a.id,c).length,1);});
test('leaving and deleting identity remove memberships, friendships, owned circles and snapshots',()=>{const{n,a,b}=setup();n.accept(b.id,n.request(a.id,b.code));const c=n.circle(a.id,'Family');n.join(b.id,n.invite(a.id,c));n.leave(b.id,c);assert.throws(()=>n.members(b.id,c));n.deleteIdentity(a.id);assert.equal(n.users.has(a.id),false);assert.equal(n.circles.has(c),false);assert.equal(n.friends.size,0);});
test('circle recreational challenges require explicit participation and permit manual honor-system results only',()=>{
const{n,a,b,c}=setup();const circle=n.circle(a.id,'Study');n.join(b.id,n.invite(a.id,circle));
const challenge=n.challenge(a.id,circle,'Word puzzle','attempts','lower');
assert.throws(()=>n.results(b.id,challenge));n.participate(b.id,challenge);
n.report(a.id,challenge,{value:4,complete:true},'2026-12-30');
n.report(b.id,challenge,{value:3,complete:true,elapsedMs:45000},'2026-12-30');
const rows=n.results(a.id,challenge,'2026-12-30');assert.equal(rows[0].name,'Sam');assert.equal(rows[0].value,3);
assert.equal(rows[0].policy,'chicago-0330-v1');assert.throws(()=>n.participate(c.id,challenge));
assert.throws(()=>n.report(b.id,challenge,{value:2,complete:true,sleep:8},'2026-12-30'));
assert.throws(()=>n.report(b.id,challenge,{value:NaN,complete:true},'2026-12-30'));
assert.throws(()=>n.report(b.id,challenge,{value:0.5,complete:true},'2026-12-30'));
assert.equal(n.results(a.id,challenge,'2026-12-31').length,0);
});
test('challenge withdrawal, circle leave and block revoke access and prevent stale results reappearing',()=>{
const{n,a,b}=setup(),circle=n.circle(a.id,'Study');n.join(b.id,n.invite(a.id,circle));
const challenge=n.challenge(a.id,circle,'Mini chess','score','higher');n.participate(b.id,challenge);n.report(b.id,challenge,{value:8,complete:true},'2026-12-30');
n.withdrawChallenge(b.id,challenge);assert.equal(n.results(a.id,challenge,'2026-12-30').length,0);assert.throws(()=>n.results(b.id,challenge));
n.participate(b.id,challenge);n.report(b.id,challenge,{value:10,complete:true},'2026-12-30');
n.leave(b.id,circle);assert.throws(()=>n.results(b.id,challenge));assert.equal(n.results(a.id,challenge,'2026-12-30').length,0);
n.join(b.id,n.invite(a.id,circle));assert.throws(()=>n.results(b.id,challenge));n.participate(b.id,challenge);
assert.equal(n.results(b.id,challenge,'2026-12-30').length,0);n.block(a.id,b.id);assert.throws(()=>n.report(b.id,challenge,{value:9,complete:true}));
});
test('completion-only challenges have no ranking and identity deletion cleans circle challenges',()=>{
const{n,a}=setup(),circle=n.circle(a.id,'Family');
assert.throws(()=>n.challenge(a.id,circle,'Done','completion','higher'));const challenge=n.challenge(a.id,circle,'Chess puzzle','completion','none');
n.report(a.id,challenge,{complete:true},'2026-12-30');assert.equal(n.results(a.id,challenge,'2026-12-30')[0].value,null);
n.deleteIdentity(a.id);assert.equal(n.challenges.size,0);assert.equal(n.challengeResults.size,0);
});
