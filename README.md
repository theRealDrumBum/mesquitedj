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
wedding-music-guide/       Ceremony, first dance, parent dances, reception planning hub
parties/index.html         Private parties, holiday, corporate
lessons/index.html         First dance lessons
gallery/index.html         Real past-event photos with filters
venues/index.html          Venues I have already played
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
assets/js/site.js          Nav, date min, validation, inquiry submit, analytics events, sticky mobile bar, WebMCP tools
includes/site-nav.html     Single primary menu snippet stamped into every HTML page
includes/site-footer.html  Single footer snippet stamped into every HTML page
tools/stamp-includes.py    Copies those snippets into every HTML page so the markup stays in sync
assets/data/wedding-music-guides.json  Guide registry for hub cards and future routes
assets/images/             Atmospheric photos (jpg + webp)
assets/images/events/      Real event photos (jpg + webp)
assets/images/heroes/      Lighter WebP copies of the hero images, plus phone sizes
assets/icons/              Favicon, apple touch icon, and avatars
assets/logos/              Header lockup (PNG plus a small WebP) and source logo files
inquiry.php                Older SMTP mailer. The forms no longer post to it.
mail-config.example.php    SMTP settings template for inquiry.php. Unused by the forms.
copy/                      Editable copy source (plain text)
copy/social-profiles.txt   Instagram (live), Facebook / Google Business URLs to fill
```

Nav: Home, Weddings, Parties, Lessons, Gallery, About, Guides (Music, Venues), Check your date. Footer also links Venues, Contact, and Terms.

The primary menu lives in one file: `includes/site-nav.html`. The footer lives in one file: `includes/site-footer.html`. Every HTML page, including `404.html`, already contains the stamped markup between `<!-- INCLUDE:start site-nav -->` and `<!-- INCLUDE:end site-nav -->`, and the same for the footer. The menu is in the HTML, so it works with JavaScript off and for crawlers. `assets/js/site.js` only opens the mobile Menu and the Guides dropdown.

To change a label or link:

1. Edit `includes/site-nav.html` or `includes/site-footer.html`.
2. Run `python3 tools/stamp-includes.py`.
3. Run `python3 tools/stamp-includes.py --check` to confirm every page matches.

Do not edit the menu or footer by hand on a single page. The next stamp overwrites those regions.

## Where to edit copy

1. Change the matching file in `copy/`.
2. Paste the same wording into the HTML between comments like `<!-- COPY:start home.hero -->`.

Live pages are the HTML. The `copy/` folder is the checklist so you do not hunt through markup.

Do not use em dashes in copy or UI text.

### Voice and genre list

First person, Matt: "I", not "we". "We" is fine only after his partner has been introduced in that section (the first dance lessons copy), or when a customer is speaking (FAQ questions, reviews).

The genre list is the same everywhere, in this order: country, EDM, Top 40, and party classics. West Coast Swing is a dance style, not a music genre. Keep it with dancer, lessons, and floor-reading copy.

### Still waiting on real facts

Never invent client names, venues, awards, years, counts, or reviews. There are no price or review placeholders left. What is still open is marked with HTML comments:

| Comment | Where | What it needs |
| --- | --- | --- |
| `<!-- PARTNER: ... -->` | Home (Why Matt, lessons), Weddings (lessons), Lessons (hero) | The partner's name and a photo. Do not invent a name. |
| `<!-- PORTRAIT: ... -->` | Home "Why Matt", About story | Filled with real Matt booth portraits (`matt-booth-portrait`, `matt-cowboy-hat-dance-floor`). Never present an atmospheric image as Matt. |
| `<!-- INSURANCE: ... -->` | Weddings and Contact booking blocks | One true line, only if a policy is in place. Nothing is published now. |

JSON-LD `sameAs` lists Instagram only. Add Facebook and Google Business URLs from `copy/social-profiles.txt` when they are real. Do not invent live profile URLs.

Live contact (already in footer, Contact, schema, and `llms.txt`):

- Email: `matt@mesquitedj.co`
- Phone: `(512) 522-3386` (Google Voice), `tel:+15125223386`
- Instagram: `@mesquitedjco`, `https://www.instagram.com/mesquitedjco/` (footer, Contact, Gallery, JSON-LD `sameAs`)
- Reply: within 24 hours

Former name (About story, footer, and the Home reviews note, never the hero): "Mesquite DJ Co was formerly Reformed Rocker Productions." Matt DJs as DJ Warden. That name is on About and above the Home reviews so readers can connect the two.

## Reviews

The three reviews on Home are real. They are quoted word for word from the old site, reformedrocker.pro, with the names, sources, and dates shown there. Do not reword, shorten, or merge them. Do not add star ratings, review counts, or `Review` / `AggregateRating` JSON-LD. Never add an invented review. The same three are in `copy/home.txt` and `index.md`.

## Prices

Prices are live. The master list is in `copy/shared.txt` under PRICES. When a price changes, change it everywhere it appears:

- `weddings/index.html`: packages, add-ons, booking block, lessons blurb, and the three description meta tags
- `lessons/index.html`: the four lesson cards and the meta description
- `parties/index.html`: the Rates section and the meta description
- `contact/index.html`: the travel line in the booking block, and the budget choices in the form
- The budget choices also sit in every other inquiry form and in the `send_inquiry` tool description in `assets/js/site.js`
- `copy/shared.txt`, `copy/weddings.txt`, `copy/lessons.txt`, `copy/parties.txt`, `copy/contact.txt`, `copy/faq.txt`
- `index.md`, `weddings/index.md`, `lessons/index.md`, `parties/index.md`, `contact/index.md`, `llms.txt`

Booking terms on Weddings and Contact: 30% retainer, balance due 14 days before the event, written contract for every booking, backup gear at every event.

## Photos

Atmospheric images live in `assets/images/`. Real event photos live in `assets/images/events/`. Prefer a `.webp` plus `.jpg` fallback (already wired with `<picture>`).

- Hero, dance floor, ceremony, cocktail, venue lights: lifestyle brand images. They are not labeled as named past clients.
- Real photos are used in the Gallery, both About frames, the Gallery and Contact heroes, the Weddings MC section, and the Home "Why Matt" section.
- About Matt: use the real booth portraits in assets/images/events/. Do not drop in a generated lookalike.
- Hero images load from `assets/images/heroes/`: a lighter full-size WebP, an 800px WebP for phones, and for Home a portrait crop for phones. The `.jpg` next to the original is the fallback. If you replace a hero photo, re-export those files too.
- Everything below the hero has `loading="lazy"`. Every `<img>` has `width` and `height` so the page does not jump while photos load.
- Gallery: each photo is a `<figure class="shot">` with `data-event-kind` set to `floor`, `booth`, or `ceremony` for the filter buttons. To add one, copy a figure, point it at the new files, and set real `width` and `height`. Keep captions honest. File names and captions do not name clients or venues.

Men in cowboy boots should wear full-length jeans or dress pants, never shorts. Jeans should cover the boot shafts, not bunch high on the calf. Bride images should show white cowboy boots with a little rhinestone sparkle. On first-dance photos, the gown should drape over the boot shafts so only the toe shows.

## Booking form

Every full form sends the note to `matt@mesquitedj.co` through [Web3Forms](https://web3forms.com). The browser posts straight to `https://api.web3forms.com/submit`, so nothing depends on PHP, SMTP, or a server password file. The page shows “I got it” only when Web3Forms returns `success: true`. Any other response leaves the form filled in and shows an error.

The Web3Forms access key is the hidden `access_key` input in each of the seven forms. It is a public alias for the inbox, not a password, and it is safe to commit. To change it, create a form at web3forms.com with `matt@mesquitedj.co` as the recipient, then search-replace the key across the HTML files. If the key is missing or malformed the forms show the send error without calling Web3Forms. The free plan allows 250 inquiries a month. Web3Forms only accepts posts from a browser, so test from the page, not with curl.

Required fields: name, email, event date, venue/city, event type, guest count. Optional fields: phone, budget range, how did you hear about Mesquite DJ Co, message. Blank optional fields are left out of the email. Native date picker. Client-side validation. Honeypot field `_gotcha`.

The Home hero card is a short form (date, type, venue). It copies those values into the full form on the same page, or sends them to Contact if JavaScript is off.

## Sticky mobile bar

Every page ends with `<nav class="mobile-bar">`: a Call button and a Check your date button, fixed to the bottom of the screen. It only shows below 880px wide (same breakpoint as the mobile menu). `site.js` slides it away while an inquiry form is on screen or being typed in, so it never covers the send button. The footer has extra bottom padding on phones so the bar never hides the last line.

## Google Tag Manager

Every HTML page, including `404.html`, loads Google Tag Manager container `GTM-T4FC52QW`. The snippet is the first thing in `<head>` after the charset and viewport tags:

```html
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T4FC52QW"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
```

- To change the container, search-replace `GTM-T4FC52QW` across the nine HTML files.
- To remove it, delete those six lines from each of the nine files, then take the Google Tag Manager sentence out of the Privacy section in `terms/index.html`, `terms/index.md`, and `copy/terms.txt`.
- `.htaccess` sets no Content-Security-Policy, so nothing there needs to change. If you ever add one, allow `https://www.googletagmanager.com` and the inline script.
- Whatever tags run inside the container are set up in Tag Manager, not in this repo. The Terms page only says the site loads Tag Manager and that tags set up there may collect usage data. Keep that line true.

## Domain and SEO

Canonical host is **https://mesquitedj.co** (apex, no `www`). That is the intended public domain. It is wired in:

- `<link rel="canonical">`, Open Graph, and Twitter cards on each page
- LocalBusiness / ProfessionalService / EntertainmentBusiness JSON-LD, the same node on all eight indexable pages (`name`, `url`, `telephone`, `email`, `priceRange` `$$`, Austin TX, area served Austin and the Texas Hill Country, former name Reformed Rocker Productions, `sameAs` Instagram)
- A keyword line (`<p class="hero-sub">`) directly under the slogan H1 on every page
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

No Node, no npm, no database. Static files. Hostinger still honors `.htaccess` for headers and content negotiation.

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
4. Send a test from `/contact/` in a browser. Confirm the page shows “I got it” and the note arrives at `matt@mesquitedj.co`. Check spam on the first send.
5. Paste live Facebook / Google Business URLs into `copy/social-profiles.txt` and add them to `sameAs` in the JSON-LD on each page. Do not invent profiles. Instagram is already in.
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
