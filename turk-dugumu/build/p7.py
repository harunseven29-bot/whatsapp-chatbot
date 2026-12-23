from motifs import *; from runes import *
from p4 import *
W=196; H=112
def marti(f=1,s=1): return f'<g transform="scale({f*s} {s})"><path fill="{{white}}" d="M-20 -6 Q-10 -14 -2 -3 Q2 -4 6 -2 Q12 -14 24 -13 Q14 -8 10 1 Q16 0 18 2 L23 3 L17 5 Q8 9 0 6 L-9 9 L-6 3 Q-10 -5 -20 -6Z"/><path fill="{{grey}}" d="M-20 -6 Q-12 -11 -5 -4 L-8 -4 Q-12 -7 -20 -6Z M24 -13 Q15 -13 9 -5 L12 -4 Q16 -9 24 -13Z"/><path fill="{{weld}}" d="M22 2.4 L28 4 L22 5Z"/><rect x="17" y="1.6" width="1.6" height="1.6" fill="{{walnut}}"/></g>'
def vapur():
    a=svg(W,H,'''<rect width="196" height="112" fill="{sky}"/><path fill="{rose}" d="M0 26 Q50 18 98 24 T196 20 V80 H0Z"/><path fill="{weld}" d="M0 46 Q50 38 98 44 T196 40 V80 H0Z"/>
    <path fill="{indigo}" d="M0 66 L20 58 L50 62 L84 54 L120 60 L160 52 L196 58 V76 H0Z"/><path fill="{turq}" d="M0 72 H196 V112 H0Z"/>
    <path fill="{ivory}" d="M22 60 h18 v12 h-18z M28 40 h7 v20 h-7z M26 48 h11 v3 h-11z"/><path fill="{madder}" d="M26 40 L31.5 32 L37 40Z M20 60 l4 -4 h14 l4 4z"/><path fill="{walnut}" d="M31 24 h1.4 v9 h-1.4z M24 64 h3 v5 h-3z M31 64 h3 v5 h-3z M36 64 h2 v5 h-2z M30 43 h3 v4 h-3z"/><path fill="{flag}" d="M32.4 24 h9 v5 h-9z"/><path fill="{brown}" d="M12 72 q18 -4 40 0 v3 h-40z"/>''')
    for r,y in enumerate(range(76,112,7)):
        s=svg(W+20,8,''.join(f'<path fill="none" stroke="{{{["ivory","sky","indigo"][r%3]}}}" stroke-width="1.3" d="M{x} 6 q3 -6 7 -4 q3 2 1 4 q5 0 8 -2"/>' for x in range(-8+(r%2)*8,W+20,16))); stamp(a,s[:,:W],0,y)
    v=svg(104,51,'''<path fill="{white}" d="M4 40 H124 L116 58 H14Z"/><path fill="{walnut}" d="M8 48 H121 L116 58 H14Z"/><path fill="{madder}" d="M12 55 H117.500 L116 58 H14Z"/>
    <path fill="{ivory}" d="M10 28 H112 V40 H10Z M20 17 H98 V28 H20Z M84 8 H100 V17 H84Z"/><path fill="{white}" d="M8 26 H116 V29 H8Z M18 15 H102 V18 H18Z M82 6 H102 V9 H82Z"/>
    <path fill="{weld}" d="M46 1 h17 l-1 15 h-15z"/><path fill="{walnut}" d="M46 1 h17 v4 h-17z"/><path fill="{madder}" d="M52 8 h5 v5 h-5z"/><path fill="{indigo}" d="'''+' '.join(f'M{x} 31 h5 v5 h-5z' for x in range(14,108,9))+' '+' '.join(f'M{x} 20 h5 v5 h-5z' for x in range(24,94,9))+''' M87 10 h11 v4 h-11z"/><path fill="{walnut}" d="M6 26 h1.500 v-14 h-1.500z M108 26 h1.400 v-20 h-1.400z"/><path fill="{flag}" d="M-3 12 h9 v6 h-9z"/>''','-3 -2 130 64')
    stamp(a,outline(pad(v),'navy'),44,26)
    sm=svg(60,14,'<path fill="{grey}" d="M54 14 Q46 6 34 8 Q24 2 14 6 Q6 4 0 8 Q10 10 18 10 Q30 14 42 12 Q48 12 50 14Z"/>'); stamp(a,sm,36,14)
    # simit atan el
    h=svg(75,55,'''<path fill="{madder}" d="M60 24 L38 30 L42 44 L60 40Z"/><path fill="{ivory}" d="M37 29 l4 -1 l4 15 l-4 1z"/><path fill="{rose}" d="M39 30 L28 26 L18 22 L16 25 L24 30 L17 31 L18 34 L28 36 L41 42Z"/>
    <circle cx="13" cy="21" r="8.6" fill="none" stroke="{brown}" stroke-width="6"/><path fill="{ivory}" d="M6 14 h2 v2 h-2z M12 11 h2 v2 h-2z M19 15 h2 v2 h-2z M4 20 h2 v2 h-2z M7 27 h2 v2 h-2z M13 29 h2 v2 h-2z M20 25 h2 v2 h-2z M9 12 h1 v1 h-1z"/><path fill="{rose}" d="M18 22 L20 18 L23 20 L24 26Z"/>''','0 0 60 44')
    stamp(a,outline(pad(h),'navy'),128,58)
    g=svg(W,H,f'<g transform="translate(94 94) rotate(6)">{marti(1,1.15)}</g><g transform="translate(152 16)">{marti(-1,.72)}</g><g transform="translate(74 10)">{marti(1,.55)}</g><g transform="translate(184 40)">{marti(-1,.5)}</g>')
    stamp(a,outline(g,'navy'),0,0); return a
def cay():
    a=svg(W,H,'''<rect width="196" height="112" fill="{turq}"/><path fill="{sky}" d="M12 0 H184 V70 H12Z"/><path fill="{green}" d="M12 48 Q50 34 92 46 T184 42 V70 H12Z"/><path fill="{ivory}" d="M14 40 h12 v14 h-12z M28 44 h9 v10 h-9z M150 34 h12 v12 h-12z M166 38 h11 v10 h-11z"/><path fill="{madder}" d="M12 40 l8 -7 l8 7z M148 34 l8 -7 l8 7z M26 44 l6 -5 l7 5z M164 38 l7 -6 l8 6z"/>
    <path fill="{white}" d="M8 0 h5 v72 h-5z M183 0 h5 v72 h-5z M96 0 h4 v70 h-4z M4 70 h188 v5 h-188z"/><path fill="{brown}" d="M0 86 H196 V112 H0Z"/><path fill="{walnut}" d="M0 86 H196 V88 H0Z M0 100 H60 V101 H0Z M110 106 H196 V107 H110Z"/>''')
    # dantel perde
    d=np.full((26,172),-1); yy,xx=np.mgrid[:26,:172]
    m=yy<(18+4*np.abs(np.sin((xx+.5)*np.pi/17.2))); d[m]=IX['white']; holes=((xx%8-4)**2+(yy%8-4)**2<5)&(yy<17); d[holes&m]=-1; d[(yy==0)|(yy==1)]=IX['white']
    stamp(a,d,12,0)
    # sardunya, yağ tenekesi
    t=svg(48,62,'''<path fill="{weld}" d="M10 34 h28 v26 h-28z"/><path fill="{dgreen}" d="M10 38 h28 v4 h-28z M10 54 h28 v3 h-28z"/><path fill="{madder}" d="M18 44 h12 v8 h-12z"/><path fill="{ivory}" d="M21 46 h6 v4 h-6z"/>
    <g fill="{green}"><circle cx="14" cy="29" r="7"/><circle cx="26" cy="27" r="8"/><circle cx="36" cy="30" r="6"/><circle cx="20" cy="22" r="6"/><circle cx="33" cy="22" r="6"/></g><g fill="{dgreen}"><path d="M12 28h5v2h-5z M24 27h5v2h-5z M34 30h4v2h-4z M18 21h4v2h-4z"/></g>
    <g fill="{flag}"><circle cx="13" cy="13" r="5.500"/><circle cx="27" cy="8" r="6"/><circle cx="39" cy="14" r="5"/></g><g fill="{rose}"><path d="M11 11h2v2h-2z M15 14h2v2h-2z M25 6h2v2h-2z M29 9h2v2h-2z M38 12h2v2h-2z"/></g><path stroke="{green}" stroke-width="1.500" d="M13 18 v6 M27 14 v6 M39 19 v5"/>''')
    stamp(a,outline(pad(t),'navy'),136,12)
    # ince belli
    B='''<path fill="{white}" d="M-24 64 Q0 72 24 64 L26 60 H-26Z"/><path fill="{madder}" d="M-24 60 h6 l-1 6 l-4 -2z M-10 60 h6 v7.500 l-6 -1z M4 60 h6 v6.500 l-6 1z M18 60 h7 l-2 4 l-4 1z"/><path fill="{ivory}" d="M-26 58.500 H26 V61 H-26Z"/>
    <path fill="{white}" d="M-13 4 Q-12 16 -8 26 Q-7 32 -10 38 Q-14 46 -12 54 Q-10 58 0 58 T12 54 Q14 46 10 38 Q7 32 8 26 Q12 16 13 4Z"/><path fill="{orange}" d="M-11.500 12 Q-10 20 -6.500 27 Q-5.500 32 -8.500 39 Q-12 46 -10.500 53 Q-8 56 0 56 T10.500 53 Q12 46 8.500 39 Q5.500 32 6.500 27 Q10 20 11.500 12Z"/><path fill="{madder}" d="M-9 40 Q-12 46 -10.500 53 Q-8 56 0 56 T10.500 53 Q12 46 9 40 Q0 44 -9 40Z"/>
    <path fill="{weld}" d="M-9 14 h3 q2 8 4 13 q0 6 -3 12 h-2 q3 -7 2 -12 q-3 -6 -4 -13z"/><path fill="{white}" d="M6 42 q3 5 2 10 h-2 q1 -5 -1 -10z M-11 9.500 h22 v1.500 h-22z"/>'''
    S='<path fill="{ivory}" d="M-3 0 q-4 -5 0 -9 q4 -5 0 -10 h2.500 q4 5 0 10 q-4 5 0 9z M5 -2 q-3 -4 0 -8 q3 -4 0 -7 h2 q3 4 0 8 q-3 4 0 7z"/>'
    K='<path fill="{grey}" d="M18 -4 L20 -5 L6 52 L4 52Z"/>'
    for x,y in ((44,36),(104,40)):
        g=svg(60,96,f'<g transform="translate(30 24)">{K if x>50 else ""}{B}</g>'); g=outline(pad(g),'navy'); stamp(a,g,x-31,y-23)
        st=svg(60,30,f'<g transform="translate(30 26)">{S}</g>'); stamp(a,st,x-30,y-22)
    ks=svg(56,12,'<path fill="{grey}" d="M4 5 Q4 2 10 2 Q17 2 18 4.500 L52 4 V6.500 L18 6.500 Q16 9 10 9 Q4 9 4 5Z"/><path fill="{white}" d="M6 4 Q8 3 12 3.500 V5 H6Z"/>'); stamp(a,outline(pad(ks),'navy'),15,32) # kaşık bardağın üstünde: yeter
    k=svg(30,14,'<path fill="{white}" d="M2 4 h9 v9 h-9z M13 6 h8 v7 h-8z"/><path fill="{sky}" d="M9 4 h2 v9 h-2z M19 6 h2 v7 h-2z"/>'); stamp(a,outline(pad(k),'navy'),64,92)
    # nazar boncuğu
    n=svg(22,40,'<path fill="{ivory}" d="M10.300 0 h1.400 v18 h-1.400z"/><circle cx="11" cy="27" r="10" fill="{indigo}"/><circle cx="11" cy="27" r="6.600" fill="{white}"/><circle cx="11" cy="27" r="4.200" fill="{sky}"/><circle cx="11" cy="27" r="2" fill="{walnut}"/>'); stamp(a,outline(pad(n),'navy'),14,0) if False else stamp(a,outline(pad(n),'white'),174,56)
    return a
def esik():
    """kapı önü ayakkabılar + soba"""
    a=svg(W,H,'''<rect width="196" height="112" fill="{ivory}"/><path fill="{camel}" d="M0 64 H196 V86 H0Z"/><path fill="{brown}" d="M0 62 H196 V65 H0Z"/><path fill="{brown}" d="M0 84 H196 V112 H0Z"/><path fill="{walnut}" d="M0 84 H196 V86 H0Z"/>
    <path fill="{walnut}" d="M10 0 H72 V86 H10Z"/><path fill="{weld}" d="M14 0 H68 V86 H14Z"/><path fill="{orange}" d="M14 60 H68 V86 H14Z"/><path fill="{dgreen}" d="M14 0 H36 L36 92 L14 86Z"/><path fill="{green}" d="M17 4 H33 V36 H17Z M17 42 H33 V82 L17 80Z"/><circle cx="33" cy="48" r="2" fill="{weld}"/>''')
    # içerideki halı görünür
    stamp(a,svg(32,12,'<path fill="{madder}" d="M4 0 H28 L32 12 H0Z"/><path fill="{navy}" d="M8 3 H24 L26 9 H6Z"/><path fill="{ivory}" d="M14 5 h4 v2 h-4z"/>'),36,72)
    # soba
    s=svg(70,112,'''<path fill="{dgrey}" d="M30 0 h9 v30 h-9z"/><path fill="{grey}" d="M32 0 h2 v30 h-2z"/><path fill="{walnut}" d="M10 30 h50 v5 h-50z M14 35 h42 v44 h-42z M10 79 h50 v4 h-50z M14 83 h5 v11 h-5z M51 83 h5 v11 h-5z"/><path fill="{dgrey}" d="M17 37 h4 v40 h-4z"/>
    <path fill="{orange}" d="M25 44 h22 v14 h-22z"/><path fill="{weld}" d="M27 58 q2 -9 5 -7 q2 -8 5 -4 q3 -3 4 3 q4 0 4 8z"/><path fill="{walnut}" d="M31 44 h1.600 v14 h-1.600z M38 44 h1.600 v14 h-1.600z"/><path fill="{grey}" d="M25 64 h22 v9 h-22z"/><path fill="{walnut}" d="M34 67 h4 v3 h-4z"/>''')
    stamp(a,outline(pad(s),'navy'),120,-4)
    c=svg(40,30,'''<path fill="{madder}" d="M4 12 Q3 27 8 28 H24 Q29 27 28 12Z"/><path fill="{maroon}" d="M4 12 h24 v3 h-24z"/><path fill="{madder}" d="M27 16 L36 10 L38 12 L28 22Z"/><path fill="none" stroke="{walnut}" stroke-width="2" d="M5 12 Q-2 18 4 24"/><path fill="{ivory}" d="M9 11 Q9 4 16 4 T23 11Z"/><path fill="{madder}" d="M10 8 h12 v2 h-12z M15 1 h2 v3 h-2z"/><path fill="{ivory}" d="M12 19 h3 v3 h-3z M18 19 h3 v3 h-3z M15 22 h3 v3 h-3z"/>'''); stamp(a,outline(pad(c),'navy'),124,-4)
    p=svg(20,8,'<path fill="{orange}" d="M0 7 Q2 2 7 4 L6 7Z M9 7 Q12 1 16 4 L18 7Z"/><path fill="{weld}" d="M2 6 h3 v1 h-3z M12 5 h3 v1 h-3z"/>'); stamp(a,p,160,20)
    # mandalina tabağı
    t=svg(30,20,'<circle cx="9" cy="10" r="5.500" fill="{orange}"/><circle cx="20" cy="10" r="5.500" fill="{orange}"/><circle cx="14.500" cy="6" r="5.500" fill="{weld}"/><path fill="{green}" d="M14 0 h4 v2 h-4z"/><path fill="{white}" d="M0 13 H29 L24 19 H5Z"/><path fill="{indigo}" d="M4 15 h21 v1.500 h-21z"/>'); stamp(a,outline(pad(t),'navy'),84,44)
    a[64:66,80:118]=IX['walnut']; a[66:84,84:87]=IX['walnut']; a[66:84,111:114]=IX['walnut']
    # eşik kirişi ve kapı önü taşı: ayakkabılar dışarıda, soba içeride
    a[87:93]=IX['brown']; a[86]=IX['walnut']; a[93]=IX['walnut']; a[89,::1]=np.where((np.arange(W)//17)%3==0,IX['camel'],IX['brown']); a[94:]=IX['grey']
    for y,o in ((102,0),(110,24)): a[y]=IX['dgrey']
    for x in (30,82,140,186): a[94:102,x]=IX['dgrey']
    for x in (10,58,112,164): a[103:110,x]=IX['dgrey']
    def ayk(c,o,k=1):
        return f'<path fill="{{{c}}}" d="M0 9 Q0 2 5 1 L12 2 Q14 6 22 7 Q27 8 27 12 V14 H0Z"/><path fill="{{{o}}}" d="M0 14 H27 V16.500 H0Z M11 4 l5 3 l-1 1 l-5 -2z"/>'
    x=8; 
    for i,(c,o,s) in enumerate([('walnut','grey',1),('madder','ivory',.8),('indigo','white',.9),('weld','walnut',.55),('turq','white',.6),('rose','maroon',.8)]):
        g=svg(int(30*s)+2,int(18*s)+2,f'<g transform="scale({s})">{ayk(c,o)}</g>'); g=outline(pad(g),'walnut'); 
        stamp(a,g,x+3,99-g.shape[0]+2); stamp(a,g,x,104-g.shape[0]+3+2); x+=int(30*s)+5
    # duvar: aile fotoğrafı ve halı
    f=svg(26,30,'<path fill="{brown}" d="M0 0 H26 V30 H0Z"/><path fill="{camel}" d="M3 3 H23 V27 H3Z"/><path fill="{walnut}" d="M6 27 V18 Q9 14 12 18 V27Z M14 27 V20 Q17 16 20 20 V27Z"/><circle cx="9" cy="13" r="3" fill="{walnut}"/><circle cx="17" cy="15" r="2.700" fill="{ivory}"/>'); stamp(a,outline(pad(f),'walnut'),84,7)
    return a
def su():
    """gidenin ardından dökülen su"""
    a=svg(W,H,'''<rect width="196" height="112" fill="{weld}"/><circle cx="150" cy="30" r="20" fill="{ivory}"/><circle cx="150" cy="30" r="16" fill="{orange}"/><path fill="{orange}" d="M0 40 Q50 28 98 40 T196 36 V80 H0Z"/><path fill="{green}" d="M0 56 Q40 40 90 54 T196 46 V112 H0Z"/><path fill="{dgreen}" d="M0 70 Q40 62 100 68 T196 62 V112 H0Z"/>
    <path fill="{grey}" d="M36 112 Q90 84 130 72 Q160 62 166 48 L174 48 Q176 66 150 80 Q120 96 130 112Z"/><path fill="{ivory}" d="M80 108 l12 -7 l3 2 l-11 7z M104 95 l12 -6 l2 2 l-11 6z M130 82 l11 -6 l2 2 l-10 6z M156 66 l6 -6 l2 1 l-6 7z"/>''')
    for x,y in ((186,44),(180,40),(8,52)):
        t=svg(12,34,'<path fill="{dgreen}" d="M6 0 Q12 12 10 28 H2 Q0 12 6 0Z"/><path fill="{walnut}" d="M5 28 h2 v6 h-2z"/>'); stamp(a,outline(pad(t),'walnut'),x-6,y-22)
    # araba (arkadan üç çeyrek değil, yandan; bagaj yüklü)
    c=svg(60,37,'''<g transform="scale(.79)"><path fill="{brown}" d="M20 3 h12 v8 h-12z"/><path fill="{madder}" d="M33 1 h14 v10 h-14z"/><path fill="{weld}" d="M33 5 h14 v1.500 h-14z"/><path fill="{indigo}" d="M48 5 h9 v6 h-9z"/><path fill="{walnut}" d="M18 11 h42 v1.600 h-42z"/>
    <path fill="{white}" d="M2 25 L14 23 L21 13 H54 L63 24 L73 27 V37 H2Z"/><path fill="{sky}" d="M18 23 L23 15 H36 V23Z M39 15 H52 L59 23 H39Z"/><path fill="{madder}" d="M2 28 h4 v3 h-4z"/><path fill="{weld}" d="M70 28 h3 v3 h-3z"/><path fill="{grey}" d="M1 34 H74 V37 H1Z"/><circle cx="17" cy="37" r="6.500" fill="{walnut}"/><circle cx="17" cy="37" r="2.600" fill="{grey}"/><circle cx="58" cy="37" r="6.500" fill="{walnut}"/><circle cx="58" cy="37" r="2.600" fill="{grey}"/>
    <path fill="{rose}" d="M42 17 h5 v6 h-5z"/><path fill="{walnut}" d="M42 16 h5 v2 h-5z"/><path fill="{rose}" d="M28 9.500 h0 z M30 18 l-6 -6 l2 -1.600 l6 6z"/></g>''')
    stamp(a,outline(pad(c),'navy'),122,37)
    w=svg(70,96,'''<path fill="{walnut}" d="M14 84 h9 v7 h-12z M26 84 h9 l3 7 h-12z"/><path fill="{indigo}" d="M14 34 L34 32 L40 84 H8Z"/><path fill="{ivory}" d="M20 44 L36 42 L39 74 L18 76Z"/><path fill="{madder}" d="M19 70 l20 -2 v3 l-20 2z"/><path fill="{madder}" d="M22 48 h2 v2 h-2z M29 47 h2 v2 h-2z M25 55 h2 v2 h-2z M32 54 h2 v2 h-2z M22 62 h2 v2 h-2z M30 61 h2 v2 h-2z"/>
    <path fill="{indigo}" d="M28 34 L50 28 L51 34 L32 46Z"/><path fill="{rose}" d="M49 27 h6 v6 h-6z"/><path fill="{white}" d="M13 12 Q15 2 24 3 Q33 4 32 16 L34 30 L40 40 L14 38 L10 34Z"/><path fill="{rose}" d="M25 9 h7 v4 l3 4 h-3 v4 h-6z"/><path fill="{walnut}" d="M28 11 h4 v1 h-4z"/><path fill="{madder}" d="M14 34 l24 2 v2 l-24 -1z M23 6 h2 v2 h-2z M17 12 h2 v2 h-2z M18 22 h2 v2 h-2z M25 26 h2 v2 h-2z"/><path fill="{walnut}" d="M29 13 h2 v2 h-2z"/>
    <path fill="{weld}" d="M50 14 L62 18 L58 34 L48 30Z"/><path fill="{orange}" d="M50 14 L62 18 L61 21 L49 17Z"/>''')
    stamp(a,outline(pad(w),'navy'),4,14)
    s=svg(60,60,'''<path fill="{white}" d="M0 4 Q14 0 20 12 Q28 26 30 44 L26 44 Q22 28 14 18 Q8 10 0 10Z"/><path fill="{sky}" d="M0 7 Q12 5 17 14 Q24 28 27 44 L24 44 Q20 28 13 19 Q8 12 0 12Z"/><path fill="{white}" d="M34 30 h3 v4 h-3z M20 34 h2 v4 h-2z M38 42 h3 v3 h-3z M14 30 h2 v3 h-2z M30 14 h2 v3 h-2z"/><path fill="{sky}" d="M10 46 Q28 40 48 46 Q56 50 44 52 Q24 55 8 51Z"/><path fill="{white}" d="M18 47 h12 v1.500 h-12z M32 49 h9 v1.500 h-9z"/>'''); stamp(a,s,60,32)
    return a
if __name__=='__main__':
    for n,f in dict(vapur=vapur,cay=cay,esik=esik,su=su).items(): show(f(),f'onizleme/p7_{n}.png',4)
