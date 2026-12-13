# Seapebbles Design & Build — website front end

Handover notes for the developer taking the site live. Version 1.0, December 2026.

The design and front end are complete for two pages: the home page and the services page. Everything below lists what is built, how it is organised, and what still needs a back end or a decision from the client.

---

## 1. What is included

| Path | Contents |
|---|---|
| `index.html` | Home page |
| `services.html` | Services page |
| `assets/css/style.css` | All styles. Colours, fonts and spacing are CSS variables at the top of the file |
| `assets/js/main.js` | Interactions: smooth scroll, header state, mobile menu, reveal animations, video modal, gallery, service-area map, multi-step quote form, services tabs |
| `assets/vendor/` | GSAP 3 + ScrollTrigger (animation) and Lenis (smooth scroll), stored locally, no CDN |
| `assets/fonts/` | Plus Jakarta Sans, self-hosted (`woff2`) |
| `assets/img/` | Project photographs (WebP) and the logo |
| `assets/video/` | Hero reel and featured project film (MP4) with poster images |
| `robots.txt`, `sitemap.xml` | Search engine files for the final domain |

Plain HTML, CSS and JavaScript. There is no framework, no package manager and no build step.

## 2. Running it locally

Any static file server works. From the project folder:

```bash
python3 -m http.server 8000      # then open http://localhost:8000
# or
npx serve .
```

Opening `index.html` directly from the file system also works, but videos and the form behave more reliably through a local server.

## 3. Hosting requirements

- Static hosting is enough: Nginx, Apache, cPanel, or any CDN-backed host.
- HTTPS required.
- Total size is about 11 MB, most of it the two videos in `assets/video/`. Serve them with HTTP range requests enabled (default on most servers) so they start playing quickly.
- Recommended caching: long cache (for example 30 days) for `assets/`, short cache for the HTML files.
- Recommended security headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. If you add a Content-Security-Policy, note that each page has one small inline script (`document.documentElement.classList.add('js')`) and inline JSON-LD blocks.

## 4. Back end work needed

### 4.1 Quote form (both pages)

The form is a three-step "project planner" with client-side validation already done. It does not send anything yet.

To connect it, set the `data-endpoint` attribute on the `<form id="planner">` element in **both** `index.html` and `services.html`:

```html
<form id="planner" data-endpoint="https://your-api.example/quote" ...>
```

`main.js` sends a `POST` request with a JSON body (`Content-Type: application/json`) to that URL and shows the thank-you step when the response is `2xx`. If the request fails, the form stays open and asks the visitor to call +1 (416) 624-3026. While `data-endpoint` is empty, the form only shows the thank-you step. Fields sent:

| Field | Type | Notes |
|---|---|---|
| `project` | string | Required. Project type picked in step 1 |
| `start` | string | Required. When the client wants to start |
| `city` | string | Required. City in the GTA |
| `name` | string | Required |
| `phone` | string | Required |
| `email` | string | Optional, validated as an email when filled in |
| `notes` | string | Optional |

Decisions needed from the client before building the endpoint:

1. Who receives each enquiry by email.
2. Whether enquiries are also stored (database or CRM).
3. Whether the customer gets an automatic confirmation email.
4. Spam protection: a honeypot field, rate limiting, or a captcha service.

A form service (Formspree, Getform, Basin) can also be used instead of a custom endpoint. Paste its URL into `data-endpoint`.

### 4.2 Content still to confirm

- **Email address** and **office address** are not shown anywhere yet. Add them to the footer of both pages and to the `address` block of the JSON-LD.
- Business hours, if the client wants them shown.

## 5. SEO set-up

Already in place:

- Unique `<title>` and meta description on each page.
- Canonical URL, Open Graph and Twitter card tags (absolute URLs).
- JSON-LD structured data: `GeneralContractor` (phone, service area of 16 GTA cities matching the map, services, social profiles) on both pages, `WebSite` on the home page, `BreadcrumbList` on the services page.
- `robots.txt` and `sitemap.xml`.
- Semantic headings, `alt` text on content images (decorative images use empty `alt`), and a self-hosted font with `preload`.

The final domain is set to **https://www.seapebblesdesignbuild.com**. If the site launches on a different domain, replace it in:

- `index.html` and `services.html`: canonical, `og:url`, `og:image` and the JSON-LD blocks
- `robots.txt` and `sitemap.xml`

After launch:

1. Verify the domain in Google Search Console and submit `sitemap.xml`.
2. Add analytics (Google Analytics 4 or similar) if the client wants traffic reports.
3. Make sure the Google Business Profile links to the new site.

## 6. Editing guide

- **Colours and fonts:** variables in `:root` at the top of `assets/css/style.css`.
- **Phone number:** `tel:+14166243026` links in both HTML files.
- **Social links:** Instagram and TikTok links in both footers.
- **Service areas on the map:** the city buttons and the map are in the "Where we build" section of `index.html`; the pin animation is in the service-area map section of `main.js`. If cities change, update the `areaServed` list in the JSON-LD too.
- **Images:** WebP files in `assets/img/`. Keep the same file names, or update the `src` and `alt` attributes.
- **Animations:** respect `prefers-reduced-motion`; all motion is in `main.js` under clearly named sections.

## 7. Browser support

Current versions of Chrome, Safari (macOS and iOS), Edge and Firefox. Layout is responsive from 320 px phones to large desktops.

## 8. Third-party licences

| Asset | Licence |
|---|---|
| GSAP 3 and ScrollTrigger | GSAP standard licence, free for commercial use |
| Lenis | MIT |
| Plus Jakarta Sans | SIL Open Font License 1.1 |
| Icons (Solar and Phosphor sets via Iconify) | MIT |

Project photographs and videos belong to Seapebbles Design & Build.
