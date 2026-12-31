import assert from "node:assert/strict";
import { mkdtemp,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { deliverPending,openInbox,recordEnquiry } from "../lib/inbox.mjs";

test("enquiry retry is idempotent and failed notification preserves the queued record",async()=>{
  const dir=await mkdtemp(join(tmpdir(),"osn-corporate-inbox-"));
  const savedFetch=globalThis.fetch;
  const previousDb=process.env.OSN_CORPORATE_DB;
  process.env.OSN_CORPORATE_DB=join(dir,"test.sqlite");
  const testData={interest:"office-assistant",email:"example@example.test",name:"Example Person"};
  try{
    const key=randomUUID();
    const first=recordEnquiry(key,testData,"product",false);
    assert.match(String(first.reference),/^OSN-/);
    assert.deepEqual(recordEnquiry(key,testData,"product",false),first);
    assert.deepEqual(recordEnquiry(key,{...testData,name:"Different"},"product",false),{conflict:true});
    const observed=[];
    globalThis.fetch=async (_url,options)=>{
      observed.push(options);
      return new Response(null,{status:observed.length===1?500:204});
    };
    const options={url:new URL("https://example.test/notify"),token:"test-only"};
    assert.equal(await deliverPending(options),0);
    let db=openInbox();
    try{
      assert.equal(db.prepare("SELECT delivery FROM enquiries").get().delivery,"pending");
      db.prepare("UPDATE enquiries SET retry_at=0").run();
    }finally{db.close();}
    assert.equal(await deliverPending(options),1);
    db=openInbox();
    try{
      assert.equal(db.prepare("SELECT delivery FROM enquiries").get().delivery,"sent");
      assert.equal(db.prepare("SELECT provider_receipt FROM notification_receipts").get().provider_receipt,"accepted");
      assert.equal(db.prepare("SELECT count FROM analytics").get().count,1);
    }finally{db.close();}
    assert.equal(observed[0].headers["Idempotency-Key"],first.reference);
    assert.equal(observed[1].headers["Idempotency-Key"],first.reference);
    assert.ok(!observed[0].body.includes(testData.email));
  }finally{
    globalThis.fetch=savedFetch;
    if(previousDb===undefined)delete process.env.OSN_CORPORATE_DB;
    else process.env.OSN_CORPORATE_DB=previousDb;
    await rm(dir,{recursive:true,force:true});
  }
});
