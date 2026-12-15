import { cmsEnvironmentReady, getCmsSession } from "@/lib/cms/auth";

export async function GET() {
  const session = await getCmsSession();
  return Response.json({ configured: cmsEnvironmentReady(), authenticated: Boolean(session), role: session?.role, email: session?.email });
}
