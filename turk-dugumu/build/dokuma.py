"""Bütün halıyı montajlar → ../halı verisi (indeksli PNG + satır haritası)"""
import json,sys
from motifs import *; from runes import *
import p1,p2,p3,p4,p5,p6,p7,p8,p9
W=196
def row(ms,h,bg,edge='ivory',pad_=3,fill=None,seed=1):
    a=np.full((h,W),IX[bg]); a[0]=a[-1]=IX[edge]; a[2]=a[-3]=IX[edge]; a[1]=a[-2]=IX['navy' if bg!='navy' else 'madder']
    tot=0; i=0; seq=[]
    while True:
        m=ms[i%len(ms)]
        if tot+m.shape[1]+pad_>W+pad_: break
        seq.append(m); tot+=m.shape[1]+pad_; i+=1
    if len(seq)%2==0 and len(ms)==2: tot-=seq.pop().shape[1]+pad_
    x=(W-(tot-pad_))//2
    for m in seq: stamp(a,m,x,(h-m.shape[0])//2); x+=m.shape[1]+pad_
    if fill:
        fr=a==IX[bg]; fr[:3]=False; fr[-3:]=False; scatter(a,fr,fill,gap=2,seed=seed)
    return a
def stripes(cs): 
    return np.concatenate([np.full((n,W),IX[c]) for c,n in cs])
def agac_motif():
    return motif("""
.......xx
......xxx
...x..xxx
..xx...xx
.xxxx..xx
..xx.x.xx
...x..xxx
.x.....xx
xxx..x.xx
xxxxxx.xx
.xx...xxx
......xxx
..o....xx
.ooo...xx
..o...xxx
.....xxoo
....xxooo
....xxxxx""",{'x':'ivory','o':'madder'},True)
UNDYE={'madder':'grey','maroon':'dgrey','navy':'walnut','indigo':'dgrey','sky':'grey','turq':'grey','weld':'camel','orange':'camel','green':'grey','dgreen':'dgrey','rose':'camel','brown':'dgrey','flag':'grey'}
def alan(H):
    """motif tarlası: baklava ızgarası içinde anlamlı motifler"""
    a=np.full((H,W),IX['madder']); P=49; Q=50
    ms=[elibelinde('ivory','navy'),koc('ivory','turq'),agac_motif(),goz('ivory','turq','navy'),recolor(elibelinde('ivory','navy'),{'navy':'weld'}),kurtizi('ivory'),koc('weld','navy')]
    yy,xx=np.mgrid[:H,:W]; d=np.abs(((xx+P/2)%P)-P/2)/P+np.abs(((yy)%Q)-Q/2)/Q
    e=np.abs(((xx)%P)-(P-1)/2)/P+np.abs((yy%Q)-(Q-1)/2)/Q
    cellx=xx//P; celly=yy//Q
    a[e<.47]=np.where((cellx+celly)%2==0,IX['navy'],IX['maroon'])[e<.47]
    a[(e<.47)&(e>.43)]=IX['ivory']; a[(e<.5)&(e>=.47)]=IX['weld']
    k=0
    for j in range(H//Q):
        for i in range(W//P):
            m=ms[[ [0,1,1,0],[2,3,3,2],[6,4,4,6] ][j%3][i]]
            if m.shape[0]<10: m=np.kron(m,np.ones((2,2),int))
            stamp(a,m,i*P+(P-m.shape[1])//2,j*Q+(Q-m.shape[0])//2)
    fr=a==IX['madder']; scatter(a,fr,[rosette('ivory','navy'),STAR*0+recolor(STAR,{'madder':'weld'}),dot('ivory')],gap=2,seed=3)
    return a
def sozlu(txt,h,bg,fg,size=21):
    a=np.full((h,W),IX[bg]); a[0]=a[-1]=IX['ivory']; a[2]=a[-3]=IX['ivory']
    s,w=latin(txt,size,fg,700,.06); k=min(1,(W-12)/w); g=svg(int(w*k)+3,int(size*1.35),f'<g transform="translate(1 {size*1.22}) scale({k} 1)">{s}</g>'); g=outline(pad(g),'navy',True)
    stamp(a,g,(W-g.shape[1])//2,(h-g.shape[0])//2-1); return a
SEP=lambda c='navy',e='ivory':stripes([(e,1),(c,2),(e,1)])
USER=204
from concurrent.futures import ProcessPoolExecutor
_jobs=dict(bozkir=p1.p1,orhun=p2.p2,selcuk=p3.p3,iznik=p4.p4,istanbul=p4.p4b,canakkale=p5.p5,kagni=p6.kagni,kocatepe=p6.kocatepe,bayrak=p6.bayrak,vapur=p7.vapur,cay=p7.cay,esik=p7.esik,dugun=p9.dugun,su=p7.su,soz=alan,**{'r_'+k:f for k,f in p8.REG.items()})
def _run(k): return k,(_jobs[k](150) if k=='soz' else _jobs[k]())
with ProcessPoolExecutor(4) as ex: PN=dict(ex.map(_run,_jobs))
parts=[ # aşağıdan yukarı
 ('etek',stripes([('madder',3),('ivory',1),('navy',3),('ivory',1),('weld',3),('madder',4),('turq',2),('madder',4),('ivory',1),('navy',2)])),
 ('elibelinde',row([elibelinde('ivory','navy'),elibelinde('ivory','weld')],28,'madder',fill=[dot('ivory')])),
 ('bozkir',PN['bozkir']),
 ('koc',row([koc('ivory','madder'),koc('ivory','turq')],26,'navy',pad_=7,fill=[STAR,dot('weld')])),
 ('orhun',PN['orhun']),
 ('kurt',row([np.kron(kurtizi('ivory'),np.ones((2,2),int)),goz('weld','madder','ivory')],28,'indigo',pad_=8,fill=[dot('ivory')])),
 ('selcuk',PN['selcuk']),
 ('yunus',sozlu('SEVELİM SEVİLELİM',44,'madder','ivory',19)),
 ('iznik',PN['iznik']),('sep1',SEP('madder')),('istanbul',PN['istanbul']),
 ('solma',row([elibelinde('ivory','walnut'),recolor(elibelinde('ivory','walnut'),{'walnut':'dgrey'})],28,'grey','ivory',fill=[dot('ivory')])),
 ('canakkale',PN['canakkale']),
 ('sep2',stripes([('ivory',1),('walnut',3),('grey',2),('walnut',3),('ivory',1)])),
 ('kagni',PN['kagni']),('sep3',SEP()),('kocatepe',PN['kocatepe']),('sep4',SEP('walnut','ivory')),('bayrak',PN['bayrak']),
 ('pitrak',row([np.kron(pitrak('ivory','weld'),np.ones((2,2),int)),rosette('turq','ivory')],28,'maroon',pad_=8,fill=[dot('weld')])),
 ('vapur',PN['vapur']),('sep5',SEP('madder')),('cay',PN['cay']),('sep6',SEP()),('esik',PN['esik']),('sep7',SEP('madder')),('dugun',PN['dugun']),('sep9',SEP()),('su',PN['su']),
 ('sep8',row([goz('ivory','turq','navy')],16,'madder',pad_=6)),
 ('soz',PN['soz']),
 ('agac',row([agac_motif(),recolor(agac_motif(),{'madder':'weld'})],28,'indigo',pad_=8,fill=[dot('weld'),STAR])),
 ('son',np.full((USER,W),IX['warp'])),
 ('ust',stripes([('navy',2),('ivory',1),('madder',4),('turq',2),('madder',4),('weld',3),('ivory',1),('navy',3),('ivory',1),('maroon',3)])),
]
H=sum(p.shape[0] for _,p in parts); C=np.zeros((H,240),int); rows={}; y=0
B=border(H+44)[:H][::-1]
for n,p in parts:
    h=p.shape[0]; assert p.min()>=0,(n,p.min()); rows[n]=[y,y+h]; C[y:y+h,22:218]=p[::-1]; y+=h
C[:,:22]=B; C[:,218:]=B[:,::-1]
def ud(y0,y1):
    s=C[y0:y1]; 
    for side in (slice(0,22),slice(218,240)): s[:,side]=recolor(s[:,side],UNDYE)
ud(rows['solma'][0],rows['sep2'][1])
# etek ve üst kenarda bordür yok, düz kilim
for n in ('etek','ust'):
    a,b=rows[n]; C[a:b,:22]=C[a:b,22:23]; C[a:b,218:]=C[a:b,217:218]
a,b=rows['bayrak']; first=min(np.nonzero((C==IX['flag']).any(1))[0]); assert first>=a,(first,a)
im=Image.fromarray(C[::-1].astype('uint8'),'P'); im.putpalette([int(v) for v in _rgb.flatten()] if False else [int(v[i:i+2],16) for v in PAL.values() for i in (1,3,5)])
im.save('../hali.png',optimize=True)
R=np.concatenate([PN['r_'+k] for k in p8.REG]); r=Image.fromarray(R.astype('uint8'),'P'); r.putpalette(im.getpalette()); r.save('../bolgeler.png',optimize=True)
json.dump(dict(W=240,H=H,rows=rows,pal=list(PAL.values()),reg=list(p8.REG),knots=int((C>0).sum()),missing=int((C[slice(*rows['canakkale'])]==0).sum()),userRows=USER),open('../hali.json','w'))
print(H,rows,'ilmek',(C>0).sum())
z=2; rgb=np.array([[int(v[i:i+2],16) for i in (1,3,5)] for v in PAL.values()]); rgb[0]=[50,45,55]
full=rgb[C[::-1]].astype('uint8'); n=4; hh=-(-H//n); S=np.zeros((hh,240*n+12*(n-1),3),'uint8')
for i in range(n):
    s=full[max(0,H-(i+1)*hh):H-i*hh]; S[hh-s.shape[0]:,i*252:i*252+240]=s
Image.fromarray(S).resize((S.shape[1]*z,S.shape[0]*z),0).save('onizleme/full.png')
