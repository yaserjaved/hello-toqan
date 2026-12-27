// Opening locks must never move the page
import {chromium} from 'playwright'; 
const b=await chromium.launch();await Promise.all([[390,844],[320,640],[667,375],[1440,900]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700});await p.goto('https://yaserjaved.cv/hello-toqan/');await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#stage').scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(600);const o=[];
for(let i=0;i<3;i++){const y=await p.evaluate(()=>scrollY),r=await p.locator('#open').boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(3300);o.push([Math.round(r.x),Math.round(r.x+r.width),await p.evaluate(()=>scrollY)-y,await p.textContent('#open')])}console.log(w,JSON.stringify(o));}));await b.close();
