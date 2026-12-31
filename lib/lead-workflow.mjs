import "server-only";
import {openInbox} from "./inbox.mjs";

export const leadStates=["new","in_review","qualified","closed"];
function leadDb(){
  const db=openInbox();
  db.exec(`
    CREATE TABLE IF NOT EXISTS lead_reviews (
      reference TEXT PRIMARY KEY REFERENCES enquiries(reference) ON DELETE CASCADE,
      status TEXT NOT NULL, assignee TEXT, version INTEGER NOT NULL, updated_by TEXT NOT NULL, updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS lead_review_events (
      reference TEXT NOT NULL REFERENCES enquiries(reference) ON DELETE CASCADE,
      version INTEGER NOT NULL, status TEXT NOT NULL, assignee TEXT, actor TEXT NOT NULL, recorded_at INTEGER NOT NULL,
      PRIMARY KEY(reference,version)
    );
  `);
  return db;
}
export function readLeadList(page=1){
  const db=leadDb();
  try{
    return db.prepare(`SELECT e.reference,e.interest,e.created_at,
      COALESCE(r.status,'new') AS status,r.assignee
      FROM enquiries e LEFT JOIN lead_reviews r USING(reference)
      WHERE e.delivery!='preview' ORDER BY e.created_at DESC,e.reference DESC LIMIT 51 OFFSET ?`).all((page-1)*50);
  }finally{db.close();}
}
export function readLead(reference){
  const db=leadDb();
  try{
    return db.prepare(`SELECT e.reference,e.details,e.interest,COALESCE(r.version,0) AS version,
      COALESCE(r.status,'new') AS status,r.assignee
      FROM enquiries e LEFT JOIN lead_reviews r USING(reference)
      WHERE e.reference=? AND e.delivery!='preview'`).get(reference);
  }finally{db.close();}
}
export function updateLead(reference,version,status,assignee,actor){
  const db=leadDb();
  try{
    db.exec("BEGIN IMMEDIATE");
    const row=db.prepare(`SELECT COALESCE(r.version,0) AS version FROM enquiries e
      LEFT JOIN lead_reviews r USING(reference) WHERE e.reference=? AND e.delivery!='preview'`).get(reference);
    if(!row||row.version!==version){
      db.exec("ROLLBACK");
      return false;
    }
    const now=Date.now();
    db.prepare(`INSERT INTO lead_reviews VALUES (?,?,?,?,?,?)
      ON CONFLICT(reference) DO UPDATE SET status=excluded.status,assignee=excluded.assignee,
      version=excluded.version,updated_by=excluded.updated_by,updated_at=excluded.updated_at`)
      .run(reference,status,assignee,version+1,actor,now);
    db.prepare("INSERT INTO lead_review_events VALUES (?,?,?,?,?,?)").run(reference,version+1,status,assignee,actor,now);
    db.exec("COMMIT");
    return true;
  }catch(error){
    if(db.isTransaction)db.exec("ROLLBACK");
    throw error;
  }finally{db.close();}
}
