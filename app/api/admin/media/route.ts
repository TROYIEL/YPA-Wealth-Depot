import { ID, Query } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { hasCmsRole } from "@/lib/cms/auth";
import { cmsServices } from "@/lib/cms/config";

export async function GET() {
  if (!(await hasCmsRole("media_manager"))) return Response.json({ error: "Sign in required or your role cannot manage media." }, { status: 401 });
  try {
    const { storage, bucketId } = cmsServices();
    const result = await storage.listFiles({ bucketId, queries: [Query.orderDesc("$createdAt"), Query.limit(100)] });
    return Response.json({ items: result.files.map((file) => ({ ...file, url: `/api/media/${file.$id}` })) });
  } catch (error) {
    console.error("CMS media list failed", error);
    return Response.json({ error: "Could not load the media library. Check the Appwrite CMS setup." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await hasCmsRole("media_manager"))) return Response.json({ error: "Sign in required or your role cannot manage media." }, { status: 401 });
  const data = await request.formData();
  const file = data.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return Response.json({ error: "Choose an image file." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) return Response.json({ error: "Images must be smaller than 10 MB." }, { status: 400 });
  try {
    const { storage, bucketId } = cmsServices();
    const safeName = file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 180) || "image";
    const saved = await storage.createFile({ bucketId, fileId: ID.unique(), file: InputFile.fromBuffer(new Uint8Array(await file.arrayBuffer()), safeName) });
    return Response.json({ item: { ...saved, url: `/api/media/${saved.$id}` } }, { status: 201 });
  } catch (error) {
    console.error("CMS media upload failed", error);
    return Response.json({ error: "Could not upload image. Check the Appwrite bucket setup." }, { status: 503 });
  }
}
