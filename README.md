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

The admission form remains frontend-only: it validates and displays confirmation without sending or storing enquiries. Its success message explains this. Integrate a real submission service in components/AdmissionEnquiry.jsx when needed.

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
