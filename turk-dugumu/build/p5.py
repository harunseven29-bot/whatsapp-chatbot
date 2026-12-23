from motifs import *; from runes import *
W=196
ASKER='''<path fill="{c}" d="M14 -3 L16 -7 Q22 -11 28 -7 L31 -3 L31 0 L29 0 L30 4 L32 6 L30 7 L30 11 L25 13 L25 15 L30 17 L33 24 L40 25 L41 29 L32 30 L31 40 L32 48 L38 58 L39 70 L46 72 L46 75 L34 75 L32 61 L25 50 L20 60 L12 70 L14 76 L9 78 L5 69 L13 57 L17 46 L17 34 L10 34 Q7 26 10 18 L16 16 L19 14 L18 11 L15 7 L15 0 L12 0Z"/>
<path fill="{c}" d="M38 31 L40 30 L8 -20 L6 -30 L5 -20 L2 -18Z"/>'''
def asker(c='warp'): return svg(50,112,ASKER.replace('{c}','{%s}'%c),'0 -32 50 112')
def p5():
    H=252
    a=svg(W,H,'''<rect width="196" height="252" fill="{walnut}"/><path fill="{dgrey}" d="M0 66 Q50 56 98 62 T196 58 V140 H0Z"/>''')
    # hilâl
    m=svg(40,40,'<path fill="{ivory}" fill-rule="evenodd" d="M27 2 A18.5 18.5 0 1 0 27 38 A15 15 0 1 1 27 2Z"/>'); stamp(a,m,80,10)
    # batan güneşler
    s=''
    for i in range(5):
        x=20+i*39; y=78+i*9; r=14
        s+=f'<g transform="translate({x} {y})"><circle r="{r}" fill="{{ivory}}"/><circle r="{r-3}" fill="{{grey}}"/><circle r="{r-5}" fill="{{ivory}}"/>'+''.join(f'<path transform="rotate({k*30})" d="M-1.2 -16 h2.4 l-1.2 -6z" fill="{{ivory}}"/>' for k in range(12))+'</g>'
    sun=svg(W,140,s); sun[118:]=-1; stamp(a,sun,0,0)
    # deniz
    a[110:134]=IX['dgrey']
    for r,y in enumerate(range(110,134,6)):
        stamp(a,svg(W+16,7,''.join(f'<path fill="none" stroke="{{{["grey","ivory"][r%2]}}}" stroke-width="1.2" d="M{x} 5 q4 -5 8 -3 q2 2 0 3 h6"/>' for x in range(-10+(r%2)*7,W+16,14)))[:,:W],0,y)
    # sırt
    stamp(a,svg(W,130,'''<path fill="{camel}" d="M0 14 Q40 2 90 10 T196 4 V130 H0Z"/><path fill="{grey}" d="M0 19 Q40 7 90 15 T196 9 V130 H0Z"/>
      <path fill="{dgrey}" d="M0 88 Q60 80 110 86 T196 82 V130 H0Z"/><path fill="none" stroke="{ivory}" stroke-width="1.4" d="M0 87 Q60 79 110 85 T196 81"/>'''),0,122)
    # eksik ilmekler: iki sıra asker
    base=asker()
    def small(k):
        h,w=base.shape; return svg(int(50*k),int(112*k),ASKER.replace('{c}','{warp}'),'0 -32 50 112')
    a_=np.full_like(a,-1)
    sm=small(.62)
    for i in range(8): stamp(a_,sm,-6+i*25,104+[2,-1,-2,-1,1,0,-2,-3][i])
    A=a.copy()
    # arka sıra için ivory kontur
    from scipy import ndimage as ndi
    def cut(A,mk,col):
        m=mk>=0; r=ndi.binary_dilation(m,np.ones((3,3)))&~m; A[r]=IX[col]; A[m]=0
    cut(A,a_,'dgrey')
    f_=np.full_like(a,-1)
    for i in range(5): stamp(f_,base,-6+i*40,117+[2,0,1,-1,0][i])
    # ön sırayı arkadakinden ayıran kalın kontur
    m=f_>=0; r=ndi.binary_dilation(m,np.ones((3,3)),iterations=2)&~m; A[r]=IX['walnut']; r=ndi.binary_dilation(m)&~m; A[r]=IX['ivory']; A[m]=0
    # siper
    A[196:204]=np.where(A[196:204]==0,0,IX['dgrey'])
    A[218:]=IX['walnut']; A[217]=IX['ivory']; A[249]=IX['ivory']
    s,w=latin('1915',22,'ivory',700,.16); g=svg(int(w)+3,26,f'<g transform="translate(1 24)">{s}</g>'); stamp(A,g,(W-g.shape[1])//2,221)
    fr=A==IX['walnut']; fr[:220]=False; fr[247:]=False; fr[:,60:136]=False
    scatter(A,fr,[recolor(STAR,{'madder':'grey'}),dot('grey')],gap=4,seed=3)
    fr=A==IX['walnut']; fr[58:]=False; fr[:3]=False; fr[:,70:126]=False
    scatter(A,fr,[dot('grey'),motif('x',{'x':'ivory'})],gap=6,seed=8,sym=False,loose=True,limit=22)
    print('eksik ilmek',(A==0).sum()); return A
if __name__=='__main__': show(p5(),'onizleme/p5.png',4)
