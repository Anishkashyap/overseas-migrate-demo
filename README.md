# Overseas Migrate – Website

Static, dependency-free site (HTML5 + CSS3 + vanilla JS). Deploy the folder as-is to Netlify, Vercel, GitHub Pages, Cloudflare Pages or any web host.

```
index.html        Page markup (SEO meta, JSON-LD, sections, popup form)
css/styles.css    Design system + all styles
js/main.js        Loader, nav, carousel, form, scroll effects
images/           Optimised hero + landmark images
favicon.svg
google-sheets/Code.gs  Apps Script that writes form leads into a Google Sheet
```

## Before going live – replace the placeholders

| What | Where |
|---|---|
| WhatsApp business number (country code + number, digits only) | `CONFIG.whatsappNumber` in `js/main.js`, and the fallback `wa.me/919999999999` links in `index.html` |
| Form submissions endpoint | `CONFIG.formEndpoint` in `js/main.js` |
| Phone, email, address, hours | Footer in `index.html` + JSON-LD block in `<head>` |
| Domain / OG image URL | `<head>` in `index.html` (use absolute URLs after deploy) |

### Send form data to Google Sheets
1. Create a new Google Sheet (e.g. "Overseas Migrate Leads").
2. In the sheet open **Extensions → Apps Script**, delete the sample code and paste the contents of `google-sheets/Code.gs`. Save.
3. (Optional) set `NOTIFY_EMAIL` in the script to get an email for each lead.
4. Click **Deploy → New deployment → Web app**, set *Execute as*: **Me** and *Who has access*: **Anyone**, then **Deploy** and authorise when asked.
5. Copy the **Web app URL** (ends with `/exec`) and paste it into `CONFIG.formEndpoint` in `js/main.js`.
6. Submit the form once. A `Leads` tab with headers is created automatically and each submission is added as a row.

If you edit the script later, use **Deploy → Manage deployments → Edit → New version** so the same URL keeps working.

### Other form handling
Any service that accepts a JSON `POST` (Formspree, Getform, Make/Zapier webhook, your own API) also works in `CONFIG.formEndpoint`. While it is empty, the visitor must send a draft in their email app. Verify the recipient and phone before launch. Add the exact HTTPS endpoint origin to connect-src in each hosting configuration if enabling a backend.

### Behaviour notes
- The popup opens automatically after the loader finishes, and can be closed with the ✕, `Esc`, or by clicking outside. It does not reopen in the same browser session once a form was submitted.
- Carousel: auto-rotates every 6 s (`CONFIG.carouselInterval`), pauses on hover/focus/hidden tab/open popup, supports prev/next, dots, pause button, arrow keys and touch swipe. Autoplay is off for users with *reduced motion* enabled.

## Local preview
```
python3 -m http.server 8080   # then open http://localhost:8080
```
