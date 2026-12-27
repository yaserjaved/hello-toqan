import http from 'http'; import fs from 'fs'; import path from 'path';
import {chromium} from 'playwright'; 
const out=process.argv[2], root=path.resolve(import.meta.dirname,'../site'), url=process.argv[3];
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const base=url||`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch();
await Promise.all((process.argv[4]||'1440x900,390x844,768x1024,320x640').split(',').map(x=>x.split('x').map(Number)).map(async([w,h])=>{
 const p=await b.newPage({viewport:{width:w,height:h}}); p.on('console',m=>m.type()=='error'&&console.log(w,'console',m.text())); p.on('pageerror',e=>console.log(w,'ERR',e.message)); p.on('response',r=>r.status()>=400&&console.log(w,r.status(),r.url()));
 await p.goto(base,{waitUntil:'networkidle'}); await p.waitForTimeout(3600); await p.screenshot({path:`${out}/${w}-hero.png`});
 const over=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,tall:document.documentElement.scrollHeight})); console.log(w,JSON.stringify(over));
 for(const id of ['test','plan','agent','work','cv','me','hello']) {await p.locator('#'+id).scrollIntoViewIfNeeded();await p.waitForTimeout(1100);await p.addStyleTag({content:'.nav{visibility:hidden}'});await p.locator('#'+id).screenshot({path:`${out}/${w}-${id}.png`});}
 await p.locator('#stage').scrollIntoViewIfNeeded(); const y0=await p.evaluate(()=>scrollY); for(let i=0;i<3;i++){if(!i)await p.screenshot({path:`${out}/${w}-lock.png`});{const r=await p.locator("#open").boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2)}if(i==1){await p.waitForTimeout(750);await p.locator('#stage').screenshot({path:`${out}/${w}-canal.png`});}await p.waitForTimeout(3300);} console.log(w,await p.textContent('#open')); console.log(w,'moved while opening',await p.evaluate(()=>scrollY)-y0);
 await p.addStyleTag({content:'.nav{visibility:visible!important}'});await p.screenshot({path:`${out}/${w}-nav.png`});if(await p.locator('.burger').isVisible()){await p.click('.burger');await p.waitForTimeout(600);await p.screenshot({path:`${out}/${w}-menu.png`});await p.keyboard.press('Escape');}await p.addStyleTag({content:'.nav{visibility:hidden!important}'});await p.locator('#test').screenshot({path:`${out}/${w}-test-open.png`});
 for(let i=0;i<3;i++)await p.click('#a-next'); await p.waitForTimeout(1000); await p.locator('#agent').screenshot({path:`${out}/${w}-agent3.png`});
 for(const [t,m] of [['#l1','.offers button:nth-of-type(2)'],['#l1','.m-form .cut'],['#l2','.reqs button:nth-child(4)']]){await p.click(t);await p.click(m);await p.waitForTimeout(900);await p.locator('#agent').screenshot({path:`${out}/${w}-${t.slice(1)}.png`});}
 await p.click('#count'); await p.waitForTimeout(2300); console.log(w,await p.textContent('#count-out')); await p.locator('#work').screenshot({path:`${out}/${w}-work-done.png`});
 await p.click('[data-f=dev]'); await p.waitForTimeout(1800); await p.screenshot({path:`${out}/${w}-chip.png`}); console.log(w,await p.textContent('.marked')); await p.locator('#cv').screenshot({path:`${out}/${w}-cv-mark.png`});
 for(const c of await p.locator('.card').all()) await c.click(); await p.waitForTimeout(1000); await p.locator('#me').screenshot({path:`${out}/${w}-me-back.png`});
 for(let i=1;i<4;i++) await p.locator('.strips summary').nth(i).click(); await p.waitForTimeout(700); await p.locator('#plan').screenshot({path:`${out}/${w}-plan4.png`});
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await p.addStyleTag({content:'.nav{visibility:visible!important}'});await p.click('#sky'); await p.waitForTimeout(2300); await p.screenshot({path:`${out}/${w}-night.png`});
 await p.close();}));
await b.close(); srv.close();
