import { NextResponse } from "next/server";
import { adminConfig, flowCookie, makeProof, setPrivateCookie } from "../../../../lib/enquiry-admin";
import { staffLoginPrompt } from "../../../../lib/staff-sign-in.mjs";
export async function GET(){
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
