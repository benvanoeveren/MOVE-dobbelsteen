#!/usr/bin/env python3
"""
Bouwt één zelfstandig HTML-bestand uit de bronbestanden.

    python3 tools/build.py

Resultaat: dist/move-hub-beweegdobbelsteen.html
- CSS uit src/css/ wordt inline <style>
- JS uit src/js/ wordt inline <script>
- SVG's uit assets/ worden data-URI's
Het resultaat werkt offline door te dubbelklikken (lettertypen vallen dan terug op
Arial/Georgia) en kan zo op een website, intranet of Teams worden gezet.
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "index.html"
OUT = ROOT / "dist" / "move-hub-beweegdobbelsteen.html"


def read(rel: str) -> str:
    path = ROOT / rel
    if not path.is_file():
        sys.exit(f"Bestand ontbreekt: {rel}")
    return path.read_text(encoding="utf-8")


def inline_css(m: re.Match) -> str:
    return f"<style>\n/* {m.group(1)} */\n{read(m.group(1))}\n</style>"


def inline_js(m: re.Match) -> str:
    code = read(m.group(1))
    if "</script" in code.lower():
        sys.exit(f"'</script' in {m.group(1)} breekt het inline script")
    return f"<script>\n/* {m.group(1)} */\n{code}\n</script>"


def inline_svg(m: re.Match) -> str:
    data = base64.b64encode((ROOT / m.group(2)).read_bytes()).decode("ascii")
    return f'{m.group(1)}data:image/svg+xml;base64,{data}"'


def main() -> None:
    html = SRC.read_text(encoding="utf-8")
    html = re.sub(r'<link rel="stylesheet" href="(src/[^"]+\.css)">', inline_css, html)
    html = re.sub(r'<script src="(src/[^"]+\.js)"></script>', inline_js, html)
    html = re.sub(r'((?:src|href)=")(assets/[^"]+\.svg)"', inline_svg, html)
    leftovers = re.findall(r'(?:src|href)="(?:src|assets)/[^"]+"', html)
    if leftovers:
        sys.exit(f"Niet ingebouwde verwijzingen: {leftovers}")
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"Gebouwd: {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} kB)")


if __name__ == "__main__":
    main()
