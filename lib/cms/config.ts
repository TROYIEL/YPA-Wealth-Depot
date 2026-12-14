import "server-only";

import { Client, Databases, Storage } from "node-appwrite";

export const cmsDatabaseId = () => process.env.APPWRITE_DATABASE_ID || "";
export const cmsCollectionId = () => process.env.APPWRITE_CMS_COLLECTION_ID || "website_content";
export const cmsBucketId = () => process.env.APPWRITE_CMS_BUCKET_ID || "website_media";

export function cmsServices() {
  const endpoint = process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
  const project = process.env.APPWRITE_PROJECT_ID || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
  const key = process.env.APPWRITE_API_KEY;
  const database = cmsDatabaseId();
  if (!endpoint || !project || !key || !database) {
    throw new Error("Configure APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, and APPWRITE_DATABASE_ID for the CMS.");
  }

  const client = new Client().setEndpoint(endpoint).setProject(project).setKey(key);
  return {
    databases: new Databases(client),
    storage: new Storage(client),
    databaseId: database,
    collectionId: cmsCollectionId(),
    bucketId: cmsBucketId(),
  };
}
