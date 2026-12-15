import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ypa_cms_session";
const sessionHours = 8;
export const cmsRoles = ["super_admin", "content_manager", "media_manager"] as const;
export type CmsRole = (typeof cmsRoles)[number];
type CmsUser = { email: string; password: string; role: CmsRole };
type Session = { email: string; role: CmsRole; expires: number; credentialTag: string };

function users(): CmsUser[] {
  const configured = process.env.CMS_ADMIN_USERS;
  if (configured) {
    try {
      const parsed = JSON.parse(configured);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((user): user is CmsUser =>
        user && typeof user.email === "string" && typeof user.password === "string" && cmsRoles.includes(user.role),
      );
    } catch {
      return [];
    }
  }
  const { CMS_ADMIN_EMAIL: email, CMS_ADMIN_PASSWORD: password } = process.env;
  return email && password ? [{ email, password, role: "super_admin" }] : [];
}

function signature(payload: string) {
  const secret = process.env.CMS_SESSION_SECRET;
  if (!secret) throw new Error("CMS_SESSION_SECRET is required.");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function cmsEnvironmentReady() {
  return users().length > 0 && (process.env.CMS_SESSION_SECRET?.length || 0) >= 32;
}

export function verifyCmsCredentials(email: string, password: string): CmsUser | null {
  if (!cmsEnvironmentReady()) return null;
  return users().find((user) => safeEqual(email.trim().toLowerCase(), user.email.trim().toLowerCase()) && safeEqual(password, user.password)) || null;
}

export async function createCmsSession(user: Pick<CmsUser, "email" | "role">) {
  const currentUser = users().find((candidate) => candidate.email.toLowerCase() === user.email.toLowerCase());
  if (!currentUser) throw new Error("Admin account is no longer configured.");
  const claims: Session = { ...user, expires: Date.now() + sessionHours * 60 * 60 * 1000, credentialTag: signature(currentUser.password) };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  (await cookies()).set(cookieName, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionHours * 60 * 60,
  });
}

export async function clearCmsSession() {
  (await cookies()).delete(cookieName);
}

export async function getCmsSession(): Promise<Session | null> {
  if (!cmsEnvironmentReady()) return null;
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  const [payload, providedSignature] = value.split(".");
  if (!payload || !providedSignature || !safeEqual(providedSignature, signature(payload))) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    if (!claims.email || !cmsRoles.includes(claims.role) || claims.expires <= Date.now()) return null;
    const user = users().find((candidate) => candidate.email.toLowerCase() === claims.email.toLowerCase() && candidate.role === claims.role);
    if (!user || !safeEqual(claims.credentialTag, signature(user.password))) return null;
    return claims;
  } catch {
    return null;
  }
}

export async function isCmsAdmin() {
  return Boolean(await getCmsSession());
}

export async function hasCmsRole(...allowed: CmsRole[]) {
  const session = await getCmsSession();
  return Boolean(session && (session.role === "super_admin" || allowed.includes(session.role)));
}
