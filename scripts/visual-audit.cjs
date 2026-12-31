/* Development-only real-browser checks. No backend, credentials or telemetry. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.GLINT_QA_NODE_MODULES?path.join(process.env.GLINT_QA_NODE_MODULES,'playwright'):'playwright');
const root=path.resolve(__dirname,'..'),reference=process.env.GLINT_V1_REFERENCE||path.resolve(root,'../references/claude-v1/pwa');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local'),ref=u.pathname.startsWith('/reference/'),base=ref?reference:path.join(root,'dist'),rel=u.pathname.replace(/^\/(app|reference)\//,'')||'index.html',file=path.resolve(base,rel);if(!file.startsWith(path.resolve(base)+path.sep)){res.writeHead(403).end();return;}try{res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const address='http://127.0.0.1:'+server.address().port;
 let browser;const report={referenceAvailable:fs.existsSync(reference),rendered:false,views:[],errors:[]};
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [390,1440])for(const scheme of ['light','dark'])for(const hour of [8,12,19,23]){
   const context=await browser.newContext({viewport:{width,height:900},colorScheme:scheme,reducedMotion:'reduce',timezoneId:'America/Chicago'});
   const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.clock.install({time:new Date('2027-01-03T'+String(hour).padStart(2,'0')+':00:00-06:00')});
   await page.goto(address+'/app/');await page.getByRole('heading',{name:'Today’s intentions'}).waitFor();
   if(await page.locator('[data-mood],[data-energy],#shape-direction,#shape-state,#shape-hue').count())throw Error('Removed controls remain.');
   if(!await page.locator('#note').isVisible())throw Error('Reflection is collapsed.');
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Horizontal overflow.');
   const filename='journal-'+scheme+'-'+hour+'-'+width+'.png';await page.screenshot({path:path.join(root,'previews',filename),fullPage:true});
   report.views.push({width,scheme,hour,file:filename,background:await page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor)});
   if(hour===12){await page.getByRole('button',{name:'Daily',exact:true}).click();await page.getByLabel('9 by 9 Sudoku',{exact:true}).waitFor();await page.screenshot({path:path.join(root,'previews','sudoku-'+scheme+'-'+width+'.png'),fullPage:true});}
   await context.close();
  }
  if(report.referenceAvailable)for(const width of [390,1440])for(const scheme of ['light','dark']){
   const context=await browser.newContext({viewport:{width,height:900},colorScheme:scheme,reducedMotion:'reduce',timezoneId:'America/Chicago'});const page=await context.newPage();await page.clock.install({time:new Date('2027-01-03T12:00:00-06:00')});await page.goto(address+'/reference/');await page.screenshot({path:path.join(root,'previews','v1-reference-'+scheme+'-'+width+'.png'),fullPage:true});await context.close();
  }
  if(report.errors.length)throw Error(report.errors.join('\n'));report.rendered=true;
 }catch(e){report.error=e.message;process.exitCode=1;}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));fs.writeFileSync(path.join(root,'previews','visual-audit.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));}
})();
