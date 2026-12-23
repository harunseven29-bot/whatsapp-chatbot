from motifs import *; from runes import *
W=196
C=dict(ü=0x10C07,z=0x10C14,A=0x10C00,k2=0x10C1A,t2=0x10C45,ng=0x10C2D,r2=0x10C3C,i=0x10C03,s1=0x10C3D,r1=0x10C3A,y1=0x10C16,g1=0x10C0D,y2=0x10C18,q=0x10C34,l1=0x10C1E,nt=0x10C26,uq=0x10C38,d1=0x10C11,n2=0x10C24,o=0x10C06,n1=0x10C23,m=0x10C22,s2=0x10C3E,ch=0x10C32,p=0x10C2F,b1=0x10C09,b2=0x10C0B,l2=0x10C20,g2=0x10C0F,lt=0x10C21,d2=0x10C13)
# Kül Tigin, kuzey yüzü: körür közüm körmez teg, bilir biligim bilmez teg boltı. özüm sakıntım.
# öd teŋri yaşar, kişi oglı kop ölgeli törümiş.
TXT="k2 ü r2 r2 : k2 ü z m : k2 ü r2 m z t2 g2 : b2 i l2 r2 : b2 i l2 g2 m : b2 i l2 m z t2 g2 : b1 o lt i : ü z m : s1 q nt m : ü d2 : t2 ng r2 i : y1 s1 r1 : k2 i s2 i : o g1 l1 i : uq o p : ü l2 g2 l2 i : t2 ü r2 m s2 :".split()
KURT='''<path fill="{grey}" d="M12 62 Q-3 66 -4 53 Q-1 48 1 52 Q4 58 12 54Z"/>
<path fill="{grey}" d="M25 12 L26 0 L31 7 L36 2 L38 10 L47 15 L49 17 L48 20 L41 22 L38 23 L40 32 Q42 42 40 52 L41 67 L45 71 L34 71 L33 54 L29 60 L30 67 L34 71 L14 71 Q5 67 7 54 Q8 38 18 27 Q24 20 25 12Z"/>
<path fill="{dgrey}" d="M27 3 L30 8 L27 11Z M8 54 Q9 40 18 29 L22 27 Q12 42 12 58 Q12 66 17 71 L14 71 Q5 67 8 54Z M29 60 L33 54 L34 71 L30 67Z M-4 53 Q-1 48 1 52 L2 58 Q-2 58 -4 53Z"/>
<path fill="{ivory}" d="M36 15 L46 17 L47 20 L41 22 L37 23 L39 33 Q40 42 38 48 L35 52 Q32 40 32 30 Q31 21 36 15Z"/>
<path fill="{walnut}" d="M46 14 h4 v3 h-4z M39 18 h6 v1.200 h-6z M35 11 h3 v2.200 h-3z"/><rect x="35" y="11" width="1.500" height="2.200" fill="{weld}"/>
<path fill="none" stroke="{dgrey}" stroke-width="1.200" d="M17 58 Q21 48 28 50 M37 66 v5 M20 38 l4 -4 M18 46 l4 -4"/>'''
def kurt(): return outline(pad(svg(58,74,KURT,'-6 -1 58 74')),'walnut')
def p2():
    H=258
    a=svg(W,H,'''<rect width="196" height="258" fill="{sky}"/>
    <path fill="{brown}" d="M0 154 Q40 146 98 150 T196 152 V258 H0Z"/>
    <path fill="{walnut}" d="M0 172 Q50 162 100 168 T196 168 V258 H0Z"/>
    <path fill="{camel}" d="M0 153 Q40 145 98 149 T196 151 V154 Q140 154 98 152 T0 156Z"/>''')
    # bulutlar
    cl=svg(56,20,'''<path fill="{ivory}" d="M0 14 h10 q0 -8 8 -8 q2 -6 9 -6 q8 0 9 7 q9 -2 10 7 h10 v4 h-56z"/><path fill="none" stroke="{indigo}" stroke-width="1.4" d="M14 15 q0 -6 5 -6 q4 0 4 4 M27 15 q-2 -9 4 -9 q5 0 4 5 M40 15 q0 -4 4 -4"/>''')
    for x,y,f in [(4,20,1),(134,30,-1),(20,54,-1),(146,66,1),(-22,84,1)]: stamp(a,outline(pad(cl[:,::f]),'indigo'),x,y)
    # gün ile ay
    stamp(a,outline(pad(svg(26,26,'<circle cx="13" cy="13" r="13" fill="{weld}"/><circle cx="13" cy="13" r="8" fill="{orange}"/><circle cx="13" cy="13" r="4" fill="{ivory}"/>')),'navy'),154,2)
    # yazıt
    st=svg(82,196,'''<path fill="{grey}" d="M8 22 Q8 2 41 0 Q74 2 74 22 L76 168 L6 168Z"/><path fill="{ivory}" d="M11 23 Q11 5 41 3 Q71 5 71 23 L73 166 L9 166Z"/>
    <path fill="{camel}" d="M66 14 Q71 17 71 23 L73 166 L69 166 L67 24Z"/>
    <path fill="none" stroke="{indigo}" stroke-width="2" d="M14 32 H68"/>
    <g fill="{dgreen}"><path d="M4 166 h74 l4 12 q-6 14 -41 14 t-41 -14z"/></g><path fill="{green}" d="M6 168 h70 l3 9 q-5 11 -38 11 t-38 -11z"/>
    <path fill="none" stroke="{dgreen}" stroke-width="1.6" d="M20 168 l6 9 l-6 10 M41 168 v20 M62 168 l-6 9 l6 10 M26 177 h30"/>''')
    st=outline(pad(st),'walnut')
    # kağan damgası: dağ keçisi
    d=svg(34,22,'<path fill="none" stroke="{madder}" stroke-width="2.2" d="M4 21 L6 12 H25 L27 21 M25 12 L29 6 L33 8 M29 6 Q20 -1 9 5 M6 12 L3 9"/>'); stamp(st,d,26,9)
    # sütunlar: yukarıdan aşağı, sağdan sola, harfler yan yatık
    cps=[C.get(t,t) for t in TXT]
    cols=[[]]; L=0; size=8
    for cp in cps:
        w=rune_svg([cp],size,'navy')[1]+1.6
        if L+w>126: cols.append([]); L=0
        cols[-1].append((cp,L,w)); L+=w
    for ci,col in enumerate(cols):
        for cp,L,w in col:
            s,ww=rune_svg([cp],size,'navy'); g=svg(max(1,int(ww+1.99)),size+1,f'<g transform="translate(.3 {size+.3})">{s}</g>')
            stamp(st,np.rot90(g,1),64-ci*11,37+int(round(L)))
    print('rün sütunu',len(cols),max(c[-1][1] for c in cols))
    stamp(a,st,56,12)
    # bozkurt + insan
    stamp(a,kurt(),0,100)
    # Bilge Kağan yasta: baş eğik, el göğüste
    man=svg(46,104,'''<path fill="{walnut}" d="M13 84 h9 v10 h-12z M25 84 h9 l3 10 h-12z"/><path fill="{madder}" d="M12 29 Q22 25 34 29 L38 84 L8 84Z"/><path fill="{weld}" d="M8 78 h30 v4 h-30z M10 58 h27 v4 h-27z"/><path fill="{ivory}" d="M19 30 h4 v28 h-4z M19 62 h4 v16 h-4z"/>
    <path fill="{maroon}" d="M31 29 Q39 36 39 48 L34 52 L17 47 L17 41 L31 43Z"/><path fill="{madder}" d="M32 29 Q38 36 38 47 L34 50 L18 45.500 L18 42 L32 44.500Z"/><path fill="{rose}" d="M12 40 h6 v6 h-5z"/>
    <g transform="rotate(-24 24 27) translate(-2 2)"><path fill="{rose}" d="M17 12 h12 v14 h-12z M15 18 h3 v3 h-3z"/><path fill="{walnut}" d="M25 10 h6 v24 h-4 v-12z M17 21.500 h6 v2 h-6z M18 16 h3 v1.300 h-3z"/><path fill="{turq}" d="M14 12 L16 2 L23 -5 L30 2 L32 12Z"/><path fill="{ivory}" d="M13 10 h20 v4 h-20z"/></g>''','-3 -8 46 104')
    stamp(a,outline(pad(man),'navy'),146,72)
    # TÜRK
    a[206:]=IX['madder']; stamp(a,strip(196,5,'navy','ivory'),0,206); a[205]=IX['ivory'];a[211]=IX['ivory']
    s,w=rune_svg(TURK,32,'ivory',.34); g=svg(int(w)+3,36,f'<g transform="translate(1 33)">{s}</g>'); g=outline(pad(g),'navy',True); stamp(a,g,(196-g.shape[1])//2,217)
    free=a==IX['madder']; free[:215]=False; free[255:]=False; free[:,34:162]=False
    scatter(a,free,[goz('ivory','weld','navy'),STAR.copy()*0+recolor(STAR,{'madder':'weld'}),dot('weld')],gap=3,seed=4)
    return a
if __name__=='__main__': show(p2(),'onizleme/p2.png',4)
