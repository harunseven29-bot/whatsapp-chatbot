from motifs import *
W=196
def p3():
    H=236; P=28
    a=np.full((H,W),IX['turq'])
    # sekiz köşeli yıldız + haç çini
    t=svg(P,P,'''<rect width="28" height="28" fill="{ivory}"/>
    <g id="s"><path fill="{turq}" d="M14 1.4 L17.8 5 H23 V10.2 L26.6 14 L23 17.8 V23 H17.8 L14 26.6 L10.2 23 H5 V17.8 L1.4 14 L5 10.2 V5 H10.2Z"/></g>
    <g fill="{navy}"><path d="M0 -8.6 L3.4 -5.2 V-3.4 H5.2 L8.6 0 L5.2 3.4 H3.4 V5.2 L0 8.6Z M28 -8.6 L24.6 -5.2 V-3.4 H22.8 L19.4 0 L22.8 3.4 H24.6 V5.2 L28 8.6Z M0 19.4 L3.4 22.8 V24.6 H5.2 L8.6 28 H0Z M28 19.4 L24.6 22.8 V24.6 H22.8 L19.4 28 H28Z"/></g>
    <path fill="{ivory}" d="M14 7 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z"/><rect x="13" y="13" width="2" height="2" fill="{madder}"/>''')
    a[:]=tile(t,H,W,ox=P//2+(-W//2)%P,oy=(-(H//2-4))%P+P//2)
    # madalyon: iç içe iki kare = Selçuklu yıldızı
    def st(r,c): 
        q=r*.7071; return f'<g fill="{{{c}}}"><rect x="{-q}" y="{-q}" width="{2*q}" height="{2*q}"/><rect x="{-q}" y="{-q}" width="{2*q}" height="{2*q}" transform="rotate(45)"/></g>'
    md=svg(190,190,'<g transform="translate(95 95)">'+st(94,'navy')+st(92,'ivory')+st(89,'madder')+st(80,'weld')+st(78,'navy')+st(75,'ivory')+'</g>')
    half='''<g id="h"><path fill="{navy}" d="M0 -24 L-4 -30 L-4 -40 L-7 -47 L-8 -56 L-13 -51 Q-19 -54 -24 -49 Q-31 -46 -31 -37 L-26 -40 L-21 -39 L-19 -34 L-16 -31 L-15 -26 L-12 -20 L-18 -22 Q-34 -36 -44 -34 Q-52 -32 -50 -22 L-56 -16 L-50 -14 L-56 -4 L-49 -3 L-53 8 L-46 7 L-48 19 L-41 16 L-41 27 L-34 22 L-32 31 L-26 24 L-22 14 L-17 9 L-15 20 L-22 30 L-30 32 L-27 35 L-32 39 L-26 39 L-26 44 L-21 39 L-15 34 L-12 28 L-10 32 L-17 48 L-11 46 L-8 54 L-4 48 L0 58Z"/>
    <path fill="{turq}" d="M-19 -16 Q-34 -29 -43 -27 Q-46 -24 -44 -16 Q-32 -14 -22 -4Z"/><path stroke="{ivory}" stroke-width="1.5" d="M-22 0 L-46 -9 M-22 6 L-43 4 M-23 12 L-37 14" fill="none"/>
    <rect fill="{weld}" x="-19" y="-46" width="3" height="3"/><path fill="{weld}" d="M-23 -48 Q-31 -46 -31 -37 L-26 -40 L-23 -40Z"/>
    <path fill="{madder}" d="M0 -19 L-9 -12 L-9 4 L0 14Z"/><path fill="{ivory}" d="M0 -14 L-5 -8 L-5 0 L0 6Z"/><path fill="{turq}" d="M0 22 L-6 30 L-3 42 L0 48Z"/><path stroke="{weld}" stroke-width="1.6" d="M-12 -30 h7" /></g>'''
    eg=svg(116,120,'<g transform="translate(58 58)">'+half+'<g transform="scale(-1 1)">'+half.replace(' id="h"','')+'</g></g>')
    stamp(md,outline(pad(eg),'weld'),36,36)
    free=(md==IX['ivory'])&True; yy,xx=np.mgrid[:190,:190]; free&=((yy-95)**2+(xx-95)**2<64**2)
    scatter(md,free,[STAR,dot('madder'),dot('turq')],gap=2,seed=2)
    stamp(a,md,3,H//2-4-95)
    # taç kapı kuşağı (altta) ve üstte geçme
    for y in (0,H-12):
        a[y:y+12]=IX['navy']; a[y]=IX['ivory']; a[y+11]=IX['ivory']
        g=svg(W,10,''.join(f'<path fill="none" stroke="{{ivory}}" stroke-width="1.6" d="M{x} 9 L{x+7} 2 L{x+14} 9 M{x} 1 L{x+7} 8 L{x+14} 1"/><rect x="{x+6}" y="4" width="2" height="2" fill="{{weld}}"/>' for x in range(0,W,14)))
        stamp(a,g,0,y+1)
    return a
if __name__=='__main__': show(p3(),'onizleme/p3.png',4)
