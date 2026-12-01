#!/usr/bin/env python3
"""img/ 폴더의 사진을 index.html 안에 데이터로 넣고, 브라우저에서 바로 여는 standalone.html을 만든다.

사용법: trust-ad 폴더에서 `python3 build.py`
- 파일명은 index.html의 IMG 목록과 같아야 한다 (product.jpg, feed-post.png, consumer.png, reviewer.png, marketer.png).
- 사진이 없는 칸은 이니셜이나 글 카드로 대신 보인다.
"""
import base64, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
PAGE = ROOT / "index.html"
MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}

data = {}
for f in sorted((ROOT / "img").iterdir()):
    if f.suffix.lower() in MIME:
        data[f.name] = f"data:{MIME[f.suffix.lower()]};base64," + base64.b64encode(f.read_bytes()).decode()

src = PAGE.read_text(encoding="utf-8")
block = "/* @images-start */\n  const DATA_SRC = " + json.dumps(data) + ";\n  /* @images-end */"
src, n = re.subn(r"/\* @images-start \*/.*?/\* @images-end \*/", lambda _: block, src, flags=re.S)
assert n == 1, "image markers not found in index.html"
PAGE.write_text(src, encoding="utf-8")

# index.html은 claude.ai Artifact 형식(문서 머리 없이 내용만)이라, 단독 파일에는 문서 머리를 붙인다.
head = ('<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
        'body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n</head>\n<body>\n')
(ROOT / "standalone.html").write_text(head + src + "\n</body>\n</html>\n", encoding="utf-8")

print(f"images embedded: {', '.join(data) or 'none'}")
print(f"index.html {PAGE.stat().st_size:,} bytes, standalone.html {(ROOT / 'standalone.html').stat().st_size:,} bytes")
