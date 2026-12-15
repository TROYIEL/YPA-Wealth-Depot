import { Client, Databases, Storage } from 'node-appwrite';

const {
  APPWRITE_ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1',
  APPWRITE_PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ab3d2a9002acf1414c2',
  APPWRITE_API_KEY,
  APPWRITE_DATABASE_ID,
  APPWRITE_CMS_COLLECTION_ID = 'website_content',
  APPWRITE_CMS_BUCKET_ID = 'website_media',
} = process.env;

if (![APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, APPWRITE_DATABASE_ID].every(Boolean)) {
  throw new Error('Set APPWRITE_API_KEY and APPWRITE_DATABASE_ID before running the CMS setup.');
}

const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT_ID).setKey(APPWRITE_API_KEY);
const databases = new Databases(client);
const storage = new Storage(client);

try {
  await databases.getCollection({ databaseId: APPWRITE_DATABASE_ID, collectionId: APPWRITE_CMS_COLLECTION_ID });
  console.log(`Collection ${APPWRITE_CMS_COLLECTION_ID} already exists.`);
} catch (error) {
  if (error.code !== 404) throw error;
  await databases.createCollection({ databaseId: APPWRITE_DATABASE_ID, collectionId: APPWRITE_CMS_COLLECTION_ID, name: 'Website content', permissions: [], documentSecurity: false });
  console.log(`Created collection ${APPWRITE_CMS_COLLECTION_ID}.`);
}

const collection = await databases.getCollection({ databaseId: APPWRITE_DATABASE_ID, collectionId: APPWRITE_CMS_COLLECTION_ID });
for (const [key, size, required] of [
  ['kind', 20, true], ['title', 180, true], ['summary', 500, false], ['body', 10000, false],
  ['imageId', 36, false], ['eventDate', 40, false], ['location', 180, false], ['role', 120, false], ['email', 254, false], ['url', 500, false],
]) {
  if (!collection.attributes.some((attribute) => attribute.key === key)) {
    await databases.createStringAttribute({ databaseId: APPWRITE_DATABASE_ID, collectionId: APPWRITE_CMS_COLLECTION_ID, key, size, required });
    console.log(`Requested ${key} attribute.`);
  }
}
if (!collection.attributes.some((attribute) => attribute.key === 'published')) {
  await databases.createBooleanAttribute({ databaseId: APPWRITE_DATABASE_ID, collectionId: APPWRITE_CMS_COLLECTION_ID, key: 'published', required: true, xdefault: false });
  console.log('Requested published attribute.');
}

try {
  await storage.getBucket({ bucketId: APPWRITE_CMS_BUCKET_ID });
  console.log(`Bucket ${APPWRITE_CMS_BUCKET_ID} already exists.`);
} catch (error) {
  if (error.code !== 404) throw error;
  await storage.createBucket({ bucketId: APPWRITE_CMS_BUCKET_ID, name: 'Website media', permissions: [], fileSecurity: false, maximumFileSize: 10 * 1024 * 1024, allowedFileExtensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'] });
  console.log(`Created bucket ${APPWRITE_CMS_BUCKET_ID}.`);
}

console.log('Appwrite attributes are created asynchronously. Wait for them to become available before creating content.');
