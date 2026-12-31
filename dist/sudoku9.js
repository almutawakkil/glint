/* Deterministic beginner Sudoku. Original generator; no external puzzle library. */
(function(root,factory){const api=factory(typeof module==='object'?require('./legacy-v1.js'):root.GlintV1);if(typeof module==='object')module.exports=api;else root.Glint9=api;})(typeof globalThis!=='undefined'?globalThis:this,function(V1){
 'use strict';
 const peers=Array.from({length:81},(_,i)=>Array.from({length:81},(_,j)=>j).filter(j=>j!==i&&(Math.floor(i/9)===Math.floor(j/9)||i%9===j%9||Math.floor(i/27)===Math.floor(j/27)&&Math.floor(i%9/3)===Math.floor(j%9/3))));
 function candidates(board,i){let used=0;for(const j of peers[i])if(board[j])used|=1<<board[j];return [1,2,3,4,5,6,7,8,9].filter(n=>!(used&(1<<n)));}
 function validComplete(b){return Array.isArray(b)&&b.length===81&&b.every((n,i)=>Number.isInteger(n)&&n>=1&&n<=9&&peers[i].every(j=>b[j]!==n));}
 function consistent(b){return Array.isArray(b)&&b.length===81&&b.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=9&&(!n||peers[i].every(j=>b[j]!==n)));}
 function logical(board){const b=board.slice();let steps=0;if(!consistent(b))return {solved:false,board:b,steps};let changed=true;while(changed){changed=false;for(let i=0;i<81;i++)if(!b[i]){const options=candidates(b,i);if(!options.length)return {solved:false,board:b,steps};if(options.length===1){b[i]=options[0];changed=true;steps++;}}}return {solved:validComplete(b),board:b,steps};}
 function solutions(board,limit=2){let count=0,first=null;if(!consistent(board))return {count,first};const b=board.slice();function solve(){if(count>=limit)return;let target=-1,opts;for(let i=0;i<81;i++)if(!b[i]){const c=candidates(b,i);if(!c.length)return;if(!opts||c.length<opts.length){target=i;opts=c;if(c.length===1)break;}}if(target<0){count++;if(!first)first=b.slice();return;}for(const n of opts){b[target]=n;solve();b[target]=0;}}solve();return {count,first};}
 function shuffle(values,r){const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 const cache=new Map();
 function puzzle(key){if(cache.has(key))return JSON.parse(JSON.stringify(cache.get(key)));const r=V1.rng(V1.dateIndex(key)^0x39474c54),digits=shuffle([1,2,3,4,5,6,7,8,9],r),groups=[0,1,2];
 const rows=shuffle(groups,r).flatMap(g=>shuffle([g*3,g*3+1,g*3+2],r)),cols=shuffle(groups,r).flatMap(g=>shuffle([g*3,g*3+1,g*3+2],r));
 const solution=rows.flatMap(y=>cols.map(x=>digits[(y*3+Math.floor(y/3)+x)%9]));const givens=solution.slice();let clues=81;
 for(const i of shuffle(Array.from({length:81},(_,i)=>i),r)){const old=givens[i];givens[i]=0;if(!logical(givens).solved)givens[i]=old;else clues--;if(clues<=44)break;}
 const check=logical(givens);if(!check.solved||!validComplete(solution)||check.board.some((n,i)=>n!==solution[i]))throw Error('Puzzle verification failed.');
 const out={key,format:'classic-9-v1',size:9,box:3,givens,solution};if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(key,out);return JSON.parse(JSON.stringify(out));}
 return {puzzle,candidates,validComplete,solutions,logical};
});
