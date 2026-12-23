from motifs import *; from runes import *
W=196
OKUZ='''<path fill="{F}" d="M12 34 L18 34 L17 52 L12 52Z M46 34 L52 34 L52 52 L47 52Z"/><path fill="{B}" d="M4 14 Q12 9 30 11 Q42 7 50 9 L58 6 L64 5 L70 10 L78 20 L78 26 L72 28 L66 25 L62 32 L56 36 L57 52 L51 52 L50 37 Q36 40 20 37 L12 40 L10 52 L4 52 L6 38 L2 28Z"/>
<path fill="{B}" d="M4 15 L-1 22 L-2 38 L1 38 L2 24 L6 20Z"/><path fill="{ivory}" d="M62 6 Q58 -2 64 -8 L66 -7 Q63 -1 67 5Z"/><rect x="68" y="12" width="2.4" height="2.4" fill="{walnut}"/><path fill="{L}" d="M74 19 h5 v7 h-5z"/><path fill="{B}" d="M57 9 l-5 5 l6 1z"/>'''
def kagni():
    H=112
    a=svg(W,H,'''<rect width="196" height="112" fill="{navy}"/><path fill="{indigo}" d="M0 34 Q60 26 120 32 T196 28 V80 H0Z"/><path fill="{rose}" d="M0 58 Q60 50 120 56 T196 50 V80 H0Z"/><path fill="{orange}" d="M0 68 Q60 60 120 66 T196 60 V84 H0Z"/>
    <path fill="{sky}" d="M0 62 L24 44 L44 60 L70 40 L96 62 L130 46 L160 64 L196 48 V90 H0Z"/><path fill="{white}" d="M24 44 l9 7 l-4 2 l-5 -3 l-6 4 l-3 -2z M70 40 l10 8 l-5 2 l-5 -3 l-6 4 l-4 -2z M130 46 l10 6 l-6 3 l-5 -3 l-6 3 l-3 -2z"/>
    <path fill="{white}" d="M0 78 Q40 70 98 76 T196 72 V112 H0Z"/><path fill="{sky}" d="M0 100 Q60 94 120 98 T196 95 V97 Q150 98 110 101 T0 104Z"/>''')
    rng=np.random.default_rng(5)
    for _ in range(70):
        x,y=rng.integers(0,195),rng.integers(3,72); a[y:y+rng.integers(1,3),x]=IX['white']
    ox=lambda F,B,L:OKUZ.replace('{F}','{%s}'%F).replace('{B}','{%s}'%B).replace('{L}','{%s}'%L)
    back=outline(pad(svg(90,68,'<g transform="translate(4 12)">'+ox('dgrey','brown','rose')+'</g>')),'walnut'); stamp(a,back,64,32)
    stamp(a,outline(svg(W,H,'<path fill="{brown}" d="M52 77 L118 60 L119 64 L52 82Z"/>'),'walnut'),0,0) # ok: iki öküzün arasından boyunduruğa
    front=outline(pad(svg(90,68,'<g transform="translate(4 12)">'+ox('camel','ivory','rose')+'</g>')),'walnut'); stamp(a,front,54,38)
    stamp(a,outline(svg(W,H,'<path fill="{brown}" d="M108 54 L118 52 L119 58 L109 60Z"/><path fill="none" stroke="{brown}" stroke-width="2.400" d="M111 58 Q108 74 113 80 M117 57 Q121 70 117 79"/>'),'walnut'),0,0) # boyunduruk ve zelveler
    # kağnı
    k=svg(92,70,'''<path fill="{brown}" d="M2 40 H92 V44 H2Z M8 20 h3 v20 h-3z M58 20 h3 v20 h-3z M33 18 h3 v22 h-3z"/>
    <path fill="{weld}" d="M6 33 h50 v6 h-50z M6 25 h46 v6 h-46z M8 18 h38 v6 h-38z"/><path fill="{grey}" d="M56 33 q9 0 13 3 q-4 3 -13 3z M52 25 q9 0 13 3 q-4 3 -13 3z M46 18 q9 0 13 3 q-4 3 -13 3z"/><path fill="{brown}" d="M53 33 h2 v6 h-2z M49 25 h2 v6 h-2z M43 18 h2 v6 h-2z"/>
    <path fill="{madder}" d="M4 28 Q8 12 26 11 Q40 9 43 18 L44 27 Q40 24 36 31 Q28 26 24 34 Q16 30 4 34Z"/><path stroke="{weld}" stroke-width="1.6" fill="none" d="M6 24 Q12 15 26 15 Q36 14 41 20"/><path stroke="{ivory}" stroke-width="1.2" fill="none" d="M5 29 Q14 23 26 22 Q36 21 42 25"/>
    <circle cx="33" cy="50" r="17" fill="{walnut}"/><circle cx="33" cy="50" r="14.5" fill="{brown}"/><path fill="{walnut}" d="M18 49 h30 v2.4 h-30z M24 40 h2 v20 h-2z M40 40 h2 v20 h-2z"/><circle cx="33" cy="50" r="3" fill="{weld}"/>''')
    stamp(a,outline(pad(k),'walnut'),-17,36)
    # kadın, sırtında bebek
    w=svg(44,78,'''<path fill="{walnut}" d="M14 66 h7 l4 6 h-11z M26 64 h7 l4 6 h-10z"/><path fill="{indigo}" d="M14 26 L28 24 L36 66 H10Z"/><path fill="{madder}" d="M16 40 L32 38 L36 62 L16 64Z"/><path fill="{weld}" d="M16 58 l20 -2 v3 l-20 2z"/>
    <path fill="{indigo}" d="M26 26 L38 38 L43 36 L44 39 L37 43 L25 34Z"/><path fill="{ivory}" d="M14 8 Q16 0 24 1 Q32 2 31 12 L28 24 L12 28 L8 22Z"/><path fill="{rose}" d="M25 6 h6 v3 l3 4 h-3 v5 h-5z"/><path fill="{walnut}" d="M28 9 h2 v2 h-2z M27 7 h4 v1 h-4z"/>
    <path fill="{weld}" d="M4 24 Q2 14 10 18 L16 26 L16 44 Q4 44 4 24Z"/><circle cx="8" cy="20" r="4.4" fill="{rose}"/><path fill="{madder}" d="M3 20 Q4 13 10 15 L12 18 L6 18Z"/>''')
    stamp(a,outline(pad(w),'walnut'),148,28)
    # yular: kadının elinden öküzün burnuna
    ip=svg(W,H,'<path fill="none" stroke="{madder}" stroke-width="1.7" d="M190 66 Q160 90 136 69"/>'); ust=np.zeros((H,W),bool); ust[:,150:180]=True; m=(ip>=0)&~(ust&(a!=IX['white'])&(a!=IX['sky'])&(a!=IX['indigo'])&(a!=IX['rose'])&(a!=IX['orange'])); a[m]=ip[m]
    return a
def kocatepe():
    H=146
    a=svg(W,H,'''<rect width="196" height="140" fill="{maroon}"/><path fill="{madder}" d="M0 22 Q50 14 98 20 T196 16 V140 H0Z"/><path fill="{orange}" d="M0 44 Q50 34 98 40 T196 36 V140 H0Z"/><path fill="{weld}" d="M0 68 Q50 58 98 64 T196 58 V140 H0Z"/><path fill="{ivory}" d="M0 90 Q50 82 98 86 T196 80 V140 H0Z"/>''')
    sun=svg(80,80,'<g transform="translate(40 40)">'+''.join(f'<path transform="rotate({k*15})" d="M-1.6 -26 L0 -38 L1.6 -26Z" fill="{{ivory}}"/>' for k in range(24))+'<circle r="23" fill="{ivory}"/><circle r="21" fill="{orange}"/><circle r="17.500" fill="{weld}"/></g>'); stamp(a,sun,8,62)
    hill=svg(W,60,'''<path fill="{walnut}" d="M0 48 L14 42 L22 43 L34 36 L46 35 L56 28 L66 27 L74 20 L84 19 L92 12 L104 10 L112 13 L122 12 L132 18 L146 20 L158 27 L172 29 L184 36 L196 38 V60 H0Z"/>
    <path fill="{maroon}" d="M30 60 L46 44 L60 40 L74 30 L90 24 L82 36 L68 46 L58 60Z M112 24 L134 30 L150 40 L170 60 H140 L128 44Z"/>'''); stamp(a,hill,0,90)
    m=svg(66,100,'''<g transform="scale(.94)"><g fill="{walnut}" transform="rotate(-5 32 60)"><g transform="translate(31 21) scale(.8) translate(-31 -21)"><path d="M21 3 L17.500 -10 Q30 -17 44.500 -12 L41 3Z"/>
    <path d="M23 3 L39 2 L40 10 L38 16 L39 21 L29 24 L28 19 L23 19 L22 16.6 L23 15 L21.6 13.6 L22.6 12 L18.600 10.6 L22.4 5.500Z"/></g>
    <path d="M29 20 L39 18 L47 22 Q52 28 52 40 L52 51 L58 74 L44 76 L27 74 L26 52 L24 34 L26 25Z"/>
    <path d="M28 23 L31 34 L14 45 L8 45 L7 40 L15 22 L18 17 L22 16 L23 20 L20 25 L14.500 37Z"/>
    <path d="M45 22 L62 40 L61 44 L50 52 L47 47 L54 41 L45 33Z"/>
    <path d="M28 72 L42 73 L36 84 L25 92 L24 99 L7 98 L8 95 L16 92 L22 82Z M43 73 L57 73 L57 84 L64 98 L64 104 L52 104 L48 88Z"/></g>
    <path fill="none" stroke="{orange}" stroke-width="1.3" d="M22 54 L50 50"/></g>''','-2 -14 66 100')
    stamp(a,m,76,6)
    return a
def bayrak():
    H=172; a=np.full((H,W),IX['flag'])
    # resmî oranlar: G=131 birim yükseklik; hilâl dış çap .5G, iç .4G, yıldız çapı .25G
    G=131; cy=G/2; cx=G*.5
    import math
    r=G*.125; sx=cx+G*.0625+G*.2-0; 
    # iç daire merkezi dış merkezden .0625G sağda; yıldız ucu iç dairenin sol kenarından G/3 ötede
    ic=cx+.0625*G; star_l=ic-.2*G+G/3; scx=star_l+r
    pts=[]
    for k in range(10):
        rr=r if k%2==0 else r*.381966; an=math.pi+k*math.pi/5; pts.append(f'{scx+rr*math.cos(an)} {cy+rr*math.sin(an)}')
    f=svg(W,G,f'<rect width="{W}" height="{G}" fill="{{flag}}"/><circle cx="{cx}" cy="{cy}" r="{G*.25}" fill="{{white}}"/><circle cx="{ic}" cy="{cy}" r="{G*.2}" fill="{{flag}}"/><path fill="{{white}}" d="M{" L".join(pts)}Z"/>')
    a[:G]=f
    a[G:]=IX['navy']; a[G]=IX['white']; a[H-1]=IX['ivory']
    s,w=latin('29 EKİM 1923',18,'ivory',700,.1); g=svg(int(w)+3,26,f'<g transform="translate(1 24)">{s}</g>'); print('tarih eni',w); stamp(a,g,(W-g.shape[1])//2,G+7)
    return a
if __name__=='__main__':
    a=np.concatenate([bayrak(),kocatepe(),kagni()]); show(a,'onizleme/p6.png',4)
