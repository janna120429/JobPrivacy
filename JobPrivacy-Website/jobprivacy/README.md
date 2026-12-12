# JobPrivacy – Job Applicant Data Protection Website

Course project: Data Privacy for Social Good

## How to run
No installation needed. **Extract the whole zip first** (do not open files from inside the zip), then open `index.html`. Keep the `css/` and `js/` folders next to the HTML files, or the pages will look unstyled. To host it, upload the whole folder to any static host (GitHub Pages, Netlify, school server).

## Structure
- `index.html` Homepage
- `about.html` Purpose and target beneficiaries
- `learn.html` Educational content, red flags, resume privacy, RA 10173 and rights
- `activities.html` Quiz, checklist, chat simulator, resume scanner (+ `js/activities.js`)
- `resources.html` Verified reporting agencies
- `privacy-policy.html` Privacy policy
- `css/style.css`, `js/main.js` shared styles and helpers

## Rubric coverage
| Rubric item | Where |
|---|---|
| Research and social issue relevance | Home, About, Learn (causes and effects) |
| Connection to RA 10173 | Learn (principles, key terms, rights), Privacy Policy |
| Educational content | Learn |
| Required features | All pages above |
| Functionality and interactivity | Activities page |
| Security and privacy | See below |
| Responsive design | `css/style.css` media queries, tested layouts for desktop, tablet, mobile |

## Security measures implemented
- Input validation: length limit (5,000 characters), control characters removed, minimum length check, empty-input handling.
- Output escaping: all dynamic output uses `textContent` through the `JP.el` helper; `JP.escapeHtml` is available for any future HTML output. No `innerHTML` with user data.
- Content Security Policy on every page: no inline scripts, no third-party code, `form-action 'none'`.
- `rel="noopener noreferrer"` on external links; `Referrer-Policy: no-referrer` via meta tag.
- No cookies, no analytics, no storage, no data sent anywhere (data minimization).
- Scanner masks matched values in its output.

## Before submitting
1. Secure the "JobPrivacy" title with your instructor (first come, first served).
2. Re-verify hotline numbers on `resources.html` against the agencies' official websites. Numbers can change.
3. Real hosting headers (e.g. `Content-Security-Policy`, `X-Content-Type-Options`) are better than meta tags if your host allows it.
4. Prepare your documentation and presentation using the sections above.

## Design notes
- One shared header, page banner and footer on every page, built on a single design system in `css/style.css` (colour tokens, cards, tables, timeline, tabs).
- Fully responsive (checked at 390 px and 1280 px), keyboard accessible, respects reduced-motion settings, print-friendly.
- No external fonts, images or libraries, so it works offline and complies with the Content Security Policy.
