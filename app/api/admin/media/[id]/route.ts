import { hasCmsRole } from "@/lib/cms/auth";
import { cmsServices } from "@/lib/cms/config";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await hasCmsRole("media_manager"))) return Response.json({ error: "Sign in required or your role cannot manage media." }, { status: 401 });
  try {
    const { id } = await params;
    const { storage, bucketId } = cmsServices();
    await storage.deleteFile({ bucketId, fileId: id });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("CMS media delete failed", error);
    return Response.json({ error: "Could not delete this image." }, { status: 503 });
  }
}
