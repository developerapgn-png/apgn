# Anupam Properties — Client Handover

This document is for the Anupam Properties team. It explains the website, the admin panel, the outside services, and the basic steps for daily use.

Keep passwords, API keys and login details private. Share them separately. Do not put them in this file, WhatsApp groups or public folders.

The public addresses below are the destined launch URLs. Use them after the website is launched on the scheduled date and time.

## 1. Website addresses

| Item | Detail |
| --- | --- |
| Public website | https://www.anupamproperty.com |
| Admin login | https://www.anupamproperty.com/admin/login |
| Admin panel | https://www.anupamproperty.com/admin |
| Brand name | Anupam Properties |
| Tagline | Your Dreams, Our Mission |
| Main market | YEIDA, Yamuna Expressway, Greater Noida and the Jewar Airport region |
| Additional office | Faridabad is shown only as an office, not as a main market |
| Dholera | Separate division. It stays hidden until **Settings → Show Dholera on the website** is turned on |

The website is hosted on Vercel. The domain `anupamproperty.com` points to that hosting. `anupamproperty.com` redirects to `www.anupamproperty.com`.

## 2. What the website does

Visitors can:

- Browse published properties, projects and articles
- Search and filter listings
- Compare properties
- Open the photo gallery for office photographs and project photographs
- Send a property enquiry, a general contact enquiry, or a seller enquiry
- Call or WhatsApp from the website
- Open office maps, once the map links are saved in Settings

The website shows only the details entered for a listing. If a price, approval or project detail is not confirmed, leave that field empty.

## 3. Admin login

1. Open https://www.anupamproperty.com/admin/login
2. Sign in with the admin email and the password shared privately at handover.
3. After the first login, change the password from **Account**.

Admin email: `admin@anupam.properties`

The password is not written in this document. After handover, only the Anupam Properties team should know it.

If the password is forgotten, it must be reset from the Supabase project by the person who manages that account.

Only a signed-in admin can open the panel. The admin pages are hidden from Google.

## 4. Admin panel

After login, the dashboard shows:

- New enquiries and listing counts
- System health for the database, photo uploads, enquiry emails and the public site
- Quick links for daily work, alert email and password
- Latest enquiries, drafts and recently updated properties

### Daily work

| Menu | Use it to |
| --- | --- |
| Dashboard | See what needs attention |
| Properties | Add, edit, publish, hide, feature, mark sold, duplicate or delete listings, and upload photographs |
| Projects | Add project pages, galleries, locations and publication status |
| Gallery | Upload office photographs for the public Gallery page |
| Blogs | Write and publish articles |
| Enquiries | Call or WhatsApp a lead, change status, add a private note, or export a CSV |

Property and project records can be saved as **Draft** or shown on the website as **Published**. A draft stays off the public website.

Property status can be Available, Upcoming, Reserved or Sold.

Enquiry types are Property, General and Seller.

Enquiry status can be New, Contacted, Interested, Follow-up or Closed.

### Website setup

| Menu | Use it to |
| --- | --- |
| Pages | Change homepage and other page text, headings, photos, menu names and SEO text |
| Locations | Manage markets, cities, sectors and localities |
| Categories | Manage property types and blog types |
| Settings | Update business name, logo, phones, WhatsApp, offices, maps, social links, enquiry alert email, Dholera switch and footer text |
| Account | Change the admin password |
| Tools | Remove sample content. This menu appears only while sample records remain |

Pages that can be edited from **Pages**:

- Homepage
- Buy Property
- Sell Property
- YEIDA
- Dholera
- Gallery
- Projects
- Blog
- Contact
- Dholera properties
- Dholera projects

Locations and categories are setup pages. Change them only when the website structure itself needs to change.

## 5. First handover checklist

Complete these after receiving the website:

1. Sign in and change the admin password.
2. Open **Settings** and confirm phones, WhatsApp, office addresses, email, logo and map links.
3. Set **Enquiry alert email** to the inbox that should receive new leads.
4. Click **Send test alert** and confirm the email arrives.
5. Add real properties, projects and articles.
6. When real listings are ready, open **Tools** and remove every record whose name starts with `Sample —`.
7. Turn on Dholera only when that division should appear on the public website.
8. After launch, add the website to Google Search Console and submit `https://www.anupamproperty.com/sitemap.xml`.

Until sample content is removed, the public website can still show sample listings.

## 6. Important integrations

The website uses four outside services. Each one should stay in an account owned or controlled by Anupam Properties.

### Website hosting — Vercel

- The website and admin panel run on Vercel.
- The same environment variables listed in section 7 must stay saved on Vercel.
- After any hosting or environment change, the website needs a new deployment.
- `NEXT_PUBLIC_SITE_URL` on Vercel must stay `https://www.anupamproperty.com`.

### Database and admin login — Supabase

- Supabase stores properties, projects, articles, pages, settings and enquiries.
- Admin login also uses Supabase.
- Public visitors cannot read enquiries or unpublished listings.
- Project URL: `https://ufbktykvgpybnuowkuuw.supabase.co`
- The service role key stays only on the server. Do not share it.

### Photo storage — Cloudinary

- Property, project, page, logo and seller photographs are stored on Cloudinary.
- Cloud name: `vbaeatfj`
- Upload folder: `anupam-properties`
- Allowed files: JPG, PNG, WebP or iPhone HEIC. Large photographs are resized automatically.
- The Cloudinary secret key stays only on the server.

### Enquiry email alerts — Resend

- When a property, contact or seller form is submitted, the enquiry is saved and an email alert is sent.
- The enquiry stays saved even if the email fails.
- Sender: `Anupam Properties <alerts@anupamproperty.com>`
- The domain `anupamproperty.com` is verified in Resend.
- The alert inbox can be changed any time from **Admin → Settings → Enquiry alert email**.
- After saving a new alert email, use **Send test alert**.
- Backup inbox if the admin setting is empty: `developer.apgn@gmail.com`
- Resend free sending is limited. If many enquiries arrive in one day, check the Resend dashboard.

## 7. Environment variables

These values live on Vercel and in the private `.env.local` file. They are not shown on the website.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Live website address |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase key |
| `SUPABASE_SERVICE_ROLE_KEY` | Private server key for saving enquiries safely |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Private Cloudinary secret |
| `CLOUDINARY_UPLOAD_FOLDER` | Photo folder name |
| `RESEND_API_KEY` | Private key used to send enquiry emails |
| `RESEND_FROM_EMAIL` | Verified sender address |
| `ENQUIRY_ALERT_EMAIL` | Backup alert inbox if the admin setting is empty |

Keep these values off GitHub. Do not paste secret keys into the admin panel.

## 8. Business details to confirm

These values are stored in Settings. Confirm them before launch, then update them whenever the office details change.

| Item | Current value |
| --- | --- |
| Website email | `anupamproperty2024@gmail.com` |
| WhatsApp | +91 8860736000 |
| Contact numbers | +91 9911896000, +91 8860736000, +91 9911576000, +91 8860586000 |
| Greater Noida office | 3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station, Greater Noida, Uttar Pradesh – 201308 |
| Faridabad office | F-74, Sector 88, Near St. Peter School, Neharpar, Greater Faridabad, Haryana |
| Established | 2005 |

Add Google Maps links in Settings when the office locations should open on the map.

## 9. Day-to-day instructions

### Add a property

1. Open **Properties → Add property**.
2. Enter the title, market, type, location, description and photographs.
3. Add a price only when it is confirmed. Otherwise leave price on request.
4. Save as draft while checking, then publish when it should appear on the website.

### Add a project or article

1. Open **Projects** or **Blogs**.
2. Add the name, text, photographs and SEO title or description if needed.
3. Enter a project RERA number only when it is verified.
4. Publish when the page is ready for the public website.

### Handle a new enquiry

1. Open **Enquiries**, or use the new-enquiry count on the dashboard.
2. Call or WhatsApp the person.
3. Update the status.
4. Add a private note if needed.
5. Export CSV when a spreadsheet is required.

A new enquiry also sends an email to the saved alert address.

### Change phone, WhatsApp or office details

1. Open **Settings**.
2. Update the fields.
3. Click **Save settings**.
4. Open the public website and check the header, footer and contact page.

### Change page text

1. Open **Pages**.
2. Choose the page.
3. Update the heading, description, body, photo or SEO text.
4. Save, then open **View** to check the public page.

### Change the enquiry alert inbox

1. Open **Settings**.
2. Update **Enquiry alert email**.
3. Save settings.
4. Click **Send test alert**.

### Change the admin password

1. Open **Account**.
2. Enter the current password and the new password. The new password must be at least 8 characters.
3. Save, then sign in again with the new password.

## 10. Content rules

- Publish only verified property, project and price details.
- Enter a RERA number only when it is verified.
- Do not use sample names for real listings.
- Keep Dholera hidden until that content is ready.
- Use clear photographs. JPG, PNG, WebP or iPhone HEIC. Large photos are resized automatically.
- After publishing, open the public page and check the text, photos, price and enquiry form.

## 11. Useful public links

Use these after launch.

| Page | Address |
| --- | --- |
| Home | https://www.anupamproperty.com/ |
| Buy property | https://www.anupamproperty.com/properties |
| Sell property | https://www.anupamproperty.com/sell |
| Real Estate Consultation | https://www.anupamproperty.com/consultation |
| YEIDA | https://www.anupamproperty.com/yeida |
| YEIDA plots | https://www.anupamproperty.com/yeida-plots |
| Greater Noida | https://www.anupamproperty.com/greater-noida-property |
| Projects | https://www.anupamproperty.com/projects |
| Site Maps | https://www.anupamproperty.com/site-maps |
| Gallery | https://www.anupamproperty.com/gallery |
| Compare | https://www.anupamproperty.com/compare |
| Blog | https://www.anupamproperty.com/blog |
| Contact | https://www.anupamproperty.com/contact |
| Privacy | https://www.anupamproperty.com/privacy |
| Terms | https://www.anupamproperty.com/terms |
| Sitemap | https://www.anupamproperty.com/sitemap.xml |
| Robots | https://www.anupamproperty.com/robots.txt |

Dholera links appear after Dholera is turned on in Settings.

## 12. If something stops working

| Problem | What to check |
| --- | --- |
| Website does not open | Vercel deployment and domain DNS |
| Admin login fails | Email, password, and that the Supabase user is still an admin |
| Enquiry form fails | Supabase keys on Vercel |
| Enquiry saved but no email | Resend API key, verified domain, and the alert email in Settings |
| Photo upload fails | Cloudinary keys on Vercel, and that the file is JPG, PNG, WebP or iPhone HEIC |
| New listing not visible | The listing must be published, and Dholera must be switched on for Dholera listings |
| Dashboard health shows a warning | Open the matching service and confirm its keys are still saved on Vercel |

## 13. Source code

The website code is stored in GitHub:

https://github.com/developerapgn-png/apgn

Developer setup notes are in `README.md`. This handover file is the client guide.

For any later code change, use the same environment variables, keep secrets private, and deploy again on Vercel.
