from motifs import *
W=196
HORSE='''
<g fill="{F}">
 <path d="M88 60 L104 72 L100 84 L104 89 L96 88 L95 73 L80 64Z"/>
 <path d="M38 58 L50 72 L44 82 L47 88 L38 87 L41 73 L30 62Z"/></g>
<path fill="{B}" d="M104 12 L112 17 L121 28 L119 34 L113 34 L108 30 L104 31 Q99 40 95 47 Q96 53 94 57 L108 58 L121 63 L128 71 L122 73 L117 67 L104 65 L90 67 Q74 60 56 63 L46 66 L32 70 L20 80 L11 83 L10 78 L17 74 L27 62 Q22 52 25 45 Q29 35 41 34 Q56 38 72 34 Q82 28 90 17 Q95 10 100 9 L101 3 L105 8Z"/>
<path fill="{M}" d="M100 8 Q92 8 86 16 Q78 27 70 33 L76 35 Q86 30 93 19 Q97 13 102 12Z"/>
<path fill="{M}" d="M26 40 Q14 34 4 40 L-6 46 L2 46 L-8 54 L6 50 Q14 44 25 47Z"/>
<rect fill="{W}" x="7" y="38" width="5" height="11"/>
<rect fill="{E}" x="107" y="18" width="3" height="3"/>
'''
def horse(B,M,F,Wt='weld',E='ivory'): 
    return HORSE.replace('{B}','{%s}'%B).replace('{M}','{%s}'%M).replace('{F}','{%s}'%F).replace('{W}','{%s}'%Wt).replace('{E}','{%s}'%E)
RIDER='''
<path fill="{maroon}" d="M50 33 L86 32 L84 50 L74 54 L50 50Z"/><path fill="{weld}" d="M50 47 L84 47 L84 50 L74 54 L50 50Z"/>
<path fill="{indigo}" d="M62 34 L78 34 L84 52 L80 64 L72 62 L73 52 L62 44Z"/>
<path fill="{walnut}" d="M80 60 L90 66 L88 70 L72 67 L73 60Z"/>
<path fill="{turq}" d="M58 8 L76 8 L80 24 L80 38 L58 38 L57 22Z"/>
<path fill="{ivory}" d="M66 8 L69 8 L70 38 L66 38Z"/><rect fill="{weld}" x="57" y="28" width="23" height="4"/>
<path fill="{turq}" d="M60 9 L36 6 L36 11 L58 18Z"/><rect fill="{rose}" x="31" y="5" width="6" height="6"/>
<path fill="{turq}" d="M74 9 L84 2 L80 -3 L62 2 L62 7 L76 4Z"/><rect fill="{rose}" x="58" y="2" width="6" height="6"/>
<path fill="{rose}" d="M60 -12 L74 -12 L74 4 L64 6 L60 0Z"/><path fill="{walnut}" d="M70 -12 L76 -12 L80 10 L76 12 L70 0Z"/>
<path fill="{walnut}" d="M58 1 L65 3 L64 6 L60 5Z"/><rect fill="{walnut}" x="62" y="-7" width="3" height="2"/>
<path fill="{madder}" d="M58 -12 L60 -20 L68 -26 L74 -20 L77 -11 L77 -8 L58 -9Z"/><path fill="{ivory}" d="M56 -12 L78 -11 L78 -7 L56 -8Z"/>
<path fill="none" stroke="{weld}" stroke-width="3.2" d="M40 -24 L36 -21 Q40 -10 32 1 L32 13 Q40 24 36 35 L40 38"/>
<path fill="none" stroke="{ivory}" stroke-width="1.1" d="M40 -23 L61 5 L40 37"/>
<path stroke="{ivory}" stroke-width="1.6" d="M61 6 L20 6"/><path fill="{ivory}" d="M22 2 L12 6 L22 10Z"/>
<path fill="{brown}" d="M78 34 L92 26 L95 31 L82 48Z"/><path stroke="{ivory}" stroke-width="1.4" d="M91 27 L96 19 M94 29 L100 22 M88 28 L91 19"/>
'''
def deer(c,s):
    return outline(pad(svg(40,34,f'''<path fill="{{{c}}}" d="M8 15 L26 14 L31 8 L36 8 L38 11 L33 13 L31 19 L31 32 L28 32 L27 22 L13 22 L12 32 L9 32 L8 23 L5 32 L2 32 L4 18Z"/>
    <path fill="none" stroke="{{{c}}}" stroke-width="1.6" d="M31 9 Q22 8 14 2 M28 8 L27 1 M23 6 L21 0 M32 8 L35 1"/><rect fill="{{{s}}}" x="12" y="17" width="3" height="3"/><rect fill="{{{s}}}" x="18" y="17" width="3" height="3"/><rect fill="{{{s}}}" x="24" y="16" width="3" height="3"/>''')),'walnut')
def marcher(B,M,cloth,man):
    s=f'''<g fill="{{{M}}}"><path d="M40 28 L44 38 L42 46 L46 46 L48 37 L45 27Z"/><path d="M14 28 L18 37 L15 46 L19 46 L22 37 L20 27Z"/></g>
    <path fill="{{{B}}}" d="M48 6 L52 4 L53 7 L60 14 L59 17 L55 18 L51 16 L48 24 L47 30 L47 46 L43 46 L42 32 L18 31 L15 38 L12 46 L8 46 L10 36 L10 24 L14 18 L38 18 Q42 8 48 6Z"/>
    <path fill="{{{M}}}" d="M50 4 Q40 5 36 17 L40 18 Q43 9 50 7Z"/><path fill="{{{M}}}" d="M11 20 L4 24 L3 40 L6 40 L8 28 L12 26Z"/><rect fill="{{weld}}" x="3" y="29" width="4" height="3"/>
    <path fill="{{{cloth}}}" d="M20 17 L36 17 L36 30 L20 30Z"/><path fill="{{weld}}" d="M20 27 L36 27 L36 30 L20 30Z"/><path fill="{{ivory}}" d="M26 20 L30 20 L30 25 L26 25Z"/>
    <path fill="{{{man}}}" d="M24 2 L33 2 L35 18 L34 30 L30 34 L27 34 L29 22 L23 18Z"/><path fill="{{{man}}}" d="M32 5 L44 11 L44 14 L31 10Z"/><rect fill="{{walnut}}" x="27" y="33" width="7" height="3"/>
    <path fill="{{rose}}" d="M25 -6 L33 -6 L33 2 L25 2Z"/><path fill="{{walnut}}" d="M24 -7 L27 -7 L26 6 L23 6Z"/><path fill="{{ivory}}" d="M23 -8 L29 -14 L34 -6 L23 -5Z"/>'''
    return outline(pad(svg(64,62,s,'0 -15 64 62')),'walnut')
def p1():
    H=262
    a=svg(W,H,'''<rect width="196" height="262" fill="{indigo}"/>
    <rect width="196" height="46" fill="{navy}"/>
    <path fill="{navy}" d="M0 46 h12v4h-12z M20 46h16v4h-16z M44 46h16v4h-16z M68 46h16v4h-16z M92 46h12v4h-12z M112 46h16v4h-16z M136 46h16v4h-16z M160 46h16v4h-16z M184 46h12v4h-12z"/>
    <path fill="{sky}" d="M0 146 L18 122 L30 134 L52 104 L68 122 L84 108 L104 132 L124 100 L144 126 L160 110 L178 130 L196 116 L196 170 L0 170Z"/>
    <path fill="{ivory}" d="M52 104 L60 113 L55 116 L51 112 L47 117 L44 114Z M124 100 L132 110 L127 113 L123 109 L118 114 L115 111Z M18 122 L24 128 L19 131 L13 129Z M160 110 L166 117 L161 120 L154 116Z"/>
    <path fill="{indigo}" d="M0 160 L26 136 L46 152 L74 130 L98 150 L120 134 L150 154 L172 138 L196 156 L196 176 L0 176Z"/>
    <path fill="{weld}" d="M0 162 Q50 152 98 160 T196 158 L196 200 L0 200Z"/>
    <path fill="{orange}" d="M0 176 Q60 168 110 174 T196 172 L196 206 L0 206Z"/>
    <rect y="198" width="196" height="64" fill="{madder}"/>''')
    # güneş: sekiz kollu
    sun=svg(61,61,'''<g transform="translate(30.5 30.5)">'''+''.join(f'<path transform="rotate({k*22.5})" fill="{{{"weld" if k%2 else "orange"}}}" d="M-4 -17 L0 -30 L4 -17Z"/>' for k in range(16))+'''<circle r="19" fill="{ivory}"/><circle r="17" fill="{weld}"/><circle r="12" fill="{madder}"/><path fill="{ivory}" d="M-6.500 -6.500h13v13h-13z"/><path transform="rotate(45)" fill="{ivory}" d="M-6.500 -6.500h13v13h-13z"/><circle r="4" fill="{madder}"/><circle r="2" fill="{weld}"/></g>''')
    stamp(a,outline(pad(sun),'navy'),134,6)
    free=np.zeros_like(a,bool); free[3:96]=True; free[3:74,128:]=False; free[24:,12:130]=False
    scatter(a,free,[star8('ivory','weld'),STAR,dot('sky'),dot('ivory')],gap=6,sym=False,seed=11,loose=True)
    # atlı okçu
    hero=svg(166,128,'<g transform="translate(20 32)">'+horse('ivory','walnut','camel',E='navy')+'<path stroke="{madder}" stroke-width="1.6" fill="none" d="M113 17 L109 30 M101 13 L112 21 M111 23 Q96 34 82 30"/>'+RIDER+'</g>')
    hero=outline(pad(hero),'navy'); stamp(a,hero,8,50)
    # otlar
    rng=np.random.default_rng(3)
    for x in range(4,192,7):
        y=int(180+rng.integers(0,12)); g=motif("""
x...x
.x.x.
.xxx.
..x..""",{'x':['green','dgreen'][x%2]}); 
        m=a[y:y+4,x:x+5]
        if ((m==IX['orange'])|(m==IX['weld'])).all(): stamp(a,g,x,y)
    stamp(a,strip(196,5,'navy','weld'),0,196); a[195]=IX['ivory']; a[201]=IX['ivory']
    for i,(B,M,c,k) in enumerate([('ivory','camel','navy','turq'),('weld','brown','indigo','ivory'),('sky','indigo','maroon','weld')]):
        stamp(a,marcher(B,M,c,k),1+i*65,199)
    return a
if __name__=='__main__': show(p1(),'onizleme/p1.png',4)
