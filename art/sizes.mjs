// Quick look at every screen size: overflow, sun, menu, then big text
import {chromium} from 'playwright'; 
const out=process.argv[2],b=await chromium.launch(),S=[[320,640],[360,740],[430,932],[600,960],[667,375],[844,390],[834,1112],[1024,768],[1041,800],[1180,820],[1920,1080],[2560,1440],[390,844,2],[1440,900,2]];
const one=async([w,h,big])=>{const n=w+'x'+h+(big?'-big':''),p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(n,m.text()));
 await p.goto('https://yaserjaved.cv/hello-toqan/');await p.waitForTimeout(1500);
 if(big)await p.evaluate(()=>{const e=[...document.querySelectorAll('body *')].map(x=>[x,parseFloat(getComputedStyle(x).fontSize)]);e.forEach(([x,s])=>x.style.fontSize=s*2+'px')});
 await p.waitForTimeout(400);await p.screenshot({path:`${out}/${n}.png`});await p.click('#l1');await p.waitForTimeout(1500);
 console.log(n,JSON.stringify(await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll('main *,footer .night-text *,header *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+2&&!e.closest('.town,.stage,.strips,.treats,.wide,.line')}).slice(0,3).map(e=>e.className||e.tagName),small:[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<43.5||r.width<43.5)}).map(e=>e.textContent.slice(0,18)+Math.round(e.getBoundingClientRect().height))}))));
 if(!big){await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.click('#sky',{timeout:4000}).catch(()=>console.log(n,'SUN BLOCKED'));}
 await p.locator('#agent').screenshot({path:`${out}/${n}-mcp.png`});await p.close();};
for(let i=0;i<S.length;i+=5)await Promise.all(S.slice(i,i+5).map(one));await b.close();
