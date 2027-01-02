import { NextResponse } from "next/server";
import { adminConfig, flowCookie, makeProof, setPrivateCookie } from "../../../../lib/enquiry-admin";
import { staffLoginPrompt } from "../../../../lib/staff-sign-in.mjs";
import { schoolSignInConfig, usesSchoolSignIn } from "../../../../lib/school-sign-in";

export async function GET(){
  if (usesSchoolSignIn()) {
    const config = schoolSignInConfig();
    if (!config) return new NextResponse(null, { status:503, headers:{ "Cache-Control":"no-store" } });
    const proof = makeProof();
    const target = new URL("/api/auth/corporate/authorize", config.school);
    target.search = new URLSearchParams({ state:proof.state, challenge:proof.challenge }).toString();
    const response = NextResponse.redirect(target);
    response.headers.set("Cache-Control","no-store");
    response.headers.set("Referrer-Policy","no-referrer");
    setPrivateCookie(response,flowCookie,JSON.stringify(proof),600);
    return response;
  }
  const config=adminConfig();
  if(!config)return new NextResponse("Corporate dashboard sign-in is unavailable.",{status:503,headers:{"Cache-Control":"no-store"}});
  const proof=makeProof();
  const authorize=new URL("/oauth2/authorize",config.domain);
  authorize.search=new URLSearchParams({response_type:"code",client_id:config.clientId,redirect_uri:config.callback,scope:"openid email",...staffLoginPrompt(process.env.OSN_ADMIN_STAFF_SSO==="1"),state:proof.state,nonce:proof.nonce,code_challenge:proof.challenge,code_challenge_method:"S256"}).toString();
  const response=NextResponse.redirect(authorize);
  response.headers.set("Cache-Control","no-store");
  setPrivateCookie(response,flowCookie,JSON.stringify(proof),600);
  return response;
}
