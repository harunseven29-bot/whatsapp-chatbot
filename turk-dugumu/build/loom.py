"""Halı tezgâhı: SVG ve ASCII motifleri düğüm ızgarasına (palet indeksleri) çevirir."""
import re, io, numpy as np, resvg_py
from PIL import Image
from scipy import ndimage as ndi

PAL = {  # sıra = doku indeksi; 0 = düğüm yok, çözgü görünür
 'warp':'#000000','ivory':'#E8DCC0','camel':'#CDB07F','madder':'#A5281F','maroon':'#64151A','navy':'#18243F',
 'indigo':'#2B4C74','sky':'#7FA6B3','turq':'#1F8A8C','weld':'#D9A32E','orange':'#CF6A2C','green':'#5B7A3A',
 'dgreen':'#29452F','walnut':'#2A1A14','brown':'#7A4B2A','rose':'#D78F7C','grey':'#8F877A','dgrey':'#4A453F',
 'flag':'#D3121B','white':'#F6F0E4'}
IX = {k:i for i,k in enumerate(PAL)}
_rgb = np.array([[int(v[i:i+2],16) for i in (1,3,5)] for v in PAL.values()],float)
SS = 6

def svg(w,h,body,view=None):
    """w×h düğümlük SVG → indeks dizisi, -1 = boş. Renkler {ad} ile."""
    body = re.sub(r'\{(\w+)\}', lambda m: PAL[m[1]] if m[1]!='warp' else '#FF00FF', body)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w*SS}" height="{h*SS}" viewBox="{view or f"0 0 {w} {h}"}" shape-rendering="crispEdges">{body}</svg>'
    im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=s)))).convert('RGBA')
    a = np.asarray(im).astype(float)
    pal = _rgb.copy(); pal[0]=[255,0,255]
    d = ((a[:,:,None,:3]-pal[None,None])**2).sum(-1)
    ix = d.argmin(-1); ix[a[:,:,3]<128] = -1
    b = ix.reshape(h,SS,w,SS).transpose(0,2,1,3).reshape(h,w,-1)
    cnt = np.stack([(b==k).sum(-1) for k in range(-1,len(PAL))],-1)
    return cnt.argmax(-1)-1

def outline(a,color,diag=False,inside=None):
    """boş olmayan bölgenin çevresine 1 düğümlük kontur"""
    m = a>=0
    st = np.ones((3,3)) if diag else None
    r = ndi.binary_dilation(m,st)&~m
    a=a.copy(); a[r]=IX[color]; return a

def pad(a,n=1): return np.pad(a,n,constant_values=-1)

def stamp(base,a,x,y):
    H,W=base.shape; h,w=a.shape; x=int(x); y=int(y)
    x0,y0=max(x,0),max(y,0); x1,y1=min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0: return base
    s=a[y0-y:y1-y,x0-x:x1-x]; t=base[y0:y1,x0:x1]; t[s>=0]=s[s>=0]; return base

def motif(rows,cmap,mirror=False,mirror_v=False):
    rows=[r for r in rows.strip('\n').split('\n')]
    w=max(map(len,rows)); a=np.full((len(rows),w),-1)
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in cmap: a[y,x]=IX[cmap[c]]
    if mirror: a=np.concatenate([a,a[:,::-1][:,1:]],1)
    if mirror_v: a=np.concatenate([a,a[::-1][1:]],0)
    return a

def recolor(a,m):
    a=a.copy(); b=a.copy()
    for k,v in m.items(): b[a==IX[k]]=IX[v]
    return b

def tile(a,h,w,ox=0,oy=0):
    th,tw=a.shape
    y=(np.arange(h)+oy)%th; x=(np.arange(w)+ox)%tw
    return a[y][:,x]

def scatter(base,free,motifs,gap=3,sym=True,seed=1,rows=None,limit=400,loose=False):
    """boş zemine dolgu motifleri serper; sym: orta eksene göre ayna"""
    rng=np.random.default_rng(seed); H,W=base.shape; free=free.copy(); n=0
    half=W//2
    order=sorted(range(len(motifs)),key=lambda i:-motifs[i].size)
    for i in order:
        m=motifs[i]; h,w=m.shape
        k=np.ones((h+2*gap,w+2*gap))
        for _ in range(limit):
            ok=ndi.binary_erosion(free,k,border_value=0)
            if sym: ok[:,half-(w//2)-gap//2:half+w//2+1]=False; ok[:,half:]=False
            ys,xs=np.nonzero(ok)
            if len(ys)==0: break
            j=rng.integers(len(ys)); 
            # en sıkı yerleşim: en alta/en sola yakın olanı tercih et
            c=rng.integers(len(ys),size=min(40,len(ys))); j=c[0] if loose else c[np.argmin(ys[c]+xs[c]*.3)]
            y,x=ys[j]-h//2,xs[j]-w//2
            stamp(base,m,x,y); free[max(0,y-gap):y+h+gap,max(0,x-gap):x+w+gap]=False; n+=1
            if sym:
                x2=W-1-(x+w-1); stamp(base,m[:,::-1],x2,y); free[max(0,y-gap):y+h+gap,max(0,x2-gap):x2+w+gap]=False
    return n

def show(a,path,z=4,grid=False):
    rgb=_rgb.copy(); rgb[0]=[60,52,60]
    im=Image.fromarray(rgb[np.clip(a,0,None)].astype('uint8')).resize((a.shape[1]*z,a.shape[0]*z),0); im.save(path)
