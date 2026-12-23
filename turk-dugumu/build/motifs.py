from loom import *
STAR=motif("""
...x
...x
.x.x
..xo
xxoo""",{'x':'ivory','o':'madder'},True,True)
def star8(c,o): return motif("""
...x
..xx
x.xx
.xxo
xxoo""",{'x':c,'o':o},True,True)
def pitrak(c,o): return motif("""
x...x
.x..x
..x.x
...xo
xxxoo""",{'x':c,'o':o},True,True)
def rosette(c,o): return motif("""
..xx
.xxo
xxoo
xoox""",{'x':c,'o':o},True,True)
def dot(c): return motif("""
.x.
xxx
.x.""",{'x':c})
def goz(c,o,p): return motif("""
...x
..xo
.xoo
xoop""",{'x':c,'o':o,'p':p},True,True)
# eli belinde
def elibelinde(c,o): return motif("""
.........xx
........xxx
........xxx
.........xx
..xxxx....x
.xx..xx..xx
.xx...xx.xx
..x....xxxx
.......xxxx
........xxx
.........xx
........xxo
.......xxoo
......xxooo
.....xxoooo
....xxooooo
...xxoooooo
..xxxxxxxxx""",{'x':c,'o':o},True)
# koçboynuzu
def koc(c,o): return motif("""
..xxxxx.....
.xx...xx....
.x..x..xx...
.x..xx..xx.x
.xx.xx...xxx
..xxxx...xxx
...xx...xxxx
.......xxxoo
......xxxooo
.......xxxoo
........xxxx
.........xxx""",{'x':c,'o':o},True)
def kurtizi(c): return motif("""
x..x..x
x..x..x
xx.x.xx
.xxxxx.
...x...
.xxxxx.
xx.x.xx
x..x..x
x..x..x""",{'x':c})
def hook(c,o): return motif("""
.....xxxxxx
....xxooooo
...xxoo....
..xxoo..xxx
.xxoo..xxoo
xxoo..xxoo.
xoo..xxoo..
xxoo..xxoo.
.xxoo..xxxx
..xxoo..ooo
...xxoo....
....xxooooo
.....xxxxxx""",{'x':c,'o':o})
def strip(w,h,bg,fg,kind='zig'):
    a=np.full((h,w),IX[bg])
    for x in range(w):
        if kind=='zig':
            p=(h-1)*2; k=x%p; y=k if k<h else p-k; a[y,x]=IX[fg]
        elif kind=='barber': 
            for y in range(h):
                if (x+y)%6<3: a[y,x]=IX[fg]
        elif kind=='check':
            for y in range(h):
                if (x//2+y//2)%2: a[y,x]=IX[fg]
    return a
def border(H):
    """sol bordür (22 düğüm): dış su, ana bordür, iç su"""
    a=np.full((H,22),IX['maroon'])
    a[:,2]=IX['ivory']
    ys=np.arange(H)
    # ince su: barber
    for x in range(3,6):
        a[:,x]=np.where((ys+x)%8<4,IX['weld'],IX['navy'])
    a[:,6]=IX['ivory']
    a[:,7:18]=IX['navy']
    # ana su: kancalı altıgenler
    m1=motif("""
..........
....xx.
...xoox
..xoooox
.xoooooox
.xooiioox
xxooiiooxx
.xooiioox
.xoooooox
..xoooox
...xoox
....xx""",{'x':'ivory','o':'madder','i':'weld'})
    m2=motif("""
..xx..xx
.x..xx..x
.x..xx..x
....xx
.x..xx..x
.x..xx..x
..xx..xx""",{'x':'turq'})
    m2b=recolor(m2,{'turq':'orange'})
    p=22; k=0
    for y in range(0,H,p):
        m=[recolor(m1,{}),recolor(m1,{'madder':'turq'}),recolor(m1,{'madder':'orange','weld':'navy'})][k%3]
        stamp(a,m,8,y+1); stamp(a,m2 if k%2 else m2b,8,y+14); k+=1
    a[:,18]=IX['ivory']
    for x in range(19,21): a[:,x]=np.where((ys-x)%8<4,IX['madder'],IX['maroon'])
    a[:,21]=IX['ivory']
    return a
