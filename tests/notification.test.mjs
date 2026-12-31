import assert from "node:assert/strict";
import test from "node:test";
import {notificationConfig,sesNotification} from "../lib/notification.mjs";

test("SES notification is restricted to the configured shared inbox and reference-only content",()=>{
  const settings={AWS_REGION:"ap-southeast-2",OSN_SES_FROM:"noreply@openskillnepal.com",OSN_SHARED_INBOX:"test@example.test",OSN_SES_CONFIGURATION_SET:"osn-prod-email"};
  const config=notificationConfig(settings);
  assert.equal(config.kind,"ses");
  const message=sesNotification(config,{reference:"OSN-TEST",interest:"consultation",source:"contact",email:"applicant@example.test",phone:"1234567890"});
  assert.deepEqual(message.Destination.ToAddresses,["test@example.test"]);
  assert.equal(message.ConfigurationSetName,"osn-prod-email");
  assert.equal(message.Tags[0].Value,"OSN-TEST");
  assert.ok(!JSON.stringify(message).includes("applicant@example.test"));
  assert.ok(!JSON.stringify(message).includes("1234567890"));
  assert.equal(notificationConfig({...settings,OSN_SHARED_INBOX:"list@example.test,other@example.test"}),null);
  assert.equal(notificationConfig({...settings,OSN_NOTIFICATION_URL:"https://example.test"}),null);
});
