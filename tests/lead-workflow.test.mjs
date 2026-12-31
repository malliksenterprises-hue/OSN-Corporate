import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { openInbox,recordEnquiry } from "../lib/inbox.mjs";
import { readLead,readLeadList,updateLead } from "../lib/lead-workflow.mjs";

test("lead ownership is audited, concurrent updates are rejected, and preview leads remain hidden",async()=>{
  const folder=await mkdtemp(join(tmpdir(),"osn-leads-"));
  process.env.OSN_CORPORATE_DB=join(folder,"test.sqlite");
  try{
    const enquiry={interest:"consultation",email:"synthetic@example.test"};
    const {reference}=recordEnquiry(randomUUID(),enquiry,"contact",false);
    const preview=recordEnquiry(randomUUID(),enquiry,"contact",true);
    assert.equal(readLead(preview.reference),undefined);
    assert.deepEqual(readLeadList().map(item=>item.reference),[reference]);
    assert.equal(readLead(reference).version,0);
    assert.equal(updateLead(reference,0,"in_review","assignee@example.test","owner@example.test"),true);
    assert.equal(updateLead(reference,0,"closed",null,"other@example.test"),false);
    assert.equal(readLead(reference).status,"in_review");
    const db=openInbox();
    try{
      assert.equal(db.prepare("SELECT actor FROM lead_review_events WHERE reference=?").get(reference).actor,"owner@example.test");
      db.prepare("DELETE FROM enquiries WHERE reference=?").run(reference);
      assert.equal(db.prepare("SELECT actor FROM lead_review_events WHERE reference=?").get(reference),undefined);
    }finally{db.close();}
  }finally{
    delete process.env.OSN_CORPORATE_DB;
    await rm(folder,{recursive:true,force:true});
  }
});
