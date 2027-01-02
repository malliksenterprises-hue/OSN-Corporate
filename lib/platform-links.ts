import { usesSchoolSignIn } from "./school-sign-in";

export function corporatePlatformLinks() {
  if (usesSchoolSignIn()) {
    const school = URL.parse(process.env.OSN_STAFF_SCHOOL_ORIGIN ?? "");
    return school?.protocol === "https:" && school.href === school.origin + "/"
      ? [{ label: "School", href: new URL("/admin/command-center", school).href }]
      : [];
  }
  if (process.env.OSN_ADMIN_STAFF_SSO !== "1") return [];
  return [
    { label: "School", origin: process.env.OSN_STAFF_SCHOOL_ORIGIN, path: "/api/auth/staff/start" },
    { label: "Future Ready", origin: process.env.OSN_STAFF_FUTURE_READY_ORIGIN, path: "/api/auth/login" },
  ].flatMap(({ label, origin, path }) => {
    const url = URL.parse(origin ?? "");
    return url?.protocol === "https:" && url.href === url.origin + "/"
      ? [{ label, href: new URL(path, url).href }]
      : [];
  });
}
