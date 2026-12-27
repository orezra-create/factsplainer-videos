'use strict';
// The town: terrain painter, buildings, plants, collision.
const MW=46,MH=48,OX=MH*16;
const PATHS=[[21,11,21,16,1],[16.6,20,11.6,18.6,.8],[26,19.4,38,18,.8],[21.7,24,21.7,30,1],[31,18.6,31,10,.7],[31,10,27.5,9.6,.7],[13.6,19,13.6,24,.6],[13.6,24,11.6,24.6,.6],[14.4,19,14.6,11,.6],[14.6,11,8,7.5,.55],[26,24.6,24,23,.9],[33.5,18.4,31.3,24.5,.6],[21,12,25.5,12.4,.7]];
const segD=(x,y,[a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,y-b-v*t)};
const land=(x,y)=>Math.max(Math.min(x-2,43-x,y-2,31-y)+(noise(x*.5,y*.5,1)-.5)*2.2,4.4-Math.hypot(x-36,y-41)+(noise(x,y,2)-.5));
const onPier=(x,y)=>x>20.8&&x<22.8&&y>28.5&&y<38;
const garden=(x,y)=>x>6.9&&x<11.1&&y>21.9&&y<24.1;
// g grass, p path, z plaza, s sand, w water, k planks, d soil
function tt(x,y){if(onPier(x,y))return'k';const l=land(x,y);if(l<0)return'w';if(garden(x,y))return'd';
  if(Math.hypot(x-21.5,y-20)<5.2)return'z';
  if(l<1&&y>33||l<2.6&&y>25&&y<33)return's';const j=(noise(x*2.5,y*2.5,4)-.5)*.5;
  for(const p of PATHS)if(segD(x,y,p)+j<p[4])return'p';return'g'}
function paintGround(){const w=(MW+MH)*16,h=(MW+MH)*8,c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),D=im.data,T=new Uint8Array(w*h),code='gpzswkd';
  const wx=(i,j)=>((i-OX)/16+j/8)/2,wy=(i,j)=>(j/8-(i-OX)/16)/2;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=wx(i,j),b=wy(i,j);T[j*w+i]=a<0||b<0||a>MW||b>MH?4:code.indexOf(tt(a,b))}
  const GR=['#4b8250','#5b9655','#6ba85a','#7fba62','#98cc70'],PV=['#8b7484','#c6a894','#d6bba1','#e5cfb1'],SD=['#d9ae7c','#ecca94','#f6dcab','#fdebc2'],WT=['#58b9bd','#3f9fb0','#30849f','#28698c','#245a7e'];
  const cell=(a,b,S)=>{const A=a*S,B=b*S,p=Math.floor(A),q=Math.floor(B);let f=9,g=9,id=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const X=p+u+.2+hash(p+u,q+v,1)*.6,Y=q+v+.2+hash(p+u,q+v,2)*.6,d=Math.hypot(X-A,Y-B);if(d<f){g=f;f=d;id=hash(p+u,q+v,5)}else if(d<g)g=d}return[g-f,id]};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,t=T[n],a=wx(i,j),b=wy(i,j);let k;
    const up=j>4?T[n-5*w]:4,dn=j<h-3?T[n+2*w]:t;
    if(t===0){const m=noise(a*.55,b*.55,7)*.7+noise(a*2,b*2,8)*.3;let l=m<.36?1:m<.66?2:3;if(hash(i>>1,j,3)>.93)l++;const ci=(i/7)|0,cj=(j/6)|0;if(hash(ci,cj,9)>.62){const u=i-ci*7,v=j-cj*6,q=u===2&&v>0&&v<4||u===4&&v>1&&v<4||u===3&&v===4;if(q)l=v<3?Math.min(4,l+1):Math.max(0,l-1)}
      if((dn===1||dn===2||dn===3)&&t!==dn)l=0;k=GR[l]}
    else if(t===1){const[e,id]=cell(a,b,3.1);k=e<.13?PV[0]:PV[1+(id*3|0)];if(e>.13&&e<.22)k=PV[1];if(up===0&&hash(i,j,2)>.45)k=GR[1]}
    else if(t===2){const dx=a-21.5,dy=b-20,r=Math.hypot(dx,dy),ring=Math.floor(r*2),N=Math.max(6,Math.round(ring*4.4)),an=(Math.atan2(dy,dx)/6.2832+1)*N+ring*.5,f=r*2%1,g=an%1;k=f<.13||g<.09?'#93798a':ring===7||ring===10?'#a98aa6':['#dcc3ac','#e8d2b6','#d2b6a2'][hash(an|0,ring,6)*3|0]}
    else if(t===3){const m=noise(a*1.6,b*1.6,3);let l=m<.35?1:m<.75?2:3;if(Math.sin((a+b)*5+noise(a,b,6)*7)>.93)l=1;if(hash(i,j,4)>.985)l=0;const q=land(a,b);if(q<.45)l=q<.25?0:1;k=SD[l]}
    else if(t===5){const v=(b*5)%1;k=v<.13?'#6b4236':a<20.95||a>22.65?'#8c5840':hash(b*5|0,1,3)>.5?'#c79263':'#d6a472';if(hash(i>>2,j,8)>.93)k='#b67a4c'}
    else if(t===6){const u=a%1,v=b%1;k=u<.1||v<.12||u>.92?'#8c5f45':(v*6|0)%2?'#5f3b3a':'#754a40'}
    else{const l=a<0||b<0||a>MW||b>MH?-9:land(a,b),q=-l+(noise(a*1.5,b*1.5,5)-.5)*1.1+((i+j)&1)*.22;k=WT[q<.55?0:q<1.5?1:q<3?2:q<5?3:4];
      if(up===5)k='#4a3350';else if(up!==4)k=up===0?(T[n-2*w]!==4?'#7a5a4a':'#5c4550'):'#c99e74'}
    const C=rgb(k);D[n*4]=C[0];D[n*4+1]=C[1];D[n*4+2]=C[2];D[n*4+3]=255}
  x.putImageData(im,0,0);return c}

const OBJ=[],SOL=[],LIT=[];
function buildWorld(){
  const B=(s,x,y)=>{const[w,d]=s.foot;OBJ.push({s,x,y,big:1});SOL.push([x-w,y-d,x,y])};
  const O=(s,x,y,r=.3,o={})=>{OBJ.push({s,x,y,...o});if(r)SOL.push([x-r,y-r,x+r,y+r,1])};
  B(academy(),25,10);SOL.push([19.4,9,22.6,11.1]);
  B(house({w:3,d:3,ridge:'x',roof:'coral',H:28,R:30,chim:[18,-52],moss:3,L:{win:[[8,9],[31,9]],box:1},Rr:{door:18,win:[[19,33,9,10]]},ivy:12}),11,20);
  B(house({w:3,d:3,ridge:'y',roof:'teal',mat:'brick',H:28,R:30,chim:[22,-50],L:{door:18,win:[[19,33,9,10]]},Rr:{win:[[7,9],[31,9]],box:1},sign:[-44,-40,ICON.bread]}),29,18);
  B(house({w:3,d:3,ridge:'x',roof:'blue',mat:'mint',H:34,R:28,L:{win:[[7,12],[31,12]],box:1},Rr:{door:18,win:[[19,38,9,9]]},sign:[30,-46,ICON.book]}),17,26);
  B(house({w:3,d:3,ridge:'y',roof:'gold',mat:'pink',H:30,R:30,chim:[24,-54],moss:5,L:{door:28,win:[[8,10],[19,35,9,10]]},Rr:{win:[[8,10],[30,10]],box:1}}),35,15);
  B(house({w:3,d:3,ridge:'x',roof:'plum',H:30,R:32,ivy:16,chim:[20,-56],L:{win:[[8,10],[30,10]],box:1},Rr:{door:10,win:[[28,10],[19,36,9,10]]}}),37,24);
  B(greenhouse(),30,8);B(lighthouse(),37.4,41.4);
  SOL.push([24.4,23.7,26.6,25]);OBJ.push({s:stall('c'),x:26.5,y:25,big:1,foot:[2.1,1.25]});
  O(fountain(),21.5,20,1.75);O(cauldron(),13.1,16.4,.55,{smoke:'#8fe3c8'});O(board(),17.4,16.6,.4);
  for(const[x,y]of[[18,18],[25,18],[18,22.6],[24,23.6],[20,13.5],[20.2,28],[23.4,26.4],[14.6,17.4],[31.2,20.4],[34.5,19.6],[13,13],[32,11],[12.7,22.2],[20.7,34],[22.9,37.8],[34,42.5]]){O(LMP,x,y,.15);LIT.push([x,y,30,62])}
  for(const v of[[20.7,11.6,20,80],[11.6,18.6,18,50],[27.4,18.7,18,50],[17.7,24.5,18,50],[33,15.7,18,46],[37.7,23.3,18,46],[13.1,16.4,12,46],[21.5,20,34,58],[28,8.6,16,46]])LIT.push(v);
  O(crate(),30.2,17.6);O(crate(),24.2,29.4);O(barrel(),30.1,16.6);O(barrel(),23.8,30.2);O(barrel(),24.1,22.9);O(bench(),19.6,15.3,.4);O(bench(),24.8,16.9,.4);O(boat(),24.4,34.5,0,{bob:1});O(boat(),18.6,33.8,0,{bob:1});
  for(let i=0;i<4;i++){O(fence(0),7.9+i*1.05,21.7,0)}SOL.push([6.9,21.5,11.1,21.75]);
  for(let i=0;i<2;i++)O(fence(1),6.7,23+i*1.05,0);
  const TR={green:[1,2,3].map(i=>tree('green',i)),autumn:[4,5].map(i=>tree('autumn',i)),blossom:[6,7].map(i=>tree('blossom',i)),teal:[8].map(i=>tree('teal',i)),pine:[1,2,3].map(pine)},BU=[bush('green',1),bush('teal',2),bush('blossom',3),bush('autumn',4)],RK=[rock(1),rock(2)],FL=[0,1,2,3].map(flowers);
  const free=(x,y,m)=>{for(const[a,b,c,d]of SOL)if(x>a-m&&x<c+m&&y>b-m&&y<d+m)return 0;for(const[a,b]of[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]])if(tt(x+a,y+b)!=='g')return 0;for(const k in NPC)if(Math.hypot(NPC[k].x+.9-x,NPC[k].y+.9-y)<2)return 0;return!(x>5.5&&x<13.5&&y>20&&y<26)&&!(x>12&&x<15&&y>15&&y<18)};
  for(let q=0;q<1500;q++){const x=2+hash(q,1,20)*42,y=2+hash(q,2,20)*44,F=(x<13&&y<16)||(x>34&&y<11),e=land(x,y),z=hash(q,3,20);if(!free(x,y,F?.75:1.1))continue;
    if(z<(F?.6:e<4?.35:.07)){let k=F&&x<13?(z<.33?'pine':z<.5?'green':'teal'):y<13?(z<.2?'pine':'green'):x>30?['autumn','autumn','green'][q%3]:['blossom','green','blossom','autumn'][q%4];const L=TR[k];O(L[q%L.length],x,y,.25,{sway:1})}
    else if(z<.72)O(BU[q%4],x,y,.2);else if(z<.77)O(RK[q%2],x,y,.25);else OBJ.push({s:FL[q%4],x,y})}
  for(const[x,y]of[[18,14],[16.2,17.6],[26.6,21.4]])O(TR.blossom[x&1],x,y,.25);
  for(const[x,y]of[[34,39],[39.2,40.2],[33.4,40]])O(TR.pine[x&1],x,y,.25);
  // slice large buildings into columns so people can walk around them
  for(const o of OBJ)if(o.big){const[w,d]=o.foot||o.s.foot,X=(o.x-o.y)*16;o.cols=[];for(let i=0;i<o.s.w;i+=8){let u=Math.max(-w*16,Math.min(d*16,i+4-o.s.ax));o.cols.push([i,(u<0?2*o.y+(X+u)/16:2*o.x-(X+u)/16)-.55])}}
}
const LMP=lamp();
function blocked(x,y,fly){if(fly){if(x<-2||y<-2||x>MW+2||y>MH+2)return 1}else if(!'gpzskd'.includes(tt(x,y)))return 1;const r=.24;for(const s of SOL){if(fly&&s[4])continue;if(x>s[0]-r&&x<s[2]+r&&y>s[1]-r&&y<s[3]+r)return 1}return 0}
