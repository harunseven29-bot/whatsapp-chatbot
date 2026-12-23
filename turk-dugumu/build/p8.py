from motifs import *; from runes import *; from p4 import lale,penc,karanfil
W=196; R=64
def dag(xs,c,s,base): # xs: (x,h,w)
    return ''.join(f'<path fill="{{{c}}}" d="M{x-w} {base} L{x} {base-h} L{x+w} {base}Z"/><path fill="{{{s}}}" d="M{x-w*.3} {base-h*.7} L{x} {base-h} L{x+w*.3} {base-h*.7} L{x+w*.1} {base-h*.62} L{x} {base-h*.72} L{x-w*.12} {base-h*.6}Z"/>' for x,h,w in xs)
def dalga(a,y0,y1,cs=('ivory','sky')):
    for r,y in enumerate(range(y0,y1,6)):
        stamp(a,svg(W+16,7,''.join(f'<path fill="none" stroke="{{{cs[r%2]}}}" stroke-width="1.2" d="M{x} 5 q3 -5 6 -3 q3 2 1 3 q4 0 7 -1"/>' for x in range(-10+(r%2)*7,W+16,14)))[:,:W],0,y)
def agac(x,y,c,m,s=1): return f'<g transform="translate({x} {y}) scale({s})"><path fill="{{brown}}" d="M-2 0 L-3 -12 L-8 -18 L-6 -20 L0 -13 L5 -20 L7 -18 L3 -11 L3 0Z"/><g fill="{{{c}}}"><circle cx="-9" cy="-22" r="8"/><circle cx="1" cy="-28" r="9"/><circle cx="10" cy="-21" r="8"/></g><g fill="{{{m}}}">'+''.join(f'<rect x="{a}" y="{b}" width="3" height="3"/>' for a,b in [(-13,-24),(-7,-19),(-3,-29),(3,-24),(7,-19),(12,-24),(4,-33)])+'</g></g>'
def O(body,c='navy'): return outline(svg(W,R,body),c)
def marmara():
    a=svg(W,R,'<rect width="196" height="64" fill="{rose}"/><path fill="{weld}" d="M0 22 Q90 14 196 22 V64 H0Z"/>'+dag([(150,34,46)],'sky','white',46)+'<path fill="{dgreen}" d="M0 46 Q20 30 52 44 V50 H0Z M144 48 Q176 30 196 40 V50 H144Z"/><path fill="{turq}" d="M0 46 H196 V64 H0Z"/>'); dalga(a,46,64)
    stamp(a,O('<path fill="none" stroke="{ivory}" stroke-width="1.400" d="M2 34 L48 8 Q98 44 148 8 L194 34"/><path fill="{ivory}" d="M0 34.500 H196 V37.500 H0Z"/><path fill="{madder}" d="M46 6 h5 v44 h-5z M146 6 h5 v44 h-5z M44 14 h9 v2 h-9z M144 14 h9 v2 h-9z"/>'+''.join(f'<path stroke="{{ivory}}" stroke-width=".9" d="M{x} {y} V35"/>' for x,y in [(58,15),(66,20),(74,24),(82,26),(90,27),(98,27),(106,27),(114,26),(122,24),(130,20),(138,15)])),0,0); return a
def ege():
    a=svg(W,R,'<rect width="196" height="64" fill="{sky}"/><circle cx="104" cy="24" r="13" fill="{weld}"/><path fill="{indigo}" d="M0 40 Q30 26 70 38 T150 34 T196 38 V48 H0Z"/><path fill="{turq}" d="M0 42 H196 V64 H0Z"/>'); dalga(a,43,58)
    stamp(a,svg(W,R,'<path fill="{camel}" d="M0 50 Q40 44 74 64 H0Z M196 48 Q150 48 128 64 H196Z"/>'),0,0)
    stamp(a,O(agac(24,56,'green','dgreen',1.250)+'<path fill="{white}" d="M150 28 h18 l3 28 h-24z"/><path fill="{indigo}" d="M147 28 Q159 16 171 28Z M156 46 h6 v10 h-6z"/><path stroke="{ivory}" stroke-width="2" d="M159 24 L143 10 M159 24 L175 10 M159 24 L145 40 M159 24 L175 38"/><path fill="{white}" d="M88 38 L98 38 L96 18Z M99 38 L108 38 L99 22Z"/><path fill="{madder}" d="M84 40 h28 l-4 6 h-20z"/>'),0,0); return a
def akdeniz():
    a=svg(W,R,'<rect width="196" height="64" fill="{weld}"/>'+dag([(30,38,40),(80,44,44),(134,40,42),(180,36,40)],'indigo','white',46)+'<path fill="{turq}" d="M0 40 H196 V64 H0Z"/>'); dalga(a,41,58)
    stamp(a,svg(W,R,'<path fill="{green}" d="M0 52 Q50 44 98 56 T196 50 V64 H0Z"/>'),0,0)
    stamp(a,O(agac(26,60,'dgreen','orange',1.150)+agac(172,60,'dgreen','orange',1.150)+agac(72,62,'dgreen','orange',.8)+agac(126,62,'dgreen','orange',.8)),0,0); return a
def kavak(x,y,h,w=5): return f'<path fill="{{brown}}" d="M{x-1} {y-6} h2 v6 h-2z"/><path fill="{{dgreen}}" d="M{x} {y-h} Q{x+w} {y-h*.55} {x+w*.7} {y-5} H{x-w*.7} Q{x-w} {y-h*.55} {x} {y-h}Z"/><path fill="{{green}}" d="M{x-1} {y-h*.8} Q{x-w*.7} {y-h*.5} {x-w*.4} {y-8} H{x-1}Z"/>'
def bugday(a,y=53):
    stamp(a,svg(W,R,'<path fill="{weld}" d="M0 54 Q60 48 120 54 T196 52 V64 H0Z"/>'),0,0)
    b=motif('.x.\nxxx\nx.x\nxxx\nx.x\n.o.\n.o.\n.o.\n.o.',{'x':'orange','o':'brown'})
    for x in range(1,194,5): stamp(a,b,x,y+(x//5)%3)
def kara():
    a=svg(W,R,'<rect width="196" height="64" fill="{sky}"/><circle cx="150" cy="17" r="10" fill="{weld}"/><path fill="{indigo}" d="M0 34 Q36 14 78 30 Q120 12 160 28 T196 26 V64 H0Z"/><path fill="{green}" d="M0 44 Q50 32 110 42 T196 38 V64 H0Z"/>')
    ev=lambda x,y,w:f'<path fill="{{white}}" d="M{x} {y} h{w} v16 h-{w}z"/><path fill="{{madder}}" d="M{x-3} {y} L{x+w/2} {y-9} L{x+w+3} {y}Z"/><path fill="{{brown}}" d="M{x+w/2-2} {y+7} h5 v9 h-5z"/><path fill="{{indigo}}" d="M{x+3} {y+4} h4 v4 h-4z M{x+w-7} {y+4} h4 v4 h-4z"/>'
    stamp(a,O(''.join(kavak(x,56,h) for x,h in [(14,44),(26,50),(38,42),(172,46),(184,40)])+ev(62,40,24)+ev(96,38,28)+'<g transform="translate(-12 5)"><path fill="{brown}" d="M116 22 h12 l-2 4 h-8z"/><path fill="{white}" d="M119 12 h6 l3 7 h-9z"/><path fill="{walnut}" d="M124 14 h5 v4 h-3z"/><path fill="{orange}" d="M112 8 h7 v2 h-7z M121 19 h1.200 v4 h-1.200z"/><path fill="{white}" d="M118 6 h4 v7 h-4z"/></g>'),0,0)
    bugday(a); return a
def ic():
    a=svg(W,R,'<rect width="196" height="64" fill="{sky}"/><path fill="{rose}" d="M0 26 Q90 16 196 26 V64 H0Z"/><path fill="{indigo}" d="M44 48 L98 8 L112 5 L126 10 L184 48Z"/><path fill="{white}" d="M76 24 L98 8 L112 5 L126 10 L146 23 L138 22 L132 29 L122 21 L113 28 L104 20 L94 27 L88 21Z"/><path fill="{camel}" d="M0 46 Q60 38 120 46 T196 44 V64 H0Z"/>')
    stamp(a,O('<path fill="{camel}" d="M16 30 h28 v26 h-28z"/><path fill="{brown}" d="M13 30 L30 6 L47 30Z"/><path fill="{ivory}" d="M29.300 2 h1.400 v5 h-1.400z M16 30 h28 v2 h-28z M22 38 h16 v18 h-16z"/><path fill="{walnut}" d="M25 56 V46 Q30 38 35 46 V56Z"/><path fill="{turq}" d="M18 34 h2 v2 h-2z M24 34 h2 v2 h-2z M30 34 h2 v2 h-2z M36 34 h2 v2 h-2z M41 34 h2 v2 h-2z"/>'+''.join(kavak(x,57,h) for x,h in [(162,30),(172,36),(182,32)])),0,0)
    bugday(a); return a
def kapadokya():
    a=svg(W,R,'<rect width="196" height="64" fill="{sky}"/><path fill="{rose}" d="M0 30 Q90 20 196 30 V64 H0Z"/><path fill="{camel}" d="M0 42 Q60 34 120 42 T196 40 V64 H0Z"/>')
    stamp(a,O(''.join(f'<path fill="{{ivory}}" d="M{x-9} 54 L{x-4} {t+8} H{x+4} L{x+9} 54Z"/><path fill="{{brown}}" d="M{x-6} {t+8} L{x} {t} L{x+6} {t+8}Z"/><rect x="{x-1.5}" y="{t+22}" width="3" height="5" fill="{{walnut}}"/>' for x,t in [(24,18),(44,10),(64,20)])+'<path fill="{madder}" d="M104 20 a12 12 0 1 1 24 0 q0 7 -8 14 h-8 q-8 -7 -8 -14z"/><path fill="{weld}" d="M113 8 q3 -1 6 0 q3 12 -1 26 h-4 q-4 -14 -1 -26z"/><path fill="{brown}" d="M112 38 h8 v6 h-8z"/><path stroke="{walnut}" stroke-width=".9" d="M112 34 v5 M120 34 v5"/><path fill="{turq}" d="M152 12 a8 8 0 1 1 16 0 q0 5 -5 9 h-6 q-5 -4 -5 -9z"/><path fill="{brown}" d="M157 24 h6 v4 h-6z"/>'),0,0)
    stamp(a,svg(W,R,'<path fill="{weld}" d="M0 54 Q60 48 120 54 T196 52 V64 H0Z"/>'),0,0)
    b=motif('.x.\nxxx\nx.x\nxxx\nx.x\n.o.\n.o.\n.o.\n.o.',{'x':'orange','o':'brown'})
    for x in range(1,194,5): stamp(a,b,x,53+(x//5)%3)
    return a
def karadeniz():
    a=svg(W,R,'<rect width="196" height="64" fill="{grey}"/><path fill="{sky}" d="M0 16 Q60 8 120 16 T196 12 V64 H0Z"/><path fill="{dgreen}" d="M0 30 Q28 0 60 26 Q92 2 124 24 Q160 0 196 22 V64 H0Z"/><path fill="{green}" d="M0 42 Q34 18 70 38 Q104 20 136 36 Q168 20 196 34 V64 H0Z"/><path fill="{ivory}" d="M0 24 q10 -6 20 -1 q14 -6 26 0 q-10 4 -22 3 q-14 3 -24 -2z M120 18 q12 -6 24 0 q14 -5 24 1 q-14 4 -26 2 q-12 2 -22 -3z"/>')
    for y,o in ((40,0),(45,3),(50,6)):
        for x in range(o,196,9):
            if a[y,x]==IX['green']: a[y,x:x+6]=IX['dgreen']
    stamp(a,svg(W,R,'<path fill="{indigo}" d="M0 54 H196 V64 H0Z"/>'),0,0); dalga(a,54,64)
    stamp(a,O('<path fill="{brown}" d="M28 30 h26 v14 h-26z"/><path fill="{madder}" d="M24 30 L41 18 L58 30Z"/><path fill="{ivory}" d="M32 33 h4 v5 h-4z M45 33 h4 v5 h-4z"/><path fill="{walnut}" d="M39 36 h4 v8 h-4z M30 44 h2 v6 h-2z M50 44 h2 v6 h-2z"/><path fill="{madder}" d="M112 50 H164 L170 44 L166 58 Q160 62 122 62 Q114 58 112 50Z"/><path fill="{weld}" d="M112 50 h52 l3 -3 v3 l-3 3 h-51z"/><path fill="{ivory}" d="M126 40 h14 v10 h-14z"/><path fill="{indigo}" d="M129 43 h4 v4 h-4z"/><path fill="{walnut}" d="M146 28 h1.600 v22 h-1.600z"/>'),0,0); return a
def dogu():
    a=svg(W,R,'<rect width="196" height="64" fill="{indigo}"/><path fill="{sky}" d="M0 28 Q90 18 196 28 V64 H0Z"/>'+dag([(120,48,70),(64,34,40),(186,30,30)],'grey','white',56)+'<path fill="{white}" d="M92 27 L120 8 L148 27 L140 30 L132 25 L122 31 L112 25 L102 31Z"/><path fill="{green}" d="M0 50 Q50 42 98 50 T196 48 V64 H0Z"/>')
    k='<g fill="{ivory}"><circle cx="6" cy="6" r="5"/><circle cx="12" cy="5" r="5"/><circle cx="17" cy="7" r="4.500"/></g><path fill="{walnut}" d="M19 2 h6 v6 h-5z M5 10 h2 v5 h-2z M15 10 h2 v5 h-2z"/>'
    kk=outline(pad(svg(26,16,k)),'dgreen')
    for x,y in ((8,44),(34,48),(62,43),(150,46),(172,49)): stamp(a,kk,x,y)
    stamp(a,O('<path fill="{walnut}" d="M112 32 h12 l4 28 h-20z"/><path fill="{grey}" d="M110 32 h4 l-2 28 h-6z M122 32 h4 l6 28 h-6z"/><circle cx="118" cy="26" r="5" fill="{rose}"/><path fill="{madder}" d="M112 24 q6 -8 12 0z"/><path stroke="{weld}" stroke-width="1.600" d="M134 60 V28 q0 -5 -4 -4"/>'),0,0); return a
def guney():
    a=svg(W,R,'<rect width="196" height="64" fill="{orange}"/><circle cx="150" cy="24" r="16" fill="{weld}"/><circle cx="150" cy="24" r="11" fill="{ivory}"/><path fill="{camel}" d="M0 38 Q50 30 98 38 T196 34 V64 H0Z"/><path fill="{turq}" d="M0 54 H196 V64 H0Z"/>'); dalga(a,54,64)
    stamp(a,O('<path fill="{ivory}" fill-rule="evenodd" d="M0 40 L60 24 L120 40 V60 H112 V54 Q112 46 104 46 T96 54 V60 H86 V52 Q86 30 60 30 T34 52 V60 H24 V54 Q24 46 16 46 T8 54 V60 H0Z"/><path fill="{camel}" d="M0 40 L60 24 L120 40 V43 L60 27 L0 43Z"/>'+''.join(f'<path fill="{{brown}}" d="M{x-10} 54 Q{x-8} 34 {x} 28 Q{x+8} 34 {x+10} 54Z"/><rect x="{x-2}" y="46" width="4" height="8" fill="{{walnut}}"/>' for x in (138,160,182))+'<g transform="translate(16 18)"><circle r="8" fill="{madder}"/><path fill="{madder}" d="M-4 -7 l1 -6 l3 3 l3 -3 l1 6z"/><path fill="{ivory}" d="M-3 -2 h2 v2 h-2z M1 0 h2 v2 h-2z M-2 3 h2 v2 h-2z"/></g><g transform="translate(104 14)"><circle r="8" fill="{madder}"/><path fill="{madder}" d="M-4 -7 l1 -6 l3 3 l3 -3 l1 6z"/><path fill="{ivory}" d="M-3 -2 h2 v2 h-2z M1 0 h2 v2 h-2z M-2 3 h2 v2 h-2z"/></g>'),0,0); return a
def gurbet():
    a=svg(W,R,'<rect width="196" height="64" fill="{navy}"/><path fill="{indigo}" d="M0 30 Q90 20 196 30 V64 H0Z"/><path fill="{walnut}" d="M0 50 h14 v-14 h16 v8 h12 v-20 h14 v26 h10 v-10 h18 v10 h16 v-24 h12 v24 h14 v-14 h20 v8 h12 v-18 h14 v24 h24 V64 H0Z"/>')
    rng=np.random.default_rng(2)
    for _ in range(60):
        x,y=int(rng.integers(2,192)),int(rng.integers(28,60))
        if (a[y:y+2,x:x+2]==IX['walnut']).all(): a[y:y+2,x:x+2]=IX['weld']
    fr=a==IX['navy']; scatter(a,fr,[dot('ivory')],gap=6,sym=False,seed=4,loose=True)
    stamp(a,O('<path fill="{white}" d="M86 14 Q90 10 98 10 H132 Q142 12 144 16 Q140 20 132 20 H98 Q88 20 86 14Z M88 14 L80 2 H86 L98 12Z M112 18 L98 32 H104 L126 18Z"/><path fill="{madder}" d="M80 2 H86 L93 9 L86 12Z"/><path fill="{indigo}" d="M104 13h3v3h-3z M110 13h3v3h-3z M116 13h3v3h-3z M122 13h3v3h-3z M134 12h5v3h-4z"/><path fill="{brown}" d="M20 44 h26 v17 h-26z"/><path fill="none" stroke="{weld}" stroke-width="2" d="M28 44 v-5 h10 v5"/><path fill="{weld}" d="M20 50 h26 v2 h-26z M26 44 h2 v17 h-2z M38 44 h2 v17 h-2z"/>','sky'),0,0); return a
REG=dict(marmara=marmara,ege=ege,akdeniz=akdeniz,ic=ic,kara=kara,kapadokya=kapadokya,karadeniz=karadeniz,dogu=dogu,guney=guney,gurbet=gurbet)
if __name__=='__main__': show(np.concatenate([np.concatenate([f() for f in list(REG.values())[i:i+5]]) for i in (0,5)],1),'onizleme/p8.png',4)
