import { createHash, randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { notificationConfig, notificationSender } from "./notification.mjs";

export function openInbox() {
  const filename=resolve(process.env.OSN_CORPORATE_DB || ".private/enquiries.sqlite");
  mkdirSync(dirname(filename),{recursive:true,mode:0o700});
  const db=new DatabaseSync(filename);
  db.exec(`
    PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS enquiries (
      reference TEXT PRIMARY KEY, request_key TEXT UNIQUE NOT NULL, email_key TEXT NOT NULL,
      created_at INTEGER NOT NULL, interest TEXT NOT NULL, source TEXT NOT NULL, details TEXT NOT NULL,
      delivery TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, retry_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS enquiries_recent ON enquiries(created_at,email_key);
    CREATE TABLE IF NOT EXISTS notification_receipts (
      reference TEXT PRIMARY KEY, provider_receipt TEXT NOT NULL, recorded_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS analytics (
      day TEXT NOT NULL, event TEXT NOT NULL, category TEXT NOT NULL, count INTEGER NOT NULL,
      PRIMARY KEY (day,event,category)
    );
  `);
  return db;
}

export function countEvent(db,event,category) {
  const day=new Date().toISOString().slice(0,10);
  db.prepare("INSERT INTO analytics VALUES (?,?,?,1) ON CONFLICT(day,event,category) DO UPDATE SET count=count+1").run(day,event,category);
}

export function recordEnquiry(key,details,source,preview) {
  const db=openInbox();
  const data=JSON.stringify(details);
  const emailKey=createHash("sha256").update(details.email.toLowerCase()).digest("hex");
  const now=Date.now();
  try {
    db.exec("BEGIN IMMEDIATE");
    const existing=db.prepare("SELECT reference,details,source FROM enquiries WHERE request_key=?").get(key);
    if(existing){
      db.exec("COMMIT");
      return existing.details===data && existing.source===source ? {reference:existing.reference} : {conflict:true};
    }
    const perAddress=db.prepare("SELECT COUNT(*) AS total FROM enquiries WHERE created_at>? AND email_key=?").get(now-3600000,emailKey);
    const overall=db.prepare("SELECT COUNT(*) AS total FROM enquiries WHERE created_at>?").get(now-3600000);
    if(Number(perAddress.total)>=5 || Number(overall.total)>=100){
      db.exec("ROLLBACK");
      return {limited:true};
    }
    const reference="OSN-"+randomUUID().slice(0,12).toUpperCase();
    db.prepare("INSERT INTO enquiries(reference,request_key,email_key,created_at,interest,source,details,delivery) VALUES(?,?,?,?,?,?,?,?)")
      .run(reference,key,emailKey,now,details.interest,source,data,preview?"preview":"pending");
    countEvent(db,"enquiry_stored",details.interest);
    db.exec("COMMIT");
    return {reference};
  } catch(error) {
    if(db.isTransaction)db.exec("ROLLBACK");
    throw error;
  } finally {
    db.close();
  }
}

export const deliveryConfig=notificationConfig;

export async function deliverPending(config,limit=10) {
  const send=await notificationSender(config);
  const db=openInbox();
  let delivered=0;
  try {
    for(let i=0;i<limit;i++){
      const now=Date.now();
      const item=db.prepare(`UPDATE enquiries SET delivery='leased',attempts=attempts+1,retry_at=?
        WHERE reference=(SELECT reference FROM enquiries WHERE delivery IN ('pending','leased') AND retry_at<=? ORDER BY created_at LIMIT 1)
        RETURNING reference,interest,source,attempts`).get(now+60000,now);
      if(!item)break;
      let receipt;
      try{
        receipt=await send(item);
      }catch{
        // Retry the notification while keeping one authoritative enquiry.
      }
      if(receipt){
        db.exec("BEGIN IMMEDIATE");
        try{
          const result=db.prepare("UPDATE enquiries SET delivery='sent',retry_at=0 WHERE reference=? AND attempts=?").run(item.reference,item.attempts);
          if(result.changes){
            db.prepare("INSERT OR REPLACE INTO notification_receipts VALUES (?,?,?)").run(item.reference,receipt,Date.now());
            delivered++;
          }
          db.exec("COMMIT");
        }catch(error){
          db.exec("ROLLBACK");
          throw error;
        }
      }else{
        db.prepare("UPDATE enquiries SET delivery='pending',retry_at=? WHERE reference=? AND attempts=?")
          .run(Date.now()+Math.min(3600000,30000*2**Math.min(7,Number(item.attempts)-1)),item.reference,item.attempts);
      }
    }
  }finally{
    db.close();
  }
  return delivered;
}
