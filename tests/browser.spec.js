/* Real browser regression suite for the quiet journal revision. */
const {test,expect}=require('@playwright/test');
const G=require('../src/core.js'),V1=require('../src/legacy-v1.js');
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2027-01-03T12:00:00-06:00')});});
test('Today is quiet; reflection is visible and precedes optional trackers',async({page})=>{
 await page.goto('/');await expect(page.locator('#note')).toBeVisible();await expect(page.locator('[data-energy],[data-mood],#shape-direction,#shape-state,#shape-hue,.atmosphere-key')).toHaveCount(0);
 const layout=await page.locator('.focus-strip,.note-area,#check-in').evaluateAll(nodes=>nodes.map(n=>n.className));expect(layout[1]).toContain('note-area');
 await page.getByRole('button',{name:'Open settings'}).click();expect(await page.locator('#tracker-settings input').evaluateAll(nodes=>nodes.map(n=>n.value))).toEqual(['sleep','water','caffeine']);
});
test('intention edit, complete, undo and persistent green stars',async({page})=>{
 await page.goto('/');await page.getByLabel('Add an intention',{exact:true}).fill('Read a chapter');await page.getByRole('button',{name:'Add intention',exact:true}).click();await page.getByRole('button',{name:'Complete: Read a chapter',exact:true}).click();await expect(page.locator('.progress-stars')).toHaveText('★');
 await page.locator('#toast button').click();await expect(page.getByRole('button',{name:'Complete: Read a chapter',exact:true})).toBeVisible();await page.getByRole('button',{name:'Edit intention: Read a chapter',exact:true}).click();await page.getByLabel('Intention',{exact:true}).fill('Rest today');await page.getByRole('button',{name:'Save',exact:true}).click();await page.reload();await expect(page.locator('.intention-list')).toContainText('Rest today');
});
test('reflection saves on navigation and is discoverable through History',async({page})=>{
 await page.goto('/');await page.getByLabel('Private daily note').fill('A useful lesson from today.');await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.reflection-index')).toContainText('A useful lesson');await expect(page.locator('.history-note')).toHaveText('A useful lesson from today.');await page.reload();await expect(page.locator('.history-note')).toContainText('A useful lesson');await page.screenshot({path:'previews/history-journal.png',fullPage:true});
});
test('named focus pauses accurately and survives reopen',async({page})=>{
 await page.goto('/');await page.locator('#start-focus').click();await page.getByLabel(/What are you doing/).fill('Translation');await page.getByRole('button',{name:'Save',exact:true}).click();await page.clock.fastForward(60000);await page.locator('#pause-focus').click();await page.reload();await expect(page.locator('#focus-clock')).toHaveText('01:00');await expect(page.locator('.focus-strip')).toContainText('Translation');await page.clock.fastForward(60000);await expect(page.locator('#focus-clock')).toHaveText('01:00');
});
test('classic Sudoku supports digits 1–9, preserves keyboard focus, and solves without personal entries',async({page})=>{
 await page.goto('/#daily');const p=G.puzzle('2027-01-03');await expect(page.locator('[data-cell]')).toHaveCount(81);
 const first=p.givens.findIndex(n=>!n),cell=page.locator('[data-cell="'+first+'"]');await cell.click();await cell.press(String(p.solution[first]));await expect(cell).toBeFocused();await cell.press('Backspace');await expect(cell).toHaveText('');
 for(let i=0;i<81;i++)if(!p.givens[i]){const cell=page.locator('[data-cell="'+i+'"]');await cell.click();await cell.press(String(p.solution[i]));}
 await expect(page.locator('.puzzle-badge')).toContainText('Solved');expect(Object.keys(await page.evaluate(()=>JSON.parse(localStorage.getItem('glint.personal.v1')).days))).toHaveLength(0);await page.reload();await expect(page.locator('.puzzle-badge')).toContainText('Solved');
});
test('Chicago 03:30 future-effective transition keeps the old mini result',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-02T09:29:50Z'));await page.goto('/#daily');await expect(page.locator('[data-cell]')).toHaveCount(16);const p=G.puzzle('2027-01-01'),i=p.givens.findIndex(n=>!n);await page.locator('[data-cell="'+i+'"]').click();await page.keyboard.press(String(p.solution[i]));await page.clock.setFixedTime(new Date('2027-01-02T09:30:11Z'));await page.clock.runFor(21000);await expect(page.locator('[data-cell]')).toHaveCount(81);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('glint.personal.v1')).puzzles['2027-01-01'].board.length)).toBe(16);
});
test('schema-4 migration preserves exact original and older artwork',async({page})=>{
 const db=G.empty();db.version=4;db.days['2027-01-03']={...G.blankDay(),note:'Keep my journal',manualHue:'sage',metrics:{mood:'sad',energy:'low'},hour:19};delete db.days['2027-01-03'].artVersion;const raw=JSON.stringify(db);
 await page.addInitScript(raw=>{if(!localStorage.getItem('glint.personal.v1'))localStorage.setItem('glint.personal.v1',raw);},raw);await page.goto('/');await page.getByLabel('Add an intention',{exact:true}).fill('Keep reading');await page.getByRole('button',{name:'Add intention',exact:true}).click();expect(await page.evaluate(()=>localStorage.getItem('glint.personal.v1.pre-journal'))).toBe(raw);await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.historical-art summary')).toBeVisible();await page.locator('.historical-art summary').click();await expect(page.locator('.day-artwork')).toBeVisible();
});
test('manual games stay optional and remain editable in History',async({page})=>{
 await page.goto('/#daily');await expect(page.locator('.other-games')).toHaveCount(0);await page.getByRole('button',{name:'Open settings'}).click();await page.getByLabel('Wordle',{exact:true}).check();await page.getByLabel('Krillion',{exact:true}).check();await page.getByRole('button',{name:'Close settings'}).click();await page.locator('[data-game="wordle"]').click();await page.getByRole('combobox',{name:'Result',exact:true}).selectOption('4');await page.getByRole('button',{name:'Save',exact:true}).click();await page.locator('[data-game="krillion"]').click();await page.getByLabel('Score or result').fill('345 points');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.history-games')).toContainText('345 points');await page.locator('[data-history-game="wordle"]').click();await page.getByLabel('Remove this saved result').check();await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('.history-games')).not.toContainText('Wordle');
});
test('cached PWA reopens offline and keeps reflection and classic Sudoku',async({page,context})=>{
 await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await context.setOffline(true);await page.reload();await page.getByLabel('Private daily note').fill('An offline reflection');await page.getByRole('button',{name:'Daily',exact:true}).click();await expect(page.locator('[data-cell]')).toHaveCount(81);await page.reload();await page.getByRole('button',{name:'Today',exact:true}).click();await expect(page.locator('#note')).toHaveValue('An offline reflection');
});
test('malformed restore does not replace valid local data and export remains available',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Open settings'}).click();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup'}).click();expect((await download).suggestedFilename()).toMatch(/^glint-backup-/);await page.locator('#import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":99}')});await expect(page.locator('#import-result')).toContainText('not restored');
});
for(const width of [320,390,768,1440])test('mobile/desktop layout and reduced motion '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.getByRole('button',{name:'Daily',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.locator('[data-cell]')).toHaveCount(81);expect(await page.locator('#ambient .atmosphere__glow').evaluate(n=>getComputedStyle(n).animationName)).toBe('none');
});

test('actual waiting worker activation updates the shell without losing a reflection',async({page})=>{
 const http=require('node:http'),fs=require('node:fs'),path=require('node:path');let revision=0;
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),rel=url.pathname==='/'?'index.html':url.pathname.slice(1),file=path.resolve(__dirname,'../dist',rel);if(!file.startsWith(path.resolve(__dirname,'../dist')+path.sep)){res.writeHead(403).end();return;}try{let body=fs.readFileSync(file);if(rel==='sw.js'&&revision)body=Buffer.from(body.toString().replace(/glint-[a-f0-9]{12}/,'glint-qa-update'));if(rel==='index.html'&&revision)body=Buffer.from(body.toString().replace('<body>','<body data-release="updated">'));res.writeHead(200,{'Content-Type':rel.endsWith('.js')?'text/javascript':rel.endsWith('.css')?'text/css':rel.endsWith('.png')?'image/png':'text/html','Cache-Control':'no-store'});res.end(body);}catch{res.writeHead(404).end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.getByLabel('Private daily note').fill('Keep this across the update');await page.getByRole('button',{name:'Daily',exact:true}).click();await page.getByRole('button',{name:'Today',exact:true}).click();
  revision=1;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});await expect(page.locator('#update')).toBeVisible();await page.getByRole('button',{name:'Save & update',exact:true}).click();await expect(page.locator('body')).toHaveAttribute('data-release','updated');await expect(page.locator('#note')).toHaveValue('Keep this across the update');
 }finally{await new Promise(resolve=>server.close(resolve));}
});
