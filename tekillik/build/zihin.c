// Zihin: dörtlü oyununu yalnız kendiyle oynayarak öğrenen, sıfırdan başlayan bir ağ.
// Hazır bilgi yok: açılış yok, taktik yok, "kazanmak nedir" bile yok. Yalnız kurallar ve sonuç.
// Yöntem: n'li desen tabloları, geriye doğru λ-getirisi, ağırlık başına uyarlanan adım (TCL).
#include <stdint.h>
typedef uint64_t u64; typedef uint32_t u32; typedef uint16_t u16; typedef uint8_t u8;
#define YOL 6                       // satır
#define SUT 7                       // sütun
#define HANE(c,r) ((c)*7+(r))       // bit düzeni: sütun başına 7 bit, üstü boş
#ifndef DESEN
#define DESEN 28
#endif
#define BOY 65536
#ifdef __wasm__
#define DISA __attribute__((visibility("default")))
#else
#define DISA
#endif

// ---- rastgele
static u64 rs=0x9E3779B97F4A7C15ull;
static inline u32 rnd(void){ rs^=rs<<13; rs^=rs>>7; rs^=rs<<17; return (u32)(rs>>32); }
static inline float rndf(void){ return (rnd()>>8)*(1.0f/16777216.0f); }
static inline float fabs_(float x){ return x<0?-x:x; }

// ---- kurallar
static inline int dort(u64 p){
  u64 m=p&(p>>7); if(m&(m>>14)) return 1;
  m=p&(p>>6); if(m&(m>>12)) return 1;
  m=p&(p>>8); if(m&(m>>16)) return 1;
  m=p&(p>>1); return (m&(m>>2))!=0;
}

// ---- desenler
static u8 hucre[DESEN][8];          // desen -> 8 hane (0..41, c*6+r)
static u8 nerede[42][DESEN*2][2];   // hane -> (desen, basamak)
static u8 kac[42];
static float W[2][DESEN][BOY];      // sıra kimde -> desen -> ağırlık
static float Nn[2][DESEN][BOY], Aa[2][DESEN][BOY];

static int desenN;
static void ekle(const int *h){ for(int i=0;i<8;i++) hucre[desenN][i]=h[i]; desenN++; }
static int komsuVar(int*h,int n,int x){ for(int i=0;i<n;i++) if(h[i]==x) return 1; return 0; }
static void tamamla(int*h,int n){   // bitişik hanelerle sekize tamamla
  int d=0;
  while(n<8 && d++<4000){ int a=h[rnd()%n]; int c=a/6,r=a%6; c+=(int)(rnd()%3)-1; r+=(int)(rnd()%3)-1;
    if(c<0||c>6||r<0||r>5) continue; int x=c*6+r; if(komsuVar(h,n,x)) continue; h[n++]=x; }
}
static void desenleriKur(u32 tohum){
  rs=0x9E3779B97F4A7C15ull ^ ((u64)tohum*0xD1B54A32D192ED03ull); for(int i=0;i<16;i++) rnd();
  desenN=0; int h[8],n;
  for(int r=0;r<6&&desenN<DESEN;r++){ n=0; for(int c=0;c<7;c++) h[n++]=c*6+r; h[n++]=3*6+(r<5?r+1:r-1); ekle(h); }
  for(int c=0;c<4&&desenN<DESEN;c++){ n=0; for(int r=0;r<6;r++) h[n++]=c*6+r; tamamla(h,n); ekle(h); }
  // tek yön çapraz yeter, öteki yön aynadan gelir
  static const int bas[6][2]={{0,2},{0,1},{0,0},{1,0},{2,0},{3,0}};
  for(int k=0;k<6&&desenN<DESEN;k++){ n=0; for(int c=bas[k][0],r=bas[k][1];c<7&&r<6;c++,r++) h[n++]=c*6+r; tamamla(h,n); ekle(h); }
  // 4x2 bloklar
  for(int r=0;r<5&&desenN<DESEN;r++) for(int c=0;c<4&&desenN<DESEN;c++){ if((c+r)&1) continue; n=0; for(int i=0;i<4;i++){h[n++]=(c+i)*6+r;h[n++]=(c+i)*6+r+1;} ekle(h); }
  while(desenN<DESEN){ n=0; h[n++]=rnd()%42; tamamla(h,n); ekle(h); }
  for(int i=0;i<42;i++) kac[i]=0;
  for(int t=0;t<DESEN;t++) for(int i=0;i<8;i++){ int x=hucre[t][i]; nerede[x][kac[x]][0]=t; nerede[x][kac[x]][1]=i*2; kac[x]++; }
}

// ---- tahta: bit tahtaları ve desen dizinleri (düz + ayna), adım adım güncellenir
typedef struct { u64 p[2]; u8 h[7]; u8 n; u16 a[DESEN], b[DESEN]; } Tahta;
static inline int ayna(int x){ return (6-x/6)*6+x%6; }
static inline void kod(Tahta*t,int x,int d){ // hanenin kodunu d kadar artır
  for(int i=0;i<kac[x];i++) t->a[nerede[x][i][0]]+= d<<nerede[x][i][1];
  int y=ayna(x); for(int i=0;i<kac[y];i++) t->b[nerede[y][i][0]]+= d<<nerede[y][i][1];
}
// kod: 0 boş ve uzak, 1 boş ama şimdi oynanır, 2 ilk oyuncu, 3 ikinci oyuncu
static void bosTahta(Tahta*t){ t->p[0]=t->p[1]=0; t->n=0; for(int i=0;i<DESEN;i++) t->a[i]=t->b[i]=0; for(int c=0;c<7;c++){ t->h[c]=0; kod(t,c*6,1);} }
static inline void oyna(Tahta*t,int c){ int s=t->n&1, r=t->h[c]; t->p[s]|=1ull<<HANE(c,r); t->h[c]=r+1; t->n++; kod(t,c*6+r,1+s); if(r<5) kod(t,c*6+r+1,1); }
static inline void geri(Tahta*t,int c){ t->n--; int s=t->n&1; int r=--t->h[c]; t->p[s]&=~(1ull<<HANE(c,r)); kod(t,c*6+r,-(1+s)); if(r<5) kod(t,c*6+r+1,-1); }

static inline float sik(float x){ if(x>3) return 1; if(x<-3) return -1; float k=x*x; return x*(27+k)/(27+9*k); }
static inline float hamDeger(const u16*a,const u16*b,int s){ float v=0; for(int i=0;i<DESEN;i++) v+=W[s][i][a[i]]+W[s][i][b[i]]; return v; }
static inline float deger(const Tahta*t){ return sik(hamDeger(t->a,t->b,t->n&1)); } // ilk oyuncu gözünden

// ---- öğrenme ayarları
static float ALFA=0.04f, LAMBDA=0.7f, KESIF=0.1f, BETA=2.7f;
static float gT[1025];
static float us(float x){ // e^x, x<=0
  float y=1+x/1024; for(int i=0;i<10;i++) y*=y; return y; }
static void tabloKur(void){ for(int i=0;i<=1024;i++) gT[i]=us(BETA*(i/1024.0f-1)); }

static inline void yazdir(const u16*a,const u16*b,int s,float hedef){
  float v=sik(hamDeger(a,b,s)); float d=(hedef-v), g=1-v*v; if(g<0.05f) g=0.05f; float dw=ALFA*d*g; float ad=fabs_(dw);
  for(int i=0;i<DESEN;i++) for(int k=0;k<2;k++){ int x=k?b[i]:a[i];
    float A=Aa[s][i][x], N=Nn[s][i][x]; float hiz = A>0? gT[(int)(fabs_(N)/A*1023.99f)] : 1.0f;
    W[s][i][x]+=dw*hiz; Nn[s][i][x]=N+dw; Aa[s][i][x]=A+ad; }
}

// ---- kendiyle bir oyun
static u16 izA[43][DESEN], izB[43][DESEN]; static float izV[43]; static u8 kes[43]; static float izT[43];
static Tahta oz; static u8 ozYol[42];
static u64 sonP[2]; static int sonBoy; static int sonuc; // 1 ilk, -1 ikinci, 0 berabere
static int sec(Tahta*t,float*enV){ // açgözlü: yalnız öğrendiğine bakar
  int s=t->n&1; float en=-9; int ec=-1; int es=0;
  for(int c=0;c<7;c++) if(t->h[c]<6){ oyna(t,c); float v=deger(t); geri(t,c); if(s) v=-v; if(v>en+1e-7f){en=v;ec=c;es=1;} else if(v>en-1e-7f && rnd()%++es==0) ec=c; }
  *enV = s?-en:en; return ec;
}
static void ogren(int n){ // geriye doğru: son hal kesin sonuçtur, öncekiler sonrakinden öğrenir
  float G=sonuc;
  for(int i=n-1;i>=0;i--){
    yazdir(izA[i],izB[i],(i+1)&1,G);
    if(kes[i]) G=izT[i];                       // rastgele hamleden ders çıkarma
    else { float v=sik(hamDeger(izA[i],izB[i],(i+1)&1)); G=LAMBDA*G+(1-LAMBDA)*v; }
  }
}
// tek hamle oynar; oyun bittiyse öğrenir ve 1 döner
static int adim(void){
  Tahta*t=&oz; int n=t->n; float v; int c=sec(t,&v); kes[n]=0; izT[n]=v;
  if(rndf()<KESIF){ int k; do k=rnd()%7; while(t->h[k]>=6); if(k!=c){ c=k; kes[n]=1; } }
  oyna(t,c); ozYol[n]=c; for(int i=0;i<DESEN;i++){ izA[n][i]=t->a[i]; izB[n][i]=t->b[i]; }
  int s=n&1; n++;
  if(dort(t->p[s])) sonuc=s?-1:1; else if(n==42) sonuc=0; else return 0;
  ogren(n); sonP[0]=t->p[0]; sonP[1]=t->p[1]; sonBoy=n; return 1;
}
int birOyun(void){ if(oz.n==0||sonBoy) bosTahta(&oz); sonBoy=0; while(!adim()){} return sonBoy; }

// ---- sayfaya giden kayıt: oyun başına iki sayı
// sütun başına 7 bit: ilk oyuncunun taşları + yığının tepesinde bir bekçi biti. İkinci sayının
// üstünde kazanan (0 berabere, 1 ilk, 2 ikinci) ve taş sayısı.
#define KAYIT 16384
static u32 kayit[KAYIT*2]; static int bitti=1;
static void yaz(const Tahta*t,int kazanan,u32*k){
  u32 v[2]={0,0}; for(int c=0;c<7;c++){ u32 q=(u32)((t->p[0]>>(7*c))&63)|(1u<<t->h[c]); if(c<4) v[0]|=q<<(7*c); else v[1]|=q<<(7*(c-4)); }
  k[0]=v[0]; k[1]=v[1]|((u32)kazanan<<21)|((u32)t->n<<23);
}
DISA u32* kayitYeri(void){ return kayit; }
// n hamle oynar; biten oyunların sayısını döner, kayıtları sıraya yazar
DISA int calis(int n){
  int k=0; for(int i=0;i<n&&k<KAYIT;i++){ if(bitti){ bosTahta(&oz); bitti=0; } if(adim()){ bitti=1; yaz(&oz,sonuc>0?1:sonuc<0?2:0,kayit+2*k); k++; } }
  return k;
}
DISA int simdiki(void){ yaz(&oz,bitti?(sonuc>0?1:sonuc<0?2:0):3,kayit); return bitti?0:oz.n; }
DISA void dogum(u32 tohum){
  desenleriKur(20451);
  for(int s=0;s<2;s++) for(int i=0;i<DESEN;i++) for(int k=0;k<BOY;k++) W[s][i][k]=Nn[s][i][k]=Aa[s][i][k]=0;
  bitti=1; sonBoy=0; bosTahta(&oz); tabloKur(); rs=0x2545F4914F6CDD1Dull*(tohum|1); for(int i=0;i<16;i++) rnd();
}

// ---- ileri bakış: öğrendiği sezgiyle, bütçesi kadar konum inceler
static int butce, bakilan; static int dolu;
static float araf(Tahta*t,int d,float al,float be){ // sıradakinin gözünden
  int s=t->n&1; if(t->n==42) return 0;
  static const int o[7]={3,2,4,1,5,0,6};
  u64 p=t->p[s];
  for(int c=0;c<7;c++) if(t->h[c]<6 && dort(p|1ull<<HANE(c,t->h[c]))) return 10-0.01f*(t->n+1);
  if(t->n==41) return 0;
  if(d==0){ if(--butce<=0) dolu=1; bakilan++; float v=deger(t); return s?-v:v; }
  // rakip tek hamlede kazanacaksa engellemek zorunlu
  int zor=-1; for(int c=0;c<7;c++) if(t->h[c]<6 && dort(t->p[!s]|1ull<<HANE(c,t->h[c]))){ if(zor>=0) return -(10-0.01f*(t->n+2)); zor=c; }
  if(zor>=0){ oyna(t,zor); float v=-araf(t,d,-be,-al); geri(t,zor); return v; }
  float en=-99; for(int i=0;i<7&&!dolu;i++){ int c=o[i]; if(t->h[c]>=6) continue; oyna(t,c); float v=-araf(t,d-1,-be,-al); geri(t,c); if(v>en)en=v; if(v>al)al=v; if(al>=be) break; }
  return en;
}
static float araV[7]; static int araD;
static int araSec(Tahta*t,int b,float*enV,int soz){ // soz>0: en geç o taşta kazanacağına söz vermişti
  butce=soz?1<<30:b; dolu=0; bakilan=0; int s=t->n&1; int sira[7],m=0; static const int o[7]={3,2,4,1,5,0,6};
  for(int i=0;i<7;i++) if(t->h[o[i]]<6) sira[m++]=o[i];
  for(int c=0;c<7;c++) if(t->h[c]<6 && dort(t->p[s]|1ull<<HANE(c,t->h[c]))){ *enV=10-0.01f*(t->n+1); araD=1; return c; }
  int ec=sec(t,enV); if(s) *enV=-*enV; araD=0; float yeter=soz?10-0.01f*soz-0.001f:5;
  for(int d=1; d<=42-t->n && !dolu; d++){
    float al=-99; int yc=-1;
    int kim=0; for(int i=0;i<m;i++) if(sira[i]==ec) kim=i; for(int i=kim;i>0;i--) sira[i]=sira[i-1]; sira[0]=ec;
    for(int i=0;i<m;i++){ int c=sira[i]; oyna(t,c); float v=-araf(t,d-1,-99,-al); geri(t,c); if(dolu) break; if(v>al){al=v;yc=c;} }
    if(dolu) break; ec=yc; *enV=al; araD=d; if(al>yeter||al<-5) break;
  }
  return ec;
}

// ---- seninle oynanan tahta
static Tahta sen; static float cevapV;
DISA void yeniTahta(void){ bosTahta(&sen); }
DISA int koy(int c){ if(c<0||c>6||sen.h[c]>=6) return -1; int s=sen.n&1; oyna(&sen,c); return dort(sen.p[s])?1:sen.n==42?2:0; }
DISA int cevap(int b,int soz){ int c=b<8&&!soz? (araD=0,bakilan=0,sec(&sen,&cevapV)) : araSec(&sen,b,&cevapV,soz); if(b<8&&!soz&&(sen.n&1)) cevapV=-cevapV; return c; }
DISA void geriAl(int c){ geri(&sen,c); }
DISA int derinlik(void){ return araD; }
DISA int incelenen(void){ return bakilan; }
// kesinleşmiş sonuç: +n = en geç n. taşta kazanıyor, -n = kaybediyor, 0 = kesin değil
DISA int kesin(void){ if(cevapV>5) return (int)((10-cevapV)*100+0.5f); if(cevapV<-5) return -(int)((10+cevapV)*100+0.5f); return 0; }
DISA float guven(void){ return cevapV; }
