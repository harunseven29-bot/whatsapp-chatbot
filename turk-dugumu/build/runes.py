from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
import os
YAZI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'yazi','')
F=TTFont(YAZI+'noto-sans-old-turkic-old-turkic-400-normal.woff2')
CM=F.getBestCmap(); GS=F.getGlyphSet(); UPM=F['head'].unitsPerEm
def glyph(cp):
    n=CM[cp]; p=SVGPathPen(GS); GS[n].draw(p)
    from fontTools.pens.boundsPen import BoundsPen
    b=BoundsPen(GS); GS[n].draw(b); return p.getCommands(), b.bounds, GS[n].width
def capheight(): return glyph(0x10C45)[1][3]
def rune_svg(cps,size,color,gap=.12,rtl=True):
    """cps dizisini yatay (sağdan sola) dizer; size = harf yüksekliği (düğüm). (svg, genişlik) döner"""
    H=capheight(); s=size/H; x=0; out=[]
    for cp in (cps[::-1] if rtl else cps):
        if cp==':' : 
            out.append(f'<path fill="{{{color}}}" d="M{x} {-size*.72} h{size*.16} v{size*.16} h{-size*.16}z M{x} {-size*.34} h{size*.16} v{size*.16} h{-size*.16}z"/>'); x+=size*(.16+gap); continue
        d,b,w=glyph(cp); out.append(f'<path fill="{{{color}}}" transform="translate({x-b[0]*s} 0) scale({s} {-s})" d="{d}"/>'); x+=(b[2]-b[0])*s+size*gap
    return ''.join(out), x-size*gap
TURK=[0x10C45,0x10C07,0x10C3C,0x10C1C]
_G={}
def latin(txt,size,color,weight=700,gap=.05,fam='grenze'):
    """Latin yazı → SVG; size = büyük harf yüksekliği"""
    x=0;out=[]
    def font(sub):
        k=(sub,weight)
        if k not in _G:
            f=TTFont(YAZI+f'{fam}-{sub}-{weight}-normal.woff2'); _G[k]=(f.getBestCmap(),f.getGlyphSet(),f)
        return _G[k]
    from fontTools.pens.boundsPen import BoundsPen
    cm,gs,_=font('latin'); b=BoundsPen(gs); gs[cm[ord('H')]].draw(b); s=size/b.bounds[3]
    for ch in txt:
        if ch==' ': x+=size*.32; continue
        cm,gs,_=font('latin')
        if ord(ch) not in cm: cm,gs,_=font('latin-ext')
        p=SVGPathPen(gs); n=cm[ord(ch)]; gs[n].draw(p); b=BoundsPen(gs); gs[n].draw(b); bb=b.bounds
        out.append(f'<path fill="{{{color}}}" transform="translate({x-bb[0]*s} 0) scale({s} {-s})" d="{p.getCommands()}"/>'); x+=(bb[2]-bb[0])*s+size*gap+1
    return ''.join(out),x
