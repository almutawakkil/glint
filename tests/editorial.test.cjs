const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/core.js'),content=require('../src/content.js');
test('24 mathematical/language discoveries carry distinct, self-contained explanations',()=>{
const entries=content.filter(e=>e.rule);assert.equal(entries.length,24);assert.equal(new Set(entries.map(e=>e.rule)).size,24);
for(const e of entries){assert(e.kind==='Original mathematical observation');assert(e.proof.length>15);}
const rules=new Set(entries.map(e=>e.rule));
assert.deepEqual(rules,new Set(['odd-sum','reverse-two','reverse-three','last-square','odd-square','triangles','handshakes','dice','coins','rectangle','eleven','ones','sum','books','months','domino','cuts','cube','eighth','sudoku','palindrome','anagram','circles','three-palindromes']));
});
test('elementary arithmetic discoveries are checked by enumeration and exact identities',()=>{
let oddSum=0;for(let n=1;n<=10000;n++){oddSum+=2*n-1;assert.equal(oddSum,n*n);assert.equal((2*n+1)**2%8,1);assert.equal(n*(n+1)/2+(n+1)*(n+2)/2,(n+1)**2);}
for(let n=10;n<=99;n++){const reverse=Number(String(n).split('').reverse().join(''));assert.equal(Math.abs(n-reverse)%9,0);const a=Math.floor(n/10),b=n%10;assert.equal(n*11,100*a+10*(a+b)+b);}
for(let n=100;n<=999;n++)assert.equal(Math.abs(n-Number(String(n).split('').reverse().join('')))%99,0);
assert.deepEqual([...new Set(Array.from({length:1000},(_,n)=>n*n%10))].sort(),[0,1,4,5,6,9]);
for(let n=1;n<=9;n++)assert.equal(12345679*9*n,Number(String(n).repeat(9)));
assert.equal(Array.from({length:100},(_,i)=>i+1).reduce((a,b)=>a+b,0),5050);
assert.equal(.125*8,1);
assert.equal(Array.from({length:900},(_,i)=>String(i+100)).filter(s=>s===s.split('').reverse().join('')).length,90);
});
test('probability, geometry and word observations have independent finite checks',()=>{
const sums=Array(13).fill(0);for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)sums[a+b]++;
assert.equal(sums[7],6);assert.equal(Math.max(...sums),6);assert.equal(sums.reduce((a,b)=>a+b,0),36);
assert.equal(['HH','HT','TH','TT'].filter(s=>s.includes('H')).length,3);
const areas=Array.from({length:9},(_,i)=>(i+1)*(9-i));assert.equal(Math.max(...areas),25);
let pairs=0;for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)pairs++;assert.equal(pairs,10);
const permute=a=>a.length?a.flatMap((v,i)=>permute(a.filter((_,j)=>i!==j)).map(rest=>v+rest)):[''];
assert.equal(new Set(permute(['a','b','c','d','e'])).size,120);
const colors=[0,0];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!(x===0&&y===0)&&!(x===7&&y===7))colors[(x+y)%2]++;
assert.deepEqual(colors,[30,32]);
const vertices=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]);let edges=0;
for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(vertices[a].reduce((sum,v,i)=>sum+Math.abs(v-vertices[b][i]),0)===1)edges++;
assert.equal(vertices.length-edges+6,2);
assert.equal('neveroddoreven','neveroddoreven'.split('').reverse().join(''));
assert.equal('listen'.split('').sort().join(''),'silent'.split('').sort().join(''));
for(let n=1;n<=100;n++)assert(Math.abs(Math.PI*(2*n)**2/(Math.PI*n*n)-4)<1e-12);
for(let i=0;i<100;i++){const key=new Date(Date.UTC(2027,0,i+5)).toISOString().slice(0,10);assert.equal(require('../src/legacy-v1.js').puzzle(key).solution.reduce((a,b)=>a+b,0),40);}
});
test('frozen historical discovery schedule and future-effective extension use the same Chicago day key',()=>{
const old=content.slice(0,68);
for(let i=0;i<68;i++){const key=new Date(Date.UTC(2026,9,i+1)).toISOString().slice(0,10);assert.equal(G.discovery(key,content).id,require('../src/legacy-v1.js').discovery(key,old).id);}
assert.equal(G.discovery('2027-01-01',content).id,content[0].id);
const ids=new Set();for(let i=0;i<111;i++)ids.add(G.discovery(new Date(Date.UTC(2027,0,i+5)).toISOString().slice(0,10),content).id);assert.equal(ids.size,111);
});
