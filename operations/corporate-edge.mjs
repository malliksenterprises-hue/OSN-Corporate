// Prepare a distribution candidate in memory. The caller owns deployment and rollback.
export const corporateAssetPrefix = "/corporate-assets";
const routes = [
  "/", "/about", "/ai-training", "/ai-training/*", "/contact", "/education",
  "/products", "/products/*", "/solutions", "/privacy-policy", "/terms",
  "/enquiries", "/enquiries/*", "/api/enquiries", "/api/metrics",
  "/editorial/*", "/icon.png", "/osn-icon.png", "/opengraph-image", "/robots.txt", "/sitemap.xml",
  corporateAssetPrefix + "/_next/static/*",
];
const writePaths = new Set(["/api/enquiries", "/api/metrics", "/enquiries/*"]);
const originId = "osn-corporate-production";
const readMethods = ["GET","HEAD"];
const writeMethods = ["GET","HEAD","OPTIONS","PUT","POST","PATCH","DELETE"];

const dashboardPaths = ["/enquiries", "/enquiries/*", corporateAssetPrefix + "/_next/static/*"];

export function candidateForCorporateCutover(baseline, origin, viewerFunctionArn, {dashboardOnly = false} = {}) {
  const selectedRoutes = dashboardOnly ? dashboardPaths : routes;
  const candidate = structuredClone(baseline);
  const current = candidate.CacheBehaviors.Items ?? [];
  if (candidate.DefaultCacheBehavior.TargetOriginId !== "lambda-origin"
    || candidate.Origins.Items.some(item=>item.Id===originId)
    || origin.Id!==originId || !origin.VpcOriginConfig?.VpcOriginId
    || !viewerFunctionArn?.endsWith(":function/osn-corporate-production-viewer")
    || current.some(item=>selectedRoutes.includes(item.PathPattern))) {
    throw new Error("Unexpected production routing baseline or corporate origin.");
  }
  const behaviorFor = path => {
    const methods=writePaths.has(path)?writeMethods:readMethods;
    return {
      PathPattern:path,TargetOriginId:originId,ViewerProtocolPolicy:"https-only",
      CachePolicyId:"4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
      OriginRequestPolicyId:"b689b0a8-53d0-40ab-baf2-68738e2966ac",
      AllowedMethods:{Quantity:methods.length,Items:methods,CachedMethods:{Quantity:2,Items:readMethods}},
      FunctionAssociations:{Quantity:1,Items:[{EventType:"viewer-request",FunctionARN:viewerFunctionArn}]},
      Compress:true,
    };
  };
  candidate.CacheBehaviors.Items=[...current,...selectedRoutes.map(behaviorFor)];
  candidate.CacheBehaviors.Quantity=candidate.CacheBehaviors.Items.length;
  candidate.Origins.Items.push(origin);
  candidate.Origins.Quantity=candidate.Origins.Items.length;
  return candidate;
}
