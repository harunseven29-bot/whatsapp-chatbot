from motifs import *; from runes import *
W=196
GOVDE='''<path fill="{c}" d="M19 1 L27 1 L27 6 L33 9 L36 18 L42 22 L43 26 L37 28 L34 25 L34 36 L36 46 L41 58 L41 71 L48 73 L48 77 L35 77 L33 61 L26 50 L21 61 L13 71 L15 77 L10 79 L5 70 L13 57 L16 45 L16 31 L10 32 Q6 20 10 10 L17 7Z"/>'''
KAFA='''<path fill="{c}" d="M13 -9 L14 -14 Q17 -20 22 -20 Q28 -19 30 -14 L32 -9 L37 -5.500 L37 -4 L30 -5 L32 -2 L31 -1 L31 2 L27 4 L20 4 L17 1 L11 3 L12 -5Z"/>'''
TUFEK='''<path fill="{c}" d="M32 43 L40 39 L37 30 L31 21 L20 2 L2 -25 L-1 -23 L15 5 L26 26 L30 35Z"/><path fill="{c}" d="M2 -25 L-7 -42 L-1 -23Z"/>'''
CIZGI='''<path fill="{c}" d="M8 -9 L31 -8 V-6.700 L8 -7.600Z M12 32 h26 v1.300 h-26z"/>''' # kabalağın kenarı, palaska
def maske(b): return svg(56,124,b.replace('{c}','{warp}'),'-8 -44 56 124')>=0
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
    # eksik ilmekler: tek sıra, dört asker. Tüfek ile gövde arasında bir ilmeklik dokunmuş çizgi kalır.
    from scipy import ndimage as ndi
    A=a.copy(); k=maske(KAFA); g=maske(GOVDE)|k; t=maske(TUFEK)&~ndi.binary_dilation(k,np.ones((3,3))); ara=(ndi.binary_dilation(t,np.ones((3,3)))&~t&g)|(ndi.binary_dilation(k,np.ones((3,3)))&~k&maske(TUFEK))
    tek=np.full(g.shape,-1); tek[g|t]=0; tek[ara]=IX['ivory']; tek[maske(CIZGI)&g&~t]=IX['ivory']
    f_=np.full_like(a,-1)
    for i in range(4): stamp(f_,tek,-6+i*48,98+[1,0,2,0][i])
    m=f_==0; hep=f_>=0; r=ndi.binary_dilation(hep,np.ones((3,3)),iterations=3)&~hep; A[r]=IX['walnut']; r=ndi.binary_dilation(hep,np.ones((3,3)))&~hep; A[r]=IX['ivory']; A[f_>0]=IX['ivory']; A[m]=0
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
