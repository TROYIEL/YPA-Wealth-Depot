import { cmsServices } from "@/lib/cms/config";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const { storage, bucketId } = cmsServices();
    const file = await storage.getFile({ bucketId, fileId: id });
    const content = await storage.getFileView({ bucketId, fileId: id });
    return new Response(content, {
      headers: {
        "Content-Type": file.mimeType || "application/octet-stream",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Image not found", { status: 404 });
  }
}
