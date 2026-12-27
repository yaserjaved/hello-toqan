import {chromium} from 'playwright'; 
const b=await chromium.launch();const p=await b.newPage({reducedMotion:'reduce'});const bad=[];p.on('console',m=>m.type()=='error'&&bad.push(m.text()));p.on('response',r=>r.status()>399&&bad.push(r.url()));
await p.goto('https://yaserjaved.cv/hello-toqan/');for(let y=0;y<11000;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(80)}
console.log(await p.evaluate(()=>({hidden:[...document.querySelectorAll('.strips details,.cv,.treats')].filter(e=>!e.classList.contains('in')).length,running:document.getAnimations().filter(a=>a.playState=='running').length})));
await p.locator('.card').first().press('Enter');await p.click('#l1');await p.waitForTimeout(1500);await p.click('.tries button');await p.waitForTimeout(900);console.log((await p.textContent('#m-in')).includes('result'),await p.locator('.card').first().getAttribute('aria-expanded'),bad);await b.close();
