# Vijay Academy

Next.js 16.5 App Router website using React 19, JavaScript, plain CSS, GSAP and Lucide. This application is self-contained. Automated deletion of the original React/Vite project was blocked by policy. To finish cleanup from the parent workspace, run `.\vijay-academy-nextjs\scripts\finish-cleanup.ps1` in PowerShell after stopping development servers. It removes the original app, moves Next.js into the workspace root, and runs tests and the production build. The root-folder commands below apply after that script completes.

## Development

Use Node.js 24.15+ in the Node 24 line or Node.js 22.22.2+ in the Node 22 line.

```powershell
cd "E:\Eklakshya Solutions\Dilpreet Walia Sir\Vijay Academy"
npm install
npm run dev
```

Open http://localhost:3000, or the URL printed in the terminal. Press Ctrl+C to stop the server. Use `npm ci` for subsequent installs from the lockfile.

## Production

Copy `.env.example` to `.env.local` and set `SITE_URL` to the real public origin before building. No production domain is assumed. Leaving it unset omits canonical/absolute social URLs and produces an empty sitemap. Setting it enables those URLs and the sitemap declaration in robots.txt.

```powershell
npm ci
npm test
npm run build
npm start
```

Deploy this folder as the project root on a Next.js-compatible Node host or Vercel. Configure SITE_URL before building. Use npm run build and npm start as the build/start commands. Home, faculty, programmes, results, admissions, and admin use request rendering. API routes require Node execution; static export is not configured.

## Structure

```text
app/          App Router pages, layout, global CSS and metadata routes
components/   Shared sections and interactive components
views/        Page compositions
data/         Academy, course, result, faculty and media data
lib/          Animation, validation, navigation and SEO helpers
public/       Original images, local fonts and font licenses
tests/        Self-contained interaction and regression tests
scripts/      Production HTTP verification
```

Routes: /, /about, /programmes, /results, /faculty, /admissions, /contact. Legacy hash bookmarks redirect to the equivalent paths after hydration.

Both contact messages and admission enquiries submit to the server-side `POST /api/enquiries` endpoint. Nodemailer sends the full enquiry to `ACADEMY.email` (currently `vijayacademy7@gmail.com`), the same address displayed in the footer. Contact messages include Reply-To for the visitor; admission enquiries include the mobile callback number and selected course. Course-specific enquiry buttons use this same admission flow.

The Contact page includes a responsive Google Maps embed using the complete campus address, including Tulsi Nagar, Kamalpur and PIN 146001. Both forms validate in the browser and on the server and prevent duplicate clicks while sending. With SQL configured, submissions are saved to the admin inbox before email delivery is attempted. If SMTP fails, the enquiry remains in the inbox and the visitor receives a saved confirmation. Without SQL configuration, the existing email-only flow remains available and requires SMTP acceptance before success.

## Gmail email delivery setup

The private `.env` file has been created in the project root with these settings:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=vijayacademy7@gmail.com
SMTP_FROM=vijayacademy7@gmail.com
SMTP_PASS=
```

1. Enable 2-Step Verification on the sending Google account, then create a [Google App Password](https://support.google.com/accounts/answer/185833).
2. Paste that app password after `SMTP_PASS=` in `.env`. Use an app password, not the normal Gmail account password. Spaces in Gmail's displayed app password are handled automatically.
3. Restart the development or production server. On a hosting service, set the same SMTP variables in its private environment settings and restart/redeploy.
4. Submit a contact message and an admission enquiry, then confirm both arrive in `vijayacademy7@gmail.com` (check Spam too).

Until `SMTP_PASS` is configured, email delivery fails. If SQL is configured and the enquiry was saved, the forms confirm receipt in the academy inbox without claiming email delivery; otherwise they retain the message and show a delivery error. SMTP credentials are server-only, `.env` is ignored by version control, and no credential may use a `NEXT_PUBLIC_` prefix. SMTP rejection/configuration errors are not exposed to visitors. The endpoint checks field lengths and course options, bounds request size, rejects cross-site browser requests and applies a per-instance IP burst limit when hosting proxy IP headers are available.

Tests mock SMTP acceptance/failure and do not send real emails. A live inbox delivery test is still required after configuring the app password.

Approved WebP images are served without resizing or recompression. Inter and Manrope are self-hosted using next/font/local. The supplied illustrative images and faculty artwork remain unchanged.

## Verification

```powershell
npm test
npm run build
npm start
# In a second terminal:
npm run verify:http
```

For another port, set `$env:TEST_BASE_URL = 'http://localhost:3001'` before the HTTP check. When checking a production-domain build, also set SITE_URL to the origin used when building.

Regression fixtures retain original rendered markup and content/stylesheet/image checksums. Tests no longer require the original React/Vite application. jsdom tests mock navigation, image and animation integrations; they do not replace browser visual, hydration, viewport or animation checks.

## Admin setup (MySQL)

The owner workspace is at **`/admin`**. It has Faculty, Results & achievers, Enquiry inbox, and Settings sections. There is no public registration endpoint.

1. Create an empty **MySQL 8+** or **MariaDB 10.11+** database and a database user. Use a dedicated database for this website. The setup account needs permission to create the tables in `database/schema.sql`.
2. Fill the private `.env` settings: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. For a remote SQL provider requiring TLS, set `DB_SSL=true` and supply its trusted CA through `DB_SSL_CA` if needed. Do not disable certificate verification. The app uses a bounded five-connection pool.
3. Set `ADMIN_EMAIL` to your owner login email and `ADMIN_PASSWORD` to a unique **12–128 character** admin password. This is independent of your Gmail/SMTP password. These settings initialize the account only; remove the bootstrap password from the environment after successful setup.
4. Run `npm run db:setup` from the project root. It creates tables, hashes the initial password with scrypt, and imports the existing six faculty and eight results. Repeating setup preserves an existing owner/password/content and does not resurrect deleted records. `.env.local` takes precedence over `.env`; existing shell values take precedence over both. Keep secrets out of Git.
5. Start or restart the Next.js app and visit `/admin`. For production, set `SITE_URL` to the exact HTTPS origin, build, and serve over HTTPS. The login cookie is HttpOnly, SameSite Strict, and Secure in production. Sessions expire after eight hours.
6. In **Settings**, supply the current password and choose a new password. Every existing session is revoked; sign in with the new password. Changing `ADMIN_PASSWORD` in the environment or rerunning setup does not override an existing password. For a lost password, use an authorized database administrator to replace the account hash using `hashPassword` from `lib/server/password.mjs` and delete that owner's sessions; there is no public password-reset backdoor.

In **Settings → Change your email**, enter the new owner login email and current password. Saving revokes all admin sessions; sign in with the new email and existing password. `ADMIN_EMAIL` only initializes the account; changing it or rerunning setup does not override the saved email. This setting changes the admin login address; public contact and enquiry delivery addresses are configured separately.

Faculty editing includes names, roles, subjects, qualifications, experience, initials, image labels, subject illustrations, display order, pictures, and a single spotlight selection. Results editing includes students, years, streams/exams, courses, exact display scores, normalized ranking scores, achievements, pictures, and display order. Lower display order comes first for faculty; results rank by numeric score. For marks such as `675 / 720`, use `93.75` as the comparable ranking score. New result years/streams become public filters automatically. Deleting all records is supported.

Uploaded JPEG/PNG/WebP pictures are limited to 2 MiB and 16 megapixels, decoded and re-encoded as WebP with metadata removed, and stored in the SQL `academy_media` table. No public filesystem uploads directory is needed. Database backups must include media blobs. Old/unreferenced pictures are retained so replacing a record does not break an existing public image URL; storage usage should be monitored and unreferenced media can be removed by an authorized database operator after checking content references.

Home, Faculty, and Results read the SQL content on each server request; successful edits also invalidate the affected public paths. Previously open pages show changes when refreshed or revisited; this is not a WebSocket/live broadcast system. Before SQL is configured, these pages show the original data. Once SQL settings are configured, connection/schema failures surface as errors rather than silently showing deleted seed records. Configure and initialize the database before enabling its settings in production.

The inbox stores both contact and admission enquiries, supports search, pagination, and New/Read/Contacted/Archived statuses, and shows SMTP delivery state. SQL storage happens first; a database failure prevents a success confirmation. SMTP failure after storage leaves the enquiry accessible and is recorded as failed. A process interruption may leave email status pending; pending means delivery is unconfirmed. Email is not retried automatically. Existing inbox data cannot be reconstructed from old emails automatically.

Admin endpoints validate their session on the server. Mutations also require an exact same-origin request. Login/password/image rate limits are stored in SQL and shared across instances. Host proxies must overwrite forwarded client-IP headers. The original public form IP limiter remains per instance. Provision platform-level abuse protection as appropriate. SQL-backed content means a durable database and database backups are now production requirements; a separate backend server or VPS is not required solely for this module.

Public endpoints: `POST /api/enquiries`, `GET /api/media/[id]`. Protected endpoints: `/api/admin/content/faculty`, `/api/admin/content/results` (GET/POST), corresponding `[id]` routes (PATCH/DELETE), `/api/admin/enquiries` (GET), `/api/admin/enquiries/[id]` (PATCH), `/api/admin/media` (POST), and `/api/admin/password` (POST). `/api/admin/login` is public but rate limited; logout revokes the session. The media GET route deliberately serves public faculty/achiever images only.

### Privacy and website terms

Public legal pages are served at `/privacy-policy` and `/terms-and-conditions` with the shared site frame, numbered contents links, update date, SEO metadata and sitemap entries. Set `SITE_URL=https://vijayacademy.in` in the production environment before building so the existing canonical/sitemap configuration uses the live domain. An unset SITE_URL omits canonical URLs and leaves the sitemap empty. No database migration is needed.

Admission enquiries require two initially unchecked declarations: the specified privacy acknowledgement and an adult student/parent/lawful guardian declaration. Shared validation enforces literal boolean `true` in both the browser and API. Missing declarations cannot reach email delivery or SQL storage. Existing contact submissions, SMTP delivery, SQL storage and inbox receipt behavior are preserved. The declarations are validated but are not added to the existing SQL schema or retained as a separate consent audit record. The contact form also links the notice and directs parents to submit a child's enquiry.

Owner confirmations still needed: the legal operating entity/registered-office details (the policy uses only the published academy contact address); a privacy/grievance contact and response procedure; actual hosting/database/email providers, locations and logging practices; enquiry retention across SQL, email and backups, deletion handling and security safeguards. Confirm the lawful basis and practical workflow for handling children's data. The adult declaration is not identity verification or verifiable parental consent. Before the relevant child-data provisions apply, establish a compliant verification process or another confirmed lawful route; do not rely on the declaration alone or assume an educational exemption applies to all enquiries. These operational details cannot be established by adding website text.

Legal wording reviewed against the [official DPDP Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf), including Rule 1's phased commencement and Rule 10 on verifiable parental consent. Content date: 10 December 2026. Update `data/legalPages.js` and the visible date in `components/LegalPage.jsx` when practices or applicable law change.

Validation: `npm test`, `npm run build`, then `npm run start` and (with the same `SITE_URL` supplied to the check) `npm run verify:http`. The HTTP check covers both legal routes, canonical metadata, contents anchors, shared footer links, sitemap inclusion and existing public routes. Real browser visual checks are separate; no real enquiry or email needs to be sent for these checks.

Implementation verification: production build passed. Generated production HTML passed checks for both legal pages, titles/descriptions, canonical URLs, indexability, heading hierarchy, contents anchors and the single shared header/footer; the generated sitemap contains all nine URLs. The suite has 119 passing tests and five failing old migration-baseline assertions (data/style integrity and Home/About/Faculty markup); all five were reproduced in an untouched HEAD checkout. Both legal routes returned HTTP 200 locally. The full HTTP sweep initially stopped on the existing home page because configured local MySQL was unavailable. The subsequent production build used the live SITE_URL and disabled database access only in the test process, leaving `.env` unchanged. Automatic approval review blocked the server restart, so the final HTTP sweep was not completed. The in-app browser was unavailable; rendered mobile/tablet/desktop appearance and browser console checks remain unverified.

Files added or modified for this feature:

- `app/privacy-policy/page.js`, `app/terms-and-conditions/page.js`: new public routes and page metadata.
- `data/legalPages.js`, `components/LegalPage.jsx`: policy wording, shared readable layout, contents links, contact details and update date.
- `components/Footer.jsx`, `app/content.css`: global policy links and scoped responsive styles using existing design tokens.
- `components/AdmissionEnquiry.jsx`, `lib/validation.js`, `app/api/enquiries/route.js`: required, accessible acknowledgement controls and strict client/server validation.
- `components/ContactForm.jsx`: privacy notice link and guidance for a child's enquiry.
- `lib/seo.js`, `app/sitemap.js`: legal metadata and two additional sitemap URLs without changing existing routes or origin behavior.
- `tests/legal-pages.test.jsx`, `tests/interactions.test.jsx`, `tests/enquiries-api.test.js`, `tests/data.test.js`, `tests/parity.test.jsx`, `scripts/verify-http.mjs`: legal-page coverage, consent rejection/success/reset checks, updated sitemap expectations and exclusion of the approved admission notice from the old markup comparison.
- `README.md`: implementation details, owner confirmations and verification instructions.

### Admin integration verification

`npm test` includes owner-session/authorization, input-validation, SQL enquiry-failure behavior, public-content, and admin-interface checks. `npm run verify:admin` exercises real HTTP/SQL CRUD, uploads, public updates, password rotation, inbox statuses, and logout. It is restricted to a **local disposable database/server**, never production: set `ADMIN_TEST_DISPOSABLE_DATABASE=true`, `ADMIN_TEST_EMAIL`, `ADMIN_TEST_PASSWORD`, and `TEST_BASE_URL` to that test instance. Start the test server with a deliberately unavailable SMTP transport (for example, loopback host and closed port with dummy nonempty credentials), since the check submits a test enquiry. It temporarily changes the test owner's password and restores it. Use a separate test database; test enquiries and unreferenced test images remain there. Browser visual verification is separate from these HTTP/jsdom tests.
