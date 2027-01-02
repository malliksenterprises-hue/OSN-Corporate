import test from "node:test";
import assert from "node:assert/strict";
import {staffLoginPrompt} from "../lib/staff-sign-in.mjs";

test("existing corporate sign-in remains explicit until shared staff sessions are enabled",()=>{
  assert.deepEqual(staffLoginPrompt(false),{prompt:"login"});
  assert.deepEqual(staffLoginPrompt(true),{});
});
