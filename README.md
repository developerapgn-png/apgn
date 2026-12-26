# Anupam Properties

Production website and admin dashboard for Anupam Properties. The public site covers YEIDA, Yamuna Expressway, Greater Noida and the Jewar Airport region as the primary market, with Dholera as a separate division. Faridabad is shown only as an additional office.

Client handover notes, including integrations, admin use and basic instructions, are in [CLIENT-HANDOVER.md](CLIENT-HANDOVER.md).

## Stack

- Next.js 16 App Router, TypeScript, Tailwind CSS 4
- Supabase Auth, Postgres and Row Level Security
- Cloudinary for image uploads

## 1. Project setup

```bash
npm install
copy .env.example .env.local
```

Fill in `.env.local` with real values. Do not commit secrets.

## 2. Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public/anon or publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used for enquiry rate limiting |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret, server only |
| `CLOUDINARY_UPLOAD_FOLDER` | Optional upload folder prefix |
| `RESEND_API_KEY` | Server-only key used to send enquiry alert emails |
| `RESEND_FROM_EMAIL` | Verified sender, for example `Anupam Properties <alerts@anupamproperty.com>` |
| `ENQUIRY_ALERT_EMAIL` | Fallback alert recipient if the admin setting is empty |

## 3. Supabase project setup

1. Create a Supabase project.
2. Open the SQL editor.
3. Run `supabase/migrations/001_init.sql`, then `002_site_pages.sql`, `003_api_grants.sql`, `004_enquiry_insert_lock.sql` and `005_private_settings.sql`.
4. Run `supabase/seed.sql` to add markets, categories, locations and default settings.
5. Copy the project URL and keys into `.env.local`.

The seed file does not create sample properties, prices or projects.

## 4. Database migrations

All schema changes belong in `supabase/migrations/`. Apply them in order. Do not create undocumented tables by hand.

## 5. Admin account creation

1. In Supabase Authentication, create a user with email and password.
2. Copy the user UUID.
3. Insert an admin profile:

```sql
insert into public.profiles (id, email, full_name, role)
values ('USER_UUID', 'admin@example.com', 'Site Admin', 'admin');
```

4. Sign in at `/admin/login`.

Public users cannot read enquiries or unpublished content. Admin access is enforced with Supabase Auth, the `profiles` table and RLS.

## 6. Cloudinary configuration

1. Create a Cloudinary account.
2. Add the cloud name, API key and API secret to `.env.local`.
3. Admin uploads are signed on the server. The API secret is never sent to the browser.
4. Allowed files: JPG, PNG, WebP or iPhone HEIC. Large photographs are resized automatically.

## 7. Local development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Until Supabase is connected, public pages still render using the published business details, and listing pages show empty states. Forms and admin require the database.

## 8. Deployment

1. Set the same environment variables on the host.
2. Set `NEXT_PUBLIC_SITE_URL` to the live domain.
3. Run `npm run build` and `npm run start`, or deploy to Vercel.
4. Confirm `/sitemap.xml` and `/robots.txt`.

## 9. Client content management

After signing in at `/admin`:

- **Properties**: create, edit, publish, feature, assign YEIDA or Dholera, upload photographs.
- **Projects**: add logos, galleries, locations and publication status. Enter a RERA number only when it is verified.
- **Blogs**: write articles, SEO metadata and publication status.
- **Enquiries**: review property, general and seller leads, update status and add internal notes.
- **Locations**: manage markets, cities, sectors and localities. Location pages use these records.
- **Settings**: update tagline, phones, WhatsApp number, offices, map links, social links, enquiry alert email and footer text.
- **Account**: change the admin password.

Do not invent prices, approvals or project details. Leave optional fields empty when information is not verified.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```
