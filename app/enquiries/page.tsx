import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "../../components/site";
import { corporateSignInConfigured, currentManager } from "../../lib/enquiry-admin";
import { leadStates, readLead, readLeadList } from "../../lib/lead-workflow.mjs";
import { interests } from "../../lib/content";
import { StaffPlatformSwitcher } from "../../components/staff-platform-switcher";

export const metadata:Metadata={title:"Corporate enquiries",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
const labels:Record<string,string>={new:"New",in_review:"In review",qualified:"Qualified",closed:"Closed"};
const asString=(value:unknown)=>typeof value==="string"?value:"";
const titleOf=(value:unknown)=>interests.find(item=>item.id===value)?.label??"Other";

export default async function Enquiries({searchParams}:{searchParams:Promise<{reference?:string;stale?:string;saved?:string;page?:string}>}){
  const auth=await currentManager();
  const heading=<Heading label="Corporate operations" title="Corporate leads dashboard" description="Review corporate enquiries, track their status and assign follow-up."/>;
  if(!auth)return <div className="lead-workspace">{heading}<div className="shell section">{corporateSignInConfigured()?<a className="button" href="/enquiries/auth/start">Sign in to corporate enquiries</a>:<p>Corporate dashboard sign-in is unavailable.</p>}<p><Link href="/">Back to the corporate website</Link></p></div></div>;
  const query=await searchParams;
  const reference=typeof query.reference==="string"&&/^OSN-[A-F0-9-]{12}$/.test(query.reference)?query.reference:null;
  const lead=reference?readLead(reference):null;
  const details=lead?JSON.parse(asString(lead.details)):null;
  const pageValue=Number(query.page);
  const page=Number.isSafeInteger(pageValue)&&pageValue>0&&pageValue<=100000?pageValue:1;
  const rows=readLeadList(page);
  return <div className="lead-workspace"><header className="shell actions lead-nav"><Link href="/enquiries">Corporate leads</Link><Link href="/">View corporate website</Link><StaffPlatformSwitcher/></header>{heading}<section className="shell section split">
    <div className="stack"><h2>Recent enquiries</h2><form action="/enquiries/change" method="post"><button className="button secondary" name="action" value="sign-out">Sign out</button></form>
      {rows.length===0&&<p>No enquiries to review yet.</p>}
      {rows.slice(0,50).map(row=><Link className="card" key={asString(row.reference)} href={"/enquiries?page="+page+"&reference="+asString(row.reference)}><strong>{asString(row.reference)} · {titleOf(row.interest)}</strong><span>{labels[asString(row.status)]} · {asString(row.assignee)||"Unassigned"}</span></Link>)}
      {(page>1||rows.length>50)&&<nav aria-label="Enquiry pages" className="actions">
        {page>1&&<Link href={"/enquiries?page="+(page-1)}>Previous page</Link>}
        {rows.length>50&&<Link href={"/enquiries?page="+(page+1)}>Next page</Link>}
      </nav>}</div>
    <section className="card" aria-labelledby="lead-details"><h2 id="lead-details">{lead?asString(lead.reference):"Enquiry details"}</h2>
      {query.stale==="1"&&<p role="alert">This enquiry changed. Review the current details before saving.</p>}
      {query.saved==="1"&&<p role="status">Enquiry updated.</p>}
      {lead&&details?<><dl>{[["Name",details.name],["Organization",details.organization],["Email",details.email],["Phone",details.phone],["Message",details.message]].map(([label,value])=><div key={label}><dt><strong>{label}</strong></dt><dd>{value}</dd></div>)}</dl>
        <form className="enquiry stack" method="post" action="/enquiries/change">
          <input type="hidden" name="reference" value={asString(lead.reference)}/><input type="hidden" name="version" value={Number(lead.version)}/>
          <label>Status <select name="status" defaultValue={asString(lead.status)}>{leadStates.map(state=><option key={state} value={state}>{labels[state]}</option>)}</select></label>
          <label>Assigned to <select name="assignee" defaultValue={asString(lead.assignee)}><option value="">Unassigned</option>{[...auth.config.assignees].map(email=><option key={email}>{email}</option>)}</select></label>
          <button className="button">Save enquiry</button>
        </form></>:<p>{reference?"This enquiry could not be found.":"Choose an enquiry to review it."}</p>}
    </section>
  </section></div>;
}
