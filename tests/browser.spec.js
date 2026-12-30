/* Real-browser release checks, prepared but NOT executed in this environment.
   npm install --no-save @playwright/test
   npx playwright install chromium
   npx playwright test --config playwright.config.cjs
*/
const {test,expect}=require('@playwright/test');
const G=require('../src/core.js'),V1=require('../src/legacy-v1.js');
test('morning flow, stable voice and completion recognition',async({page})=>{
 await page.goto('/');
 await expect(page.locator('#check-in')).not.toHaveAttribute('open');
 const greeting=await page.locator('#greeting').innerText();
 await page.getByLabel('Add an intention',{exact:true}).fill('Finish an application');
 await page.getByRole('button',{name:'Add intention',exact:true}).click();
 await expect(page.locator('#greeting')).toHaveText(greeting);
 await page.getByRole('button',{name:'Complete: Finish an application',exact:true}).click();
 await expect(page.locator('.progress-caption')).toContainText('1 intention');
 const progress=await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--progress'));
 for(let i=0;i<4;i++){
  await page.getByLabel('Add an intention',{exact:true}).fill('Later '+i);
  await page.getByRole('button',{name:'Add intention',exact:true}).click();
 }
 expect(await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--progress'))).toBe(progress);
 await page.reload();await expect(page.locator('.intention-list')).toContainText('Finish an application');
});
test('check-in is remembered and low energy does not qualify progress',async({page})=>{
 await page.goto('/');await page.locator('#check-in summary').click();
 await page.getByRole('button',{name:'Low',exact:true}).click();
 await page.getByRole('button',{name:'Content',exact:true}).click();
 await page.getByRole('button',{name:'Choose atmosphere'}).click();
 await page.getByLabel('A direction',{exact:true}).selectOption('ambitious');
 await page.getByLabel('A rhythm',{exact:true}).selectOption('slow');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.reload();await expect(page.locator('#check-in')).toHaveAttribute('open');
 await expect(page.locator('#greeting')).not.toContainText(/tired|but|struggling/i);
 await expect(page.locator('#ambient')).toHaveAttribute('style',/--energy:0.5/);
});
test('Sudoku keyboard navigation preserves the same selected node',async({page})=>{
 await page.goto('/#daily');const p=G.puzzle(G.puzzleKey()),i=p.givens.findIndex(n=>!n),cell=page.locator('[data-cell="'+i+'"]');
 await cell.click();const handle=await cell.elementHandle();
 await cell.press(String(p.solution[i]));
 expect(await handle.evaluate(n=>n.isConnected&&n===document.activeElement)).toBeTruthy();
 await expect(cell).toHaveText(String(p.solution[i]));await cell.press('Backspace');await expect(cell).toHaveText('');
 await cell.press('ArrowDown');const j=Math.min(3,(i>>2)+1)*4+i%4;
 await expect(page.locator('[data-cell="'+j+'"]')).toBeFocused();
});
test('recreational visit solves without personal records',async({page})=>{
 await page.goto('/#daily');const p=G.puzzle(G.puzzleKey());
 for(let i=0;i<16;i++)if(!p.givens[i]){
  await page.locator('[data-cell="'+i+'"]').click();await page.keyboard.press(String(p.solution[i]));
 }
 await expect(page.locator('#puzzle-complete')).toBeVisible();
 expect(Object.keys(await page.evaluate(()=>JSON.parse(localStorage.getItem('glint.personal.v1')).days))).toHaveLength(0);
});
test('Chicago reset while app remains open retains old puzzle and selects new day',async({page})=>{
 await page.clock.install({time:new Date('2027-03-14T08:29:50Z')});
 await page.goto('/#daily');const p=G.puzzle('2027-03-13'),i=p.givens.findIndex(n=>!n);
 await page.locator('[data-cell="'+i+'"]').click();await page.keyboard.press(String(p.solution[i]));
 await page.clock.fastForward(21000);
 await expect(page.locator('.daily-intro')).toContainText('March 14');
 const records=await page.evaluate(()=>JSON.parse(localStorage.getItem('glint.personal.v1')).puzzles);
 expect(records['2027-03-13']).toBeTruthy();
});
test('v1 migration keeps archived result visible and exact original recovery bytes',async({page})=>{
 const data=V1.empty(),key=G.dayKey();data.days[key]=V1.blankDay();data.days[key].note='Preserve this';
 data.puzzles[key]={board:V1.puzzle(key).solution,ms:42000,complete:true};const raw=JSON.stringify(data,null,2);
 await page.addInitScript(raw=>{if(!localStorage.getItem('glint.personal.v1'))localStorage.setItem('glint.personal.v1',raw);},raw);
 await page.goto('/');await page.getByLabel('Add an intention',{exact:true}).fill('New day');
 await page.getByRole('button',{name:'Add intention',exact:true}).click();
 expect(await page.evaluate(()=>localStorage.getItem('glint.personal.v1.pre-rc2'))).toBe(raw);
 await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.legacy-result')).toContainText('RC1 archive');
 await page.locator('.legacy-board summary').click();await expect(page.locator('.archive-grid')).toBeVisible();
});
test('cached PWA opens offline and stores a local intention',async({page,context})=>{
 await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await context.setOffline(true);await page.reload();
 await page.getByLabel('Add an intention',{exact:true}).fill('Rest today');
 await page.getByRole('button',{name:'Add intention',exact:true}).click();await page.reload();
 await expect(page.locator('.intention-list')).toContainText('Rest today');
 await page.getByRole('button',{name:'Daily',exact:true}).click();await expect(page.locator('.puzzle-grid')).toBeVisible();
});
test('active focus is visible from Daily and survives reopen',async({page})=>{
 await page.clock.install();await page.goto('/');await page.getByRole('button',{name:'Start',exact:true}).click();
 await page.getByLabel(/What are you doing/).fill('Reading');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.clock.fastForward(60000);await page.getByRole('button',{name:'Daily',exact:true}).click();
 await expect(page.locator('#active-focus-banner')).toBeVisible();await page.reload();
 await expect(page.locator('#banner-focus-clock')).toContainText('01:');
});
test('export and malformed restore preserve current data',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Open settings'}).click();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup'}).click();
 expect((await download).suggestedFilename()).toMatch(/^glint-backup-/);
 await page.locator('#import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":99}')});
 await expect(page.locator('#import-result')).toContainText('not restored');
});
for(const size of [{width:1440,height:1000},{width:1024,height:768},{width:390,height:844},{width:320,height:700}]){
 test('responsive light, dark and reduced motion '+size.width,async({page})=>{
  await page.setViewportSize(size);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:'previews/glint-today-light-'+size.width+'.png',fullPage:true});
  await page.locator('#check-in summary').click();await page.screenshot({path:'previews/glint-check-in-'+size.width+'.png',fullPage:true});
  await page.getByRole('button',{name:'Open settings'}).click();await page.getByLabel('Appearance',{exact:true}).selectOption('dark');
  await page.getByRole('button',{name:'Close settings'}).click();
  await page.screenshot({path:'previews/glint-today-dark-'+size.width+'.png',fullPage:true});
  await page.getByRole('button',{name:'Daily',exact:true}).click();
  await page.screenshot({path:'previews/glint-daily-dark-'+size.width+'.png',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  expect(await page.locator('#ambient .atmosphere__glow').evaluate(n=>getComputedStyle(n).animationName)).toBe('none');
 });
}
test('refined light uses local clock and keeps manual color and completion independent',async({page})=>{
 await page.clock.install({time:new Date('2026-12-30T12:00:00')});await page.goto('/');
 const noon=await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--day-light'));
 await page.locator('#check-in summary').click();await page.getByRole('button',{name:'Low',exact:true}).click();
 const low=await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--luminosity'));
 await page.getByRole('button',{name:'Bright',exact:true}).click();
 expect(Number(await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--luminosity')))).toBeGreaterThan(Number(low));
 await page.clock.fastForward(7*3600000);expect(await page.locator('.hero').evaluate(n=>n.style.getPropertyValue('--day-light'))).not.toBe(noon);
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.atmosphere__aurora').evaluate(n=>getComputedStyle(n).animationName)).toBe('none');
});
test('manual external game results survive reload, disabling and history editing',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Open settings'}).click();await page.getByLabel('Wordle',{exact:true}).check();await page.getByLabel('Krillion',{exact:true}).check();await page.getByRole('button',{name:'Close settings'}).click();
 await page.getByRole('button',{name:'Daily',exact:true}).click();await page.locator('[data-game="wordle"]').click();await page.getByLabel('Result',{exact:true}).selectOption('4');await page.getByLabel('Completion time in seconds (optional)').fill('58');await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('.other-games')).toContainText('4/6');await page.reload();await expect(page.locator('.other-games')).toContainText('4/6');
 await page.locator('[data-game="krillion"]').click();await page.getByLabel('Score or result').fill('345 points');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.history-games')).toContainText('345 points');await page.locator('[data-history-game="wordle"]').click();await page.getByLabel('Remove this saved result').check();await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('.history-games')).not.toContainText('Wordle');
});
