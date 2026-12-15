import "server-only";

import { Query, type Models } from "node-appwrite";
import { cmsServices } from "@/lib/cms/config";

export type PublishedContent = Models.Document & {
  kind: "news" | "event" | "offer" | "ad" | "staff";
  title: string;
  summary?: string;
  body?: string;
  imageId?: string;
  eventDate?: string;
  location?: string;
  role?: string;
  email?: string;
  url?: string;
  published: boolean;
};

export function cmsIsConfigured() {
  return Boolean(
    (process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT) &&
    (process.env.APPWRITE_PROJECT_ID || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID) &&
    process.env.APPWRITE_API_KEY &&
    process.env.APPWRITE_DATABASE_ID,
  );
}

export async function getPublishedContent(kind: PublishedContent["kind"]): Promise<PublishedContent[] | null> {
  if (!cmsIsConfigured()) return null;
  try {
    const { databases, databaseId, collectionId } = cmsServices();
    const result = await databases.listDocuments<PublishedContent>({
      databaseId,
      collectionId,
      queries: [Query.equal("kind", kind), Query.equal("published", true), Query.orderDesc("$createdAt"), Query.limit(100)],
    });
    return result.documents;
  } catch (error) {
    console.error(`Could not load published CMS ${kind}`, error);
    return [];
  }
}

export function contentImage(imageId?: string, fallback = "/mission.webp") {
  return imageId ? `/api/media/${encodeURIComponent(imageId)}` : fallback;
}
