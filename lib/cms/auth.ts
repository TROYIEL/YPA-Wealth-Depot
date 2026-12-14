import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ypa_cms_session";
const sessionHours = 8;

function signature(expires: string) {
  const secret = process.env.CMS_SESSION_SECRET;
  if (!secret) throw new Error("CMS_SESSION_SECRET is required.");
  return createHmac("sha256", secret).update(expires).digest("hex");
}

export function cmsEnvironmentReady() {
  return Boolean(
    process.env.CMS_ADMIN_EMAIL &&
    process.env.CMS_ADMIN_PASSWORD &&
    (process.env.CMS_SESSION_SECRET?.length || 0) >= 32,
  );
}

export function verifyCmsCredentials(email: string, password: string) {
  const expectedEmail = process.env.CMS_ADMIN_EMAIL || "";
  const expectedPassword = process.env.CMS_ADMIN_PASSWORD || "";
  const safeEqual = (left: string, right: string) => {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
  };
  return cmsEnvironmentReady() && safeEqual(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase()) && safeEqual(password, expectedPassword);
}

export async function createCmsSession() {
  const expires = String(Date.now() + sessionHours * 60 * 60 * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(expires)}`, {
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

export async function isCmsAdmin() {
  if (!cmsEnvironmentReady()) return false;
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return false;
  const [expires, providedSignature] = value.split(".");
  if (!expires || !providedSignature || Number(expires) <= Date.now()) return false;
  const expectedSignature = signature(expires);
  const provided = Buffer.from(providedSignature);
  const expected = Buffer.from(expectedSignature);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}
