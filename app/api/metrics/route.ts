import { countEvent,openInbox } from "../../../lib/inbox.mjs";
const allowed=new Set(["consultation","school"]);
export async function POST(request:Request){
  const origin=process.env.OSN_CORPORATE_FORM_ORIGIN??new URL(request.url).origin;
  if(request.headers.get("origin")!==origin)return new Response(null,{status:403});
  if(process.env.OSN_CORPORATE_PUBLIC==="1"&&!process.env.OSN_CORPORATE_DB)return new Response(null,{status:503});
  const reader=request.body?.getReader();
  if(!reader)return new Response(null,{status:400});
  const decoder=new TextDecoder();
  let raw="",bytes=0;
  try{
    for(;;){
      const part=await reader.read();
      if(part.done)break;
      bytes+=part.value.byteLength;
      if(bytes>256){await reader.cancel();return new Response(null,{status:413});}
      raw+=decoder.decode(part.value,{stream:true});
    }
    raw+=decoder.decode();
    const {category}=JSON.parse(raw);
    if(!allowed.has(category))return new Response(null,{status:400});
    const db=openInbox();
    try{countEvent(db,"outbound_click",category);}finally{db.close();}
    return new Response(null,{status:204});
  }catch{return new Response(null,{status:400});}
}
