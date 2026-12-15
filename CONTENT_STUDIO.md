# YPA Admin Dashboard

The admin dashboard is available at `/admin` on the `admin` branch. It manages news, events, offers (including December offers), website ads, staff profiles, and images. Published news and events appear on `/news`; staff appear in the About page; published offers and ads appear on the homepage. Both deployments use the same Appwrite content collection and image bucket, so edits made by the admin deployment are available to the public website.

## Deploy the admin branch

Create a separate Vercel project connected to the `admin` branch, then assign its admin hostname (for example, `admin.ypawealthdepot.com`). Set the Appwrite values below in both the admin Vercel project and the public website project. Use the same endpoint, project, database, collection, and bucket values in each project:

- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY` (server side only)
- `APPWRITE_DATABASE_ID`
- `APPWRITE_CMS_COLLECTION_ID=website_content`
- `APPWRITE_CMS_BUCKET_ID=website_media`

Run `npm run setup:cms` once for the target Appwrite database. Appwrite attribute creation is asynchronous; wait until the attributes show as available before creating content. This also adds the `url` field used by ad links.

Add `CMS_SESSION_SECRET` to the admin deployment as a unique random value of at least 32 characters. Set admin accounts in `CMS_ADMIN_USERS` as a JSON array, for example:

```json
[
  {"email":"owner@example.com","password":"use-a-long-unique-password","role":"super_admin"},
  {"email":"editor@example.com","password":"use-another-long-password","role":"content_manager"},
  {"email":"media@example.com","password":"use-a-third-long-password","role":"media_manager"}
]
```

Roles are enforced by the server: `super_admin` can manage content and media, `content_manager` can manage website content, and `media_manager` can manage uploaded images. Changing the account list in Vercel invalidates access for removed or changed accounts. The older single-account `CMS_ADMIN_EMAIL` and `CMS_ADMIN_PASSWORD` settings remain supported as a super admin.

Keep the Appwrite API key and account passwords out of `NEXT_PUBLIC_` variables. Admin sessions expire after eight hours. The media library accepts JPEG, PNG, WebP, or GIF images up to 10 MB.

## Public website deployment

The existing site already reads news, events, staff profiles, and media from this shared CMS. To display the new managed offer and ad cards on the public homepage, deploy the public page changes from this branch to the public website project as well. The `admin` Vercel deployment can be used for the dashboard while both Vercel projects point to the same Appwrite data.
