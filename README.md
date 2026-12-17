# Mesquite DJ Co

Static marketing site for Mesquite DJ Co, an Austin wedding and party DJ. Plain HTML, CSS, and JavaScript. No build step. Upload the files to Hostinger `public_html` (or a subdomain folder) and it runs.

Tagline: Boots on the floor. Hands in the air.

## Local preview

Any static server works. From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

Do not open files with `file://` if you can help it. Root-relative paths on `404.html` expect a real host.

## Folder structure

```
index.html                 Home
index.md                   Markdown twin (also about/, contact/, weddings/, ...)
weddings/index.html
parties/index.html         Private parties, holiday, corporate
lessons/index.html         First dance lessons
gallery/index.html         14 past-event photo placeholders
about/index.html
contact/index.html         Full booking form
terms/index.html           Plain site terms (not a booking contract)
404.html
sitemap.xml
robots.txt                 Allow + Content-Signal search=yes, ai-train=no
llms.txt                   Plain facts for AI / chat crawlers
.well-known/mcp/server-card.json   SEP-1649 MCP server card
.htaccess                  Cache, 404, Markdown negotiation, Link header, HTTPS (commented)
assets/css/styles.css      All design tokens, layout, themes
assets/js/site.js          Nav, date min, validation, inquiry submit, WebMCP tools
assets/images/             Atmospheric photos (jpg + webp)
assets/icons/              Favicon, apple touch icon, and avatars
assets/logos/              Header lockup and source logo files
inquiry.php                Validates the form, then posts to the Apps Script web app
inquiry-config.php         Committed Apps Script URL (placeholder until you deploy)
apps-script/Code.gs        Paste this into Google Apps Script as matt@
copy/                      Editable copy source (plain text)
copy/social-profiles.txt   Instagram / Facebook / Google Business URLs to fill
```

Nav: Home, Weddings, Parties, Lessons, Gallery, About, Check your date. Footer also links Contact and Terms.

## Where to edit copy

1. Change the matching file in `copy/`.
2. Paste the same wording into the HTML between comments like `<!-- COPY:start home.hero -->`.

Live pages are the HTML. The `copy/` folder is the checklist so you do not hunt through markup.

Do not use em dashes in copy or UI text.

### Placeholders to replace with real facts

Never invent client names, venues, awards, or years.

| Placeholder | Where |
| --- | --- |
| `[PRICE]` | `weddings/index.html` packages and add-ons |
| `[REVIEW 1]` `[REVIEW 2]` `[REVIEW 3]` | Home |
| `[PHOTO: MATT WARD]` `[PHOTO: GEAR]` | About |
| `[PHOTO 1]` through `[PHOTO 14]` | Gallery |
| `[EVENT TYPE]` `[VENUE / CITY]` | Gallery captions |
| Inquiry mail | `inquiry.php` posts to a Google Apps Script web app that emails `matt@mesquitedj.co`. Put the `/exec` URL in `inquiry-config.php` and commit it. |
| `PLACEHOLDER_NOT_LIVE` sameAs | JSON-LD social/directory URLs. Fill from `copy/social-profiles.txt`. Do not invent live profile URLs. |

Live contact (already in footer, Contact, schema, and `llms.txt`):

- Email: `matt@mesquitedj.co`
- Phone: `(512) 522-3386` (Google Voice), `tel:+15125223386`
- Reply: within 24 hours

Former name (About story and footer only, never the hero): "Mesquite DJ Co was formerly Reformed Rocker Productions."

## Prices

Wedding package and add-on prices are `[PRICE]` on `weddings/index.html` and in `copy/weddings.txt`. Change both.

## Photos

Atmospheric images live in `assets/images/`. Prefer a `.webp` plus `.jpg` fallback (already wired with `<picture>`).

- Hero, dance floor, ceremony, cocktail, booth, venue lights: lifestyle brand images. They are not labeled as named past clients.
- About Matt: keep the marked `[PHOTO: MATT WARD]` block until you have a real photo. Do not drop in a generated lookalike.
- Gallery: replace each `[PHOTO n]` frame with a real event photo. Keep captions honest.

Men in cowboy boots should wear full-length jeans or dress pants, never shorts. Jeans should cover the boot shafts, not bunch high on the calf. Bride images should show white cowboy boots with a little rhinestone sparkle. On first-dance photos, the gown should drape over the boot shafts so only the toe shows.

## Booking form

Every full form posts to `/inquiry.php`. That script validates the fields, then POSTs JSON to a Google Apps Script web app. The script, running as `matt@mesquitedj.co`, emails the note to that inbox. The page shows “I got it” only when `/inquiry.php` returns `{"ok":true}` after the Apps Script accepts the send. Any other response leaves the form filled in and shows an error. The site deploys from Git only. No Hostinger password file.

Fields: name, email, phone, event date, venue/city, event type, guest count, message. Native date picker. Client-side validation. Honeypot field `_gotcha`.

The Home hero card is a short form (date, type, venue). It copies those values into the full form on the same page, or sends them to Contact if JavaScript is off.

Hostinger `mail()`, outbound port 25, FormSubmit, and a server-only `mail-config.php` are not used. Those paths either drop mail for this Google Workspace domain or need a file that Git deploys never write.

### Create the Apps Script (once)

Sign in to Google as **matt@mesquitedj.co**. The script must send from that mailbox.

1. Open [script.google.com](https://script.google.com).
2. **New project**. Name it `Mesquite DJ Co inquiries`.
3. Delete the starter `myFunction` code.
4. Paste the full contents of `apps-script/Code.gs` from this repo.
5. **Save** (disk icon or Ctrl/Cmd+S).
6. **Deploy** → **New deployment**.
7. Click the gear next to **Select type** → **Web app**.
8. Description: `Inquiry mailer`.
9. **Execute as:** Me (`matt@mesquitedj.co`).
10. **Who has access:** Anyone.
11. **Deploy**.
12. Google asks for permission. Choose the `matt@mesquitedj.co` account → **Allow** (it needs to send email).
13. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfycb…/exec`.

If you change `Code.gs` later, use **Deploy** → **Manage deployments** → the pencil → **New version**, or the live `/exec` URL keeps serving the old code.

### Put the URL in Git

1. Open `inquiry-config.php`.
2. Replace `YOUR_APPS_SCRIPT_WEB_APP_URL` with the `/exec` URL from the deploy dialog. Keep the quotes.

```php
return [
    'apps_script_url' => 'https://script.google.com/macros/s/AKfycbYOUR_ID/exec',
];
```

3. Commit and push. Hostinger Git deploy picks it up. Do not put an app password or mailbox password in this repo.
4. Open the `/exec` URL in a browser. You should see JSON `{"ok":false,"service":"mesquitedj-inquiry","error":"POST only"}`. If you get a Google sign-in page, the web app is not set to **Anyone**.
5. Send a test from `/contact/`. Check `matt@mesquitedj.co`, including spam. Reply goes to the visitor.

Until the placeholder is replaced, `/inquiry.php` returns 503 and the form shows an error. It does not pretend the note sent.

## Domain and SEO

Canonical host is **https://mesquitedj.co** (apex, no `www`). That is the intended public domain. It is wired in:

- `<link rel="canonical">`, Open Graph, and Twitter cards on each page
- LocalBusiness / EntertainmentBusiness JSON-LD (`url`, `image`, `email`, `telephone`, Austin TX, area served, former name Reformed Rocker Productions, `sameAs` placeholders until real profiles exist)
- FAQPage JSON-LD on Home and Weddings (matches visible FAQ text)
- `sitemap.xml` (every URL has `lastmod`), `robots.txt` (Content-Signal `search=yes, ai-train=no`), and `llms.txt`
- WebMCP tools `check_date` and `send_inquiry` (JS `registerTool` plus form `toolname` / `tooldescription`)
- `/.well-known/mcp/server-card.json` (SEP-1649): name, version, endpoint, capabilities
- Markdown twins of key pages; Apache serves them when `Accept: text/markdown`
- Homepage `Link` header (RFC 8288) pointing at `/llms.txt` and `/index.md`

If Hostinger also serves `www.mesquitedj.co`, 301 it to the apex. Uncomment the rewrite block in `.htaccess` after SSL is on. If the live domain ever changes, search-replace `https://mesquitedj.co` in those files.

Each page has a unique title, meta description, Open Graph, Twitter card, and canonical URL. Visible NAP (name, Austin, phone, email) is in the footer and on Contact. Images have alt text. Pages link to each other from body copy, nav, and footer.

`llms.txt` is a plain-facts file at the site root for AI and chat crawlers (who, where, services, contact, differentiators). It is not a ranking trick. Keep it honest. No invented reviews, awards, or years.

Paid ads are not required. Organic search and AI/chat discovery are the plan.

### After the site is live on https://mesquitedj.co

1. **Google Search Console.** Add the apex property `https://mesquitedj.co`, verify (HTML file or DNS), submit `https://mesquitedj.co/sitemap.xml`. Use URL Inspection on Home, Weddings, and Contact.
2. **Bing Webmaster Tools.** Import the Search Console property or add the site, then submit the same sitemap.
3. **Google Business Profile.** Create or claim the Austin, TX listing for Mesquite DJ Co. Match the site NAP: Austin, `(512) 522-3386`, `https://mesquitedj.co`. Categories such as DJ service / event DJ. Do not invent reviews or hours you do not keep.

## Hostinger

No Node, no npm, no database. Static files plus `inquiry.php`. Hostinger still honors `.htaccess` for headers and content negotiation.

### Hidden files (required)

hPanel File Manager hides names that start with a dot unless you turn on **Show hidden files**. FTP/SFTP clients often skip them too. If these two do not land in `public_html`, agent and crawler features break:

| Must exist on the server | What it does |
| --- | --- |
| `public_html/.htaccess` | Security headers, Markdown `Accept` negotiation, homepage `Link` header, MIME types, optional HTTPS redirect |
| `public_html/.well-known/mcp/server-card.json` | SEP-1649 MCP server card at `https://mesquitedj.co/.well-known/mcp/server-card.json` (HTTP 200) |
| `public_html/.well-known/.htaccess` | Lets Apache serve the `.well-known` directory |

Upload the **contents** of this repo into `public_html`, including those dot paths. Do not wrap them in an extra folder. After upload, confirm in File Manager (hidden files on):

- `.htaccess` sits next to `index.html`
- `.well-known/mcp/server-card.json` is present (folder `.well-known`, then `mcp`)

If File Manager still blocks the folder, create `.well-known/mcp/` by hand and upload `server-card.json` into it.

### Steps

1. In hPanel, point **mesquitedj.co** at the site (apex). Add a `www` CNAME or alias only if you will 301 it to the apex.
2. Upload everything in this folder into `public_html`, including `.htaccess` and `.well-known/`.
3. Turn on SSL, then uncomment the HTTPS and www-to-apex rewrite in `.htaccess` (leave `RewriteEngine On` as it already is; that engine is also used for Markdown negotiation).
4. Finish the Apps Script steps under Booking form, commit the `/exec` URL in `inquiry-config.php`, then send a test from `/contact/`. Confirm the page shows “I got it” only after that successful send, and check `matt@mesquitedj.co` including spam.
5. Paste live Instagram / Facebook / Google Business URLs into `copy/social-profiles.txt` and replace `PLACEHOLDER_NOT_LIVE` in JSON-LD. Do not invent profiles.
6. Test in a browser: `/`, `/about/`, `/contact/`, `/terms/`.
7. Test with curl (from your machine, after DNS and SSL):

```bash
curl -sI https://mesquitedj.co/ | grep -i Link
curl -sI -H "Accept: text/markdown" https://mesquitedj.co/
curl -sI https://mesquitedj.co/.well-known/mcp/server-card.json
curl -s https://mesquitedj.co/robots.txt
```

Expect: homepage `Link` pointing at `/llms.txt` and `/index.md`; Markdown responses with `Content-Type: text/markdown`; server card HTTP 200 and `application/json`; robots `Content-Signal: search=yes, ai-train=no`.

Also hit `/contact/`, `/weddings/`, `/llms.txt`, `/sitemap.xml`, and a bad URL (should show `404.html`).

## Design notes

Ivory, champagne gold, charcoal, leather/mesquite. Headlines in Marcellus, italic accents in Cormorant Garamond, body in Manrope. Google Fonts only.

Section rooms:

- Weddings: elegant country
- Parties (top): dark club energy
- Corporate: clean professional

Subtle motion only. `prefers-reduced-motion` is respected.
