// The picture people see when the link is shared (1200x630)
import http from 'http'; import fs from 'fs'; import path from 'path';
import {chromium} from 'playwright'; const root=path.resolve(import.meta.dirname,'../site');
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});
await p.addStyleTag({content:'#nav,.hero-text .cut,.sky span{display:none!important}.hero{min-height:630px!important;height:630px;overflow:hidden}.hero-text{padding:34px 40px 0!important;gap:12px!important}.hero-text h1{font-size:86px!important}.hero-text p{font-size:27px!important;max-width:900px!important;line-height:1.35!important}.hero .town{height:236px!important;--k:.34px!important}.sharer{width:112px;height:112px;border-radius:50%;border:5px solid #fff;box-shadow:0 3px 12px #0003}.sky{top:236px!important;bottom:auto!important}'});
await p.evaluate(()=>{const t=document.querySelector('.hero-text'),i=new Image();i.src='img/yaser.webp';i.className='sharer';t.prepend(i);t.querySelector('p').textContent='I’d love to be your Developer Advocate. I tested your first five minutes and built an MCP server that knows my CV.';});
await p.waitForTimeout(3600);await p.screenshot({path:root+'/img/share-2.jpg',type:'jpeg',quality:86});await b.close();srv.close();
