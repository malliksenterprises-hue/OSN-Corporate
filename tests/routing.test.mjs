import assert from "node:assert/strict";
import { readFile,stat } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { classifyLegacy, municipalityNotice } from "../lib/legacy-routing.mjs";

const local=new URL("../operations/routing-baseline/",import.meta.url);
const saved=(await stat(new URL("distribution-config.json",local)).catch(()=>null))?local:new URL("./fixtures/routing/",import.meta.url);
const [config,source]=await Promise.all([
  readFile(new URL("distribution-config.json",saved),"utf8").then(value=>JSON.parse(value.replace(/^\uFEFF/,""))),
  readFile(new URL("viewer-request-live.js",saved),"utf8"),
]);
const run=runInNewContext(source+"\nhandler");
const viewer=(uri,host="openskillnepal.com",querystring={})=>({uri,headers:{host:{value:host}},querystring});

test("recorded production routing protects the municipality namespace before going to an origin",()=>{
  for(const path of ["/osn-training-urlabari","/osn-training-urlabari/","/osn-training-urlabari/application-status","/osn-training-urlabari/notices/sample.png","/osn-training-urlabari/api/applications/status"]){
    const result=run({request:viewer(path,"www.openskillnepal.com")});
    assert.equal(result.statusCode,503);
    assert.equal(result.body,municipalityNotice);
    assert.equal(result.headers["cache-control"].value,"no-store");
    assert.equal(classifyLegacy(path),"paused");
  }
});

test("corporate preview keeps generic public and application API routes reserved",()=>{
  for(const path of ["/apply","/apply/","/application-status","/programmes","/programmes/sample","/privacy","/api/applications","/api/applications/status"]){
    assert.equal(classifyLegacy(path),"legacy");
    assert.equal(run({request:viewer(path)}).uri,path);
  }
  for(const path of ["/products/customer-assistant","/education","/privacy-policy","/api/enquiries","/osn-training-urlabari-other"]){
    assert.equal(classifyLegacy(path),"corporate");
  }
});

test("rollback rehearsal restores the captured apex and www behavior with the original origin",()=>{
  let active=(request)=>({origin:classifyLegacy(request.uri),uri:request.uri});
  assert.equal(active(viewer("/")).origin,"corporate");
  active=(request)=>run({request});
  const home=active(viewer("/","openskillnepal.com",{ref:{value:"homepage"}}));
  assert.equal(home.statusCode,302);
  assert.equal(home.headers.location.value,"https://school.openskillnepal.com/?ref=homepage");
  assert.equal(home.headers["cache-control"].value,"no-store");
  for(const path of ["/apply","/application-status","/programmes"]){
    const canonical=active(viewer(path,"www.openskillnepal.com"));
    assert.equal(canonical.statusCode,301);
    assert.equal(canonical.headers.location.value,"https://openskillnepal.com"+path);
    assert.equal(active(viewer(path)).uri,path);
  }
  const baseline=config.DistributionConfig;
  const origin=baseline.Origins.Items.find(item=>item.Id===baseline.DefaultCacheBehavior.TargetOriginId);
  assert.match(origin.DomainName,/\.lambda-url\.ap-southeast-2\.on\.aws$/);
  assert.equal(baseline.DefaultCacheBehavior.FunctionAssociations.Items[0].EventType,"viewer-request");
});
