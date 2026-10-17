SEAPEBBLES DESIGN & BUILD — WEBSITE (Home + Services)
=====================================================

HOW TO RUN ON LOCALHOST
-----------------------
Option A – VS Code (easiest)
  1. Unzip the folder.
  2. Open the "seapebbles-website" folder in VS Code.
  3. Install the "Live Server" extension, right-click index.html > "Open with Live Server".
  4. It opens at http://127.0.0.1:5500

Option B – Python (already on most computers)
  1. Open a terminal inside the unzipped folder.
  2. Run:   python -m http.server 8000      (Mac/Linux: python3 -m http.server 8000)
  3. Open http://localhost:8000 in Chrome.

Option C – Node
  npx serve .        then open the address it prints.

(Double-clicking index.html also works, but a local server is better for the videos.)

WHAT'S INSIDE
-------------
index.html            Landing page
services.html         Services page
assets/css/style.css  All styles (colours/fonts are variables at the top)
assets/js/main.js     Animations, menu, map, video player, project planner form
assets/vendor/        GSAP + ScrollTrigger (animation) and Lenis (smooth scroll), stored locally
assets/fonts/         Plus Jakarta Sans (Google Font, self-hosted)
assets/img/           Project photos from the current Seapebbles website (WebP)
assets/video/         Hero reel + Scixxorhands project film, made from the real project photos

THINGS TO CONNECT BEFORE GOING LIVE
-----------------------------------
1. Quote form: open index.html and services.html, find  data-endpoint=""
   and paste a form service URL (e.g. Formspree / Getform / your backend).
   Until then, the form shows the thank-you screen but does not send anything.
2. Email address and office address were not on the current site, so they are not shown.
   Add them in the footer once the client confirms them.
3. Icons are from the Iconify "Solar" set (MIT licence) and Phosphor for social logos (MIT).
