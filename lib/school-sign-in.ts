import "server-only";

const tokenFormat = /^[A-Za-z0-9_-]{43}$/;
const emailSet = (value: string | undefined) => new Set(
  (value ?? "").split(",").map(email => email.trim().toLowerCase()).filter(Boolean),
);

function secureOrigin(value: string | undefined) {
  const url = URL.parse(value ?? "");
  return url?.protocol === "https:" && url.href === url.origin + "/" ? url : null;
}

export function usesSchoolSignIn() {
  return process.env.OSN_CORPORATE_AUTH_PROVIDER === "school";
}

export function schoolSignInConfig() {
  const origin = secureOrigin(process.env.OSN_ADMIN_ORIGIN);
  const school = secureOrigin(process.env.OSN_STAFF_SCHOOL_ORIGIN);
  const secret = process.env.OSN_CORPORATE_AUTH_SECRET;
  const managers = emailSet(process.env.OSN_ADMIN_MANAGERS);
  const assignees = emailSet(process.env.OSN_ADMIN_ASSIGNEES);
  return usesSchoolSignIn() && origin && school && secret && secret.length >= 43 && managers.size && process.env.OSN_CORPORATE_DB
    ? { origin, school, secret, managers, assignees }
    : null;
}

type Config = NonNullable<ReturnType<typeof schoolSignInConfig>>;

async function schoolRequest(config: Config, path: "exchange" | "session", body: object) {
  try {
    const url = new URL("/api/auth/corporate/" + path, config.school);
    return await fetch(url, {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5000),
      headers: { Authorization: "Bearer " + config.secret, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return null;
  }
}

export async function exchangeSchoolCode(config: Config, code: string, verifier: string) {
  if (!tokenFormat.test(code) || !tokenFormat.test(verifier)) return null;
  const result = await schoolRequest(config, "exchange", { code, verifier });
  if (!result?.ok) return null;
  const payload = await result.json() as { token?: unknown; maxAge?: unknown };
  return typeof payload.token === "string" && tokenFormat.test(payload.token) &&
    typeof payload.maxAge === "number" && Number.isInteger(payload.maxAge) && payload.maxAge > 0 && payload.maxAge <= 900
    ? { token: payload.token, maxAge: payload.maxAge } : null;
}

export async function verifySchoolManager(config: Config, token: string) {
  if (!tokenFormat.test(token)) return null;
  const response = await schoolRequest(config, "session", { token });
  if (!response?.ok) return null;
  const credentials = await response.json().catch(() => null);
  const email = typeof credentials?.email === "string" ? credentials.email.toLowerCase() : "";
  return typeof credentials?.sub === "string" && config.managers.has(email) ? { email, sub: credentials.sub } : null;
}

export async function revokeSchoolSession(token: string) {
  const config = schoolSignInConfig();
  if (config && tokenFormat.test(token)) await schoolRequest(config, "session", { token, revoke: true });
}
