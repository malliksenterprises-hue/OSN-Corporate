import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';

const origin='http://127.0.0.1:3075';
const production='https://openskillnepal.com';
const targetPort=3074;
const output=resolve(process.argv[2]);
const proxy=createServer((incoming,outgoing)=>{
 const path=incoming.url.replace(/^\/corporate-assets(\/_next\/static\/)/,'$1');
 const upstream=request({hostname:'127.0.0.1',port:targetPort,method:incoming.method,path,headers:incoming.headers},reply=>{
  outgoing.writeHead(reply.statusCode,reply.headers);reply.pipe(outgoing);
 });
 upstream.on('error',()=>{outgoing.writeHead(502);outgoing.end();});
 incoming.pipe(upstream);
});
await new Promise(resolve=>proxy.listen(3075,'127.0.0.1',resolve));
let browser;
try {
 await mkdir(output,{recursive:true});
 browser=await chromium.launch({headless:true,args:['--no-proxy-server']});
 const desktop=await browser.newPage({viewport:{width:1440,height:1040}});
 const sitemap=await desktop.request.get(origin+'/sitemap.xml');
 assert.equal(sitemap.status(),200);
 const paths=[...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(item=>new URL(item[1]).pathname);
 assert.ok(paths.includes('/')&&paths.includes('/contact')&&paths.includes('/products/customer-assistant'));
 assert.ok(paths.every(path=>!path.startsWith('/enquiries')));
 const titles=new Set();
 for(const path of paths) {
  const response=await desktop.goto(origin+path,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200,path);
  const title=await desktop.title();
  assert.ok(title.length>10&&!titles.has(title),title);
  titles.add(title);
  const canonical=await desktop.locator('link[rel=canonical]').getAttribute('href');
  assert.equal(new URL(canonical).href,production+path);
  assert.ok((await desktop.locator('meta[name=description]').getAttribute('content')).length>=55,path);
  assert.equal(await desktop.locator('h1').count(),1,path);
  assert.equal(new URL(await desktop.locator('meta[property="og:url"]').getAttribute('content')).href,new URL(canonical).href);
 }
 const robots=await desktop.request.get(origin+'/robots.txt');
 assert.match(await robots.text(),/Sitemap: https:\/\/openskillnepal\.com\/sitemap\.xml/);
 const auth=await desktop.request.get(origin+'/enquiries');
 assert.match(auth.headers()['x-robots-tag']??'',/noindex/);
 assert.match(auth.headers()['cache-control']??'',/no-store/);
 const card=await desktop.request.get(origin+'/opengraph-image');
 assert.equal(card.headers()['content-type'],'image/png');
 await desktop.goto(origin+'/',{waitUntil:'load'});
 assert.ok(await desktop.locator('.hero-art img').evaluate(img=>img.complete&&img.naturalWidth>0));
 await desktop.screenshot({path:resolve(output,'corporate-home-desktop.png'),fullPage:true});
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 for(const path of ['/', '/solutions','/ai-training','/products','/contact']) {
  await mobile.goto(origin+path,{waitUntil:'domcontentloaded'});
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path);
 }
 await mobile.goto(origin+'/',{waitUntil:'load'});
 await mobile.screenshot({path:resolve(output,'corporate-home-mobile.png'),fullPage:true});
 await mobile.getByRole('link',{name:'Discuss your project',exact:true}).filter({visible:true}).first().click();
 await mobile.getByRole('form',{name:'Corporate enquiry'}).waitFor();
 assert.equal(await mobile.locator('input[name=phone]').getAttribute('required'),'');
 console.log('Verified '+paths.length+' canonical pages, unique titles, descriptions, headings, search controls, share image, mobile reflow and the enquiry entry point.');
}finally{await browser?.close();proxy.close();}
