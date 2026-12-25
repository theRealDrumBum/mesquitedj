#!/usr/bin/env python3
"""Stamp the shared menu and footer into every HTML page.

Edit includes/site-nav.html or includes/site-footer.html, then run:

    python3 tools/stamp-includes.py

Check that every page still matches those snippets:

    python3 tools/stamp-includes.py --check
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAV_SNIPPET = ROOT / "includes" / "site-nav.html"
FOOTER_SNIPPET = ROOT / "includes" / "site-footer.html"

NAV_START = "<!-- INCLUDE:start site-nav -->"
NAV_END = "<!-- INCLUDE:end site-nav -->"
FOOTER_START = "<!-- INCLUDE:start site-footer -->"
FOOTER_END = "<!-- INCLUDE:end site-footer -->"

NAV_BLOCK = re.compile(
    r"(?:<!-- INCLUDE:start site-nav -->\s*)?"
    r'<nav class="site-nav" id="site-nav" data-nav(?: data-include-nav)? aria-label="Primary">.*?</nav>'
    r"(?:\s*<!-- INCLUDE:end site-nav -->)?",
    re.S,
)
FOOTER_BLOCK = re.compile(
    r"(?:<!-- INCLUDE:start site-footer -->\s*)?"
    r'<footer class="site-footer">.*?</footer>'
    r"(?:\s*<!-- INCLUDE:end site-footer -->)?",
    re.S,
)

WEDDING_PAGES = {
    "weddings/index.html",
    "austin-wedding-dj/index.html",
    "dripping-springs-wedding-dj/index.html",
    "hill-country-wedding-dj/index.html",
    "new-braunfels-wedding-dj/index.html",
    "round-rock-wedding-dj/index.html",
}
PARTY_PAGES = {
    "parties/index.html",
    "corporate-dj-austin/index.html",
}
MUSIC_PAGES = {
    "wedding-music-guide/index.html",
    "first-dance-songs-austin-wedding/index.html",
    "wedding-dj-timeline-austin/index.html",
    "wedding-mc-and-timeline/index.html",
    "wedding-processional-songs/index.html",
    "wedding-recessional-songs/index.html",
}


def html_pages() -> list[Path]:
    pages = [ROOT / "index.html", ROOT / "404.html"]
    pages.extend(sorted(ROOT.glob("*/index.html")))
    return pages


def page_key(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def link_prefix(path: Path) -> str:
    key = page_key(path)
    if key == "404.html":
        return "/"
    if key == "index.html":
        return ""
    return "../"


def local_href(href: str, prefix: str) -> str:
    if not href.startswith("/"):
        return href
    if href == "/":
        if prefix == "/":
            return "/"
        if prefix == "":
            return "./"
        return prefix
    rest = href[1:]
    if prefix == "/":
        return "/" + rest
    return prefix + rest


def nav_match(path: Path) -> str:
    key = page_key(path)
    if key == "index.html":
        return "home"
    if key in WEDDING_PAGES:
        return "weddings"
    if key in PARTY_PAGES:
        return "parties"
    if key == "lessons/index.html":
        return "lessons"
    if key == "gallery/index.html":
        return "gallery"
    if key == "about/index.html":
        return "about"
    if key == "contact/index.html":
        return "contact"
    if key == "venues/index.html":
        return "venues"
    if key in MUSIC_PAGES:
        return "music"
    return ""


def footer_match(path: Path) -> str:
    key = page_key(path)
    mapping = {
        "index.html": "home",
        "weddings/index.html": "weddings",
        "wedding-music-guide/index.html": "music",
        "parties/index.html": "parties",
        "lessons/index.html": "lessons",
        "gallery/index.html": "gallery",
        "venues/index.html": "venues",
        "about/index.html": "about",
        "contact/index.html": "contact",
        "terms/index.html": "terms",
    }
    return mapping.get(key, "")


def rewrite_hrefs(html: str, prefix: str) -> str:
    def replace(match: re.Match[str]) -> str:
        return 'href="' + local_href(match.group(1), prefix) + '"'

    return re.sub(r'href="(/[^"]*)"', replace, html)


def mark_nav(html: str, path: Path) -> str:
    match = nav_match(path)
    if match:
        html = html.replace(
            'data-nav-match="' + match + '"',
            'data-nav-match="' + match + '" aria-current="page"',
            1,
        )
    if page_key(path) == "wedding-music-guide/index.html":
        html = html.replace(
            '<li class="nav-drop" data-nav-drop>',
            '<li class="nav-drop is-current" data-nav-drop>',
            1,
        )
        html = html.replace(
            'aria-controls="nav-guides">Guides</button>',
            'aria-controls="nav-guides" aria-current="true">Guides</button>',
            1,
        )
    return html


def mark_footer(html: str, path: Path) -> str:
    match = footer_match(path)
    if not match:
        return html
    return html.replace(
        'data-footer-match="' + match + '"',
        'data-footer-match="' + match + '" aria-current="page"',
        1,
    )


def indent(html: str, spaces: int) -> str:
    pad = " " * spaces
    lines = html.strip("\n").splitlines()
    return "\n".join(pad + line if line else "" for line in lines)


def render_nav(path: Path) -> str:
    snippet = NAV_SNIPPET.read_text()
    inner = indent(rewrite_hrefs(mark_nav(snippet, path), link_prefix(path)), 8)
    nav = (
        '<nav class="site-nav" id="site-nav" data-nav aria-label="Primary">\n'
        + inner
        + "\n      </nav>"
    )
    return NAV_START + "\n      " + nav + "\n      " + NAV_END


def render_footer(path: Path) -> str:
    snippet = FOOTER_SNIPPET.read_text()
    footer = rewrite_hrefs(mark_footer(snippet, path), link_prefix(path))
    return FOOTER_START + "\n  " + indent(footer, 2).lstrip() + "\n  " + FOOTER_END


def stamp_page(path: Path) -> str:
    text = path.read_text()
    nav = render_nav(path)
    footer = render_footer(path)
    new, nav_count = NAV_BLOCK.subn(nav, text, count=1)
    if nav_count != 1:
        raise SystemExit(f"{page_key(path)}: expected one primary nav, found {nav_count}")
    new, footer_count = FOOTER_BLOCK.subn(footer, new, count=1)
    if footer_count != 1:
        raise SystemExit(f"{page_key(path)}: expected one footer, found {footer_count}")
    return new


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if any page is out of sync")
    args = parser.parse_args()

    stale = []
    for path in html_pages():
        stamped = stamp_page(path)
        current = path.read_text()
        if stamped != current:
            stale.append(page_key(path))
            if not args.check:
                path.write_text(stamped)
                print("stamped", page_key(path))

    if args.check:
        if stale:
            print("Out of sync:")
            for key in stale:
                print(" ", key)
            print("Run python3 tools/stamp-includes.py")
            return 1
        print("All HTML pages match includes/site-nav.html and includes/site-footer.html")
        return 0

    if not stale:
        print("Already in sync")
    return 0


if __name__ == "__main__":
    sys.exit(main())
