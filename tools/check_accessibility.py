"""Check shared palette contrast pairs using WCAG relative luminance.
This is a source-level check, not a full WCAG or browser accessibility audit.
Run: python tools/check_accessibility.py
"""
from pathlib import Path
import re
CSS=Path(__file__).resolve().parents[1]/"shared"/"design"/"themes.css"
def luminance(value):
    s=value.lstrip("#")
    if len(s)==3:s="".join(c*2 for c in s)
    rgb=[int(s[i:i+2],16)/255 for i in (0,2,4)]
    return sum(k*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
               for k,v in zip((.2126,.7152,.0722),rgb))
def ratio(a,b):
    a,b=sorted((luminance(a),luminance(b)))
    return (b+.05)/(a+.05)
def load():
    palettes={}
    for m in re.finditer(r':root(?:\[data-theme="([^"]+)"\])?\s*\{([^}]+)\}',CSS.read_text()):
        name=m.group(1) or "laboratory"
        palettes[name]={**palettes.get("laboratory",{}),**dict(re.findall(
            r'--([\w-]+):\s*(#[\da-fA-F]{3,6})(?![\da-fA-F])',m.group(2)))}
    return palettes
TEXT=[("ink","surface"),("muted","surface"),("muted","paper"),("muted","subtle"),("ink","paper"),
      ("header-text","header"),("header-muted","header"),("on-action","action"),("teal","teal2"),
      ("amber","amber2"),("blue","blue2"),("teal","surface"),("amber","surface"),("core-text","core"),
      ("muted","diagram")]
GRAPHICS=[("boundary","surface"),("boundary","paper"),("graph-axis","surface"),("curve","surface"),
          ("reference","surface"),("target","surface"),("critical","surface"),("breakeven","surface"),
          ("point","surface"),("air","diagram"),("hatch","coat"),("hero-air","header"),
          ("hero-hatch","hero-coat"),("focus","surface"),("focus","paper")]
if __name__=="__main__":
    for name,p in load().items():
        text=[ratio(p[a],p[b]) for a,b in TEXT]
        graphics=[ratio(p[a],p[b]) for a,b in GRAPHICS]
        for pairs,minimum in [(TEXT,4.5),(GRAPHICS,3)]:
            for a,b in pairs:
                assert ratio(p[a],p[b])>=minimum, (name,a,b,ratio(p[a],p[b]))
        print(f"{name}: {len(TEXT)+len(GRAPHICS)} checks pass; min text {min(text):.2f}:1, min graphics {min(graphics):.2f}:1")
