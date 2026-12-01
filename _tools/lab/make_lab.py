"""
실험 장치 · 아이디어 소개 한 장 만들기 (2026-10-25 · 텔로스 본부 신사업 실험실장)

  ★한 가지 일만 한다: _tools/lab/specs/<slug>.json(아이디어 설명) 하나로 /lab/<slug>/ 소개 한 장을 만든다.★
  「먼저 알림 받기」 단추를 누르면 방문 측정(애널리틱스)에 lab_interest 이벤트가 남고, 화면에는
  「아직 준비 중」이라고 바로 알린다. 결제를 받지 않고 개인정보를 모으지 않는다(가짜 문 실험 · 정직하게).

  쓰는 법
    python _tools/lab/make_lab.py <slug>            /lab/<slug>/index.html 을 만든다
    python _tools/lab/make_lab.py <slug> --out DIR   다른 폴더에 만든다(시험용 · 게시하지 않음)

  영어 틀(2026-11-30 · ND-015 · G-008 게임 IF)
    설명 파일에 "lang": "en" 을 넣으면 html lang=en · og:locale=en_US · 머리 · 바닥 메뉴 ·
    맨 아래 안내(결제 없음 · 개인정보 없음 · 문의 메일) · 기본 소제목을 영어로 낸다.
    "lang" 이 없거나 "ko" 면 지금과 한 글자도 다르지 않다.

  지키는 것(본부 스킬 lab-experiment)
    - 검색에 걸리지 않게 noindex · 사이트맵에 넣지 않는다(실험이 끝나면 접는다).
    - 가격은 「예정」으로만 · 효능 과장 · 「보장」 금지 · 크레스트류는 유사투자자문 고지.
    - 유입 경로는 utm 으로 가른다(블로그 · 카페 · 광고).
"""
from __future__ import annotations

import html
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "_tools", "blog"))
import build as blog  # noqa: E402  머리 · 위 띠 · 아래 띠(측정 코드 포함)를 블로그와 같이 쓴다

e = html.escape
REQUIRED = ["slug", "title", "desc", "headline", "problem", "offer", "cta", "thanks"]

STYLE = """<style>
.lab{max-width:760px;margin:0 auto;padding:120px 20px 64px;line-height:1.75}
.lab .eyebrow{font-size:14px;font-weight:600;color:#1b937c;margin:0 0 8px}
.lab h1{font-size:30px;line-height:1.35;margin:0 0 16px}
.lab .lead{font-size:18px;color:#3a4a55;margin:0 0 28px}
.lab h2{font-size:20px;margin:32px 0 10px}
.lab ul{padding-left:20px;margin:0}
.lab li{margin:6px 0}
.lab .price{margin:24px 0 0;padding:14px 16px;border-radius:10px;background:#f3f6f6;font-size:15px}
.lab .cta{margin:32px 0 0;display:grid;gap:10px;justify-items:start}
.lab .cta button{font:inherit;font-size:18px;font-weight:700;padding:14px 26px;border-radius:12px;border:0;background:#1b937c;color:#fff;cursor:pointer}
.lab .thanks{display:none;padding:16px 18px;border-radius:12px;background:#e1f3ee;font-size:16px}
.lab .thanks.show{display:block}
.lab .note{font-size:13px;color:#5b6c77;margin-top:28px}
.lab ol{padding-left:22px;margin:0}
.lab ol li{margin:8px 0}
.lab .faq dt{font-weight:700;margin:16px 0 4px}
.lab .faq dd{margin:0;color:#3a4a55}
</style>"""

# 말 바꾸기 표(ko = 지금 글자 그대로 · en = 영어 틀)
TEXT = {
    "ko": {
        "price_label": "예정 가격",
        "price_tail": "(아직 판매하지 않습니다)",
        "steps_title": "이렇게 진행됩니다",
        "faq_title": "자주 묻는 것",
        "eyebrow": "주식회사 텔로스 · 준비 중인 서비스",
        "problem_title": "이런 일로 힘드시죠",
        "offer_title": "이렇게 도와 드리려고 합니다",
        "note": ("이 페이지는 아직 준비 중인 서비스에 대해 관심이 있는 분이 얼마나 되는지 알아보는 안내입니다. "
                 "결제를 받지 않으며, 이 페이지에서는 이름 · 연락처를 입력받지 않습니다. "
                 "방문 통계(구글 애널리틱스)만 쓰며 개인정보처리방침 제10조에 따릅니다. "
                 "의견은 {mail} 로 보내 주세요."),
    },
    "en": {
        "price_label": "Planned price",
        "price_tail": "(not for sale yet)",
        "steps_title": "How it works",
        "faq_title": "Questions",
        "eyebrow": "TELOS Co., Ltd. · In development",
        "problem_title": "The problem",
        "offer_title": "What we are planning",
        "note": ("This page only measures how many people are interested in something we are still building. "
                 "We do not take payments, and this page does not ask for your name or contact details. "
                 "We use visit statistics only (Google Analytics), as described in Article 10 of our "
                 '<a href="/privacy.html" lang="ko">privacy policy (Korean)</a>. '
                 "Send feedback to {mail}."),
    },
}

HEADER_EN = """<body class="blog-body"><style>.skip-link{position:absolute;left:-9999px;top:8px;z-index:10000;padding:10px 16px;background:#111;color:#fff;font-weight:700;border-radius:6px;text-decoration:none}.skip-link:focus{left:8px}</style><a class="skip-link" href="#main">Skip to main content</a>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe title="Google Tag Manager" src="https://www.googletagmanager.com/ns.html?id=GTM-5MKCW6RM"
height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
<header class="header scrolled" id="header">
    <div class="header-inner">
        <a href="/" class="logo" aria-label="TELOS home">
            <img src="/images/logo.png" alt="TELOS Co., Ltd." class="logo-img" width="213" height="46">
        </a>
        <nav class="nav" id="nav" aria-label="Main menu">
            <ul class="nav-list">
                <li><a href="/#company">About TELOS</a></li>
                <li><a href="mailto:contact@telos.it.kr">Contact</a></li>
            </ul>
        </nav>
        <a class="btn btn-primary btn-sm header-cta" href="mailto:contact@telos.it.kr">Contact us</a>
        <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false">
            <span></span><span></span><span></span>
        </button>
    </div>
</header>"""

FOOTER_EN = """<footer class="footer">
    <div class="container">
        <div class="footer-inner">
            <div class="footer-main">
                <div class="footer-brand">
                    <img src="/images/logo_white.png" alt="TELOS Co., Ltd." class="footer-logo-img" width="170" height="37">
                    <p class="footer-company">TELOS Co., Ltd.</p>
                    <p class="footer-bizinfo">
                        Sejong-si, Republic of Korea<br>
                        Email contact@telos.it.kr
                    </p>
                </div>
                <div class="footer-links-wrap">
                    <nav class="footer-links" aria-label="Legal">
                        <a href="/privacy.html" lang="ko">Privacy policy (Korean)</a>
                        <span class="footer-contact-divider">·</span>
                        <a href="/terms.html" lang="ko">Terms (Korean)</a>
                        <span class="footer-contact-divider">·</span>
                        <a href="mailto:contact@telos.it.kr">Contact</a>
                    </nav>
                </div>
            </div>
            <div class="footer-bottom">
                <p class="footer-copyright">&copy; 2026 TELOS Co., Ltd. All rights reserved.</p>
            </div>
        </div>
    </div>
</footer>
<script src="/js/main.js" defer></script>
</body>"""


def lang_of(spec: dict) -> str:
    lang = spec.get("lang", "ko")
    if lang not in TEXT:
        raise SystemExit(f"lang 은 ko 또는 en 만 된다: {lang!r}")
    return lang


def head_for(spec: dict, url: str) -> str:
    out = blog.head(spec["title"], spec["desc"], url, noindex=True)
    if lang_of(spec) == "en":
        for a, b in [('<html lang="ko">', '<html lang="en">'),
                     ('<meta property="og:locale" content="ko_KR">', '<meta property="og:locale" content="en_US">')]:
            assert a in out, a
            out = out.replace(a, b, 1)
        out = out.replace(f'<meta property="og:site_name" content="{blog.BLOG_NAME} | 나이노트">',
                          '<meta property="og:site_name" content="TELOS Co., Ltd.">', 1)
        # 한국어 블로그 RSS 안내 줄은 영어 쪽에 맞지 않아 뺀다
        out = out.replace(f'<link rel="alternate" type="application/rss+xml" title="{blog.BLOG_NAME}" href="{blog.SITE}/blog/feed.xml">\n', "", 1)
    return out


def load(slug: str) -> dict:
    path = os.path.join(HERE, "specs", slug + ".json")
    with open(path, encoding="utf-8") as f:
        spec = json.load(f)
    missing = [k for k in REQUIRED if not spec.get(k)]
    if missing:
        raise SystemExit(f"설명 파일에 빠진 칸: {missing}")
    if spec["slug"] != slug:
        raise SystemExit("파일 이름과 slug 가 다르다")
    return spec


def render(spec: dict) -> str:
    slug = spec["slug"]
    url = f"{blog.SITE}/lab/{slug}/"
    lang = lang_of(spec)
    T = TEXT[lang]
    lis = lambda xs: "\n".join(f"<li>{e(x)}</li>" for x in xs)  # noqa: E731
    price = f'<p class="price"><b>{T["price_label"]}</b> · {e(spec["price_note"])} {T["price_tail"]}</p>' if spec.get("price_note") else ""
    extra = f'<p class="note">{e(spec["legal_note"])}</p>' if spec.get("legal_note") else ""
    # 선택 칸(2026-11-16 · 시장 시험 판): 쓰는 순서 · 자주 묻는 것 → 「얇은 페이지」로 광고가 막히지 않게
    steps = ""
    if spec.get("steps"):
        items = "\n".join(f"<li>{e(x)}</li>" for x in spec["steps"])
        steps = f'<h2>{e(spec.get("steps_title", T["steps_title"]))}</h2>\n  <ol>{items}</ol>'
    faq = ""
    if spec.get("faq"):
        qa = "\n".join(f"<dt>{e(q)}</dt><dd>{e(a)}</dd>" for q, a in spec["faq"])
        faq = f'<h2>{e(spec.get("faq_title", T["faq_title"]))}</h2>\n  <dl class="faq">{qa}</dl>'
    mail = f'<a href="mailto:contact@telos.it.kr?subject={e(slug)}">contact@telos.it.kr</a>'
    note = T["note"].format(mail=mail)
    body = f"""
<main id="main" class="lab">
  <p class="eyebrow">{e(spec.get("eyebrow", T["eyebrow"]))}</p>
  <h1>{e(spec["headline"])}</h1>
  <p class="lead">{e(spec["desc"])}</p>
  <h2>{e(spec.get("problem_title", T["problem_title"]))}</h2>
  <ul>{lis(spec["problem"])}</ul>
  <h2>{e(spec.get("offer_title", T["offer_title"]))}</h2>
  <ul>{lis(spec["offer"])}</ul>
  {steps}
  {faq}
  {price}
  <div class="cta">
    <button type="button" id="lab-cta">{e(spec["cta"])}</button>
    <div class="thanks" id="lab-thanks" role="status">{e(spec["thanks"])}</div>
  </div>
  <p class="note">{note}</p>
  {extra}
</main>
<script>
(function(){{
  var b=document.getElementById('lab-cta'), t=document.getElementById('lab-thanks'), sent=false;
  b.addEventListener('click',function(){{
    if(!sent && typeof gtag==='function'){{ gtag('event','lab_interest',{{lab_id:{json.dumps(slug)}}}); }}
    sent=true; t.classList.add('show'); b.disabled=true;
  }});
}})();
</script>"""
    return "\n".join([
        head_for(spec, url),
        STYLE,
        HEADER_EN if lang == "en" else blog.HEADER,
        body,
        FOOTER_EN if lang == "en" else blog.FOOTER,
    ])


def main(argv: list[str]) -> None:
    if not argv:
        raise SystemExit(__doc__)
    slug = argv[0]
    out_dir = argv[argv.index("--out") + 1] if "--out" in argv else os.path.join(ROOT, "lab", slug)
    page = render(load(slug))
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(page)
    print("만듦:", os.path.join(out_dir, "index.html"))


if __name__ == "__main__":
    main(sys.argv[1:])
