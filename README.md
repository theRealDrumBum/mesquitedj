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
weddings/index.html
parties/index.html         Private parties, holiday, corporate
lessons/index.html         First dance lessons
gallery/index.html         14 past-event photo placeholders
about/index.html
contact/index.html         Full booking form
404.html
sitemap.xml
robots.txt
llms.txt                   Plain facts for AI / chat crawlers
.htaccess                  Cache, 404, HTTPS and www-to-apex redirect (commented)
assets/css/styles.css      All design tokens, layout, themes
assets/js/site.js          Nav, date min, validation, Formspree
assets/images/             Atmospheric photos (jpg + webp)
assets/icons/              Favicon and logo SVG
copy/                      Editable copy source (plain text)
```

Nav: Home, Weddings, Parties, Lessons, Gallery, About, Check your date.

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
| `YOUR_FORM_ID` | Every booking form `action` |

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

Every full form posts to:

```
https://formspree.io/f/YOUR_FORM_ID
```

Swap `YOUR_FORM_ID` in every HTML file that contains a `data-booking` form (Home, Weddings, Parties, Lessons, Gallery, About, Contact). Search the repo for `YOUR_FORM_ID`.

Until that ID is real, the site still validates the fields and shows the success state so you can demo the form.

Fields: name, email, phone, event date, venue/city, event type, guest count, message. Native date picker. Client-side validation. Honeypot field `_gotcha` for Formspree.

The Home hero card is a short form (date, type, venue). It copies those values into the full form on the same page, or sends them to Contact if JavaScript is off.

Any other Formspree-style endpoint that accepts POST + FormData will work the same way. Change the `action` URL.

## Domain and SEO

Canonical host is **https://mesquitedj.co** (apex, no `www`). That is the intended public domain. It is wired in:

- `<link rel="canonical">`, Open Graph, and Twitter cards on each page
- LocalBusiness / EntertainmentBusiness JSON-LD (`url`, `image`, `email`, `telephone`, Austin TX, area served, former name Reformed Rocker Productions)
- FAQPage JSON-LD on Home and Weddings (matches visible FAQ text)
- `sitemap.xml`, `robots.txt`, and `llms.txt`

If Hostinger also serves `www.mesquitedj.co`, 301 it to the apex. Uncomment the rewrite block in `.htaccess` after SSL is on. If the live domain ever changes, search-replace `https://mesquitedj.co` in those files.

Each page has a unique title, meta description, Open Graph, Twitter card, and canonical URL. Visible NAP (name, Austin, phone, email) is in the footer and on Contact. Images have alt text. Pages link to each other from body copy, nav, and footer.

`llms.txt` is a plain-facts file at the site root for AI and chat crawlers (who, where, services, contact, differentiators). It is not a ranking trick. Keep it honest. No invented reviews, awards, or years.

Paid ads are not required. Organic search and AI/chat discovery are the plan.

### After the site is live on https://mesquitedj.co

1. **Google Search Console.** Add the apex property `https://mesquitedj.co`, verify (HTML file or DNS), submit `https://mesquitedj.co/sitemap.xml`. Use URL Inspection on Home, Weddings, and Contact.
2. **Bing Webmaster Tools.** Import the Search Console property or add the site, then submit the same sitemap.
3. **Google Business Profile.** Create or claim the Austin, TX listing for Mesquite DJ Co. Match the site NAP: Austin, `(512) 522-3386`, `https://mesquitedj.co`. Categories such as DJ service / event DJ. Do not invent reviews or hours you do not keep.

## Hostinger

1. In hPanel, point **mesquitedj.co** at the site (apex). Add a `www` CNAME or alias only if you will 301 it to the apex.
2. Upload the contents of this folder into `public_html` (not an extra wrapping folder, or URLs will nest).
3. Turn on SSL, then uncomment the HTTPS and www-to-apex rewrite in `.htaccess`.
4. Set the Formspree ID (`YOUR_FORM_ID`).
5. Test `/contact/`, `/weddings/`, `/llms.txt`, `/sitemap.xml`, and a bad URL (should show `404.html`).

No Node, no npm, no database.

## Design notes

Ivory, champagne gold, charcoal, leather/mesquite. Headlines in Marcellus, italic accents in Cormorant Garamond, body in Manrope. Google Fonts only.

Section rooms:

- Weddings: elegant country
- Parties (top): dark club energy
- Corporate: clean professional

Subtle motion only. `prefers-reduced-motion` is respected.
