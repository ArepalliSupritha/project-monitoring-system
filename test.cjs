const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage();
 p.setDefaultTimeout(3500);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.accept());
 await p.goto(pathToFileURL(__dirname+'/index.html').href);
 const count=async n=>assert.equal(await p.locator('tbody tr').count(),n);
 await count(5);
 await p.selectOption('#filter','2');await count(1);
 await p.selectOption('#filter','');
 await p.click('#create');
 await p.fill('#project','   ');await p.fill('#owner','Test');
 await p.click('form .primary');assert(await p.isVisible('dialog'));
 await p.fill('#project','Demo, <test>');
 await p.fill('#due','2020-01-01');
 for(const name of ['Plan','Build']){
 await p.click('#add');await p.locator('.task input[type=text]').last().fill(name);
 }
 await p.click('form .primary');await count(6);
 await p.click('#clear');await count(1);
 assert.equal(await p.textContent('.tag'),'Overdue');
 await p.click('td button');await p.fill('#due','2099-01-01');
 await p.click('form .primary');
 assert.equal(await p.textContent('.tag'),'Not started');
 for(const [i,status] of ['In progress','Completed'].entries()){
 await p.click('td button');await p.locator('[type=checkbox]').nth(i).check();
 await p.click('form .primary');await p.reload();
 assert.equal(await p.textContent('.tag'),status);
 assert.equal(await p.getAttribute('progress','value'),String((i+1)*50));
 }
 await p.fill('#search','absent');await count(0);
 await p.fill('#search','demo');await count(1);
 const download=p.waitForEvent('download');await p.click('#download');
 assert(require('node:fs').readFileSync(await (await download).path(),'utf8').includes('"Demo, <test>"'));
 await p.setViewportSize({width:375,height:740});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click('td button');await p.click('#remove');await count(0);
 await p.reload();await count(0);assert.deepEqual(errors,[]);
 console.log('PASS: samples, filter, validation, create, update, all statuses, progress, persistence, search, CSV, mobile width, deletion, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
