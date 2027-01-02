#!/usr/bin/env python3
"""Static blog generator for echo.srl.

Reads .md files from blog-src/ with YAML frontmatter, produces:
- blog/<slug>.html          (each article)
- blog/index.html           (article list)
- updates sitemap.xml       (adds /blog/* entries, preserves the rest)
- blog/feed.xml             (RSS 2.0)

Run:  python3 scripts/build_blog.py
"""
import os
import re
import sys
import html
import json
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "blog-src"
OUT = ROOT / "blog"
SITEMAP = ROOT / "sitemap.xml"
SITE = "https://www.echo.srl"
CALENDLY = "https://calendar.app.google/UVXPPWQVyTQ6PSTS9"


# ---------- markdown ----------

def md_to_html(md: str) -> str:
    """Minimal markdown to HTML — supports h2/h3, **bold**, *italic*, lists,
    links, paragraphs, blockquotes. No external deps."""
    out = []
    in_ul = False
    in_blockquote = False
    para_buf = []

    def flush_para():
        nonlocal para_buf
        if para_buf:
            text = " ".join(para_buf).strip()
            if text:
                out.append(f"<p>{inline(text)}</p>")
            para_buf = []

    def inline(s: str) -> str:
        s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)',
                   lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', s)
        s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
        s = re.sub(r'(?<![*])\*([^*]+?)\*(?![*])', r'<em>\1</em>', s)
        return s

    for raw in md.splitlines():
        line = raw.rstrip()
        if not line.strip():
            flush_para()
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if in_blockquote:
                out.append("</blockquote>")
                in_blockquote = False
            continue
        image_match = re.fullmatch(r'!\[([^]]*)\]\((/images/[^)]+)\)', line)
        if image_match:
            flush_para()
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if in_blockquote:
                out.append("</blockquote>")
                in_blockquote = False
            alt, src = image_match.groups()
            out.append(f'<figure class="article-figure"><img src="{html.escape(src, quote=True)}" alt="{html.escape(alt, quote=True)}" width="1672" height="941" loading="lazy" decoding="async"></figure>')
        elif line == "---":
            flush_para()
            out.append("<hr>")
        elif line.startswith("## "):
            flush_para()
            if in_ul:
                out.append("</ul>")
                in_ul = False
            out.append(f"<h2>{inline(line[3:].strip())}</h2>")
        elif line.startswith("### "):
            flush_para()
            if in_ul:
                out.append("</ul>")
                in_ul = False
            out.append(f"<h3>{inline(line[4:].strip())}</h3>")
        elif line.startswith("- "):
            flush_para()
            if not in_ul:
                out.append("<ul>")
                in_ul = True
            out.append(f"  <li>{inline(line[2:].strip())}</li>")
        elif line.startswith("> "):
            flush_para()
            if not in_blockquote:
                out.append("<blockquote>")
                in_blockquote = True
            out.append(f"  <p>{inline(line[2:].strip())}</p>")
        else:
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if in_blockquote:
                out.append("</blockquote>")
                in_blockquote = False
            para_buf.append(line)
    flush_para()
    if in_ul:
        out.append("</ul>")
    if in_blockquote:
        out.append("</blockquote>")
    return "\n".join(out)


# ---------- frontmatter ----------

def parse_article(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---"):
        raise ValueError(f"{path.name}: missing frontmatter")
    end = text.index("\n---", 3)
    fm_raw = text[3:end].strip()
    body = text[end + 4:].lstrip()
    fm = {}
    for line in fm_raw.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            v = v.strip().strip('"')
            if k.strip() == "keywords":
                v = [x.strip() for x in v.strip("[]").split(",") if x.strip()]
            fm[k.strip()] = v
    required = {"title", "slug", "date", "description"}
    missing = required - set(fm.keys())
    if missing:
        raise ValueError(f"{path.name}: missing frontmatter keys {missing}")
    fm["body_html"] = md_to_html(body)
    fm.setdefault("headline", fm["title"])  # H1/index/RSS; title resta il tag SEO
    fm["src_path"] = path
    return fm


# ---------- HTML templates ----------

NAV = '''<nav aria-label="Navigazione principale">
  <a href="/" class="nav-logo" aria-label="Echo S.r.l., torna alla home">
    <img src="/logo-echo.png" width="767" height="205" alt="Echo S.r.l.">
  </a>
  <input type="checkbox" id="nav-toggle" class="nav-toggle-input" aria-hidden="true" tabindex="-1"><label for="nav-toggle" class="nav-toggle" role="button" tabindex="0" aria-label="Apri il menu"><span></span><span></span><span></span></label>
  <ul class="nav-links" onclick="if(event.target.closest('a'))document.getElementById('nav-toggle').checked=false">
    <li class="nav-drop"><a href="/#servizi" class="nav-drop-toggle" aria-haspopup="true">Servizi <span aria-hidden="true">▾</span></a><ul class="nav-drop-menu">
      <li><a href="/ai-readiness-audit">Assessment e analisi dei processi</a></li>
      <li><a href="/consulenza-processi">Consulenza sui processi</a></li>
      <li><a href="/formazione-ai">Formazione AI e digitale</a></li>
      <li><a href="/integrazione-ai">Software, automazioni e AI</a></li>
      <li><a href="/affiancamento-misurazione">Affiancamento e misurazione</a></li>
    </ul></li>
    <li><a href="/#metodo">Metodo</a></li>
    <li class="nav-drop"><a href="/settori/manifattura" class="nav-drop-toggle" aria-haspopup="true">Settori <span aria-hidden="true">▾</span></a><ul class="nav-drop-menu">
      <li><a href="/settori/manifattura">PMI manifatturiere</a></li>
      <li><a href="/settori/moda">Moda, tessile e maglieria</a></li>
    </ul></li>
    <li><a href="/casi-studio">Casi studio</a></li>
    <li><a href="/chi-siamo">Chi siamo</a></li>
    <li><a href="/blog/">Blog</a></li>
    <li><a href="/#contatti">Contatti</a></li>
  </ul>
  <a href="''' + CALENDLY + '''" target="_blank" rel="noopener" class="nav-cta">Parliamone</a>
</nav>'''

FOOTER = '''<footer>
  <div>
    <a href="/" class="footer-logo" aria-label="Echo S.r.l., torna alla home">
      <img src="/logo-echo.png" width="767" height="205" alt="Echo S.r.l.">
    </a>
    <p class="footer-slogan">Radici nella manifattura. Visione digitale.</p>
  </div>
  <p class="footer-copy">Echo S.r.l. &mdash; P.IVA 03135740359 &mdash; Via Lelio e Fausto Socini 32/B, 42122 Reggio Emilia</p>
  <div class="footer-links">
    <a href="mailto:info@echo.srl">info@echo.srl</a>
    <a href="/privacy">Privacy</a>
    <a href="/scarica-recut">ReCut di Echo</a>
    <a href="https://www.linkedin.com/company/echo-ai-agency" target="_blank" rel="noopener">LinkedIn</a>
    <a href="https://www.instagram.com/info.echo.srl/" target="_blank" rel="noopener">Instagram</a>
  </div>
</footer>'''


def head(title: str, description: str, url: str, image: str = "/logo-echo-quadrato.png",
        og_type: str = "website", article_json_ld: str = "") -> str:
    img_full = image if image.startswith("http") else f"{SITE}{image}"
    return f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">

<link rel="canonical" href="{url}" />
<link rel="icon" type="image/png" href="/logo-echo-quadrato.png" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="alternate" type="application/rss+xml" title="Blog Echo" href="/blog/feed.xml" />

<meta property="og:type" content="{og_type}" />
<meta property="og:locale" content="it_IT" />
<meta property="og:url" content="{url}" />
<meta property="og:title" content="{html.escape(title)}" />
<meta property="og:description" content="{html.escape(description)}" />
<meta property="og:image" content="{img_full}" />
<meta property="og:site_name" content="Echo S.r.l." />

<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{html.escape(title)}" />
<meta name="twitter:description" content="{html.escape(description)}" />
<meta name="twitter:image" content="{img_full}" />
{article_json_ld}
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
'''


def render_article(fm: dict) -> str:
    url = f"{SITE}/blog/{fm['slug']}"
    keywords = fm.get("keywords", [])
    article_jsonld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": f"{url}#article",
        "headline": fm.get("headline", fm["title"]),
        "description": fm["description"],
        "url": url,
        "datePublished": fm["date"],
        "dateModified": fm.get("updated", fm["date"]),
        "author": {
            "@type": "Person",
            "name": "Silvia Rinaldi",
            "@id": f"{SITE}/chi-siamo#silvia-rinaldi",
            "url": f"{SITE}/chi-siamo#silvia-rinaldi",
        },
        "publisher": {
            "@type": "Organization",
            "name": "Echo S.r.l.",
            "logo": {"@type": "ImageObject", "url": f"{SITE}/logo-echo-quadrato.png"},
        },
        "mainEntityOfPage": {"@type": "WebPage", "@id": url},
        "inLanguage": "it-IT",
        "keywords": ", ".join(keywords) if keywords else None,
    }
    article_jsonld = {k: v for k, v in article_jsonld.items() if v is not None}
    jsonld_script = (
        '\n<script type="application/ld+json">'
        + json.dumps(article_jsonld, ensure_ascii=False)
        + "</script>"
    )

    related_links = fm.get("related", "")
    related_html = ""
    if related_links:
        items = [l.strip() for l in related_links.split(",") if l.strip()]
        if items:
            def render_link(item):
                # formato "href|Anchor" per anchor custom; altrimenti auto-generato dallo slug
                if "|" in item:
                    href, anchor = item.split("|", 1)
                    return f'<a href="{href.strip()}">{html.escape(anchor.strip())}</a>'
                return f'<a href="{item}">{item.strip("/").replace("-", " ").title()}</a>'
            related_html = '<div class="internal-links"><h3>Approfondisci</h3>' \
                + "".join(render_link(i) for i in items) \
                + "</div>"

    body = head(
        title=fm["title"] + " | Blog Echo",
        description=fm["description"],
        url=url,
        og_type="article",
        article_json_ld=jsonld_script,
    )
    body += NAV
    body += f'''
<article>
<section class="page-hero">
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; {html.escape(fm.get('headline', fm['title']))}</nav>
  <p class="eyebrow">{fm['date']}</p>
  <h1>{html.escape(fm.get('headline', fm['title']))}</h1>
  <p class="intro">{html.escape(fm['description'])}</p>
</section>

<section class="article-body">
{fm['body_html']}
</section>

<section class="cta-section">
  <h2>Quale passaggio del tuo lavoro<br><em>vuoi far crescere?</em></h2>
  <p>Raccontaci una competenza da rafforzare, un processo da ripensare o un valore da comunicare. Capiamo insieme da dove partire.</p>
  <a href="{CALENDLY}" target="_blank" rel="noopener" class="btn-primary">Prenota la call gratuita</a>
</section>

{related_html}
</article>

'''
    body += FOOTER
    body += "\n</body>\n</html>\n"
    return body


def render_index(articles: list) -> str:
    url = f"{SITE}/blog/"
    body = head(
        title="Blog Echo — Processi, formazione e AI nelle PMI manifatturiere",
        description="Note di lavoro su processi, formazione e intelligenza artificiale nelle PMI manifatturiere italiane, con esperienza specifica nella moda, nel tessile e nella maglieria. Di Silvia Rinaldi ed Echo S.r.l.",
        url=url,
    )
    body += NAV
    body += '''
<section class="page-hero">
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; Blog</nav>
  <p class="eyebrow">Note di lavoro</p>
  <h1>Blog<br><em>Echo</em></h1>
  <p class="intro">Note di lavoro su processi, formazione e intelligenza artificiale nelle PMI manifatturiere, a partire dalla moda, dal tessile e dalla maglieria.</p>
</section>

<section class="article-list">
'''
    for a in sorted(articles, key=lambda x: x["date"], reverse=True):
        body += f'''  <article class="article-card">
    <p class="article-date">{a['date']}</p>
    <h2><a href="/blog/{a['slug']}">{html.escape(a.get('headline', a['title']))}</a></h2>
    <p>{html.escape(a['description'])}</p>
    <a href="/blog/{a['slug']}" class="read-more">Leggi &rsaquo;</a>
  </article>
'''
    body += '</section>\n'
    body += FOOTER
    body += "\n</body>\n</html>\n"
    return body


def render_rss(articles: list) -> str:
    items = []
    for a in sorted(articles, key=lambda x: x["date"], reverse=True)[:30]:
        url = f"{SITE}/blog/{a['slug']}"
        pub = format_datetime(datetime.fromisoformat(a["date"] + "T09:00:00+00:00"))
        items.append(f'''  <item>
    <title>{html.escape(a.get('headline', a['title']))}</title>
    <link>{url}</link>
    <guid isPermaLink="true">{url}</guid>
    <pubDate>{pub}</pubDate>
    <description>{html.escape(a['description'])}</description>
  </item>''')
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>Blog Echo S.r.l.</title>
  <link>{SITE}/blog/</link>
  <description>Processi, formazione e intelligenza artificiale nelle PMI manifatturiere. Note di lavoro di Silvia Rinaldi ed Echo S.r.l.</description>
  <language>it-IT</language>
{chr(10).join(items)}
</channel>
</rss>
'''


# ---------- sitemap update ----------

def update_sitemap(articles: list):
    """Replace any existing /blog/* entries with current set."""
    text = SITEMAP.read_text(encoding="utf-8")
    # Strip namespace for simpler parsing — re-add on write
    text_no_ns = re.sub(r'xmlns="[^"]*"', '', text, count=1)
    root = ET.fromstring(text_no_ns)
    # Remove existing /blog/* and /blog entries
    to_remove = [u for u in root.findall("url") if "/blog" in (u.find("loc").text or "")]
    for u in to_remove:
        root.remove(u)
    # Add blog index
    for url_str, prio, lastmod in [
        (f"{SITE}/blog/", "0.9", datetime.now(timezone.utc).strftime("%Y-%m-%d")),
    ] + [
        (f"{SITE}/blog/{a['slug']}", "0.7", a['date']) for a in articles
    ]:
        u = ET.SubElement(root, "url")
        ET.SubElement(u, "loc").text = url_str
        ET.SubElement(u, "lastmod").text = lastmod
        ET.SubElement(u, "changefreq").text = "monthly"
        ET.SubElement(u, "priority").text = prio
    # Serialize
    body = ET.tostring(root, encoding="unicode")
    body = body.replace("<urlset>", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    body = '<?xml version="1.0" encoding="UTF-8"?>\n' + body + "\n"
    SITEMAP.write_text(body, encoding="utf-8")


def discover_html_only(built_slugs: set) -> list:
    """Find blog/<slug>.html files that have NO .md source (es. articoli aggiunti
    a mano) and extract their metadata so index/RSS/sitemap li includano comunque."""
    found = []
    for p in sorted(OUT.glob("*.html")):
        slug = p.stem
        if slug == "index" or slug in built_slugs:
            continue
        text = p.read_text(encoding="utf-8")
        m_title = re.search(r"<title>(.*?)</title>", text, re.DOTALL)
        title = (m_title.group(1).strip() if m_title else slug).split("|")[0].strip()
        title = html.unescape(title)
        m_desc = re.search(r'<meta name="description" content="(.*?)"', text, re.DOTALL)
        desc = html.unescape(m_desc.group(1).strip()) if m_desc else ""
        m_date = re.search(r'"datePublished":\s*"(\d{4}-\d{2}-\d{2})"', text)
        if not m_date:
            m_date = re.search(r'<p class="eyebrow">(\d{4}-\d{2}-\d{2})</p>', text)
        date = m_date.group(1) if m_date else "2026-01-01"
        m_h1 = re.search(r"<h1[^>]*>(.*?)</h1>", text, re.DOTALL)
        headline = html.unescape(re.sub(r"<[^>]+>", "", m_h1.group(1)).strip()) if m_h1 else title
        found.append({"slug": slug, "title": title, "description": desc,
                      "date": date, "headline": headline})
    return found


def main():
    if not SRC.exists():
        print(f"No {SRC}, exiting", file=sys.stderr); sys.exit(1)
    OUT.mkdir(exist_ok=True)
    md_files = sorted(SRC.glob("*.md"))
    if not md_files:
        print("No articles found", file=sys.stderr); sys.exit(0)

    articles = []
    for p in md_files:
        try:
            fm = parse_article(p)
        except Exception as e:
            print(f"ERROR {p.name}: {e}", file=sys.stderr); continue
        out_path = OUT / f"{fm['slug']}.html"
        out_path.write_text(render_article(fm), encoding="utf-8")
        print(f"  ✓ {out_path.relative_to(ROOT)}")
        articles.append(fm)

    # Include articoli HTML-only (senza sorgente .md) in index/RSS/sitemap
    html_only = discover_html_only({a["slug"] for a in articles})
    if html_only:
        print(f"  + {len(html_only)} articoli HTML-only inclusi in index/RSS/sitemap")
        articles.extend(html_only)

    # Index + RSS
    (OUT / "index.html").write_text(render_index(articles), encoding="utf-8")
    print(f"  ✓ blog/index.html")
    (OUT / "feed.xml").write_text(render_rss(articles), encoding="utf-8")
    print(f"  ✓ blog/feed.xml")

    # Sitemap
    update_sitemap(articles)
    print(f"  ✓ sitemap.xml updated ({len(articles)} blog URLs)")

    # Evidenziatore lime sulla parola chiave dei titoli
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from evidenze import tutte
    tutte()
    # Video muti al posto delle foto
    import video
    video.tutte()

    print(f"\nBuilt {len(articles)} articles.")


if __name__ == "__main__":
    main()
