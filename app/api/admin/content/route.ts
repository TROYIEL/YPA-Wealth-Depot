import { ID, Query } from "node-appwrite";
import { hasCmsRole } from "@/lib/cms/auth";
import { cmsServices } from "@/lib/cms/config";
import { cmsKinds, sanitizeContent } from "@/lib/cms/content";

export async function GET() {
  if (!(await hasCmsRole("content_manager"))) return Response.json({ error: "Sign in required or your role cannot manage content." }, { status: 401 });
  try {
    const { databases, databaseId, collectionId } = cmsServices();
    const result = await databases.listDocuments({
      databaseId,
      collectionId,
      queries: [Query.orderDesc("$updatedAt"), Query.limit(100)],
    });
    return Response.json({ items: result.documents });
  } catch (error) {
    console.error("CMS content list failed", error);
    return Response.json({ error: "Could not load content. Check the Appwrite CMS setup." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await hasCmsRole("content_manager"))) return Response.json({ error: "Sign in required or your role cannot manage content." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !cmsKinds.includes(body.kind) || typeof body.title !== "string" || !body.title.trim()) {
    return Response.json({ error: "Choose a content type and enter a title or name." }, { status: 400 });
  }
  const data = sanitizeContent(body);
  try {
    const { databases, databaseId, collectionId } = cmsServices();
    const item = await databases.createDocument({ databaseId, collectionId, documentId: ID.unique(), data });
    return Response.json({ item }, { status: 201 });
  } catch (error) {
    console.error("CMS content create failed", error);
    return Response.json({ error: "Could not save content. Check the Appwrite CMS setup." }, { status: 503 });
  }
}
