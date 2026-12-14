import { cmsEnvironmentReady, isCmsAdmin } from "@/lib/cms/auth";

export async function GET() {
  return Response.json({ configured: cmsEnvironmentReady(), authenticated: await isCmsAdmin() });
}
