/* Woven light v1. Original deterministic parametric engraving; no runtime assets. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.GlintArt=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';const VERSION='woven-v1',TAU=Math.PI*2;
function rng(key){let s=[...key].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};}
function parameters(key){if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||Number.isNaN(Date.parse(key+'T12:00:00Z'))||new Date(key+'T12:00:00Z').toISOString().slice(0,10)!==key)throw Error('Invalid art date');const r=rng(VERSION+key);return {version:VERSION,key,phase:r()*TAU,turn:r()*TAU,fold:1.4+r()*1.6,amplitude:38+r()*90,spread:60+r()*100,tilt:-22+r()*44,centerX:530+r()*140,centerY:410+r()*60,stretch:.8+r()*.4,frequency:2+Math.floor(r()*2),hueShift:-20+r()*40,accent:r(),detail:r(),offset:r()*TAU};}
function hueMix(a,b,t){let delta=((b-a+540)%360)-180;return(a+delta*t+360)%360;}
function palette(key,hour=12,dark=true){const day=Date.parse(key+'T12:00:00Z'),year=Number(key.slice(0,4)),start=Date.UTC(year,0,1,12),span=Date.UTC(year+1,0,1,12)-start,season=((day-start)/span*4),i=Math.floor(season)%4,t=season-Math.floor(season),smooth=t*t*(3-2*t),anchors=[235,153,25,305,235],base=hueMix(anchors[i],anchors[i+1],smooth),p=parameters(key),h=((hour%24)+24)%24,night=(1+Math.cos((h-1)/24*TAU))/2,warm=Math.max(0,1-Math.abs(h-18)/6),primary=base+p.hueShift+warm*20-night*8;
const colors=[primary,primary+35+night*15,primary+95,primary-28,primary+15].map((v,j)=>'hsl('+((v+360)%360).toFixed(2)+'  '+(62+j%2*15)+'% '+(dark?53+j%3*9+night*5:37+j%3*8+night*3)+'%)');return {seasonHue:base,colors,background:dark?'hsl('+((base+12)%360).toFixed(2)+' 43% '+(14+3*(1-night)).toFixed(2)+'%)':'hsl('+base.toFixed(2)+' 28% 94%)',night,warm};}
function paths(p,mode='woven',thumbnail=false){
const count=thumbnail?20:128,steps=thumbnail?48:192;const out=[];for(let j=0;j<count;j++){let d='';const u=j/(count-1),rad=210+u*p.spread;
for(let i=0;i<=steps;i++){const t=i/steps*TAU;let x,y;
if(mode==='woven'){x=(i/steps*1400-700)*p.stretch+600+(p.centerX-600)*.6;const v=u-.5;y=p.centerY+v*(480+p.spread+100*Math.cos(x/260+p.turn))+p.amplitude*Math.sin(x/(185+p.frequency*18)+p.phase)+65*Math.sin(x/130+u*p.fold+p.offset)+(12+p.detail*22)*Math.sin(x/63+p.turn)*Math.sin(u*(3+p.accent*3)+p.phase);}
else if(mode==='flow'){x=i/steps*1200;y=120+u*660+p.amplitude*Math.sin(x/210+p.phase)+40*Math.sin(x/95+u*5+p.turn);}
else if(mode==='contour'){x=i/steps*1200;y=100+u*700+p.amplitude*Math.sin(x/170+p.phase)+32*Math.sin(x/45+u*12)*Math.sin(x/270+u*6);}
else{x=p.centerX+rad*1.38*Math.cos(t)+p.amplitude*Math.cos(p.frequency*t+p.phase+u*.7);y=p.centerY+rad*.62*Math.sin(t)+82*Math.sin(2*t+p.turn+u*p.fold)+32*Math.sin(3*t+p.offset);if(mode==='hybrid'){x+=30*Math.sin(y/150+p.phase);y+=35*Math.sin(x/210+p.turn);}}
d+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1);}
out.push({d,opacity:+(.18+.58*Math.sin(Math.PI*u)**.55).toFixed(3),width:j%12===0?1.65:.8});}return out;}
const cache=new Map();function geometry(key,mode,thumbnail){const id=key+':'+mode+':'+!!thumbnail;if(!cache.has(id)){if(cache.size>=96)cache.delete(cache.keys().next().value);cache.set(id,paths(parameters(key),mode,thumbnail));}return cache.get(id);}
function svg(key,hour=12,dark=true,options={}){const p=parameters(key),colors=palette(key,hour,dark),id='woven-'+key.replace(/-/g,'')+'-'+(dark?'d':'l'),mode=options.mode||'woven';
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-art-version="'+VERSION+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+colors.colors.map((c,i)=>'<stop offset="'+i*25+'%" stop-color="'+c+'"/>').join('')+'</linearGradient></defs><rect width="1200" height="900" fill="'+colors.background+'"/><g transform="rotate('+p.tilt.toFixed(2)+' 600 450)" fill="none" stroke="url(#'+id+')">'+geometry(key,mode,options.thumbnail).map(line=>'<path d="'+line.d+'" opacity="'+line.opacity+'" vector-effect="non-scaling-stroke" stroke-width="'+(line.width*(dark?1.05:.7))+'"/>').join('')+'</g></svg>';}
return {VERSION,parameters,palette,paths,svg};
});
