#!/usr/bin/env python3
"""Regenerate index.html from the HTML fragments in components/.

The published site is a single self-contained document. That means it works on
GitHub Pages, any static host, and straight from disk (file://) without needing
fetch() or a server. The files in components/ remain the editable source of
truth — edit them, then run `python3 build.py` to rebuild index.html.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent
COMPONENTS = ROOT / "components"

PAGES = [
    ("home", "home.html"),
    ("products", "products.html"),
    ("about", "about.html"),
    ("contact", "contact.html"),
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
            .sub-wrapper { opacity: 1; transform: none; pointer-events: auto; }
        </style>
    </noscript>
    <script src="./script.js" defer></script>
</head>
<body>
    <div class="site-layout">
        <!-- Navigation dropdown corridor -->
        <aside class="sidebar-slot" id="slot-nav">
__NAV__
        </aside>

        <!-- Main column: header aligned with content -->
        <div class="main-column">
            <header class="header-slot" id="slot-header">
__HEADER__
            </header>

            <main class="content-area">
__SECTIONS__
            </main>
        </div>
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


def build() -> Path:
    nav = indent(read_fragment("nav.html"), 12)
    header = indent(read_fragment("header.html"), 12)

    sections = []
    for slug, filename in PAGES:
        active = " active" if slug == "home" else ""
        content = indent(read_fragment(filename), 20)
        sections.append(
            f'            <section id="{slug}-content" class="page-content{active}" data-page="{slug}">\n'
            f"{content}\n"
            f"            </section>"
        )

    html = (
        TEMPLATE.replace("__NAV__", nav)
        .replace("__HEADER__", header)
        .replace("__SECTIONS__", "\n\n".join(sections))
    )

    output = ROOT / "index.html"
    output.write_text(html, encoding="utf-8")
    return output


if __name__ == "__main__":
    target = build()
    print(f"Built {target}")
