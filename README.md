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

Deploy this folder as the project root on a Next.js-compatible Node host or Vercel. Configure SITE_URL before building. Use npm run build and npm start as the build/start commands. Request-rendered programme, result and admission pages require a Node server; static export is not configured.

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

The Contact page includes a responsive Google Maps embed using the complete campus address, including Tulsi Nagar, Kamalpur and PIN 146001. No Google API key is required for this embed. Both forms validate in the browser and on the server, prevent duplicate submissions while sending, preserve entries on failure, and show success only after the mail server accepts the academy recipient. Messages are emailed without being stored in a website database.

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

Until `SMTP_PASS` is configured, the endpoint returns a delivery error and the forms retain the message; they never claim it was sent. SMTP credentials are server-only, `.env` is ignored by version control, and no credential may use a `NEXT_PUBLIC_` prefix. SMTP rejection/configuration errors are not exposed to visitors. The endpoint checks field lengths and course options, bounds request size, rejects cross-site browser requests and applies a per-instance IP burst limit when hosting proxy IP headers are available.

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

Regression fixtures retain original rendered markup and content/stylesheet/image checksums. Tests no longer require the original React/Vite application. jsdom tests mock navigation, image and animation integrations; they do not replace browser visual, hydration, viewport or animation checks. Browser checks remain unverified because no browser was available during the audit.
