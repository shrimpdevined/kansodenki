#!/usr/bin/env python3
"""Regenerate index.html from the page fragments in components/.

Everything about a page (slug, labels, colours, source fragment) lives in the
PAGES table below. The navigation, header titles, colour bars, and page
sections are all generated from that single table, so adding or renaming a
page only requires editing one place.

The published site is a single self-contained document: it works on GitHub
Pages, any static host, and straight from disk (file://) with no fetch().
Run `python3 build.py` after editing a fragment.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent
COMPONENTS = ROOT / "components"

# slug: used in the URL hash (#slug) and as the section id
# ja/en: labels shown in the menu and the header
# rgb/shadow_1/shadow_2: the page's neon palette
# fragment: the editable body markup in components/
PAGES = [
    {
        "slug": "home",
        "ja": "主要",
        "en": "MAIN",
        "rgb": "0, 255, 255",
        "shadow_1": "#ff0055",
        "shadow_2": "#00ffff",
        "fragment": "home.html",
    },
    {
        "slug": "products",
        "ja": "製品",
        "en": "PRODUCTS",
        "rgb": "255, 0, 85",
        "shadow_1": "#00ffff",
        "shadow_2": "#ff0055",
        "fragment": "products.html",
    },
    {
        "slug": "about",
        "ja": "概要",
        "en": "ABOUT",
        "rgb": "255, 255, 0",
        "shadow_1": "#ffff00",
        "shadow_2": "#ff0055",
        "fragment": "about.html",
    },
    {
        "slug": "contact",
        "ja": "通信",
        "en": "CONTACT",
        "rgb": "255, 85, 0",
        "shadow_1": "#ff5500",
        "shadow_2": "#ffff00",
        "fragment": "contact.html",
    },
]

TEMPLATE = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="description" content="Kanso Denki — minimalist silicon, deterministic execution, and self-contained hardware terminals.">
    <meta name="theme-color" content="#111116">
    <title>Kanso Denki — CLAM Micro-Terminal</title>
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M25 5h50l25 45-25 45H25L0 50z' fill='%23111116' stroke='%2300ffff' stroke-width='6'/%3E%3Cpath d='M40 35h20v10H40zm0 20h20v10H40z' fill='%23ff0055'/%3E%3C/svg%3E">
    <link rel="stylesheet" href="./style.css">
    <noscript>
        <style>
            .page-content { display: block !important; opacity: 1 !important; transform: none !important; }
            .page-content + .page-content {
                margin-top: 60px;
                padding-top: 40px;
                border-top: 1px solid rgba(0, 255, 255, 0.25);
            }
            .page-title { display: none !important; }
            .page-title.active { display: flex !important; }
            .sub-menu { display: flex !important; }
            .sub-wrapper { opacity: 1 !important; transform: none !important; pointer-events: auto !important; }
            @media (max-width: 900px) {
                .header-slot {
                    margin-top: calc(var(--sub-h) + var(--menu-gap) * 2) !important;
                }
            }
        </style>
    </noscript>
    <script src="./script.js" defer></script>
</head>
<body>
    <div class="site-layout">
        <!-- Navigation -->
        <aside class="sidebar-slot" id="slot-nav">
__NAV__
        </aside>

        <!-- Logo + selected page title -->
        <header class="header-slot" id="slot-header">
__HEADER__
        </header>

        <!-- Page bodies -->
        <main class="content-area">
__SECTIONS__
        </main>
    </div>
</body>
</html>
'''


def indent(text: str, spaces: int) -> str:
    pad = " " * spaces
    return "\n".join(pad + line if line.strip() else line for line in text.splitlines())


def read_fragment(name: str) -> str:
    path = COMPONENTS / name
    if not path.is_file():
        raise SystemExit(f"Missing component: {path}")
    return path.read_text(encoding="utf-8").strip()


def palette(page, *, bar=False) -> str:
    if bar:
        return f"--bar-rgb: {page['rgb']};"
    return (
        f"--rgb: {page['rgb']}; "
        f"--shadow-1: {page['shadow_1']}; "
        f"--shadow-2: {page['shadow_2']};"
    )


def build_nav() -> str:
    home = PAGES[0]
    sub_links = []
    for index, page in enumerate(PAGES[1:]):
        sub_links.append(
            f'''        <a href="#{page['slug']}" class="hex-wrapper sub-wrapper" data-page="{page['slug']}"
           style="{palette(page)} --i: {index};">
            <div class="hex">
                <div class="hex-content">
                    <span class="ja-text">{page['ja']}</span>
                    <span class="en-text">{page['en']}</span>
                </div>
            </div>
        </a>'''
        )

    sub_markup = "\n".join(sub_links)
    return f'''<nav class="nav-wrapper" aria-label="Main">
    <a href="#home" class="hex-wrapper main-wrapper" id="menu-toggle"
       aria-controls="sub-menu" aria-expanded="false" aria-label="Menu"
       style="{palette(home)}">
        <div class="hex">
            <div class="hex-content">
                <span class="ja-text">メニュー</span>
                <span class="en-text">Menu</span>
            </div>
        </div>
    </a>

    <div class="sub-menu" id="sub-menu">
{sub_markup}
    </div>
</nav>'''


def build_header() -> str:
    bars = []
    titles = []
    for index, page in enumerate(PAGES):
        active = " active" if index == 0 else ""
        bars.append(
            f'        <div class="header-bar{active}" data-page="{page["slug"]}" '
            f'style="{palette(page, bar=True)}"></div>'
        )
        titles.append(
            f'''        <h1 class="page-title{active}" data-page="{page['slug']}" style="{palette(page)}">
            <span class="title-sep" aria-hidden="true">&gt;</span>
            <span class="slide-title-group">
                <span class="ja-title">{page['ja']}</span>
                <span class="en-title">{page['en']}</span>
            </span>
        </h1>'''
        )

    bars_markup = "\n".join(bars)
    titles_markup = "\n".join(titles)
    return f'''<div class="header-bars" aria-hidden="true">
{bars_markup}
    </div>

    <div class="title-wrapper">
        <a href="#home" class="main-title-group" aria-label="Kanso Denki — home"
           style="{palette(PAGES[0])}">
            <span class="ja-title">簡素電気</span>
            <span class="en-title">SIMPLE ELECTRIC</span>
        </a>

        <div class="page-titles">
{titles_markup}
        </div>
    </div>'''


def build_sections() -> str:
    sections = []
    for index, page in enumerate(PAGES):
        active = " active" if index == 0 else ""
        content = indent(read_fragment(page["fragment"]), 12)
        sections.append(
            f'        <section id="{page["slug"]}-content" class="page-content{active}" '
            f'data-page="{page["slug"]}">\n{content}\n        </section>'
        )
    return "\n\n".join(sections)


def build() -> Path:
    html = (
        TEMPLATE.replace("__NAV__", indent(build_nav(), 12))
        .replace("__HEADER__", indent(build_header(), 12))
        .replace("__SECTIONS__", indent(build_sections(), 4))
    )

    output = ROOT / "index.html"
    output.write_text(html, encoding="utf-8")
    return output


if __name__ == "__main__":
    target = build()
    print(f"Built {target}")
