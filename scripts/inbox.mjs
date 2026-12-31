import { deliveryConfig, deliverPending, openInbox } from "../lib/inbox.mjs";
const [command,reference]=process.argv.slice(2);
if(command==="deliver"){
  if(process.env.OSN_CORPORATE_PUBLIC!=="1")throw new Error("External delivery is disabled in preview.");
  const config=deliveryConfig();
  if(!config)throw new Error("Configure the SES sender and shared inbox or HTTPS notification adapter.");
  console.log("Delivered notifications:",await deliverPending(config));
}else if(command==="list"||command==="show"||command==="metrics"||command==="purge"){
  const db=openInbox();
  try{
    if(command==="list")console.table(db.prepare("SELECT enquiries.reference,interest,source,delivery,attempts,provider_receipt,datetime(created_at/1000,'unixepoch') AS received FROM enquiries LEFT JOIN notification_receipts USING(reference) ORDER BY created_at DESC LIMIT 100").all());
    if(command==="metrics")console.table(db.prepare("SELECT day,event,category,count FROM analytics ORDER BY day DESC,event,category LIMIT 300").all());
    if(command==="show"){
      const record=db.prepare("SELECT reference,interest,source,delivery,details FROM enquiries WHERE reference=?").get(reference??"");
      if(!record)process.exitCode=1;
      else console.log(JSON.stringify({...record,details:JSON.parse(record.details)},null,2));
    }
    if(command==="purge"){
      const days=Number(process.env.OSN_ENQUIRY_RETENTION_DAYS);
      if(!Number.isSafeInteger(days)||days<1)throw new Error("Set an approved retention period in OSN_ENQUIRY_RETENTION_DAYS.");
      const cutoff=Date.now()-days*86400000;
      db.exec("BEGIN IMMEDIATE");
      try{
        db.prepare("DELETE FROM notification_receipts WHERE reference IN (SELECT reference FROM enquiries WHERE created_at<?)").run(cutoff);
        const removed=db.prepare("DELETE FROM enquiries WHERE created_at<?").run(cutoff).changes;
        db.exec("COMMIT");
        console.log("Enquiries removed:",removed);
      }catch(error){
        db.exec("ROLLBACK");
        throw error;
      }
    }
  }finally{db.close();}
}else{
  console.log("Usage: npm run inbox -- list | show <reference> | metrics | deliver | purge");
  process.exitCode=1;
}
