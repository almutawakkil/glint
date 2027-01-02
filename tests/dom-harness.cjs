/* Minimal DOM adapter for event/data integration tests, not a layout/browser emulator. */
const vm=require('node:vm'),fs=require('node:fs'),G=require('../src/core.js');
const decode=s=>String(s).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function harness({raw=null,storageDenied=false,quota=false,now=Date.parse('2026-12-30T10:00:00Z')}={}){
let timestamp=now;const intervals=[],events={},values=new Map(raw===null?[]:[['glint.personal.v1',raw]]);
class Node{
constructor(tag,attrs={},parent=null){this.tagName=tag.toUpperCase();this.attrs=attrs;this.parent=parent;this.children=[];this.listeners={};this.value=decode(attrs.value||'');this.checked='checked'in attrs;this.hidden='hidden'in attrs;this.dataset={};for(const[k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;this.classList={toggle:()=>{},add:()=>{},remove:()=>{}};}
set innerHTML(html){this._html=html;this.children=parse(html,this);if(this.tagName==='TEXTAREA')this.value=decode(html);}
get innerHTML(){return this._html||'';}
set textContent(s){this._text=String(s);this.children=[];}
get textContent(){return this._text??this.children.map(c=>typeof c==='string'?decode(c):c.textContent).join('');}
get className(){return this.attrs.class||'';}
set className(v){this.attrs.class=v;}
get open(){return 'open'in this.attrs;}
set open(value){if(value)this.attrs.open='';else delete this.attrs.open;}
get all(){return this.children.filter(c=>typeof c!=='string').flatMap(c=>[c,...c.all]);}
setAttribute(k,v){this.attrs[k]=v;}
getAttribute(k){return this.attrs[k]??null;}
addEventListener(k,fn){(this.listeners[k]||(this.listeners[k]=[])).push(fn);}
dispatchEvent(e){e.target=this;e.preventDefault=()=>{};this['on'+e.type]?.(e);for(const f of this.listeners[e.type]||[])f(e);}
click(){this.dispatchEvent({type:'click'});}
focus(){document.activeElement=this;}
showModal(){this.attrs.open='';}
close(){delete this.attrs.open;this.onclose?.();}
closest(s){let n=this;while(n){if(match(n,s))return n;n=n.parent;}return null;}
append(...nodes){for(const c of nodes){if(typeof c!=='string')c.parent=this;this.children.push(c);}}
after(node){if(!this.parent)return;if(node.parent)node.remove();const i=this.parent.children.indexOf(this);node.parent=this.parent;this.parent.children.splice(i+1,0,node);}
before(node){node.remove();const index=this.parent.children.indexOf(this);node.parent=this.parent;this.parent.children.splice(index,0,node);}
replaceChildren(...c){this._text=undefined;this.children=c;}
remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
querySelectorAll(s){return query(this,s);}
querySelector(s){return query(this,s)[0]||null;}
reportValidity(){return this.all.filter(n=>['INPUT','SELECT'].includes(n.tagName)).every(n=>!('required'in n.attrs)||n.value!=='');}
}
function parse(html,parent){const root=new Node('fragment',{},parent),stack=[root];const tokens=html.match(/<!--[^]*?-->|<[^>]+>|[^<]+/g)||[];for(const token of tokens){if(token.startsWith('<!--')||token.startsWith('<!'))continue;if(token.startsWith('</')){if(stack.length>1)stack.pop();continue;}if(token.startsWith('<')){const tag=token.match(/^<([\w-]+)/)?.[1];if(!tag)continue;const attrs={};const re=/([^\s=<>/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;let m;const rest=token.slice(tag.length+1,-1);while((m=re.exec(rest)))attrs[m[1]]=decode(m[2]??m[3]??m[4]??'');const node=new Node(tag,attrs,stack[stack.length-1]);stack[stack.length-1].children.push(node);if(!['input','meta','link','br','hr','img','path','circle','stop'].includes(tag)&&!token.endsWith('/>'))stack.push(node);}else stack[stack.length-1].children.push(token);}
for(const node of root.all){if(node.tagName==='TEXTAREA')node.value=node.textContent;if(node.tagName==='SELECT'){const options=node.all.filter(n=>n.tagName==='OPTION');node.value=(options.find(n=>'selected'in n.attrs)||options[0])?.value||'';}}
return root.children.map(n=>{if(typeof n!=='string')n.parent=parent;return n;});}
function match(n,s){let checked=s.includes(':checked');s=s.replace(':checked','');if(checked&&!n.checked)return false;const id=s.match(/#([\w-]+)/)?.[1];if(id&&n.attrs.id!==id)return false;const cls=s.match(/\.([\w-]+)/)?.[1];if(cls&&!(n.attrs.class||'').split(' ').includes(cls))return false;const tag=s.match(/^[\w-]+/)?.[0];if(tag&&n.tagName!==tag.toUpperCase())return false;for(const a of s.matchAll(/\[([^=\]]+)(?:=["']?([^\]"']+)["']?)?\]/g)){if(!(a[1]in n.attrs))return false;if(a[2]!==undefined&&n.attrs[a[1]]!==a[2])return false;}return true;}
function query(root,s){const sels=s.split(',').map(s=>s.trim().split(/\s+/));return root.all.filter(n=>sels.some(parts=>{if(!match(n,parts.at(-1)))return false;let ancestor=n.parent;for(let i=parts.length-2;i>=0;i--){while(ancestor&&!match(ancestor,parts[i]))ancestor=ancestor.parent;if(!ancestor)return false;ancestor=ancestor.parent;}return true;}));}
const root=new Node('document');root.innerHTML=fs.readFileSync(require.resolve('../src/index.html'),'utf8');
const document={querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:t=>{const n=new Node(t);if(t==='canvas'){let data;n.getContext=()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>data=i.data});n.toDataURL=()=>'data:image/png;base64,'+require('crypto').createHash('sha256').update(data).digest('base64');}return n;},createTextNode:t=>String(t),addEventListener:(k,fn)=>events[k]=fn,hidden:false,documentElement:{dataset:{}},body:root.querySelector('body'),activeElement:{tagName:'BODY'}};
const location={protocol:'https:',hash:'',reload:()=>{}},window={addEventListener:(k,fn)=>events[k]=fn,scrollTo:()=>{}};
class FakeDate extends Date{constructor(...a){super(...(a.length?a:[timestamp]));}static now(){return timestamp;}}
const localStorage={removeItem(k){values.delete(k);},getItem(k){if(storageDenied)throw Error('Storage denied');return values.get(k)??null;},setItem(k,v){if(storageDenied)throw Error('Storage denied');if(quota)throw Error('Quota exceeded');values.set(k,v);}};
class FormData{constructor(form){this.fields=new Map(form.all.filter(n=>n.attrs.name&&(n.attrs.type!=='checkbox'||n.checked)).map(n=>[n.attrs.name,n.value]));}get(k){return this.fields.get(k)??null;}}
const context=vm.createContext({Glint:G,GlintAmbient:require('../src/ambient.js'),GLINT_CONTENT:require('../src/content.js'),document,window,localStorage,location,history:{replaceState:(_,__,v)=>location.hash=v},navigator:{},matchMedia:()=>({matches:false,addEventListener:()=>{}}),setTimeout:()=>1,clearTimeout:()=>{},setInterval:(fn,ms)=>intervals.push({fn,ms}),requestAnimationFrame:fn=>fn(),crypto,Date:FakeDate,FormData,Event:class{constructor(type){this.type=type;}},console,Blob,URL});
vm.runInContext(fs.readFileSync(require.resolve('../src/legacy-v1.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(require.resolve('../src/sudoku9.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(require.resolve('../src/art.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(require.resolve('../src/core.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(require.resolve('../src/importers.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(require.resolve('../src/app.js'),'utf8'),context);
return {document,values,events,intervals,location,find:s=>document.querySelector(s),all:s=>document.querySelectorAll(s),click:s=>{const n=document.querySelector(s);if(!n)throw Error('No element '+s);n.click();},submit:s=>{const n=document.querySelector(s);n.dispatchEvent({type:'submit'});},db:()=>JSON.parse(values.get('glint.personal.v1')||'null'),advance:ms=>timestamp+=ms,external:v=>values.set('glint.personal.v1',v)};
}
module.exports={harness};
