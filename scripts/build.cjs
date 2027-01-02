const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(out,'assets'),{recursive:true});
for(const name of ['legacy-v1.js','sudoku9.js','art.js','ambient.js','core.js','content.js','importers.js','app.js','claude-v1.css','style.css'])fs.copyFileSync(path.join(root,'src',name),path.join(out,name));
const html=fs.readFileSync(path.join(root,'src/index.html'),'utf8');fs.writeFileSync(path.join(out,'index.html'),html);
for(const name of fs.readdirSync(path.join(root,'assets')))fs.copyFileSync(path.join(root,'assets',name),path.join(out,'assets',name));
fs.writeFileSync(path.join(out,'manifest.webmanifest'),JSON.stringify({id:'./',name:'Glint — A little brightness',short_name:'Glint',description:'A quiet daily companion. Private, offline, yours.',start_url:'./',scope:'./',display:'standalone',background_color:'#f7f5ef',theme_color:'#f7f5ef',icons:[{src:'./assets/icon-192.png',sizes:'192x192',type:'image/png'},{src:'./assets/icon-512.png',sizes:'512x512',type:'image/png'},{src:'./assets/icon-maskable.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2));
let standalone=html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'').replace(/<link rel="manifest"[^>]*>/,'').replace(/<link rel="apple-touch-icon"[^>]*>/,'').replace(/<link rel="icon"[^>]*>/,'').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+fs.readFileSync(path.join(root,'src/style.css'),'utf8')+'</style>');
standalone=standalone.replace('<link rel="stylesheet" href="./claude-v1.css">',()=>'<style>'+fs.readFileSync(path.join(root,'src/claude-v1.css'),'utf8')+'</style>');
for(const file of ['legacy-v1.js','sudoku9.js','art.js','ambient.js','core.js','content.js','importers.js','app.js'])standalone=standalone.replace('<script src="./'+file+'"></script>',()=>'<script>'+fs.readFileSync(path.join(root,'src',file),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
// This guard also prevents worker registration when the standalone file is served over HTTP.
standalone=standalone.replace("if(location.protocol==='file:'||!('serviceWorker'in navigator))return;","return; /* Standalone edition: no external worker */");
standalone=standalone.replace("location.protocol==='file:'?'Standalone edition:", "true?'Standalone edition:");
fs.writeFileSync(path.join(root,'Glint.html'),standalone);
const assets=['./','./index.html','./legacy-v1.js','./sudoku9.js','./art.js','./ambient.js','./core.js','./content.js','./importers.js','./app.js','./claude-v1.css','./style.css','./manifest.webmanifest','./assets/favicon.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable.png'];
const hash=crypto.createHash('sha256');for(const file of assets.filter(x=>x!=='./'))hash.update(fs.readFileSync(path.join(out,file)));
const cache='glint-'+hash.digest('hex').slice(0,12);
fs.writeFileSync(path.join(out,'sw.js'),"const PREFIX='glint:'+new URL(self.registration.scope).pathname+':',CACHE=PREFIX+"+JSON.stringify(cache)+",ASSETS="+JSON.stringify(assets)+";\n"+`self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE')self.skipWaiting();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
if(e.request.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(c=>c||fetch(e.request)));return;}
e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(c=>c||fetch(e.request)));});
`);
console.log('Built static PWA and standalone HTML. Cache '+cache);

const demo=fs.readFileSync(path.join(root,'examples/social-template.html'),'utf8').replace('/*STYLE*/',()=>fs.readFileSync(path.join(root,'src/claude-v1.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/style.css'),'utf8')).replace('/*MOCK*/',()=>['legacy-v1.js','sudoku9.js','art.js','ambient.js','core.js','social-mock.js'].map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n'));fs.writeFileSync(path.join(root,'examples','social-demo.html'),demo);

fs.writeFileSync(path.join(out,'.nojekyll'),'');
