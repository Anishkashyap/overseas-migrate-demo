# OCP website on Cloudflare Pages

## Activate enquiries

Email delivery is disabled. The website only accepts enquiries when all four Pages settings are present. Until then visitors see an unavailable notice.

1. In the organization's Google account create a new private [Google Sheet](https://sheets.new). Keep General access restricted. Grant access only to authorised staff. Editors of a bound spreadsheet can access its script and secrets.
2. Open **Extensions → Apps Script**. Replace the sample with the contents of [Code.gs](google-sheets/Code.gs). Save, select **setup**, run it once and authorise. Copy LEAD_SECRET from Project Settings → Script properties directly into the Cloudflare secret field. Never paste secrets into chat, Git or frontend files.
3. Select **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**. Copy the URL ending in /exec. The script checks a shared secret before accessing records. Keep the spreadsheet itself private. For changes use Manage deployments → Edit → New version.
4. In the [Cloudflare dashboard](https://dash.cloudflare.com/) add a Managed Turnstile widget for the exact production hostnames. Include www.overseasmigrate.com and the apex if both serve the form.
5. Connect this repository to a **Pages** project. Select no framework, build command **sh build.sh**, output **dist**, root the repository root. The previous Wrangler configuration used Workers static assets. Do not deploy dist alone or use a Workers-only build, as Pages must bundle functions/api/leads.js too.
6. Under Pages project Settings → Variables and Secrets add the following production settings and redeploy. Leave preview deployments unconfigured or use separate test resources.

| Setting | Value | Storage |
|---|---|---|
| TURNSTILE_SITE_KEY | Widget site key | Plain text |
| TURNSTILE_SECRET_KEY | Widget secret | Secret |
| SHEET_URL | Google web app /exec URL | Secret |
| LEAD_SECRET | Generated script property | Secret |

7. Before switching the domain, test on a staging hostname allowed in Turnstile. Check /api/leads returns only a public site key. Submit synthetic enquiries from home, about and contact. Confirm one Leads row per submission with IST time, consent, ID and New status. Test the status dropdown. Check the unavailable state with missing settings. No email is sent.
8. Confirm business phone, WhatsApp (replace 919999999999 throughout), contact details, privacy notice and retention period with the client. Connect the custom domain under Pages. Preserve existing mail DNS records. Limit spreadsheet sharing and schedule private backups with the owner.

## Operations

The Leads tab is created on first successful submission. Preserve the header order. Staff can update columns J through M. Retry protection uses the same request ID while an unchanged submission remains in the open page. Apps Script cache limits new entries per phone to three in ten minutes on a best-effort basis. For additional protection configure an edge rate limit on POST /api/leads. If either secret changes update Pages and redeploy.

## Local checks

Run **sh build.sh** and **node test-leads.mjs** (Node 22+). Tests use mocked services. A static preview alone cannot run the form backend. Use **npx wrangler pages dev dist** with separate test credentials in .dev.vars for integration testing.
