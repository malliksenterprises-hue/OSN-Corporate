const municipality="/osn-training-urlabari";
const reserved=new Set(["/apply","/application-status","/programmes","/privacy","/api/applications","/api/applications/status"]);

export const municipalityNotice="The municipality portal is currently closed. Historical records are retained.";
export const legacyPending="This programme route has not been verified for the corporate preview.";

export function classifyLegacy(pathname){
  const path=pathname.replace(/\/+$/,"")||"/";
  if(path===municipality||path.startsWith(municipality+"/"))return "paused";
  if(reserved.has(path)||path.startsWith("/programmes/"))return "legacy";
  return "corporate";
}
