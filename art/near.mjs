// The ending game, by tap, mouse and keyboard: node art/near.mjs <out> [url]
import http from 'http'; import fs from 'fs'; import path from 'path';
import {chromium} from 'playwright'; const out=process.argv[2],root=path.resolve(import.meta.dirname,'../site');
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const u=process.argv[3]||`http://127.0.0.1:${srv.address().port}/`,b=await chromium.launch();
await Promise.all([[1920,1080,'mouse'],[1440,900,'mouse'],[1024,768,'key'],[820,1180,'tap'],[430,932,'tap'],[390,844,'tap'],[375,667,'tap'],[320,640,'tap'],[844,390,'tap'],[1280,720,'still']].map(async([w,h,how])=>{
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:how=='tap',reducedMotion:how=='still'?'reduce':'no-preference'}),p=await c.newPage();
 p.on('pageerror',e=>console.log(w,'ERR',e.message)); await p.goto(u,{waitUntil:'networkidle'});
 await p.evaluate(()=>scrollTo({top:1e6,behavior:'instant'})); await p.waitForTimeout(1200);
 const y=await p.evaluate(()=>scrollY), r=await p.locator('#pull').boundingBox(), X=r.x+r.width/2, Y=r.y+r.height/2;
 const f=()=>p.evaluate(()=>parseFloat(document.querySelector('#pull').style.getPropertyValue('--f')));
 const home=()=>p.evaluate(()=>document.querySelector('#near').classList.contains('home'));
 await p.screenshot({path:`${out}/${w}-n0.png`});
 if(how=='mouse'){await p.mouse.move(X,Y);await p.waitForTimeout(2500);}
 const hov=await f(); if(how=='key'||how=='still')await p.locator('#pull').focus();
 const hit=()=>how=='tap'?p.touchscreen.tap(X,Y):how=='mouse'?p.mouse.click(X,Y):p.keyboard.press('Enter');
 let n=0,one,drift;
 while(!await home()&&n<30){await hit();n++; if(n==3){await p.waitForTimeout(700);one=await f();await p.waitForTimeout(2200);drift=await f();await p.screenshot({path:`${out}/${w}-n1.png`});} else await p.waitForTimeout(230);}
 for(let i=0;i<8;i++){await hit();await p.waitForTimeout(220);} // an excited thumb keeps tapping
 const kept=await home(); await p.waitForTimeout(2200); await p.screenshot({path:`${out}/${w}-n2.png`});
 const a=await p.locator('#again').boundingBox(), q=await p.locator('#pull').boundingBox();
 console.log(w,how,'| hover',hov,'| 3 pulls',one,'drifts to',drift,'| pulls',n,'| extra taps ignored',kept,'|',await p.textContent('#near-p'),'| moved',await p.evaluate(()=>scrollY)-y,'| again',a?(a.x>=q.x+q.width?'apart':'OVERLAP'):'missing');
 await p.locator('#again').click(); await p.waitForTimeout(200); if(await home())console.log(w,'RESET FAILED');
}));
await b.close();srv.close();
