import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { randomUUID } from "node:crypto";

const origin=process.env.OSN_PREVIEW_URL??"http://127.0.0.1:3071";
const pages=["/","/solutions","/ai-training","/ai-training/teachers","/ai-training/organizations","/education","/products","/products/customer-assistant","/products/office-assistant","/products/business-intelligence","/about","/contact","/privacy-policy","/terms"];
const browser=await chromium.launch({headless:true,args:["--no-proxy-server"]});
try{
  const desktop=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await desktop.newPage();
  page.setDefaultNavigationTimeout(90000);
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  for(const path of pages){
    const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.equal(response.status(),200,path);
    assert.match(response.headers()["x-robots-tag"],/noindex/);
    assert.equal(await page.locator("h1").count(),1,path);
    assert.equal(await page.getByRole("main").count(),1,path);
    const canonical=new URL(await page.locator('link[rel="canonical"]').getAttribute("href")); assert.equal(canonical.origin,"https://openskillnepal.com"); assert.equal(canonical.pathname,path);
  }
  await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Skip to main content");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"main");
  const school=page.getByRole("link",{name:"School platform"});
  assert.equal(await school.getAttribute("href"),"https://school.openskillnepal.com/");
  if(process.env.OSN_PREVIEW_SCREENSHOT)await page.screenshot({path:process.env.OSN_PREVIEW_SCREENSHOT});

  console.log("Desktop pages, metadata and keyboard skip link passed.");
  const mobile=await browser.newContext({viewport:{width:320,height:720},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const small=await mobile.newPage();
  small.setDefaultNavigationTimeout(90000);
  for(const path of pages){
    await small.goto(origin+path,{waitUntil:"domcontentloaded"});
    assert.ok(await small.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),path+" overflows");
  }
  await small.goto(origin+"/",{waitUntil:"domcontentloaded"});
  await small.getByText("Menu",{exact:true}).click();
  assert.ok(await small.getByRole("navigation",{name:"Mobile",exact:true}).isVisible());
  await small.keyboard.press("Escape");
  assert.ok(!(await small.getByRole("navigation",{name:"Mobile",exact:true}).isVisible()));
  await small.getByText("Menu",{exact:true}).click();
  await small.getByRole("navigation",{name:"Mobile",exact:true}).getByRole("link",{name:"AI Training"}).click();
  await small.waitForURL(origin+"/ai-training");
  assert.ok(!(await small.getByRole("navigation",{name:"Mobile",exact:true}).isVisible()));

  console.log("320px reflow and mobile menu passed.");
  const batch=randomUUID().slice(0,8);
  const paths=[
    ["/contact?interest=consultation",null,"consultation"],
    ["/ai-training/teachers","Request a training proposal","teachers"],
    ["/products/customer-assistant","Enquire about Customer Assistant","customer-assistant"],
    ["/products/office-assistant","Enquire about Office Assistant","office-assistant"],
    ["/products/business-intelligence","Enquire about Business Intelligence Assistant","business-intelligence"],
  ];
  for(const [path,label,interest] of paths){
    await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    if(label)await page.getByRole("link",{name:label,exact:true}).click();
    await page.getByLabel("Service or product").waitFor();
    assert.equal(await page.getByLabel("Service or product").inputValue(),interest);
    await page.getByLabel("Full name").fill("Preview Tester");
    await page.getByLabel("Work email").fill(batch+"."+interest+"@example.test");
    await page.getByLabel("Organization",{exact:true}).fill("Example Organization");
    const phone=page.getByLabel("Phone number");
    assert.equal(await phone.getAttribute("required"),"");
    await phone.fill("+977 9800000000");
    await page.getByLabel("What would you like to discuss?").fill("A synthetic corporate preview enquiry for QA.");
    await page.getByRole("checkbox").check();
    await page.getByRole("button",{name:"Send enquiry"}).click();
    await page.getByRole("heading",{name:"Enquiry received"}).waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.id),"receipt-heading");
    assert.match(await page.getByRole("region",{name:"Enquiry received"}).innerText(),/OSN-[A-F0-9-]+/);
  }
  for(const path of ["/apply","/application-status","/programmes","/privacy","/osn-training-urlabari","/osn-training-urlabari/application-status","/osn-training-urlabari/notices/sample.png"]){
    const response=await page.request.get(origin+path);
    assert.equal(response.status(),503,path);
    assert.equal(response.headers()["cache-control"],"no-store",path);
  }
  assert.equal((await page.request.get(origin+"/products/does-not-exist")).status(),404);
  assert.equal((await page.request.get(origin+"/api/enquiries")).status(),405);
  assert.equal((await page.request.post(origin+"/api/enquiries",{headers:{origin:"https://example.test"},data:{}})).status(),403);
  assert.equal((await page.request.post(origin+"/api/enquiries",{headers:{origin,"Idempotency-Key":randomUUID()},data:{consent:false}})).status(),400);
  const phoneCases={name:"Preview Tester",email:"phone-check@example.test",organization:"Example Organization",interest:"training",preferred:"email",message:"A synthetic enquiry to verify phone validation.",consent:true};
  for(const phone of ["","---()---","+977 98"]){
    const response=await page.request.post(origin+"/api/enquiries",{headers:{origin,"Idempotency-Key":randomUUID()},data:{...phoneCases,phone}});
    assert.equal(response.status(),422);
    assert.match((await response.json()).error,/valid phone number/);
  }
  await small.goto(origin+"/contact?interest=training",{waitUntil:"domcontentloaded"});
  const footerBrand=await small.locator(".footer-brand .brand").boundingBox();
  const logoTile=await small.locator(".footer-brand .brand-mark").boundingBox();
  assert.ok(Math.abs(footerBrand.x+footerBrand.width/2-160)<2);
  assert.ok(Math.abs(logoTile.x+logoTile.width/2-160)<2);
  for(const path of ["/editorial/kathmandu-team.webp","/editorial/workshop-studio.webp"]){
    const asset=await page.request.get(origin+path);
    assert.equal(asset.status(),200);
    assert.match(asset.headers()["content-type"],/image\/webp/);
  }
  assert.match(await (await page.request.get(origin+"/robots.txt")).text(),/Disallow: \//);
  assert.match(await (await page.request.get(origin+"/sitemap.xml")).text(),/products\/office-assistant/);
  assert.equal((await page.request.get(origin+"/opengraph-image")).status(),200);
  assert.deepEqual(errors,[]);
  console.log("Passed 14 pages at desktop and 320px, keyboard and mobile navigation, 5 enquiry journeys, reserved-route coverage, noindex and metadata checks.");
}finally{
  await browser.close();
}
