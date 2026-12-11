#!/usr/bin/env python3
"""Homepage checks: no deps beyond python3 + node (preinstalled on runners)."""
import json, re, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HOME = ROOT / "index.html"
DELIVERS = ROOT / "how-workboot-delivers" / "index.html"
fails = []
def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))
    if not ok: fails.append(name)

VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}
class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack=[]; self.ids=[]; self.anchors=[]; self.imgs=[]; self.scripts=[]; self._script=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if "id" in a: self.ids.append(a["id"])
        if tag=="a" and a.get("href","").startswith("#") and len(a["href"])>1: self.anchors.append(a["href"][1:])
        if tag=="img": self.imgs.append(a)
        if tag=="script": self._script=(a.get("type",""),[])
        if tag not in VOID: self.stack.append(tag)
    def handle_startendtag(self, tag, attrs): pass
    def handle_endtag(self, tag):
        if tag=="script" and self._script is not None:
            self.scripts.append(self._script); self._script=None
        if tag in VOID: return
        if self.stack and self.stack[-1]==tag: self.stack.pop()
        elif tag in self.stack:
            while self.stack and self.stack[-1]!=tag: self.stack.pop()
            if self.stack: self.stack.pop()
    def handle_data(self, data):
        if self._script is not None: self._script[1].append(data)

for label, path in [("homepage", HOME), ("delivers", DELIVERS)]:
    check(f"{label} exists", path.is_file())
    if not path.is_file(): continue
    html = path.read_text(encoding="utf-8")
    p=P(); p.feed(html)
    check(f"{label} no unclosed tags", not p.stack, f"open: {p.stack[:8]}")
    dup=[i for i in set(p.ids) if p.ids.count(i)>1]
    check(f"{label} no duplicate IDs", not dup, str(dup))
    missing=[a for a in p.anchors if a not in p.ids]
    check(f"{label} anchor targets exist", not missing, str(missing))
    check(f"{label} images have alt", all("alt" in i for i in p.imgs), f"{len(p.imgs)} imgs")
    for typ, chunks in p.scripts:
        code="".join(chunks).strip()
        if not code: continue
        if typ=="application/ld+json":
            try: json.loads(code); ok=True
            except Exception as e: ok=False
            check(f"{label} JSON-LD valid", ok)
        elif typ in ("", "text/javascript"):
            with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
                f.write(code); fn=f.name
            r=subprocess.run(["node","--check",fn], capture_output=True, text=True)
            check(f"{label} inline JS syntax", r.returncode==0, r.stderr[:200])

home = HOME.read_text(encoding="utf-8"); delivers = DELIVERS.read_text(encoding="utf-8")
for step in ["Be seen","Be chosen","Be booked","Be reviewed","Be hired again"]:
    check(f"step present: {step}", step in home)
for token in ["$399","$799","$99","$99.99","$149.99","$79.99","403-909-1262","hello@workbootdigital.ca",
              "Preview Access","Get a Free Preview","Press play","preview-log.workbootdigital.ca/lead"]:
    check(f"content present: {token}", token in home)
check("fixed header rule", "header.site{position:fixed" in home.replace(" ","").replace("\n","") or "position:fixed;top:0" in home)
check("no FINAL PREVIEW banner", "FINAL PREVIEW" not in home)
check("no 6-digit PIN sequences", not re.search(r"(?<![\w#.-])\d{6}(?![\w.-])", re.sub(r"#[0-9a-fA-F]{6}\b","",home)))
for anchor in ["deliver-be-seen","deliver-be-chosen","deliver-be-booked","deliver-be-reviewed","deliver-be-hired-again"]:
    check(f"deliver link {anchor}", f"how-workboot-delivers/#{anchor}" in home)
    check(f"deliver anchor {anchor}", f'id="{anchor}"' in delivers)

print(f"\n{len(fails)} failure(s)" if fails else "\nALL CHECKS PASSED")
sys.exit(1 if fails else 0)
