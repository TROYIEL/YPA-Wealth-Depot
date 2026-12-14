import { createCmsSession, verifyCmsCredentials } from "@/lib/cms/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return Response.json({ error: "Enter your admin email and password." }, { status: 400 });
  }
  if (!verifyCmsCredentials(body.email, body.password)) {
    return Response.json({ error: "The email or password is incorrect." }, { status: 401 });
  }
  await createCmsSession();
  return Response.json({ ok: true });
}
