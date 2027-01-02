import { interests } from "../../../lib/content";
import { deliveryConfig, recordEnquiry } from "../../../lib/inbox.mjs";

export const runtime="nodejs";
const names=["name","email","organization","role","phone","industry","interest","preferred","message"] as const;
const limit={name:100,email:254,organization:160,role:120,phone:45,industry:120,interest:80,preferred:25,message:2500};
const sources=new Set(["contact","training","product","education"]);
const preview=process.env.OSN_CORPORATE_PUBLIC!=="1";
const response=(body:object,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});

export async function POST(request:Request){
  const suppliedOrigin=request.headers.get("origin");
  const allowedOrigin=process.env.OSN_CORPORATE_FORM_ORIGIN??new URL(request.url).origin;
  if(!suppliedOrigin||suppliedOrigin!==allowedOrigin)return response({error:"Open the enquiry form on the website and try again."},403);
  if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return response({error:"Unsupported form request."},415);
  if(!preview&&(process.env.OSN_CORPORATE_INTAKE_ENABLED!=="1"||!process.env.OSN_CORPORATE_DB||!deliveryConfig()))return response({error:"Enquiries are temporarily unavailable. Please try again later."},503);

  const reader=request.body?.getReader();
  if(!reader)return response({error:"Complete the enquiry form and try again."},400);
  const decoder=new TextDecoder();
  let size=0,raw="";
  try{
    for(;;){
      const chunk=await reader.read();
      if(chunk.done)break;
      size+=chunk.value.byteLength;
      if(size>16000){await reader.cancel();return response({error:"Your message is too long."},413);}
      raw+=decoder.decode(chunk.value,{stream:true});
    }
    raw+=decoder.decode();
  }catch{return response({error:"The form request could not be read."},400);}
  let data: Record<string,unknown>;
  try{
    const parsed:unknown=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error();
    data=parsed as Record<string,unknown>;
  }catch{return response({error:"Complete the enquiry form and try again."},400);}

  const key=request.headers.get("idempotency-key")??"";
  if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(key)||data.fax||data.consent!==true)return response({error:"Complete the required fields and privacy acknowledgement."},400);
  const details=Object.fromEntries(names.map(name=>[name,typeof data[name]==="string"?data[name].trim():""])) as Record<typeof names[number],string>;
  const phoneDigits=details.phone.replace(/\D/g,"").length;
  if(!/^\+?[0-9()\s.-]+$/.test(details.phone)||phoneDigits<7||phoneDigits>15){
    return response({error:"Enter a valid phone number with 7 to 15 digits."},422);
  }
  const valid=names.every(name=>details[name].length<=limit[name])
    && details.name.length>=2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)
    && details.organization.length>=2 && details.message.length>=15
    && interests.some(item=>item.id===details.interest)
    && ["email","phone"].includes(details.preferred);
  if(!valid)return response({error:"Review the required fields, email, contact preference and message length."},422);

  try{
    const source=typeof data.source==="string"&&sources.has(data.source)?data.source:"contact";
    const result=recordEnquiry(key,details,source,preview);
    if(result.conflict)return response({error:"The submission changed. Please submit it again."},409);
    if(result.limited)return Response.json({error:"Too many enquiries were received. Please try again later."},{status:429,headers:{"Retry-After":"3600","Cache-Control":"no-store"}});
    return response({reference:result.reference},201);
  }catch{
    return response({error:"We could not store your enquiry. Your details are still in the form. Please try again."},503);
  }
}
