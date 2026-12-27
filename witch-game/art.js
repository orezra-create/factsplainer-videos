'use strict';
// Pixel-art toolkit: every sprite in the game is drawn here, no image files.
const hash=(x,y,s=0)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const noise=(x,y,s=0)=>{const a=Math.floor(x),b=Math.floor(y);let f=x-a,g=y-b;f=f*f*(3-2*f);g=g*g*(3-2*g);const p=hash(a,b,s),q=hash(a+1,b,s),r=hash(a,b+1,s),t=hash(a+1,b+1,s);return(p+(q-p)*f)*(1-g)+(r+(t-r)*f)*g};
const RGB={};const rgb=h=>RGB[h]||(RGB[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

class Buf{
  constructor(w,h,ax,ay){this.w=w;this.h=h;this.ax=ax;this.ay=ay;this.d=new Uint8ClampedArray(w*h*4);this.g=new Uint8ClampedArray(w*h*4)}
  px(x,y,c,m=1,glow){x=Math.round(x+this.ax);y=Math.round(y+this.ay);if(x<0||y<0||x>=this.w||y>=this.h||!c)return;
    const i=(y*this.w+x)*4,k=rgb(c);for(let j=0;j<3;j++){this.d[i+j]=k[j]*m;this.g[i+j]=glow?255:0}this.d[i+3]=this.g[i+3]=255}
  rect(x,y,w,h,c,m,g){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,c,m,g)}
  // parallelogram: origin o, U/V screen vectors, shader(u,v) -> null | color | [color,mul,glow]
  quad(ox,oy,ux,uy,ul,vx,vy,vl,sh){
    const X=[ox,ox+ux*ul,ox+vx*vl,ox+ux*ul+vx*vl],Y=[oy,oy+uy*ul,oy+vy*vl,oy+uy*ul+vy*vl],D=ux*vy-uy*vx;
    for(let y=Math.floor(Math.min(...Y));y<=Math.max(...Y);y++)for(let x=Math.floor(Math.min(...X));x<=Math.max(...X);x++){
      const a=x+.5-ox,b=y+.5-oy,u=(a*vy-b*vx)/D,v=(ux*b-uy*a)/D;
      if(u<0||v<0||u>=ul||v>=vl)continue;const r=sh(u,v);if(!r)continue;
      typeof r==='string'?this.px(x,y,r):this.px(x,y,r[0],r[1],r[2])}}
  box(x,y,w,d,h,top,l,r){ // front corner at x,y ; w to the left, d to the right (pixels)
    this.quad(x,y,-1,-.5,w,0,-1,h,()=>l);this.quad(x,y,1,-.5,d,0,-1,h,()=>r);this.quad(x,y-h,-1,-.5,w,1,-.5,d,()=>top)}
  disc(cx,cy,rx,ry,f){for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const e=(x/rx)**2+(y/ry)**2;if(e<=1){const c=typeof f==='string'?f:f(x/rx,y/ry,e,x,y);if(c)typeof c==='string'?this.px(cx+x,cy+y,c):this.px(cx+x,cy+y,c[0],c[1],c[2])}}}
  cyl(cx,cy,r,h,f){for(let x=-r;x<=r;x++){const e=Math.sqrt(1-(x/(r+.5))**2)*r*.5;for(let y=0;y<=h;y++){const a=Math.asin(x/(r+.5))/Math.PI+.5,c=f(a,y,x);if(c)this.px(cx+x,cy+e-y,c[0],c[1],c[2])}}}
  // pointed, slightly bent witch-hat roof
  cone(cx,cy,r,h,ramp,bend=0){for(let y=-r*.5;y<h;y++){const t=Math.max(0,y/h),w=y<0?r*Math.sqrt(1-(y/(r*.5))**2):r*Math.pow(1-t,1.15),o=bend*t*t*t;
    for(let x=-Math.ceil(w);x<=w;x++){if(Math.abs(x)>w)continue;const a=x/(w+.6),yy=y+Math.sqrt(1-a*a)*w*.35,row=Math.floor(yy/5),s=Math.floor((a*2.2+ (row&1)*.5+9)*2.4);
      let k=a<-.35?3:a<.15?2:a<.62?1:0;if((yy%5+5)%5<1.2)k=Math.max(0,k-1);else if(hash(s,row,7)>.8)k=Math.min(ramp.length-1,k+1);this.px(cx+x+o,cy-y,ramp[k])}}}
  art(x,y,rows,pal,flip){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=pal[r[flip?r.length-1-i:i]];if(c)this.px(x+i,y+j,c)}})}
  outline(m=.5){const d=this.d,o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=(y*this.w+x)*4;if(!d[i+3])continue;
      if(x<1||y<1||x>=this.w-1||y>=this.h-1||!d[i-1]||!d[i+7]||!d[i+3-this.w*4]||!d[i+3+this.w*4])o.push(i)}
    for(const i of o){d[i]*=m;d[i+1]*=m*.92;d[i+2]=d[i+2]*m+16}return this}
  rim(c='#2a1838'){const d=this.d,k=rgb(c),o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=(y*this.w+x)*4;if(d[i+3])continue;
      if((x>0&&d[i-1])||(x<this.w-1&&d[i+7])||(y>0&&d[i+3-this.w*4])||(y<this.h-1&&d[i+3+this.w*4]))o.push(i)}
    for(const i of o){d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=this.g[i+3]=255}return this}
  done(){const f=a=>{const c=mk(this.w,this.h);c.getContext('2d').putImageData(new ImageData(a,this.w,this.h),0,0);return c};
    return{c:f(this.d),e:f(this.g),w:this.w,h:this.h,ax:this.ax,ay:this.ay}}
}

/* ---------- walls & roofs ---------- */
const ROOF={coral:['#7a2f45','#a8444d','#cf6050','#e88462','#f7ab7c'],teal:['#1d4257','#28606d','#358383','#54a798','#86cbb0'],plum:['#38254f','#523470','#70498f','#9267ab','#b98dc6'],gold:['#81462f','#ab6533','#d08b3d','#e9b25a','#f8d585'],blue:['#26315f','#364a85','#4b6aa8','#6c91c6','#9cbddd']};
const WALL={plaster:['#f2dfbd','#e3c69d'],stone:['#b9adb4','#a0929f'],pink:['#efc0aa','#dba38f'],mint:['#cfdcb8','#b3c79e'],brick:['#c77e63','#b0664f']};
function wall(o){const [A,B]=WALL[o.mat||'plaster'],m=o.shade||1,L=o.len,H=o.h;return(u,v)=>{
  for(const w of o.win||[]){const a=u-w[0],b=v-w[1],W=w[2]||9,Hh=w[3]||12;if(a>=-2&&b>=-2&&a<W+2&&b<Hh+2){
      const arch=o.arch&&b>Hh-W/2&&((a-W/2)**2+(b-Hh+W/2)**2)>(W/2)**2;
      if(a<0||b<0||a>=W||b>=Hh||arch){if(b<-0&&b>=-2)return[o.trim||'#6b4236',m*1.25];if(!arch||b<Hh+2)return arch&&((a-W/2)**2+(b-Hh+W/2)**2)>(W/2+2)**2?0||[A,m]:[o.trim||'#6b4236',m]}
      if(Math.abs(a-W/2)<.6||Math.abs(b-Hh*.45)<.6)return[o.trim||'#6b4236',m,0];
      return[a+b>W*.9&&a+b<W*1.4?'#fff0b8':'#ffcf73',a<1.2?.8:1,1]}
    if(o.box&&b<-2&&b>=-6&&a>=-2&&a<W+2)return b<-4?['#8a5540',m]:[['#ef6f7c','#ffd36e','#6fae5a','#5a9650'][hash(a,b,W+w[0])*4|0],m]}
  if(o.door!=null){const a=u-o.door,W=o.dw||12,Hh=o.dh||20;if(a>=-2&&a<W+2&&v<Hh+2){const r=W/2,arc=(a-r)**2+(v-(Hh-r))**2;
      const inn=a>=0&&a<W&&(v<Hh-r||arc<r*r),fr=v<Hh-r||arc<(r+2)**2;
      if(inn){if(a>W-4&&a<W-2.4&&v>8&&v<10)return['#ffd76b',1];if(v>Hh-r&&v<Hh-r+4&&Math.abs(a-r)<2.5)return['#ffcf73',1,1];return[(a|0)%4===0?'#5b3148':(o.dc||'#8a4a5c'),m]}
      if(fr)return[o.mat==='stone'?'#d8ccc9':'#7a4a3a',m]}}
  if(v<4)return[hash(u/6,v/3,3)>.5?'#8d8391':'#7c7283',m*(v<1?.8:1)];
  if(o.mat==='stone'||o.mat==='brick'){const h=o.mat==='brick'?3:5,r=Math.floor(v/h),w=o.mat==='brick'?6:10,q=u+(r&1)*w/2;if(v%h<1||q%w<1)return[B,m*.9];const z=hash(q/w,r,9);return[z>.82?B:A,m*(z<.16?1.07:1)]}
  if(o.timber!==false&&(u<2.2||u>L-2.2||Math.abs(v-H*.5)<1.2||v>H-2.2||(o.studs&&u%o.studs<2)))return['#7a4a3a',m];
  if(o.ivy&&v<o.ivy*noise(u/5,2,4)*1.7)return[hash(u,v,2)>.5?'#5d9350':'#437a4b',m];
  return[hash(u/3,v/2,5)>.86?B:A,m*(v>H-6?.88:1)]}}
const shingle=(R,L,V,dark,moss)=>(u,v)=>{if(v<1.6)return R[0];const row=Math.floor(v/5),q=u+(row&1)*4,f=v%5,i=Math.floor(q/8);let k=2+(hash(i,row,3)>.7?1:0)-(hash(i,row,8)>.82?1:0);
  if(f<1.1)k=0;else if(f<2.2&&k>0)k--;else if(q%8<1)k=Math.max(0,k-1);else if(f>4)k=Math.min(4,k+1);if(v>V-2.4)k=4;if(dark)k=Math.max(0,k-1);
  if(moss&&noise(u/9,v/7,moss)>.72)return hash(u,v,1)>.5?'#6f9a55':'#57834e';return R[k]};
// gabled house. w,d in tiles, H wall px, R roof rise. ridge 'x': ridge follows x axis
function house(o){const w=o.w*16,d=o.d*16,H=o.H||26,R=o.R||26,ov=4;const b=new Buf(w+d+24,(w+d)/2+H+R+40,w+12,(w+d)/2+H+R+28);
  const gab=(sh,len)=>(u,v)=>{if(v<H)return sh(u,v);const t=(v-H)/R,half=len/2;if(Math.abs(u-half)>half*(1-t))return null;return sh(u,v)};
  const gh=o.ridge==='x'?'r':'l';
  const Ls=wall({...o.L,mat:o.mat,len:w,h:H,shade:1,ivy:o.ivy}),Rs=wall({...o.Rr,mat:o.mat,len:d,h:H,shade:.8,ivy:o.ivy});
  if(gh==='r'){b.quad(0,0,-1,-.5,w,0,-1,H,Ls);b.quad(0,0,1,-.5,d,0,-1,H+R,gab(Rs,d))}
  else{b.quad(0,0,1,-.5,d,0,-1,H,Rs);b.quad(0,0,-1,-.5,w,0,-1,H+R,gab(Ls,w))}
  const C=ROOF[o.roof||'coral'];
  if(gh==='r'){const sx=d/2,sy=-d/4-R,n=Math.hypot(d/2,R)|0,k=(n+ov)/n; // far barge board then slope
    b.quad(d+3,-d/2-H+3,-.5*d/n,-(-d/4+R)/n-0,n,0,-1,4,()=>C[1]);
    b.quad(ov-sx/n*ov,-H-ov/2-sy/n*ov,-1,-.5,w+ov*2,sx/n,sy/n,n+ov,shingle(C,w,n+ov,0,o.moss));
    b.quad(ov-sx/n*ov,-H-ov/2-sy/n*ov,sx/n,sy/n,n+ov,0,1,3,()=>'#6b3f3c')}
  else{const sx=-w/2,sy=-w/4-R,n=Math.hypot(w/2,R)|0;
    b.quad(-w-3,-w/2-H+3,.5*w/n,-(-w/4+R)/n,n,0,-1,4,()=>C[3]);
    b.quad(-ov-sx/n*ov,-H-ov/2-sy/n*ov,1,-.5,d+ov*2,sx/n,sy/n,n+ov,shingle(C,d,n+ov,1,o.moss));
    b.quad(-ov-sx/n*ov,-H-ov/2-sy/n*ov,sx/n,sy/n,n+ov,0,1,3,()=>'#8b5648')}
  if(o.chim){const cx=o.chim[0],cy=o.chim[1];b.box(cx,cy,7,7,16,'#5b4a5c','#b98474','#94605c');b.box(cx,cy-14,8,8,3,'#4c3b4e','#d0a08c','#a87468')}
  if(o.sign){const x=o.sign[0],y=o.sign[1];b.rect(x-1,y-2,14,1,'#5a3540');b.rect(x,y,12,11,'#6b3f3c');b.rect(x+1,y+1,10,9,'#f6dfae');b.art(x+1,y+1,o.sign[2],PAL)}
  b.outline(.55);const s=b.done();s.foot=[o.w,o.d];if(o.chim)s.smoke=[o.chim[0],o.chim[1]-18];return s}

const PAL={k:'#2a1838',r:'#d9485c',R:'#8e2c48',o:'#f08a4b',y:'#ffd76b',Y:'#e0a040',g:'#6fae5a',G:'#3f7a4a',l:'#a9d977',b:'#5a9bd8',B:'#33619e',c:'#8fe3e0',C:'#46b0b8',p:'#b684d9',P:'#7a4aa3',w:'#ffffff',W:'#d8d3e6',n:'#a06a45',N:'#6b4236',t:'#f2cfa0',T:'#d8a676',i:'#ffb7c5',I:'#e77f9d',s:'#9fa3bb',S:'#6c6f8c'};
const ICON={
mint:['.....ll...','..ll.lgl..','.lggllgg..','.lgGgggG..','..gGGgG.l.','.ll.GG.lgl','lggl.GlggG','gGGggGgGG.','.GG..GG...','.....G....'],
mush:['...cccc...','..cwwccC..','.ccwcccCC.','cccccwcCCC','ccwcccccCC','CCCCCCCCCC','...twtT...','...twtT...','...tttT...','....tT....'],
berry:['....G.g...','...gGg....','.bb..G.bb.','bwbB..bwbB','bbbB.gbbbB','.BB.bbg.B.','...bwbB...','...bbbB...','....BB....','..........'],
shell:['..........','....ii....','..iiwwii..','.iwiwwiwI.','iwiiwwiiwI','iwiiwwiiwI','.iwiwwiwI.','..iiwwiI..','...IiiI...','..........'],
fish:['..........','......SS..','....sssS..','..swssssS.S','.swsssssSsS','skssssssssS','.sssssssS.S','..WWssss..','....SS....','..........'],
flower:['...w..w...','..wcwwcw..','.wccwccw..','..wcyycw..','.wwyyyyww.','wccwyywccw','.wwcwwcww.','....G.....','..l.G.l...','...lGl....'],
star:['....y.....','....yy....','...ywy....','yyyywwyyy.','.yywwwyyY.','..ywwyyY..','..yyyyyY..','.yyYYYyyY.','.yY...YyY.','..........'],
seed:['..........','...nnn....','..nttnN...','..nttnN...','.nttttnN..','.ntggtnN..','.nttgtnN..','.nttttnN..','..nnnnN...','..........'],
glow:['...nn.....','...WW.....','...ss.....','..wccw....','.wcwccs...','.cwcccC...','.ccccCC...','.ccccCC...','..CCCC....','..........'],
mist:['...nn.....','...WW.....','...ss.....','..wbbw....','.wbwbbs...','.bwbbbB...','.bbbbBB...','.bbbbBB...','..BBBB....','..........'],
dream:['...nn.....','...WW.....','...ss.....','..wiiw....','.wiwiis...','.iwiiiI...','.iiiiII...','.iiiiII...','..IIII....','..........'],
nova:['...nn.....','...WW.....','...yy.....','..wyyw....','.wywyyo...','.ywyyyo...','.yyyyoo...','.yyyyoo...','..oooo....','..........'],
coin:['..........','...yyyy...','..ywwyyY..','.ywyyyyYY.','.ywyYYyYY.','.yyyYYyYY.','.yyyyyyYY.','..yyyyYY..','...YYYY...','..........'],
broom:['........NN','.......NN.','......NN..','.....NN...','....NN....','..yrrN....','.yyYrr....','yyYyYy....','yYyYy.....','.yyy......'],
bread:['..........','...oooo...','..ottooT..','.ottoottN.','.otoottoN.','.toottooN.','.ooooooNN.','..NNNNNN..','..........','..........'],
heart:['..........','.rr...rr..','rwrr.rrrR.','rwrrrrrrR.','rrrrrrrrR.','.rrrrrrR..','..rrrrR...','...rrR....','....R.....','..........'],
book:['..........','.PPPPPPP..','.PpppppPw.','.PpyypPPw.','.PpyyppPw.','.PpppppPw.','.PpppppPw.','.PPPPPPPw.','..wwwwwww.','..........'],
moon:['...yyy....','..yy......','.yy.......','.yy.......','.yy.......','.yyy....y.','..yyy..yy.','...yyyyy..','.....y....','..........']};
function icon(k,s=1){const b=new Buf(12,12,1,1);b.art(0,0,ICON[k],PAL);b.rim();return b.done()}

/* ---------- characters ---------- */
const HATF=['.....hh...........','....hHHh..........','....hHHHh.........','.....hHHHh........','.....hHHHHh.......','....hHHHHHHh......','....yyyyyyyy......','.hhhHHHHHHHHhhh...','hHHHHHHHHHHHHHHh..'];
const HAIRF=['..................','..................','..................','..................','.....rrrrrr.......','...rrqqrrrrrr.....','..rrqqrrrrrrrr....','..rrrrrrrrrrrr....','..rrrrrrrrrrrr....'];
const FACEF=['..rrrssssssssr....','..rrssssssssss....','..rrskkssskks.....','..rrskwssskws.....','..rrissssssis.....','..rrrssssssr......','..rrrrssssrr......'];
const FACEB=['..rrrrrrrrrrrr....','..rrrrrrrrrrrr....','..rrqrrrrrrrrr....','..rrqrrrqrrrrr....','..rrrrrrqrrrrr....','...rrrrrrrrrr.....','....rrrrrrrr......'];
const BODYF=['....cCCaaCCc......','...cCCCCCCCCc.....','..cCdCCCCCCdCc....','..csdCCCCCCdsc....','...cdyyyyyydc.....','...cCCCCCCCCc.....','..cCCCdCCdCCCc....','..cccccccccccc....'];
const BODYB=['....cCCCCCCc......','...cCCCCCCCCc.....','..cCCCdCCdCCCc....','..cCCCdCCdCCCc....','..cCCCdCCdCCCc....','..cCCdCCCCdCCc....','.cCCCdCCCCdCCCc...','.cccccccccccccc...'];
const HATS={plum:['#3d2a63','#5d4192'],coral:['#8e3049','#cf5a5e'],teal:['#1f4f5f','#36868a'],ink:['#272544','#454270'],moss:['#36573a','#5f8d50'],gold:['#8b5a2b','#d49a45']};
const HAIR={copper:['#b14a2c','#e27a43'],black:['#2f2440','#574567'],blond:['#cf9440','#f3cd75'],pink:['#c9587f','#f394ae'],silver:['#9594b0','#d6d3e4'],brown:['#5e3830','#8d5a43'],blue:['#385c9c','#6d9ad3']};
const SKIN=['#fbd7b5','#e8b088','#b97a55','#7d4d3a'];
function person(o){const h=HATS[o.hat||'plum'],r=HAIR[o.hair||'copper'],c=HATS[o.robe||o.hat||'plum'],s=SKIN[o.skin||0];
  const P={...PAL,h:h[0],H:h[1],r:r[0],q:r[1],s,c:c[0],C:c[1],d:c[0],a:o.scarf||'#ffd76b',i:o.skin>1?s:'#f2a08f',y:o.scarf||'#ffd76b'};
  const fr=(back,f)=>{const b=new Buf(22,34,2,32),bob=f===1||f===3?1:0;
    const top=o.nohat?HAIRF:HATF,y=-28+bob;
    // legs
    const L=[[0,0],[-1,1],[0,0],[1,-1]][f];b.rect(4,-4,3,3+Math.min(0,L[0]),'#4a3350');b.rect(9,-4,3,3+Math.min(0,L[1]),'#4a3350');b.rect(4,-2+Math.min(0,L[0]),4,2,'#2d1c33');b.rect(9,-2+Math.min(0,L[1]),4,2,'#2d1c33');
    b.art(0,y+16,back?BODYB:BODYF,P);b.art(0,y+9,back?FACEB:FACEF,P);b.art(0,y,top,P);
    if(o.beard&&!back)b.art(4,y+13,['.rrrrrrr.','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...'],P);
    if(o.apron&&!back)b.rect(4,y+18,6,5,'#fff3dc');
    b.rim();return b.done()};
  const m=s=>{const c=mk(s.w,s.h),x=c.getContext('2d');x.scale(-1,1);x.drawImage(s.c,-s.w,0);const e=mk(s.w,s.h),q=e.getContext('2d');q.scale(-1,1);q.drawImage(s.e,-s.w,0);return{...s,c,e,ax:s.w-s.ax-15}};
  const F=[0,1,2,3].map(f=>fr(0,f)),B=[0,1,2,3].map(f=>fr(1,f));
  for(const s of[...F,...B])s.ax=9;return{F,B,Fm:F.map(m).map(s=>({...s,ax:13})),Bm:B.map(m).map(s=>({...s,ax:13}))}}
function broomSpr(){const b=new Buf(40,24,20,12);for(let i=-15;i<15;i++){b.px(i,-i*.5,'#b67a4c');b.px(i,-i*.5+1,'#7c4a38')}
  for(let i=0;i<10;i++)for(let j=-i*.38-1;j<=i*.38+1;j++)b.px(-12-i*.8,6+i*.4+j,hash(i,j,2)>.5?'#f0c061':'#c98d3f');b.rect(-13,4,2,5,'#d9485c');b.rim();return b.done()}
function catSpr(sit){const P={...PAL,k:'#3a2b4a',K:'#57436b',e:'#ffd76b'};const b=new Buf(18,15,8,13);
  b.art(0-7,-12,sit?['..k...k.......','..kk.kk.......','..kkkkk.......','..kekek.......','..kkikk..k....','...kkk....k...','..kkkkk...k...','..kkkKkk..k...','..kkkkkk.kk...','..kkkkkkkk....','..kwk.kw......']:
  ['..k.k.........','..kkkkk......k','..kekek......k','..kkikk.....kk','...kkkkkkkkkk.','...kkkkKKkkk..','...kkkkkkkkk..','...kk.....kk..','...k.k...k.k..','...w.w...w.w..'].map((r,i,a)=>r),P);b.rim();return b.done()}

/* ---------- nature & props ---------- */
const LEAF={green:['#2b5a48','#3a774c','#569552','#7db55c','#aed672'],autumn:['#84344a','#b24c46','#d9713f','#f0994c','#fbc56b'],blossom:['#8a4577','#b8628c','#dc86a4','#f3b0bf','#ffdcdc'],teal:['#1e4a56','#2a6b69','#3f8f7f','#69b596','#a0d8b2']};
function tree(kind,seed,s=1){const R=LEAF[kind],b=new Buf(64,84,32,78);
  b.disc(0,0,15*s,6*s,(x,y,e,i,j)=>null);
  for(let y=0;y<26*s;y++){const w=3+(y<4?(4-y)*.8:0);for(let x=-w;x<=w;x++)b.px(x+Math.sin(y/7+seed)*1.2,-y,x<-1?'#a26c50':x<1.5?'#7f4e44':'#5c3640')}
  const bl=[[0,-40,17],[-12,-32,12],[12,-31,12],[-6,-50,12],[8,-47,11],[1,-28,13]].map(([x,y,r],i)=>[(x+(hash(i,seed)-.5)*5)*s,(y+(hash(i,seed,3)-.5)*5)*s,r*s]);
  for(let y=-70*s;y<0;y++)for(let x=-30;x<=30;x++){let l=-9;for(const[a,c,r]of bl){const wob=(noise(x/2.6,y/2.6,seed)-.5)*4,dx=x-a,dy=y-c,D=Math.hypot(dx,dy*1.08);if(D<r+wob)l=Math.max(l,(-dx*.45-dy*.9)/r*.9+(1-D/r)*.35)}
    if(l<-8)continue;l+=(noise(x/3,y/2.2,seed+5)-.5)*1.15+(-(y+38*s)/60);b.px(x,y,R[l<-.55?0:l<-.08?1:l<.42?2:l<.85?3:4])}
  return b.outline(.62).done()}
function pine(seed){const b=new Buf(48,86,24,80),R=['#1c4048','#27584f','#38755a','#569568','#86b978'];b.rect(-2,-10,5,11,'#6f4540');b.rect(1,-10,2,11,'#50303a');
  for(let t=0;t<5;t++){const y0=-8-t*12,w0=19-t*3.2,h=21;for(let y=0;y<h;y++){const w=w0*(1-y/h)+(hash(y,t,seed)-.5)*3.2;for(let x=-w;x<=w;x++){const a=x/(w+1);let l=(-a*.8+.2)+(noise(x/2.4,(y+t*20)/2,seed)-.5)*1.6-(y<4?.7:0);b.px(x,y0-y+Math.abs(a)*0+ (1-a*a)*3,R[l<-.5?0:l<0?1:l<.55?2:l<1?3:4])}}}
  return b.outline(.65).done()}
function bush(kind,seed){const R=LEAF[kind],b=new Buf(30,24,15,20);for(let y=-15;y<3;y++)for(let x=-12;x<=12;x++){const D=Math.hypot(x/12,(y+6)/8.5)+(noise(x/2,y/2,seed)-.5)*.4;if(D<1){const l=-x/16-(y+6)/9+(noise(x/2,y/2,seed+2)-.5)*1.5;b.px(x,y,hash(x,y,seed)>.965?'#fff3dc':R[l<-.5?0:l<0?1:l<.5?2:l<.95?3:4])}}return b.outline(.65).done()}
function rock(seed){const b=new Buf(26,20,13,16);b.disc(0,-4,10,7,(x,y)=>{const l=-x-y*1.3+(noise(x*3+9,y*3+9,seed)-.5);return l>.7?'#cfc5cf':l>0?'#a79cae':l>-.7?'#81778f':'#5f5674'});return b.outline(.65).done()}
function flowers(seed){const b=new Buf(24,16,12,12),C=[['#ef6f7c','#ffb7c5'],['#ffd76b','#fff3dc'],['#8f7be0','#c9baf7'],['#ffffff','#ffd76b']][seed%4];for(let i=0;i<7;i++){const x=(hash(i,seed)-.5)*18,y=(hash(i,seed,2)-.5)*8;b.px(x,y,'#3f7a4a');b.px(x,y-1,'#6fae5a');b.px(x-1,y-2,C[0]);b.px(x+1,y-2,C[0]);b.px(x,y-3,C[0]);b.px(x,y-2,C[1])}return b.done()}
function lamp(){const b=new Buf(16,42,8,39);b.box(0,1,3,3,3,'#6d6480','#5a5170','#413a58');b.rect(-1,-27,2,26,'#3c3554');b.px(-1,-14,'#7d7498');b.rect(-4,-28,8,1,'#3c3554');b.rect(-3,-35,6,7,'#ffdf8c',1,1);b.rect(-3,-35,1,7,'#3c3554');b.rect(2,-35,1,7,'#3c3554');b.rect(-1,-33,2,4,'#ffffff',1,1);b.rect(-4,-36,8,1,'#3c3554');b.rect(-2,-37,4,1,'#4d4568');b.rect(-1,-38,2,1,'#4d4568');return b.done()}
function crate(){const b=new Buf(26,26,12,23);b.box(0,0,10,10,11,'#d9a56c','#b67a4c','#8c5840');b.quad(0,0,-1,-.5,10,0,-1,11,(u,v)=>u<1||u>9||v<1.5||v>9.5||Math.abs(u-v*.9)<1?'#7c4a38':null);b.disc(-2,-15,3,2,'#ef6f7c');b.disc(3,-15,3,2,'#ffb35c');b.disc(0,-13,3,2,'#d9485c');return b.outline(.6).done()}
function barrel(){const b=new Buf(20,24,10,20);b.cyl(0,-2,6,13,(a,y)=>[y%9<2?'#5c5370':a<.3?'#c98a58':a<.65?'#a56a48':'#7c4a3c',1]);b.disc(0,-15,6,3,'#5f92b8');b.disc(-1,-15,3,1,'#b5dcec');return b.outline(.6).done()}
function bench(){const b=new Buf(38,30,20,24);b.box(-9,-2,2,6,6,'#6b4236','#6b4236','#50303a');b.box(9,-11+9,2,6,6,'#6b4236','#6b4236','#50303a');b.quad(8,-8,-1,-.5,0,0,0,0,()=>0);b.box(6,-2,20,7,5,'#c98a58','#8c5840','#6b4236');return b.outline(.6).done()}
function board(){const b=new Buf(40,44,20,38);b.rect(-14,-26,3,24,'#6b4236');b.rect(10,-26,3,24,'#50303a');b.rect(-16,-30,32,19,'#8c5840');b.rect(-14,-28,28,15,'#c79263');b.rect(-12,-26,8,9,'#fff3dc');b.rect(-2,-27,6,7,'#ffe0a3');b.rect(6,-24,7,8,'#ffd0c4');b.rect(-1,-18,6,4,'#d9eee0');[[-9,-26],[1,-27],[9,-24]].forEach(p=>b.px(...p,'#d9485c'));for(let i=0;i<3;i++)b.rect(-11,-24+i*2,5,1,'#8d7a8c');for(let y=0;y<5;y++)b.rect(-18+y*2,-31-y,36-y*4,1,ROOF.coral[3-(y>>1)]);return b.outline(.6).done()}
function cauldron(){const b=new Buf(36,36,18,29);for(let i=0;i<9;i++)b.disc(Math.cos(i*.7)*11,Math.sin(i*.7)*5,3,2,(x,y)=>y<0?'#a79cae':'#6d6480');b.rect(-7,-3,14,3,'#ff9a4d',1,1);b.rect(-4,-5,8,4,'#ffe08a',1,1);b.disc(0,-11,11,9,(x,y)=>[x<-.4?'#6a6488':x<.3?'#474263':'#302b4b',1]);b.disc(0,-17,11,4,'#5b557a');b.disc(0,-17,9,3,(x,y)=>[Math.hypot(x+.3,y)<.35?'#d6fff0':'#5fe0c0',1,1]);return b.outline(.7).done()}
function fountain(){const b=new Buf(92,80,46,56);
  b.cyl(0,0,34,9,(a,y)=>[y>7?'#ddd0d2':(((a*26+(y>4?.5:0))%1)<.1||y===4)?'#8d8294':a<.45?'#bfb3ba':'#9a8d9f',1]);b.disc(0,-9,34,17,'#ddd0d2');b.disc(0,-9,30,14.5,(x,y,e)=>e>.86?'#7d7189':noise(x*8+9,y*6+9,3)>.62?'#a5e4e6':'#58b5c4');
  b.cyl(0,-9,6,18,(a)=>[a<.45?'#cfc3c9':'#9a8d9f',1]);b.disc(0,-27,15,7,'#ddd0d2');b.disc(0,-27,12,5,'#7fd0d6');b.cyl(0,-27,3,9,a=>[a<.5?'#cfc3c9':'#9a8d9f',1]);
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(Math.hypot(x,y)<9&&Math.hypot(x-4,y+2)>7)b.px(x,y-44,x<-5?'#fff0b8':'#ffd76b',1,1);
  for(const[a,s]of[[-13,1],[13,-1]])for(let y=0;y<15;y++){b.px(a+s*Math.sin(y/9),-25+y,'#c9f2f1');b.px(a+s,-24+y,'#8fdde0')}return b.outline(.62).done()}
function stall(col){const b=new Buf(74,72,38,60),A=col==='c'?'#e36a5e':'#3f938e';b.box(0,0,34,20,12,'#d9a56c','#a56a48','#7c4a3c');b.quad(0,0,-1,-.5,34,0,-1,12,(u,v)=>u%6<1?'#7c4a3c':null);
  for(let i=0;i<21;i++){const p=28-(i%7)*4,q=15-((i/7)|0)*5;b.disc(-p+q,-13-p/2-q/2,2,2,['#ef6f7c','#ffb35c','#8cc168','#b684d9','#ffd76b','#d9485c','#8cc168'][i%7])}
  b.rect(-34,-46,2,30,'#6b4236');b.rect(-1,-34,2,32,'#6b4236');b.rect(19,-42,2,30,'#50303a');
  b.quad(4,-30,-1,-.5,42,.45,-.95,26,(u,v)=>(u%10<5)?(v<3?'#c9b5a8':'#fff3dc'):[A,v<3?.8:1]);b.quad(4,-30,-1,-.5,42,0,1,4,(u,v)=>v>3.2-Math.abs(u%5-2.5)*.6&&v>2?null:(u%10<5)?'#e3cfc0':[A,.85]);return b.outline(.6).done()}
function boat(){const b=new Buf(66,46,34,34);for(let i=-24;i<=24;i++){const w=9*Math.sqrt(1-(i/25)**2);for(let j=-w;j<=w;j++){const x=i+j*.4,y=i*.5-j*.5-8;b.px(x,y,Math.abs(j)>w-2?'#e6b27a':'#7c4a3c')}const x=i-w*-.4*1,y=i*.5+w*.5-8;for(let k=0;k<7-Math.abs(i)/9;k++)b.px(i-w*.4,i*.5+w*.5-8+k,k<2?'#fff3dc':'#cf5a5e')}b.rect(-1,-12,3,3,'#c98a58');return b.outline(.6).done()}
function fence(dir){const b=new Buf(22,24,dir?2:18,20),s=dir?1:-1;for(let i=0;i<16;i++){b.px(s*i,-i*.5-9,'#e0b483');b.px(s*i,-i*.5-8,'#a56a48');b.px(s*i,-i*.5-5,'#e0b483');b.px(s*i,-i*.5-4,'#a56a48')}for(const i of[1,9]){b.rect(s*i-1,-i*.5-12,3,13,'#c98a58');b.rect(s*i+1,-i*.5-12,1,13,'#8c5840')}return b.outline(.65).done()}

function academy(){const w=9*16,d=5*16,H=52,R=46,b=new Buf(w+d+70,(w+d)/2+190,w+36,(w+d)/2+168),C=ROOF.plum;
  const tower=(cx,cy,r,h,rh,ramp,bend,wins)=>{b.cyl(cx,cy,r,h,(a,y,x)=>{const row=Math.floor(y/5),q=a*r*.42+(row&1)*.5;for(const[wa,wy]of wins){const dx=(a-wa)*r*3,dy=y-wy;if(Math.abs(dx)<4&&dy>0&&dy<14&&(dy<10||dx*dx+(dy-10)**2<16))return Math.abs(dx)<.7||Math.abs(dy-6)<.7?['#5b3a5a',1]:['#ffd27a',1,1];if(Math.abs(dx)<6&&dy>-2&&dy<16)return['#e2d5d2',a<.5?1:.8]}
      if(y>h-5||(y>h*.5&&y<h*.5+3))return[a<.45?'#e6dad6':'#b3a5b3',1];const m=a<.22?1.05:a<.5?1:a<.75?.84:.68;return[y%5<1||q%1<.08?'#9a8c9c':hash(q|0,row,4)>.8?'#afa2ad':'#c2b5bb',m]});
    b.cone(cx,cy-h+2,r+5,rh,ramp,bend);b.rect(cx+bend-1,cy-h-rh-5,2,8,'#ffd76b');b.disc(cx+bend,cy-h-rh-7,2.4,2.4,'#fff0b8')};
  tower(-w+6+d/2,-w/2-d/4+10,15,112,54,ROOF.blue,8,[[.35,70],[.35,40]]);
  const Lw=wall({mat:'stone',len:w,h:H,arch:1,trim:'#5b3a5a',win:[[16,14,11,26],[36,14,11,26],[98,14,11,26],[118,14,11,26]]}),Rw=wall({mat:'stone',len:d,h:H,shade:.78,arch:1,trim:'#5b3a5a',win:[[14,14,11,26],[34,14,12,30],[56,14,11,26]]});
  b.quad(0,0,-1,-.5,w,0,-1,H,Lw);b.quad(0,0,1,-.5,d,0,-1,H+R,(u,v)=>{if(v>=H){if(Math.abs(u-d/2)>d/2*(1-(v-H)/R))return null;const e=Math.hypot(u-d/2,v-H-10);if(e<9)return e>7?['#e2d5d2',.8]:Math.abs((u-d/2)*(v-H-10))<4?['#5b3a5a',1]:[['#ff9d8a','#ffd27a','#8fe3e0'][(Math.atan2(v-H-10,u-d/2)*2+9|0)%3],1,1]}return Rw(u,v)});
  const n=Math.hypot(d/2,R)|0,sx=d/2/n,sy=(-d/4-R)/n;b.quad(4-sx*4,-H-2-sy*4,-1,-.5,w+8,sx,sy,n+4,shingle(C,w,n+4,0,0));b.quad(4-sx*4,-H-2-sy*4,sx,sy,n+4,0,1,4,()=>'#4a2f55');
  for(const u of[24,60,100]){const x=-u+12,y=-u/2-H-20;b.quad(x,y,-1,-.5,12,0,-1,12,(a,v)=>a>3&&a<9&&v>2&&v<10?['#ffd27a',1,1]:['#c2b5bb',1]);b.cone(x-6,y-14,9,16,ROOF.blue,2)}
  // entrance porch
  const px=-66,py=-33+9;b.quad(px+18,py+9,-1,-.5,36,0,-1,58,(u,v)=>{if(v>38&&Math.abs(u-18)>18*(1-(v-38)/20))return null;const a=u-18;if(Math.abs(a)<9&&(v<20||a*a+(v-20)**2<81)){return v>18&&v<22&&Math.abs(a)>1?['#ffd27a',1,1]:Math.abs(a)<.8?['#3d2338',1]:[(u|0)%4?'#8a4a5c':'#6d3850',1]}if(Math.abs(a)<12&&(v<20||a*a+(v-20)**2<144))return['#efe3dd',1];const e=Math.hypot(a,v-40);if(e<6)return e<4.5?[Math.hypot(a-1.5,v-41)<3?'#5d4192':'#ffe9a8',1,e<4.5&&Math.hypot(a-1.5,v-41)>=3]:['#e6dad6',1];if(v>38&&Math.abs(u-18)>18*(1-(v-38)/20)-3)return[C[3],1];return[v%5<1?'#a294a3':'#cbbfc4',1]});
  b.quad(px+18,py+9,1,-.5,16,0,-1,38,()=>['#9b8e9f',1]);
  for(let i=0;i<3;i++)b.box(px+22-i*2,py+17-i*4,44-i*3,7,3,'#e6dad6','#b9adb4','#94889a');
  tower(0-2,-10,20,96,66,ROOF.blue,11,[[.28,62],[.7,62],[.28,26]]);
  tower(-w+2,-w/2+2,14,78,48,ROOF.plum,-9,[[.42,48],[.42,20]]);
  for(let i=0;i<260;i++){const u=hash(i,1)*w,v=hash(i,2)*26*noise(u/12,3,8);if(Math.abs(u-66)>24)b.disc(-u,-u/2-v,1.6,1.6,hash(i,3)>.5?'#5d9350':'#437a4b')}
  const s=b.outline(.6).done();s.foot=[9,5];return s}
function lighthouse(){const b=new Buf(80,170,40,146);b.cyl(0,-8,24,8,(a,y)=>[y>6?'#ddd0d2':y%4<1||(a*16+(y>>2)*.5)%1<.1?'#81778f':a<.5?'#b3a7b4':'#8f8398',1]);
  b.disc(0,-16,24,12,'#ddd0d2');b.disc(0,-16,21,10,'#c2b5bb');
  b.cyl(0,-14,17,82,(a,y,x)=>{const k=y/82;if(Math.abs(x)>17-k*5)return null;if(y<19&&Math.abs(a-.32)<.13)return y>17||Math.abs(a-.32)>.11?['#fff3dc',1]:['#7a4456',1];for(const h of[34,58])if(y>h&&y<h+9&&Math.abs(a-.35)<.07)return['#ffd27a',1,1];return[Math.floor((y+x*.25)/16)&1?'#d65f5a':'#f8ead9',a<.2?1.03:a<.5?1:a<.75?.84:.66]});
  b.cyl(0,-94,17,3,a=>[a<.5?'#5c5370':'#413a58',1]);b.disc(0,-97,17,8,'#7d7498');b.cyl(0,-97,9,16,(a)=>[(a*7%1)<.16?'#413a58':'#cfeef0',1]);b.cone(0,-112,14,20,ROOF.coral,3);b.rect(2,-136,2,6,'#ffd76b');const s=b.outline(.6).done();s.foot=[3,3];return s}
function greenhouse(){const w=64,d=48,H=22,R=22,b=new Buf(130,110,72,100),G=(m,q)=>(u,v)=>u%8<1.2||v%11<1.2?['#f4f1e4',m]:noise(u/4,v/4,q)>.56?['#6fae5a',m]:(u+v)%15<3?['#e4fbf4',m]:['#9ad6cb',m,0];
  b.quad(0,0,-1,-.5,w,0,-1,H,G(1,1));b.quad(0,0,1,-.5,d,0,-1,H+R,(u,v)=>v>H&&Math.abs(u-d/2)>d/2*(1-(v-H)/R)?null:Math.abs(u-24)<6&&v<18?(Math.abs(u-24)>5||v>17?'#fff3dc':'#4f9a92'):G(.82,2)(u,v));const n=33;b.quad(3,-H-1,-1,-.5,w+5,d/2/n,(-d/4-R)/n,n,G(1.05,3));const s=b.outline(.6).done();s.foot=[4,3];return s}
