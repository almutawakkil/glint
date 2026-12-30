/* User-authorized local browser QA. No publishing or external application data. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),reference=process.env.GLINT_V1_REFERENCE||path.resolve(root,'../references/claude-v1/pwa');
const preview=path.join(root,'previews');fs.mkdirSync(preview,{recursive:true});
const report={attempted:true,rendered:false,screenshots:[],referenceAvailable:fs.existsSync(reference),note:'Screenshots require human inspection.'};
(async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const isReference=pathname.startsWith('/reference/'),base=isReference?reference:path.join(root,'dist');
  const relative=pathname.replace(/^\/(reference|app)\//,'')||'index.html';
  const file=path.resolve(base,relative);
  if(!file.startsWith(path.resolve(base)+path.sep)){res.writeHead(403).end();return;}
  try{const body=fs.readFileSync(file),type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type});res.end(body);}catch{res.writeHead(404).end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  for(const width of [390,1440])for(const scheme of ['light','dark'])for(const edition of ['reference','app']){
   if(edition==='reference'&&!report.referenceAvailable)continue;
   const context=await browser.newContext({viewport:{width,height:900},colorScheme:scheme,reducedMotion:'reduce',timezoneId:'America/Chicago'});
   const page=await context.newPage();await page.goto('http://127.0.0.1:'+port+'/'+edition+'/',{waitUntil:'networkidle'});
   const filename=edition+'-'+scheme+'-'+width+'.png';await page.screenshot({path:path.join(preview,filename),fullPage:true});
   report.screenshots.push(filename);await context.close();
  }
  report.rendered=true;
 }catch(error){report.error=error.message;process.exitCode=1;}
 finally{if(browser)await browser.close();server.close();fs.writeFileSync(path.join(preview,'verification-status.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
})();
