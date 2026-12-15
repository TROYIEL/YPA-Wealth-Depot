import { hasCmsRole } from "@/lib/cms/auth";
import { cmsServices } from "@/lib/cms/config";
import { cmsKinds, sanitizeContent } from "@/lib/cms/content";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await hasCmsRole("content_manager"))) return Response.json({ error: "Sign in required or your role cannot manage content." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !cmsKinds.includes(body.kind) || typeof body.title !== "string" || !body.title.trim()) {
    return Response.json({ error: "Choose a content type and enter a title or name." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const { databases, databaseId, collectionId } = cmsServices();
    const item = await databases.updateDocument({ databaseId, collectionId, documentId: id, data: sanitizeContent(body) });
    return Response.json({ item });
  } catch (error) {
    console.error("CMS content update failed", error);
    return Response.json({ error: "Could not update this item." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await hasCmsRole("content_manager"))) return Response.json({ error: "Sign in required or your role cannot manage content." }, { status: 401 });
  try {
    const { id } = await params;
    const { databases, databaseId, collectionId } = cmsServices();
    await databases.deleteDocument({ databaseId, collectionId, documentId: id });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("CMS content delete failed", error);
    return Response.json({ error: "Could not delete this item." }, { status: 503 });
  }
}
