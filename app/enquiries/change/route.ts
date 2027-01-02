import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { currentManager, sessionCookie, setPrivateCookie } from "../../../lib/enquiry-admin";
import { leadStates, updateLead } from "../../../lib/lead-workflow.mjs";

import { revokeSchoolSession } from "../../../lib/school-sign-in";

export async function POST(request:Request){
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
  const auth=await currentManager();
  if(!auth||request.headers.get("origin")!==auth.config.origin.origin)return new NextResponse(null,{status:403,headers});
  if(!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))return new NextResponse(null,{status:415,headers});
  const reader=request.body?.getReader();
  if(!reader)return new NextResponse(null,{status:400,headers});
  const decoder=new TextDecoder();
  let body="",bytes=0;
  for(;;){
    const part=await reader.read();
    if(part.done)break;
    bytes+=part.value.byteLength;
    if(bytes>2048){await reader.cancel();return new NextResponse(null,{status:413,headers});}
    body+=decoder.decode(part.value,{stream:true});
  }
  const fields=new URLSearchParams(body+decoder.decode());
  if(fields.get("action")==="sign-out"){
    const token=(await cookies()).get(sessionCookie)?.value;
    if(token)await revokeSchoolSession(token);
    const response=NextResponse.redirect(new URL("/enquiries",auth.config.origin),{status:303,headers});
    setPrivateCookie(response,sessionCookie,"",0);
    return response;
  }
  const reference=fields.get("reference")??"";
  const rawVersion=fields.get("version")??"";
  const version=Number(rawVersion);
  const state=fields.get("status")??"";
  const assignee=fields.get("assignee")??"";
  if(!/^OSN-[A-F0-9-]{12}$/.test(reference)||!/^\d+$/.test(rawVersion)||!Number.isSafeInteger(version)||!leadStates.includes(state)||(assignee&&!auth.config.assignees.has(assignee)))return new NextResponse(null,{status:422,headers});
  const result=updateLead(reference,version,state,assignee||null,auth.manager.email);
  return NextResponse.redirect(new URL("/enquiries?reference="+reference+(result?"&saved=1":"&stale=1"),auth.config.origin),{status:303,headers});
}
