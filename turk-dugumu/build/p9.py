"""Düğün: halay, davul, zurna"""
from motifs import *
W,H=196,112
YER=97 # ayakların bastığı satır
YUZ=[]
def yuzler(a):
    for x,y,biyik,sac in YUZ: # göz, bıyık, gülümseme: tam ilmeğe oturur
        a[y+6:y+8,x-3]=IX['walnut']; a[y+6:y+8,x+2]=IX['walnut']
        if biyik: a[y+9,x-3:x+3]=IX[sac]; a[y+10,x-3]=a[y+10,x+2]=IX[sac]; a[y+11,x-1:x+1]=IX['madder']
        else: a[y+9,x-3]=a[y+9,x+2]=IX['madder']; a[y+10,x-2:x+2]=IX['madder']
    YUZ.clear()
def kisi(x,h,t,c1,c2='walnut',sac='walnut',bas='',el=(1,1),mendil=False):
    """x: orta; t: e (erkek) k (kadın) g (gelin) c (çocuk); eller komşularla omuz hizasında birleşir"""
    y=YER-h; k=h/60; r=5.6*(.94 if t!='c' else .92); om=y+15.5*k; bel=y+34*k; et=[]
    q=lambda *a:' '.join(f'{v:.1f}' for v in a)
    if t in 'kg':
        et.append(f'<path fill="{{walnut}}" d="M{q(x-5,YER-4)} h4 v4 h-6z M{q(x+2,YER-4)} h4 l2 4 h-6z"/>')
        et.append(f'<path fill="{{{c2}}}" d="M{q(x-4.6,bel-2)} L{q(x+4.6,bel-2)} L{q(x+(10.5 if t=="g" else 8.6),YER-3)} L{q(x-(10.5 if t=="g" else 8.6),YER-3)}Z"/>')
    else: # bir ayak yerde, öbürü önde: halay adımı
        d=(bel+YER)/2
        et.append(f'<path fill="{{{c2}}}" d="M{q(x-5,bel-1)} H{x+5:.1f} L{q(x+5,bel+5)} L{q(x+9.5,d)} L{q(x+8,YER-7)} L{q(x+4,YER-7)} L{q(x+4.6,d+1)} L{q(x,bel+9)} L{q(x-.6,YER-3)} L{q(x-5,YER-3)}Z"/>')
        et.append(f'<path fill="{{walnut}}" d="M{q(x-6,YER-4)} h6 v4 h-6z M{q(x+3.4,YER-8)} l6 1 v3.500 h-6z"/>')
    et.append(f'<path fill="{{{c1}}}" d="M{q(x-6.6,om)} Q{q(x,om-3)} {q(x+6.6,om)} L{q(x+5,bel)} H{x-5:.1f}Z"/>')
    if t=='g': et.append(f'<path fill="{{madder}}" d="M{q(x-5,bel-3)} H{x+5:.1f} v3.500 H{x-5:.1f}z M{q(x+1,bel)} h2.500 l1.500 12 h-3z"/>') # kırmızı kuşak
    if t=='e': et.append(f'<path fill="{{ivory}}" d="M{q(x-2.4,om-1)} H{x+2.4:.1f} L{q(x,om+8)}Z"/>' if c1!='white' else f'<path fill="{{brown}}" d="M{q(x-6,om+1)} l3 -1.500 l1 18 h-3.600z M{q(x+6,om+1)} l-3 -1.500 l-1 18 h3.600z"/>')
    for s,var in ((-1,el[0]),(1,el[1])):
        if var: # dirsek aşağıda, eller omuz hizasında kenetli
            et.append(f'<path fill="{{{c1}}}" d="M{q(x+s*4.6,om-.5)} L{q(x+s*8,om+7.5)} L{q(x+s*11.2,om+1.5)} L{q(x+s*12.6,om+4)} L{q(x+s*8.4,om+12)} L{q(x+s*4.4,om+6)}Z"/>')
    if t=='g': et.append(f'<path fill="{{white}}" d="M{q(x-7.500,y+30*k)} Q{q(x-9,y)} {q(x,y-.5)} Q{q(x+9,y)} {q(x+7.500,y+30*k)} L{q(x+4,y+16*k)} H{x-4:.1f}Z"/>')
    elif t=='k' and bas: et.append(f'<path fill="{{{bas}}}" d="M{q(x-6.5,y+15)} Q{q(x-8,y-.5)} {q(x,y-1)} Q{q(x+8,y-.5)} {q(x+6.5,y+15)} L{q(x,y+17)}Z"/>')
    elif t in 'kc': et.append(f'<path fill="{{{sac}}}" d="M{q(x-6.4,y+12)} Q{q(x-7.500,y-.8)} {q(x,y-1)} Q{q(x+7.500,y-.8)} {q(x+6.4,y+12)}Z"/>')
    et.append(f'<ellipse cx="{x:.1f}" cy="{y+7:.1f}" rx="{r*.86:.1f}" ry="{r:.1f}" fill="{{rose}}"/>')
    if t=='e' or t=='c': et.append(f'<path fill="{{{sac}}}" d="M{q(x-5.2,y+6)} Q{q(x-5.5,y)} {q(x,y)} Q{q(x+5.5,y)} {q(x+5.2,y+6)} L{q(x+3.500,y+3.800)} H{x-3.5:.1f}Z"/>')
    if bas=='kasket': et.append(f'<path fill="{{dgrey}}" d="M{q(x-6,y+3.500)} Q{q(x-6,y-2.500)} {q(x,y-2.500)} Q{q(x+6,y-2.500)} {q(x+6,y+3.500)}Z"/>')
    YUZ.append((int(x),int(round(y)),t=='e' and sac!='brown',sac))
    if mendil: # halaybaşı: kol havada
        et.append(f'<path fill="{{{c1}}}" d="M{q(x+4.2,om)} L{q(x+9,om-3)} L{q(x+12.5,om-14)} L{q(x+15.5,om-13)} L{q(x+12.5,om+1)} L{q(x+5,om+7)}Z"/><path fill="{{rose}}" d="M{q(x+12,om-18)} h4 v5 h-4z"/>')
        et.append(f'<path fill="{{white}}" d="M{q(x+13.500,om-18)} Q{q(x+15,om-28)} {q(x+22,om-29)} Q{q(x+20,om-24)} {q(x+23,om-19)} Q{q(x+19,om-15)} {q(x+15.5,om-16)}Z"/><path fill="{{madder}}" d="M{q(x+16.500,om-26)} h2 v2 h-2z M{q(x+18.500,om-20)} h2 v2 h-2z"/>')
    return ''.join(et)
def dugun():
    a=svg(W,H,'''<rect width="196" height="112" fill="{navy}"/><path fill="{indigo}" d="M0 50 Q44 32 96 46 T196 38 V112 H0Z"/><path fill="{maroon}" d="M0 86 Q60 80 120 84 T196 82 V112 H0Z"/><path fill="{brown}" d="M0 90 H196 V112 H0Z"/><path fill="{camel}" d="M10 104 h30 v1 h-30z M70 107 h44 v1 h-44z M140 103 h38 v1 h-38z"/>
    <path fill="{white}" d="M10 38 h34 v50 h-34z"/><path fill="{madder}" d="M6 38 L27 25 L48 38Z"/><path fill="{weld}" d="M15 44 h8 v9 h-8z M31 44 h8 v9 h-8z"/><path fill="{brown}" d="M18.500 44 h1 v9 h-1z M34.500 44 h1 v9 h-1z M15 48 h8 v1 h-8z M31 48 h8 v1 h-8z"/>''')
    rng=np.random.default_rng(23)
    for _ in range(26):
        x,y=int(rng.integers(3,192)),int(rng.integers(2,24)); a[y,x]=IX['ivory']
    # ampuller: iki sıra ip
    for (x0,y0,x1,y1,sar) in ((-4,10,104,8,9),(104,8,202,12,8)):
        n=9
        for i in range(400):
            u=i/399; x=x0+(x1-x0)*u; y=y0+(y1-y0)*u+4*sar*u*(1-u)*.9
            if 0<=int(x)<W and 0<=int(y)<H: a[int(y),int(x)]=IX['camel']
        for j in range(n):
            u=(j+.5)/n; x=int(x0+(x1-x0)*u); y=int(y0+(y1-y0)*u+4*sar*u*(1-u)*.9)
            c=['weld','madder','turq','orange'][j%4]
            for dy in range(1,5):
                for dx in range(-1,2):
                    if (dy in(1,4) and dx) or not(0<=x+dx<W): continue
                    a[y+dy,x+dx]=IX['white'] if (dx==0 and dy==2) else IX[c]
    # davulcu ile zurnacı
    m=kisi(13,57,'e','dgreen','walnut','grey',bas='kasket',el=(0,0))+kisi(36,58,'e','maroon','indigo','walnut',el=(0,0))
    m+='''<path fill="{maroon}" d="M30 55 L29 63 L34 66 L44 62 L43 58 L35 60 L35 55Z M41 55 L45 63 L52 62 L51 58 L47 58 L45 54Z"/><path fill="{weld}" d="M35 50 L37.500 48.500 L54 58 L52 62Z"/><path fill="{orange}" d="M51 63 L54 56 L60 56 L56 67Z"/><path fill="{rose}" d="M43 57 h4 v4 h-4z M49 57 h4 v4 h-4z"/>'''
    stamp(a,outline(svg(W,H,m),'navy'),0,0)
    d=svg(44,44,'''<path fill="{madder}" d="M8 8 Q22 0 36 8 L36 34 Q22 42 8 34Z"/><path fill="none" stroke="{ivory}" stroke-width="1.300" d="M9 8 L15 36 L21 4 L27 38 L33 6 L36 24"/><ellipse cx="8" cy="21" rx="6" ry="14" fill="{ivory}"/><ellipse cx="8" cy="21" rx="4" ry="11.500" fill="{white}"/><path fill="{weld}" d="M6 18 h4 v5 h-4z"/>''')
    a_=outline(pad(d),'navy'); stamp(a,a_[:, :],2,57)
    stamp(a,outline(pad(svg(26,22,'<path fill="{dgreen}" d="M20 2 L10 6 L8 10 L12 12 L22 8Z"/><path fill="{rose}" d="M6 8 h5 v5 h-5z"/><path fill="{brown}" d="M1 20 L8 9 L10 10 L4 21Z"/><path fill="{walnut}" d="M0 18 h5 v4 h-5z"/>')),'navy'),-3,47)
    # halay: serçe parmaklar kenetli
    X=[61,83,105,127,149,170]
    s=kisi(X[0],38,'c','turq','indigo','brown',el=(0,0))
    s+=kisi(X[1],57,'k','weld','madder',bas='turq',el=(0,1))
    s+=kisi(X[2],62,'e','walnut','walnut',sac='brown')
    s+=kisi(X[3],60,'g','white','white')
    s+=kisi(X[4],56,'k','turq','orange',sac='walnut')
    s+=kisi(X[5],61,'e','white','indigo',el=(1,0),mendil=True)
    om=lambda h:YER-h+15.5*h/60
    s+=f'<path fill="{{turq}}" d="M57 72 L51 79 L54 81 L60 76Z M65 72 L71 68 L72 71 L66 77Z"/><path fill="{{weld}}" d="M79 {om(57):.1f} L72 {om(57)+11:.1f} L74 {om(57)+13:.1f} L81 {om(57)+7:.1f}Z"/><path fill="{{rose}}" d="M70 67 h4 v4 h-4z M51 78 h3 v3 h-3z M101 58 h2 v2 h-2z"/>'
    for i in range(1,5): x=(X[i]+X[i+1])/2; y=(om([0,57,62,60,56,61][i])+om([0,57,62,60,56,61][i+1]))/2; s+=f'<path fill="{{rose}}" d="M{x-2:.1f} {y:.1f} h4 v4 h-4z"/>'
    stamp(a,outline(svg(W,H,s),'navy'),0,0)
    yuzler(a); return a
if __name__=='__main__': show(dugun(),'onizleme/p9.png',8)
