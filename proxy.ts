import { type NextRequest, NextResponse } from "next/server";
import { classifyLegacy, legacyPending, municipalityNotice } from "./lib/legacy-routing.mjs";

export function proxy(request:NextRequest){
  const route=classifyLegacy(request.nextUrl.pathname);
  if(route==="corporate")return NextResponse.next();
  return new NextResponse(request.method==="HEAD"?null:route==="paused"?municipalityNotice:legacyPending,{
    status:503,
    headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"},
  });
}

export const config={
  matcher:["/apply","/application-status","/programmes/:path*","/privacy","/api/applications/:path*","/osn-training-urlabari/:path*"],
};
