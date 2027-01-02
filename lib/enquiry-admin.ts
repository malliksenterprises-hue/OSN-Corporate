import "server-only";
import { schoolSignInConfig, usesSchoolSignIn, verifySchoolManager } from "./school-sign-in";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const sessionCookie="__Host-osn-corporate-admin";
export const flowCookie="__Host-osn-corporate-login";
const identityList=(input:string|undefined)=>new Set((input??"").split(",").map(value=>value.trim().toLowerCase()).filter(Boolean));

export function adminConfig(){
  const origin=URL.parse(process.env.OSN_ADMIN_ORIGIN??"");
  const domain=URL.parse(process.env.OSN_ADMIN_COGNITO_DOMAIN??"");
  const userPoolId=process.env.OSN_ADMIN_COGNITO_POOL;
  const clientId=process.env.OSN_ADMIN_COGNITO_CLIENT;
  const managers=identityList(process.env.OSN_ADMIN_MANAGERS);
  const assignees=identityList(process.env.OSN_ADMIN_ASSIGNEES);
  const sharedSubject=process.env.OSN_ADMIN_STAFF_SSO==="1" ? process.env.OSN_STAFF_SUPER_ADMIN_SUB : undefined;
  if(process.env.OSN_ADMIN_STAFF_SSO==="1"&&!sharedSubject)return null;
  if(!origin||!domain||origin.protocol!=="https:"||domain.protocol!=="https:"||origin.href!==origin.origin+"/"||domain.href!==domain.origin+"/"||!userPoolId||!clientId||!managers.size||!process.env.OSN_CORPORATE_DB)return null;
  return {origin,domain,userPoolId,clientId,managers,assignees,sharedSubject,callback:new URL("/enquiries/auth/callback",origin).href};
}
type Config=NonNullable<ReturnType<typeof adminConfig>>;
function verifierFor(config:Config){
  return CognitoJwtVerifier.create({userPoolId:config.userPoolId,clientId:config.clientId,tokenUse:"id"});
}
let verifier:ReturnType<typeof verifierFor>|undefined;
let verifierKey="";
export function makeProof(){
  const secret=()=>randomBytes(32).toString("base64url");
  const verifier=secret();
  return {verifier,state:secret(),nonce:secret(),challenge:createHash("sha256").update(verifier).digest("base64url")};
}
export function sameProof(a:string,b:string){
  const left=Buffer.from(a),right=Buffer.from(b);
  return left.length===right.length&&timingSafeEqual(left,right);
}
export function setPrivateCookie(response:NextResponse,name:string,value:string,maxAge:number){
  response.cookies.set(name,value,{secure:true,httpOnly:true,sameSite:"lax",path:"/",maxAge});
}
export async function verifyManager(config:Config,token:string){
  try{
    const key=config.userPoolId+":"+config.clientId;
    if(verifierKey!==key||!verifier){verifier=verifierFor(config);verifierKey=key;}
    const payload=await verifier.verify(token);
    const email=typeof payload.email==="string"?payload.email.toLowerCase():"";
    if(payload.email_verified!==true||!config.managers.has(email)||(config.sharedSubject&&payload.sub!==config.sharedSubject))return null;
    return {email,sub:payload.sub,nonce:payload.nonce,expiresAt:payload.exp};
  }catch{return null;}
}
export function corporateSignInConfigured() {
  return usesSchoolSignIn() ? schoolSignInConfig() : adminConfig();
}

export async function currentManager(){
  if (usesSchoolSignIn()) {
    const config = schoolSignInConfig();
    const token = (await cookies()).get(sessionCookie)?.value;
    if (!config || !token) return null;
    const manager = await verifySchoolManager(config, token);
    return manager ? { manager, config } : null;
  }
  const config=adminConfig();
  const token=(await cookies()).get(sessionCookie)?.value;
  if(!config||!token)return null;
  const manager=await verifyManager(config,token);
  return manager?{manager,config}:null;
}
