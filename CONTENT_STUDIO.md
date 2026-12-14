# Website Content Studio

The private admin dashboard is available at `/admin`. It manages news stories, events, staff profiles and uploaded image assets. Published news and events appear on `/news`; published staff profiles appear on the About page. Images in the media library can be attached to those records.

## Appwrite setup

1. Set the existing Appwrite server values in `.env.local` and in the deployment environment: `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`, and `APPWRITE_DATABASE_ID`.
2. Give the server API key permission to manage database collections/documents and storage buckets/files. Keep it server-side; never add it to a `NEXT_PUBLIC_` variable.
3. Set `APPWRITE_CMS_COLLECTION_ID=website_content` and `APPWRITE_CMS_BUCKET_ID=website_media` (or choose other IDs).
4. Run `npm run setup:cms`. Appwrite creates the content collection and private image bucket. Attribute creation is asynchronous; wait until the attributes show as available before saving dashboard content.
5. Set `CMS_ADMIN_EMAIL`, `CMS_ADMIN_PASSWORD`, and a long random `CMS_SESSION_SECRET` in `.env.local` and the deployment environment. The session secret must be unique and kept private.
6. Open `/admin` and sign in with the configured CMS admin credentials.

The dashboard allows image uploads up to 10 MB in JPEG, PNG, WebP or GIF format. Drafts stay in the dashboard; published records appear on the public pages. Appwrite is required for saving content and media.

## Git branch

This dashboard work is being developed on `feature/admin-content-dashboard`. It is separate from `main` until someone explicitly merges the branch.
