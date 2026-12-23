from motifs import *
W=196
def lale(c,o,s=1):  # İznik lalesi, 0,0 = sap ucu
    return f'<g transform="scale({s})"><path fill="{{{c}}}" d="M0 0 Q-11 -4 -11 -16 Q-11 -26 -7 -36 Q-4 -28 -3 -24 L0 -40 L3 -24 Q4 -28 7 -36 Q11 -26 11 -16 Q11 -4 0 0Z"/><path fill="{{{o}}}" d="M0 -5 Q-4 -12 0 -26 Q4 -12 0 -5Z M-7 -12 q-1 -7 1 -13 q2 8 1 13z M7 -12 q1 -7 -1 -13 q-2 8 -1 13z"/></g>'
def karanfil(c,o,s=1):
    p=''.join(f'<path transform="rotate({r})" fill="{{{c}}}" d="M0 0 L-5 -17 L-3 -16 L-2 -19 L0 -16 L2 -19 L3 -16 L5 -17Z"/>' for r in (-72,-36,0,36,72))
    return f'<g transform="scale({s})"><path fill="{{dgreen}}" d="M-4 6 Q-6 0 -3 -3 H3 Q6 0 4 6 L0 10Z"/><g transform="translate(0 -2)">{p}</g><path fill="{{{o}}}" d="M-5 -3 Q0 -9 5 -3 L2 -1 H-2Z"/></g>'
def penc(c,o,i,r):  # penç: dilimli yuvarlak çiçek
    return ''.join(f'<circle cx="{r*.72*np.cos(k*np.pi/4)}" cy="{r*.72*np.sin(k*np.pi/4)}" r="{r*.42}" fill="{{{c}}}"/>' for k in range(8))+f'<circle r="{r*.7}" fill="{{{c}}}"/><circle r="{r*.52}" fill="{{{o}}}"/><circle r="{r*.25}" fill="{{{i}}}"/>'
def yaprak(c,o,flip=1): # hançer yaprağı
    return f'<g transform="scale({flip} 1)"><path fill="{{{c}}}" d="M0 0 Q-18 -8 -24 -30 Q-28 -50 -14 -70 Q-16 -58 -12 -50 L-7 -52 L-8 -42 L-2 -42 L-5 -32 L1 -30 L-3 -20 L3 -16Z"/><path stroke="{{{o}}}" stroke-width="1.6" fill="none" d="M0 -2 Q-16 -16 -17 -36 Q-17 -50 -14 -62"/></g>'
def p4():
    H1=196; a=np.full((H1,W),IX['ivory'])
    half=f'''<g><path fill="none" stroke="{{green}}" stroke-width="2.4" d="M0 0 Q-14 -40 -34 -58 M-4 -20 Q-40 -34 -62 -26 M-2 -10 Q-28 -10 -44 6 M-1 -40 Q-6 -84 -26 -106 M-34 -58 Q-60 -78 -72 -72"/>
    <g transform="translate(-20 -30) rotate(-38)">{yaprak('turq','ivory')}</g><g transform="translate(-3 -44) rotate(-6) scale(.8)">{yaprak('green','ivory')}</g>
    <g transform="translate(-34 -57) rotate(-28)">{lale('madder','weld',1.05)}</g><g transform="translate(-61 -26) rotate(-68)">{lale('indigo','ivory',.85)}</g>
    <g transform="translate(-43 7) rotate(-112)">{karanfil('madder','ivory',.95)}</g><g transform="translate(-27 -110) rotate(-24)">{karanfil('indigo','weld',1)}</g>
    <g transform="translate(-76 -72)">{penc('turq','ivory','madder',11)}</g></g>'''
    top=f'''<path stroke="{{green}}" stroke-width="2.6" d="M0 4 V-64"/><path fill="{{green}}" d="M-9 -66 H9 V-54 H-9Z"/><g transform="translate(0 -62)">{lale('madder','ivory',1.55)}</g><g transform="translate(0 -34)">{penc('indigo','weld','madder',13)}</g>'''
    vase='''<path fill="{indigo}" d="M-9 2 H9 L7 10 Q24 16 22 30 Q19 42 9 44 L12 50 H-12 L-9 44 Q-19 42 -22 30 Q-24 16 -7 10Z"/><path fill="{ivory}" d="M-18 24 h36 v3 h-36z M-15 36 h30 v2 h-30z"/><path fill="{turq}" d="M-19 27 h38 l-3 9 h-32z"/><path fill="{madder}" d="M-3 28 h6 v6 h-6z M-14 28 h5 v6 h-5z M9 28 h5 v6 h-5z"/>'''
    fl=svg(W,H1,f'<g transform="translate(98 148)">{half}<g transform="scale(-1 1)">{half}</g>{top}{vase}</g>')
    fl=outline(fl,'navy'); stamp(a,fl,0,0)
    free=a==IX['ivory']; free[:4]=False; free[-4:]=False; free[:,:3]=False; free[:,-3:]=False
    from scipy import ndimage as ndi
    scatter(a,free,[rosette('turq','madder'),goz('indigo','turq','madder'),STAR*0+recolor(STAR,{'ivory':'indigo','madder':'weld'}),dot('madder'),dot('turq')],gap=2,seed=6)
    return a
def p4b():
    """İstanbul, gece: kubbeler, minareler, kadırga"""
    H=150
    def cami(x,y,s,c,k,min_=4):
        m=''.join(f'<path fill="{{{c}}}" d="M{mx-1.6} 0 V-{mh} h3.2 V0z M{mx-2.8} -{mh*.62} h5.6 v2.4 h-5.6z M{mx-2.8} -{mh*.82} h5.6 v2.4 h-5.6z M{mx-1.6} -{mh} L{mx} -{mh+10} L{mx+1.6} -{mh}z"/>' for mx,mh in ([(-40,58),(40,58),(-31,48),(31,48)] if min_==4 else [(-31,46),(31,46)]))
        return f'''<g transform="translate({x} {y}) scale({s})">{m}<path fill="{{{c}}}" d="M-28 0 V-14 H-24 Q-23 -22 -17 -23 Q-16 -30 -14 -31 Q-12 -46 0 -48 Q12 -46 14 -31 Q16 -30 17 -23 Q23 -22 24 -14 H28 V0Z M-1 -56 h2 v9 h-2z M-3.6 -61 Q-4.4 -54 0 -54 Q4.4 -54 3.6 -61 Q3 -56.6 0 -56.6 Q-3 -56.6 -3.6 -61Z"/><path fill="{{{k}}}" d="M-13 -30 h26 v2 h-26z M-23 -14 h46 v1.6 h-46z M-20 -10 h3 v5 h-3z M-12 -10 h3 v5 h-3z M-4 -10 h3 v5 h-3z M4 -10 h3 v5 h-3z M12 -10 h3 v5 h-3z M-8 -26 h2 v4 h-2z M-1 -26 h2 v4 h-2z M6 -26 h2 v4 h-2z"/></g>'''
    a=svg(W,H,f'''<rect width="196" height="150" fill="{{navy}}"/><path fill="{{indigo}}" d="M0 58 Q50 46 98 54 T196 48 V110 H0Z"/>
    <path fill="{{ivory}}" fill-rule="evenodd" d="M156 8 a15 15 0 1 0 11 26 a12 12 0 1 1 -11 -26z"/>
    {cami(162,96,.72,'sky','sky',2)}<path fill="{{sky}}" d="M0 88 h10 v-7 h12 v5 h14 v-9 h8 v9 h20 v-5 h10 v7 h30 v-6 h12 v6 h14 v-4 h66 V100 H0Z"/>
    <g>{cami(66,100,1.12,'ivory','weld')}</g>
    <path fill="{{walnut}}" d="M0 98 Q30 90 66 96 T140 98 T196 94 V108 H0Z"/>
    <path fill="{{turq}}" d="M0 106 H196 V150 H0Z"/>''')
    for r,y in enumerate(range(108,150,7)):
        s=svg(W+20,8,''.join(f'<path fill="none" stroke="{{{["ivory","sky","navy"][r%3]}}}" stroke-width="1.3" d="M{x} 6 q3 -6 7 -4 q3 2 1 4 q5 0 8 -2"/>' for x in range(-8+(r%2)*8,W+20,16))); stamp(a,s[:,:W],0,y)
    ship=svg(84,72,'''<path fill="{maroon}" d="M4 50 H60 L78 40 L82 42 L72 60 Q68 66 56 66 H16 Q8 62 4 50Z"/><path fill="{weld}" d="M5 52 H64 L78 43 L76 48 L64 56 H7Z"/><path fill="{walnut}" d="M38 4 h2.6 v46 h-2.6z M16 20 h2 v30 h-2z M4 40 h12 v10 h-12z"/><path fill="{ivory}" d="M41 8 Q66 22 62 44 Q50 38 41 44Z M37 10 Q24 24 28 44 L37 42Z M15 22 Q4 32 8 40 L15 40Z"/><path fill="{madder}" d="M41 -2 h14 l-4 3.5 l4 3.5 h-14z"/><path stroke="{walnut}" stroke-width="1.2" d="M20 58 l-6 12 M28 59 l-6 12 M36 59 l-6 12 M44 59 l-6 12 M52 59 l-6 12 M60 58 l-6 12"/>''','0 -3 84 72')
    stamp(a,outline(pad(ship),'navy'),108,72)
    free=np.zeros_like(a,bool); free[3:44]=True; free[:,18:]&=True; free&=a==IX['navy']; free[20:,20:112]=False
    scatter(a,free,[STAR,dot('weld'),dot('ivory')],gap=5,sym=False,seed=9,loose=True)
    return a
if __name__=='__main__':
    show(p4(),'onizleme/p4.png',4); show(p4b(),'onizleme/p4b.png',4)
