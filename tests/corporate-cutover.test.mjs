import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {candidateForCorporateCutover} from "../operations/corporate-edge.mjs";

test("corporate cutover preserves legacy paths and isolates corporate assets, auth and forms",async()=>{
  const fixture=new URL("./fixtures/routing/distribution-config.json",import.meta.url);
  const baseline=JSON.parse(await readFile(fixture,"utf8")).DistributionConfig;
  baseline.CacheBehaviors={Quantity:1,Items:[{PathPattern:"/_next/static/*",TargetOriginId:"lambda-origin"}]};
  const before=structuredClone(baseline);
  const origin={Id:"osn-corporate-production",DomainName:"corporate.internal",VpcOriginConfig:{VpcOriginId:"vo-fixture"}};
  const candidate=candidateForCorporateCutover(baseline,origin,"arn:aws:cloudfront::123456789012:function/osn-corporate-production-viewer");
  function match(uri){
    return candidate.CacheBehaviors.Items.find(({PathPattern:p})=>p.endsWith("*")?uri.startsWith(p.slice(0,-1)):p===uri)??candidate.DefaultCacheBehavior;
  }
  for(const path of ["/apply","/application-status","/programmes","/programmes/example","/osn-training-urlabari/application-status","/privacy","/_next/static/example.js","/api/applications/status"]){
    assert.equal(match(path).TargetOriginId,"lambda-origin",path);
  }
  for(const path of ["/","/contact","/enquiries/auth/callback","/corporate-assets/_next/static/example.js"]){
    assert.equal(match(path).TargetOriginId,origin.Id,path);
  }
  for(const path of ["/api/enquiries","/enquiries/change"])assert.ok(match(path).AllowedMethods.Items.includes("POST"));
  assert.deepEqual(baseline,before);
  assert.throws(()=>candidateForCorporateCutover(candidate,origin,"arn:aws:cloudfront::123456789012:function/osn-corporate-production-viewer"));
});

test("only corporate www requests canonicalize and keep OAuth query data intact",async()=>{
  const source=await readFile(new URL("../operations/corporate-viewer-request.js",import.meta.url),"utf8");
  const handler=runInNewContext(source+"\nhandler");
  const request={uri:"/enquiries/auth/callback",headers:{host:{value:"openskillnepal.com"}},querystring:{state:{value:"a+b"},code:{value:"example"}}};
  assert.equal(handler({request}),request);
  request.headers.host.value="www.openskillnepal.com";
  const result=handler({request});
  assert.equal(result.statusCode,308);
  assert.equal(new URL(result.headers.location.value).searchParams.get("state"),"a+b");
});
