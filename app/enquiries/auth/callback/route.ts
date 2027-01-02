import { NextRequest, NextResponse } from "next/server";
import { adminConfig, flowCookie, sameProof, sessionCookie, setPrivateCookie, verifyManager } from "../../../../lib/enquiry-admin";
import { exchangeSchoolCode, schoolSignInConfig, usesSchoolSignIn } from "../../../../lib/school-sign-in";

export async function GET(request:NextRequest){
  if (usesSchoolSignIn()) {
    const config = schoolSignInConfig();
    const headers = {"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex"};
    const fail = () => {
      const response = new NextResponse("Corporate dashboard access could not be verified.", {status:403,headers});
      setPrivateCookie(response,flowCookie,"",0);
      return response;
    };
    if (!config) return new NextResponse(null,{status:503,headers});
    try {
      const raw = request.cookies.get(flowCookie)?.value;
      const code = request.nextUrl.searchParams.get("code");
      const state = request.nextUrl.searchParams.get("state");
      if (!raw || !code || !state) return fail();
      const proof = JSON.parse(raw);
      if (typeof proof.state !== "string" || typeof proof.verifier !== "string" || !sameProof(proof.state,state)) return fail();
      const grant = await exchangeSchoolCode(config,code,proof.verifier);
      if (!grant) return fail();
      const response = NextResponse.redirect(new URL("/enquiries",config.origin),303);
      for (const [name,value] of Object.entries(headers)) response.headers.set(name,value);
      setPrivateCookie(response,flowCookie,"",0);
      setPrivateCookie(response,sessionCookie,grant.token,grant.maxAge);
      return response;
    } catch { return fail(); }
  }
  const config=adminConfig();
  if(!config)return new NextResponse(null,{status:503,headers:{"Cache-Control":"no-store"}});
  const reject=()=>{const response=new NextResponse("Corporate dashboard access could not be verified.",{status:403,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});setPrivateCookie(response,flowCookie,"",0);return response;};
  try{
    const raw=request.cookies.get(flowCookie)?.value;
    const code=request.nextUrl.searchParams.get("code");
    const state=request.nextUrl.searchParams.get("state");
    if(!raw||!code||!state)return reject();
    const proof=JSON.parse(raw);
    if(typeof proof.state!=="string"||!sameProof(proof.state,state))return reject();
    const result=await fetch(new URL("/oauth2/token",config.domain),{method:"POST",redirect:"error",cache:"no-store",
      signal:AbortSignal.timeout(10000),body:new URLSearchParams({grant_type:"authorization_code",client_id:config.clientId,code,redirect_uri:config.callback,code_verifier:proof.verifier})});
    if(!result.ok)return reject();
    const {id_token:token}=await result.json();
    if(typeof token!=="string")return reject();
    const manager=await verifyManager(config,token);
    if(!manager||manager.nonce!==proof.nonce)return reject();
    const response=NextResponse.redirect(new URL("/enquiries",config.origin),303);
    response.headers.set("Cache-Control","no-store");
    response.headers.set("Referrer-Policy","no-referrer");
    setPrivateCookie(response,flowCookie,"",0);
    setPrivateCookie(response,sessionCookie,token,Math.max(0,Math.min(3600,manager.expiresAt-Math.floor(Date.now()/1000))));
    return response;
  }catch{return reject();}
}
