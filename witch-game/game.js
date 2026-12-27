'use strict';
const $=s=>document.querySelector(s),cv=$('#c'),cx=cv.getContext('2d'),R=Math.random,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IT={mint:['מנטת ירח',4],mush:['פטריית זוהר',5],berry:['אוכמנית ערפל',4],shell:['צדף ורוד',6],fish:['דג כסף',10],flower:['פרח ירח',14],star:['גביש כוכב',20],seed:['זרעי פרח ירח',3],glow:['שיקוי זוהר',22],mist:['שיקוי ערפל',28],dream:['שיקוי חלומות',42],nova:['שיקוי הכוכבים',90]};
const REC={glow:[1,{mint:2,mush:1}],mist:[2,{berry:2,shell:1}],dream:[3,{flower:1,mint:1,berry:1}],nova:[1,{flower:1,star:1,fish:1}]};
const IMG={};for(const k in ICON)IMG[k]=icon(k);const URL_={};for(const k in IMG)URL_[k]=IMG[k].c.toDataURL();const ic=(k,h=30)=>`<img src="${URL_[k]}" height="${h}" width="${h}" alt="">`;
const NPC={alma:{n:'המנהלת אלמה',x:23.2,y:12.4,o:{hat:'plum',hair:'silver',robe:'coral',scarf:'#8fe3e0'},t:['הרוח היום טובה לתעופה.','מי שמקשיב לרונות, הרונות מקשיבים לו.','שיעור אחד ביום. קסם צריך גם לנוח.']},
tamar:{n:'תמר האופה',x:28.9,y:19,o:{nohat:1,hair:'copper',robe:'teal',apron:1,skin:1},t:['לחם חם! זהירות, הוא קצת מרחף.','החתול שוב ישן על שק הקמח.','בלי אור בתנור אני אופה לפי הריח.']},
nahum:{n:'נחום הדייג',x:23.3,y:29.2,o:{hat:'teal',hair:'silver',robe:'ink',beard:1,skin:2},t:['הים שקט, אבל הוא זוכר הכול.','דגי כסף אוהבים סבלנות.','פעם המגדלור האיר עד קצה המפרץ.']},
vered:{n:'ורד מהדוכן',x:27.3,y:24.6,o:{nohat:1,hair:'pink',robe:'moss',skin:1},t:['פרחי ירח נפתחים אחרי השקיה.','הכול טרי, חוץ מהבדיחות שלי.','צדפים? אני קונה כל צדף.']},
uri:{n:'אורי הספרן',x:18.1,y:23.7,o:{hat:'moss',hair:'brown',robe:'gold',skin:3},t:['יש ספר שנפתח רק בלילה. הוא נוחר ביום.','מתכון טוב הוא סיפור קצר עם סוף מבעבע.','כתוב כאן שפטריות זוהרות אוהבות אורנים.']},
yona:{n:'יונה מהמגדלור',x:35.3,y:43,o:{hat:'gold',hair:'blue',robe:'ink',scarf:'#ff9478'},t:['מכאן רואים את כל נמל הירח.','הכוכבים נופלים לאי. אני רק אוספת.','לילה בלי מגדלור הוא לילה ארוך.']}};
const CLR={plum:'#5d4192',coral:'#cf5a5e',teal:'#36868a',ink:'#454270',moss:'#5f8d50',gold:'#d49a45'},HCL=Object.fromEntries(Object.entries(HAIR).map(e=>[e[0],e[1][1]]));
const fresh=()=>({v:1,look:{hat:'plum',hair:'copper',robe:'plum',skin:0},x:12.4,y:18.8,day:1,t:7,q:0,lvl:0,mana:3,coin:10,inv:{},plots:Array(8).fill(0),wet:Array(8).fill(0),fg:[],broom:0,cls:0,hearts:{},req:null,rd:0,lit:0,learned:['glow']});
const KEY='moonharbor1';let S=fresh(),mode='title',fly=0,saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

/* ---------- sound ---------- */
let AC,mute=0;const note=(f,d=.25,v=.08,ty='triangle',w=0)=>{if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+w;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)};
const SC=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784],jing=(...a)=>a.forEach((n,i)=>note(SC[n],.4,.09,'triangle',i*.09));
let beat=0;setInterval(()=>{if(mode==='title'||document.hidden)return;const n=S.t>19?1:0,C=[[0,3,5],[4,5,7],[1,4,6],[3,6,8]][(beat>>3)%4];if(beat%8===0)note(SC[C[0]]/2,2.6,.05,'sine');if(R()<(n?.4:.62))note(SC[C[R()*3|0]]*(R()<.25?2:1),1.3,.028,'sine');beat++},420);

/* ---------- ui ---------- */
const toast=(t,k)=>{const d=document.createElement('div');d.className='box';d.innerHTML=(k?ic(k):'')+`<span>${t}</span>`;$('#toast').append(d);while($('#toast').children.length>3)$('#toast').firstChild.remove();setTimeout(()=>d.remove(),2600)};
let lines=[],after=null;const heads={};const headOf=k=>heads[k]||(heads[k]=(()=>{const s=(k==='me'?ME:NPC[k].s).F[0],c=mk(22,24);c.getContext('2d').drawImage(s.c,0,-1);return c.toDataURL()})());
function say(L,cb){lines=L.slice();after=cb||null;mode='say';next()}
function next(){const l=lines.shift();if(!l){$('#say').hidden=true;mode='play';const a=after;after=null;a&&a();hud();return}const[k,t]=l;$('#say').hidden=false;$('#say img').src=headOf(k);$('#say b').textContent=k==='me'?'הלב שלך':NPC[k].n;$('#say p').textContent=t;note(k==='me'?500:220+k.charCodeAt(0)*2%200,.09,.05,'square')}
function panel(h){mode='panel';$('#pan').hidden=false;const d=$('#pan>div');d.innerHTML=h;d.scrollTop=0;d.querySelector('button')?.focus({preventScroll:true})}
function shut(){$('#pan').hidden=true;mode='play';mini=null;hud();save()}
$('#pan').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const[f,...a]=b.dataset.a.split(':');ACT[f](...a)}});
const has=(o)=>Object.entries(o).every(([k,n])=>(S.inv[k]||0)>=n),give=(k,n=1,q)=>{S.inv[k]=(S.inv[k]||0)+n;if(S.inv[k]<=0)delete S.inv[k];if(n>0&&!q){toast(`${IT[k][0]}${n>1?' ×'+n:''}`,k);jing(4,6)}hud()},take=o=>{for(const k in o)give(k,-o[k])};

/* ---------- story ---------- */
const Q=[
{t:'היום הראשון',d:'לפגוש את המנהלת אלמה ליד האקדמיה',at:()=>NPC.alma},
{t:'כשהאש כבתה',d:'לאסוף 2 מנטות ירח ופטריית זוהר ביער, ולבשל שיקוי זוהר בקדרה ליד הבית',at:()=>has(REC.glow[1])?CAUL:fgNear((S.inv.mint||0)<2?'mint':'mush')},
{t:'משלוח ראשון',d:'להביא שיקוי זוהר לתמר האופה',at:()=>S.inv.glow?NPC.tamar:CAUL},
{t:'סבלנות של דייג',d:'לדבר עם נחום על המזח',at:()=>NPC.nahum},
{t:'דג כסף',d:'לדוג דג כסף בקצה המזח',at:()=>FISH},
{t:'פרח שנפתח בלילה',d:'לשתול זרע בגינה, להשקות, לישון ולקטוף פרח ירח',at:()=>GARD},
{t:'האי של יונה',d:'לעוף מעל הים אל המגדלור ולדבר עם יונה',at:()=>NPC.yona},
{t:'גביש שנפל',d:'למצוא גביש כוכב על האי',at:()=>fgNear('star')},
{t:'שיקוי הכוכבים',d:'לבשל שיקוי הכוכבים: פרח ירח, גביש כוכב ודג כסף',at:()=>CAUL},
{t:'להאיר את הלילה',d:'להביא את השיקוי למגדלור אחרי השעה 19:00',at:()=>LH},
{t:'שגרה קסומה',d:'המגדלור מאיר! אפשר לקחת בקשות מלוח המודעות ולהמשיך ללמוד',at:()=>S.req?NPC[S.req.n]:null}];
const CAUL={x:13.1,y:16.4},FISH={x:21.8,y:37.4},GARD={x:9,y:23},LH={x:35.6,y:41.6},HOME={x:11.4,y:18.5},ACAD={x:20.9,y:11.5},BOARD={x:17.4,y:16.6};
const fgNear=k=>{let b=null,m=1e9;for(const f of S.fg)if(f.k===k){const d=Math.hypot(f.x-S.x,f.y-S.y);if(d<m)m=d,b=f}return b};
const adv=()=>{S.q++;jing(3,5,7,8);toast('משימה חדשה: '+Q[S.q].t);hud();save();checkQ()};
function checkQ(){if(S.q===4&&S.inv.fish)adv();if(S.q===5&&S.inv.flower)adv();if(S.q===7&&S.inv.star)adv();if(S.q===8&&S.inv.nova)adv()}
function talk(k){const n=NPC[k],r=S.req;
  if(k==='alma'&&S.q===0)return say([['alma','ברוכים הבאים לנמל הירח! האקדמיה חיכתה לך.'],['alma','לפני חודש כבה המגדלור, ומאז הלילות כאן חשוכים מדי. נצטרך עזרה.'],['alma','אבל קודם, שיעור ראשון: רונות. להקשיב, לזכור ולחזור.']],()=>klass(()=>say([['alma','יפה מאוד! מגיע לך מטאטא משלך. הוא עף גם מעל הים.'],['alma','לתמר האופה כבה התנור. שיקוי זוהר יעזור לה. הקדרה מחכה ליד הבית שלך.']],()=>{S.broom=1;adv();toast('קיבלת מטאטא! מקש F או כפתור "מטאטא"','broom')})));
  if(k==='tamar'&&S.q===2&&S.inv.glow)return say([['tamar','זה... זוהר! התנור שוב נושם!'],['tamar','הנה כמה מטבעות. נחום שאל עליך, הוא על המזח.']],()=>{give('glow',-1);S.coin+=25;heart(k);adv()});
  if(k==='nahum'&&S.q===3)return say([['nahum','גם הסבתא שלי בישלה שיקויים. למגדלור היא שמה דג כסף אחד.'],['nahum','אפשר לדוג בקצה המזח. להחזיק כדי להרים, לשחרר כדי לרדת.']],adv);
  if(k==='vered'&&S.q===5&&!S.inv.seed&&!S.plots.some(Boolean)&&!S.gift)return say([['vered','פרח ירח? הנה שני זרעים במתנה.']],()=>{S.gift=1;give('seed',2)});
  if(k==='yona'&&S.q===6)return say([['yona','מישהו הגיע! חודש לא היה כאן אף אחד.'],['yona','המגדלור צריך שיקוי כוכבים: פרח ירח, דג כסף וגביש שנפל מהשמיים.'],['yona','גבישים נופלים כאן כל לילה. אחד מהם בטח עוד על האי.']],adv);
  if(k==='yona'&&S.q===9)return light();
  if(r&&r.n===k&&(S.inv[r.k]||0)>=r.c)return say([[k,`${IT[r.k][0]}! בדיוק מה שהיה חסר לי. תודה!`]],()=>{give(r.k,-r.c);S.coin+=r.p;heart(k);S.req=null;toast(`+${r.p} מטבעות`,'coin');hud();save()});
  if(k==='vered')return shop();
  const h=S.hearts[k]||0;say([[k,h>=3&&R()<.4?'טוב לראות אותך. נמל הירח מרגיש כמו בית מאז שהגעת.':n.t[R()*n.t.length|0]]])}
const heart=k=>{S.hearts[k]=(S.hearts[k]||0)+1;puff(NPC[k].x,NPC[k].y,'#ef6f7c',14,26);toast('החברות עם '+NPC[k].n+' מתחזקת','heart')};
const light=()=>S.t<19?say([['yona','השיקוי מוכן? נפלא! נחכה לחושך, אחרי 19:00, ואז נדליק.']]):finale();
function finale(){say([['yona','עכשיו. לשפוך לאט, ולחשוב על מישהו שמחכה בבית.']],()=>{give('nova',-1);S.lit=1;S.q=10;fire=14;jing(0,2,3,5,7,8);save();setTimeout(()=>say([['alma','כל העיר רואה את האור! המגדלור חזר, ואיתו נמל הירח.'],['alma','השנה הראשונה עברה בהצלחה. ועכשיו? כל בוקר מחכות בקשות חדשות על הלוח.']]),6500)})}

/* ---------- panels ---------- */
let mini=null;
const cost=o=>Object.entries(o).map(([k,n])=>`${IT[k][0]} ${S.inv[k]||0}/${n}`).join(' · ');
function brewP(){panel(`<h2>הקדרה</h2><p>בוחרים מתכון, ואז עוצרים את המבחש שלוש פעמים בתוך האזור הירוק.</p>${Object.entries(REC).filter(([k,r])=>k==='nova'?S.q>=8:S.lvl>=r[0]).map(([k,r])=>`<div class="row">${ic(k,40)}<span>${IT[k][0]}<small>${cost(r[1])}</small></span><button data-a="brew:${k}" ${has(r[1])?'':'disabled'}>לבשל</button></div>`).join('')||'<p>עוד אין מתכונים. שיעור באקדמיה ילמד את הראשון.</p>'}<div class="ft"><button class="s" data-a="shut">סגירה</button></div>`)}
function shop(){panel(`<h2>הדוכן של ורד</h2><p class="n">${S.coin} מטבעות</p><div class="row">${ic('seed',40)}<span>${IT.seed[0]}<small>מחיר: 5</small></span><button data-a="buy" ${S.coin<5?'disabled':''}>לקנות</button></div>${Object.keys(S.inv).filter(k=>k!=='seed'&&k!=='nova').map(k=>`<div class="row">${ic(k,40)}<span>${IT[k][0]} ×${S.inv[k]}<small>${IT[k][1]} מטבעות ליחידה</small></span><button class="s" data-a="sell:${k}">למכור</button></div>`).join('')}<div class="ft"><button class="s" data-a="shut">סגירה</button></div>`)}
function boardP(){if(!S.req&&S.rd!==S.day){const ks=['mint','berry','shell','mush','fish'];for(const k of['glow','mist','dream'])if(S.lvl>=REC[k][0])ks.push(k,k);const k=ks[R()*ks.length|0],c=IT[k][1]>8?1:2,P=['tamar','nahum','uri','alma'].concat(S.q>6?'yona':[]);S.offer={k,c,n:P[R()*P.length|0],p:Math.round(IT[k][1]*c*1.8)+5};S.rd=S.day}
  const o=S.req||S.offer;panel(`<h2>לוח המודעות</h2>${S.q<2?'<p>הלוח ריק בינתיים. כדאי לעזור קודם למנהלת אלמה.</p>':o?`<div class="row">${ic(o.k,48)}<span>${NPC[o.n].n}<small>צריך ${IT[o.k][0]} ×${o.c} · תשלום ${o.p} מטבעות</small></span>${S.req?'<b>בתהליך</b>':'<button data-a="acc">לקחת</button>'}</div>`:'<p>אין בקשות חדשות היום. מחר בבוקר יהיו.</p>'}<div class="ft"><button class="s" data-a="shut">סגירה</button></div>`)}
function journal(){panel(`<h2>יומן</h2><p>${Q[S.q].t}: ${Q[S.q].d}</p>${S.req?`<p>בקשה: ${IT[S.req.k][0]} ×${S.req.c} אל ${NPC[S.req.n].n}</p>`:''}${Object.entries(NPC).map(([k,n])=>`<div class="row"><img src="${headOf(k)}" height="46" alt=""><span>${n.n}</span>${Array.from({length:Math.min(5,S.hearts[k]||0)},()=>ic('heart',24)).join('')||'<small>עוד לא חברים</small>'}</div>`).join('')}
 <div class="row"><span>תנועה: חצים או WASD<small>פעולה: E או רווח · מטאטא: F · פריחה: X (מרמה 2) · יומן: J</small></span></div><p style="margin-top:12px">ההתקדמות נשמרת בדפדפן הזה.</p><div class="ft"><button data-a="shut">חזרה למשחק</button><button class="s" data-a="reset">משחק חדש</button></div>`)}
let rst=0;
const ACT={shut,buy(){S.coin-=5;give('seed');shop()},sell(k){S.coin+=IT[k][1];note(880,.2);give(k,-1);shop()},acc(){S.req=S.offer;S.offer=null;boardP();hud()},
 reset(){if(!rst){rst=1;const b=$('[data-a=reset]');b.textContent='בטוח? הכול יימחק';setTimeout(()=>{rst=0;if(b.isConnected)b.textContent='משחק חדש'},3000);return}rst=0;const l=S.look;S=fresh();S.look=l;fly=0;shut();newDay(1);intro()},
 brew(k){take(REC[k][1]);mini={g:'brew',k,hit:0,n:0,p:0,z:.5,w:.2,s:.75};panel(`<h2>${IT[k][0]}</h2><p id="bt">לעצור בתוך הירוק. נשארו 3.</p><div id="bar" dir="ltr"><i></i><u></u></div><button data-a="stir" style="width:100%">לערבב!</button>`);zone()},
 stir(){const m=mini;if(!m||m.g!=='brew'||m.n>2)return;const ok=Math.abs(m.p-m.z)<m.w/2+.012;m.n++;m.hit+=ok;note(ok?SC[3+m.n]:140,.35,.1,ok?'triangle':'sawtooth');$('#bt').textContent=(ok?'בול! ':'התפספס. ')+(m.n<3?`נשארו ${3-m.n}.`:'');m.s*=1.2;if(m.n<3)zone();else setTimeout(()=>{if(mini!==m)return;shut();puff(CAUL.x,CAUL.y,'#8fe3c8',30,30);if(m.hit){give(m.k,m.hit===3&&m.k!=='nova'?2:1);if(m.hit===3)toast(m.k==='nova'?'בישול מושלם!':'בישול מושלם! מנה כפולה');if(S.q===1&&m.k==='glow')adv();checkQ()}else{toast('השיקוי התאדה, אבל המצרכים ניצלו');for(const k in REC[m.k][1])give(k,REC[m.k][1][k],1)}save()},550)},
 pad(i){const m=mini;if(!m||m.g!=='rune'||m.show)return;flash(+i);if(m.seq[m.i]!==+i){note(130,.5,.1,'sawtooth');$('#rt').textContent='כמעט! מקשיבים שוב.';m.show=1;return setTimeout(play,900)}if(++m.i===m.seq.length){m.show=1;if(++m.r===3){jing(3,5,7,8);setTimeout(()=>{if(mini!==m)return;shut();S.lvl=Math.min(5,S.lvl+1);S.cls=S.day;S.mana=mx();puff(S.x,S.y,'#ffd76b',30,30);toast(`רמת קסם ${S.lvl}`,'moon');const U={2:'כישוף חדש: פריחה! מתכון חדש: שיקוי ערפל',3:'המטאטא מהיר יותר! מתכון חדש: שיקוי חלומות'}[S.lvl];U&&toast(U,'book');hud();m.cb&&m.cb()},700)}else{m.seq.push(R()*4|0);$('#rt').textContent='יפה! עכשיו רצף ארוך יותר.';setTimeout(play,900)}}}};
const mx=()=>3+S.lvl,zone=()=>{const m=mini;m.w=.24-m.n*.045;m.z=.15+R()*.7;const i=$('#bar i');i.style.left=(m.z-m.w/2)*100+'%';i.style.width=m.w*100+'%'};
const RU=['moon','star','flower','mush'];
const flash=i=>{const b=$('#pads').children[i];if(!b)return;b.classList.add('lit');note([330,392,494,587][i],.45,.12);setTimeout(()=>b.classList.remove('lit'),300)};
function play(){const m=mini;if(!m||m.g!=='rune')return;m.i=0;m.show=1;m.seq.forEach((s,i)=>setTimeout(()=>mini===m&&flash(s),500+i*520));setTimeout(()=>{if(mini===m){m.show=0;$('#rt').textContent='תורך! לחזור על הרצף.'}},600+m.seq.length*520)}
function klass(cb){const n=3+Math.min(3,S.lvl);panel(`<h2>שיעור רונות</h2><p id="rt">להקשיב ולזכור את הרצף.</p><div id="pads" dir="ltr">${RU.map((k,i)=>`<button data-a="pad:${i}" aria-label="רונה ${i+1}">${ic(k,60)}</button>`).join('')}</div><div class="ft"><button class="s" data-a="shut">לצאת מהשיעור</button></div>`);mini={g:'rune',seq:Array.from({length:n},()=>R()*4|0),i:0,r:0,cb};play()}
function fishing(){panel(`<h2>דיג</h2><p>להחזיק את הכפתור (או רווח) כדי להרים. להשאיר את הדג בתוך האזור הבהיר.</p><div id="tank" dir="ltr"><div id="tk"><i></i>${ic('fish',44)}</div><div id="pr"><i></i></div></div><div class="ft"><button id="hold" style="flex:1">להחזיק</button><button class="s" data-a="shut">לוותר</button></div>`);mini={g:'fish',y:90,v:0,f:90,ft:90,w:0,p:.35};const h=$('#hold');h.onpointerdown=()=>hold=1}
let hold=0;addEventListener('pointerup',()=>hold=0);addEventListener('pointercancel',()=>hold=0);
function miniTick(dt){const m=mini;if(!m)return;if(m.g==='brew'&&m.n<3){m.a=(m.a||0)+dt*m.s;m.p=1-Math.abs(m.a%2-1);$('#bar u').style.left=`calc(${m.p*100}% - 3px)`}
 if(m.g==='fish'){m.v+=(hold?330:-300)*dt;m.y+=m.v*dt;if(m.y<0){m.y=0;m.v=0}if(m.y>188){m.y=188;m.v=0}m.w-=dt;if(m.w<0){m.w=.7+R()*1.1;m.ft=R()*204}m.f+=(m.ft-m.f)*dt*1.7;const ok=m.f+22>m.y&&m.f+22<m.y+62;m.p+=dt*(ok?.27:-.15);$('#tk i').style.bottom=m.y+'px';$('#tk img').style.bottom=m.f+'px';$('#pr i').style.height=Math.max(0,m.p)*100+'%';
  if(m.p>=1){shut();give('fish');checkQ()}else if(m.p<=0){shut();toast('הדג ברח. עוד ניסיון?')}}}

/* ---------- interactions ---------- */
const near=(o,r)=>Math.hypot(o.x-S.x,o.y-S.y)<r;
const PLOT=i=>({x:7.5+i%4,y:22.5+(i>>2)});
function target(){const L=[];const add=(o,r,l,f)=>{const d=Math.hypot(o.x-S.x,o.y-S.y);if(d<r)L.push([o===CAT?d+9:o.n?d-.9:d,l,f,o])};
 for(const f of S.fg)add(f,1.1,'לקטוף '+IT[f.k][0],()=>{S.fg.splice(S.fg.indexOf(f),1);puff(f.x,f.y,'#ffd76b',10,6);give(f.k);checkQ();save()});
 if(fly){L.sort((a,b)=>a[0]-b[0]);return L[0]}
 for(const k in NPC)add(NPC[k],1.6,'לדבר עם '+NPC[k].n,()=>talk(k));
 add(CAUL,1.7,'לבשל',brewP);add(BOARD,1.6,'לוח מודעות',boardP);add(HOME,1.2,'לישון עד הבוקר',sleep);add(FISH,1.6,'לדוג',fishing);
 add(CAT,1.1,'ללטף את פחמי',()=>{puff(CAT.x,CAT.y,'#ef6f7c',8,12);note(90,.5,.12,'sawtooth');toast('פחמי מגרגר','heart')});
 if(S.q)add(ACAD,1.7,S.cls===S.day?'השיעור הבא מחר':S.lvl>=5?'לתרגל רונות':'להיכנס לשיעור',()=>S.cls===S.day?toast('שיעור אחד ביום. מחר יש עוד.'):klass());
 if(S.q===9)add(LH,1.9,'להדליק את המגדלור',light);
 for(let i=0;i<8;i++){const p=PLOT(i),s=S.plots[i];add(p,.95,!s?(S.inv.seed?'לשתול':'צריך זרעים (אצל ורד)'):s>=3?'לקטוף פרח ירח':S.wet[i]?'הצמח ישן, מחר יגדל':'להשקות',()=>{if(!s){if(!S.inv.seed)return toast('ורד מהדוכן מוכרת זרעים','seed');give('seed',-1);S.plots[i]=1;note(200,.15);puff(p.x,p.y,'#a06a45',8,2)}else if(s>=3){S.plots[i]=0;S.wet[i]=0;give('flower');if(R()<.6)give('seed');checkQ()}else if(!S.wet[i]){S.wet[i]=1;puff(p.x,p.y,'#8fe3e0',14,10);note(700,.12,.05,'sine')}save()})}
 L.sort((a,b)=>a[0]-b[0]);return L[0]}
function sleep(){fade=1;mode='sleep';setTimeout(()=>{newDay(S.day+1);S.x=12.1;S.y=18.7;mode='play';toast(`בוקר טוב! יום ${S.day}`);jing(0,2,4);hud();save()},900)}
function newDay(d){S.day=d;S.t=7;S.mana=mx();const rain=d%4===3;S.plots=S.plots.map((p,i)=>p&&(S.wet[i])?Math.min(3,p+2):p);S.wet=S.plots.map(p=>rain&&p?1:0);S.fg=[];
 const put=(k,n,a,b,c,e,g)=>{for(let t=0,i=0;i<n&&t<900;t++){const x=a+R()*(c-a),y=b+R()*(e-b);if(g.includes(tt(x,y))&&!blocked(x,y,0)&&!blocked(x+.5,y+.5,0)&&!S.fg.some(f=>Math.hypot(f.x-x,f.y-y)<1.2)){S.fg.push({k,x,y});i++}}};
 put('mint',6,4,4,15,16,'g');put('mint',2,24,26,32,28,'g');put('mush',5,4,4,14,14,'g');put('berry',6,29,19,42,28,'g');put('shell',6,6,27,40,31,'s');put('star',2,32,37,40,45,'gs')}
function bloom(){if(S.lvl<2||mode!=='play')return;if(!S.mana)return toast('נגמר הקסם. שינה תחזיר אותו','moon');S.mana--;jing(4,5,7,8);for(let i=0;i<60;i++)puff(S.x+(R()-.5)*5,S.y+(R()-.5)*5,['#ffb7c5','#a9d977','#ffd76b'][i%3],1,8);let n=0;S.plots=S.plots.map((p,i)=>{const q=PLOT(i);if(p&&p<3&&near(q,4)){n++;return 3}return p});if(!n&&'g'===tt(S.x,S.y)){const k=['mint','mush','berry'][R()*3|0];for(let i=0;i<9;i++){const x=S.x+(R()-.5)*3,y=S.y+(R()-.5)*3;if(!blocked(x,y,0)&&S.fg.length<40){S.fg.push({k,x,y});if(++n>1)break}}}hud()}
function toggleFly(){if(!S.broom||mode!=='play')return;if(fly&&blocked(S.x,S.y,0))return toast('אי אפשר לנחות כאן');fly=fly?0:1;note(fly?500:300,.3,.07,'sine');puff(S.x,S.y,'#fff3dc',12,4);hud()}

/* ---------- hud & input ---------- */
let hk='';function hud(){if(mode==='title')return;const h=S.t|0,m=((S.t%1)*6|0)*10,n=Q[S.q],k=JSON.stringify([S.coin,S.mana,S.lvl,S.inv,S.q,S.day,h,m,S.req,S.broom,fly]);if(k===hk)return;hk=k;
 $('#stat').innerHTML=`<div>יום ${S.day} · <span dir="ltr">${String(h).padStart(2,0)}:${String(m).padStart(2,0)}</span></div><div>${ic('coin',22)}${S.coin}</div><div title="קסם">${ic('moon',22)}${Array.from({length:mx()},(_,i)=>`<i class="${i<S.mana?'on':''}"></i>`).join('')}</div>`;
 $('#task').innerHTML=`<b>${n.t}</b><span>${n.d}</span>`+(S.req?`<span>בקשה: ${IT[S.req.k][0]} ×${S.req.c} אל ${NPC[S.req.n].n}</span>`:'');
 const I=Object.keys(S.inv);$('#inv').hidden=!I.length;$('#inv').innerHTML=I.map(k=>`<div title="${IT[k][0]}">${ic(k,32)}<em>${S.inv[k]}</em></div>`).join('');
 $('#bf').hidden=!S.broom;$('#bf').firstChild.data=fly?'לנחות':'מטאטא';$('#bx').hidden=S.lvl<2}
const K={};const dirK={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(mode==='title')return;const c=e.code;if(dirK[c]||c==='Space')e.preventDefault();
 if(mode==='panel'){if(mini?.g==='fish'&&c==='Space')hold=1;else if(!e.repeat&&mini?.g==='brew'&&c==='Space')ACT.stir();else if(!e.repeat&&mini?.g==='rune'&&/Digit[1-4]/.test(c))ACT.pad(c[5]-1);else if(c==='Escape'&&(!mini||mini.g==='fish'))shut();else if(!mini&&c==='Space')document.activeElement?.click?.();return}
 K[dirK[c]||c]=1;if(e.repeat)return;if(c==='Space'||c==='KeyE'||c==='Enter'){if(mode==='say')next();else act();e.preventDefault()}if(c==='KeyF')toggleFly();if(c==='KeyX')bloom();if(c==='KeyJ'&&mode==='play')journal()});
addEventListener('keyup',e=>{delete K[dirK[e.code]||e.code];if(e.code==='Space')hold=0});addEventListener('blur',()=>{for(const k in K)delete K[k];hold=0;joy=[0,0]});
let tg=null,tl='';const act=()=>{if(mode==='play'&&tg)tg[2]()};
$('#ba').onclick=act;$('#bf').onclick=toggleFly;$('#bx').onclick=bloom;$('#say').onclick=next;$('#bj').onclick=()=>mode==='play'&&journal();$('#bs').onclick=()=>{mute^=1;$('#bs').textContent=mute?'מושתק':'צליל'};
for(const b of document.querySelectorAll('#game button'))b.addEventListener('click',()=>b.blur());
let joy=[0,0];const J=$('#joy'),jm=e=>{const r=J.getBoundingClientRect(),x=e.clientX-r.x-60,y=e.clientY-r.y-60,d=Math.hypot(x,y)||1,m=Math.min(d,44);joy=d<8?[0,0]:[x/d*m/44,y/d*m/44];J.firstChild.style.transform=`translate(${x/d*m}px,${y/d*m}px)`};
J.onpointerdown=e=>{J.setPointerCapture(e.pointerId);jm(e)};J.onpointermove=e=>J.hasPointerCapture(e.pointerId)&&jm(e);J.onpointerup=J.onpointercancel=()=>{joy=[0,0];J.firstChild.style.transform=''};

/* ---------- simulation ---------- */
const PT=[];const puff=(x,y,c,n,z=8)=>{for(let i=0;i<n;i++)PT.push({x:x+(R()-.5)*.9,y:y+(R()-.5)*.9,z:z+R()*12,vz:10+R()*22,g:14,vx:(R()-.5)*1.4,vy:(R()-.5)*1.4,l:.6+R()*.7,c})};
let ME,CATS,CAT={x:14,y:19,d:0,m:0},face=[0,0],step=0,alt=0,fade=0,fire=0,T=0,cam=[21,17],ground,G2,W,H,Z,E,ex;
function sim(dt){T+=dt;miniTick(dt);alt+=((fly?15:0)-alt)*Math.min(1,dt*7);fade=Math.max(0,fade-dt*(mode==='sleep'?0:.9));
 if(fire>0){fire-=dt;if(R()<dt*2.2){const a=33+R()*7,b=38+R()*7,c=['#ffd76b','#ff9478','#8fe3e0','#ffb7c5','#c9baf7'][R()*5|0],z=130+R()*50;for(let i=0;i<46;i++){const q=R()*6.28,s=R()*3.4;PT.push({x:a,y:b,z,vz:(R()-.4)*46,g:22,vx:Math.cos(q)*s,vy:Math.sin(q)*s,l:1+R(),c,e:1})}note(80+R()*60,.5,.08,'sine')}}
 for(let i=PT.length;i--;){const p=PT[i];p.l-=dt;if(p.l<0){PT.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt}
 if(mode==='play'){S.t=Math.min(23.98,S.t+dt/22);
  let a=(K.r?1:0)-(K.l?1:0)+joy[0],b=(K.d?1:0)-(K.u?1:0)+joy[1];const d=Math.hypot(a,b);if(d>.1){const n=Math.min(1,d)/d,sp=(fly?(S.lvl>2?150:118):66)*n*dt;a*=sp;b*=sp*.72;const vx=(a/16+b/8)/2,vy=(b/8-a/16)/2;
   if(!blocked(S.x+vx,S.y+vy,fly)){S.x+=vx;S.y+=vy}else if(!blocked(S.x+vx,S.y,fly))S.x+=vx;else if(!blocked(S.x,S.y+vy,fly))S.y+=vy;
   if(Math.abs(a)>.01*sp)face[0]=a<0?1:0;if(Math.abs(b)>.05*sp)face[1]=b<0?1:0;step+=dt*8;if(fly&&R()<dt*30)PT.push({x:S.x-vx*4,y:S.y-vy*4,z:alt+4,vz:0,g:8,vx:0,vy:0,l:.7,c:['#ffd76b','#fff3dc','#ffb7c5'][R()*3|0],e:1})}else step=0;
  const cd=Math.hypot(S.x-CAT.x,S.y-CAT.y);CAT.m=0;if(!fly&&cd>1.7&&cd<9){const u=(S.x-CAT.x)/cd*dt*2.6,v=(S.y-CAT.y)/cd*dt*2.6;if(!blocked(CAT.x+u,CAT.y+v,0)){CAT.x+=u;CAT.y+=v;CAT.m=1;if(u-v)CAT.d=u-v<0?1:0}else if(!blocked(CAT.x+u,CAT.y,0))CAT.x+=u;else if(!blocked(CAT.x,CAT.y+v,0))CAT.y+=v}else if(!fly&&cd>12){CAT.x=S.x;CAT.y=S.y}
  tg=target();hud()}else if(mode!=='title')tg=null;
 const l=tg&&mode==='play'?tg[1]:'';if(l!==tl){tl=l;$('#ba').hidden=!l;$('#ba').innerHTML=l+'<span class="k">E</span>'}
 const f=mode==='title'?[21.5+Math.sin(T*.12)*3,16.5+Math.cos(T*.1)*2]:[S.x,S.y];const k=mode==='title'?1:Math.min(1,dt*6);cam[0]+=(f[0]-cam[0])*k;cam[1]+=(f[1]-cam[1])*k}

/* ---------- rendering ---------- */
const AMB=[[0,'#4a4a92'],[5,'#5d5599'],[7,'#ffe6cc'],[9.5,'#ffffff'],[16,'#ffffff'],[18,'#ffcfa0'],[19.3,'#d98fa6'],[20.6,'#7a6cba'],[22,'#54529c'],[24,'#4a4a92']];
const amb=t=>{let i=0;while(AMB[i+1][0]<t)i++;const[a,c]=AMB[i],[b,d]=AMB[i+1],f=(t-a)/(b-a),p=rgb(c),q=rgb(d);return p.map((v,j)=>Math.round(v+(q[j]-v)*f))};
const glowC=mk(128,128);{const x=glowC.getContext('2d'),im=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const d=Math.hypot(i-63.5,j-63.5)/64,l=Math.max(0,1-d),q=Math.floor((l*l*1.2+((i+j)&1)*.04)*7)/7,k=(j*128+i)*4;im.data.set([255,190,110,Math.min(1,q)*225],k)}x.putImageData(im,0,0)}
function resize(){const w=innerWidth,h=innerHeight;Z=Math.max(2,Math.min(5,Math.round(Math.min(w/300,h/230))));W=Math.ceil(w/Z);H=Math.ceil(h/Z);cv.width=W;cv.height=H;E=mk(W,H);ex=E.getContext('2d');cx.imageSmoothingEnabled=ex.imageSmoothingEnabled=false}
addEventListener('resize',resize);
const shadow=mk(20,10);{const x=shadow.getContext('2d');x.fillStyle='#1b123655';for(let j=0;j<10;j++){const w=Math.round(Math.sqrt(1-((j-4.5)/5)**2)*8);x.fillRect(10-w,j,w*2,1)}}
function draw(){const time=mode==='title'?18.7:S.t,A=amb(time),night=A[0]+A[1]+A[2]<735,CX=Math.round((cam[0]-cam[1])*16-W/2),CY=Math.round((cam[0]+cam[1])*8-H/2-8);
 const sx=(x,y)=>Math.round((x-y)*16)-CX,sy=(x,y)=>Math.round((x+y)*8)-CY,vis=(X,Y,s)=>X-s.ax<W&&X-s.ax+s.w>0&&Y-s.ay<H&&Y-s.ay+s.h>0;
 cx.fillStyle='#245a7e';cx.fillRect(0,0,W,H);cx.drawImage(ground,-OX-CX,-CY);
 // water glints & foam
 const t2=calm?0:T;for(let j=-1;j<H/7;j++)for(let i=-1;i<W/22;i++){const a=i+Math.floor(CX/22),b=j+Math.floor(CY/7),h=hash(a,b,77),ph=(t2*.35+h*9)%3;if(ph>1.1)continue;const X=a*22+(h*16|0),Y=b*7,x=(X/16+Y/8)/2,y=(Y/8-X/16)/2;if(x<0||y<0||x>MW||y>MH?1:tt(x,y)==='w'&&tt(x+.4,y+.2)==='w'){const w=Math.round(Math.sin(ph/1.1*3.14)*6);cx.fillStyle=h>.6?'#bdeceb':'#6fc3cc';cx.fillRect(X-CX-w,Y-CY,w*2,1)}}
 if(night){ex.globalCompositeOperation='source-over';ex.fillStyle='#000';ex.fillRect(0,0,W,H)}
 const L=[];for(const o of OBJ){const X=sx(o.x,o.y),Y=sy(o.x,o.y);if(!vis(X,Y,o.s))continue;if(o.cols)for(const[i,k]of o.cols)L.push([k,o.s,X,Y,i]);else L.push([o.x+o.y,o.s,X,Y+(o.bob&&!calm?Math.round(Math.sin(T*1.6+o.x)):0)])}
 const sh=(x,y,m=1)=>{const X=sx(x,y),Y=sy(x,y);cx.drawImage(shadow,X-10*m,Y-5*m,20*m,10*m)};
 for(const f of S.fg){sh(f.x,f.y,.6);L.push([f.x+f.y,IMG[f.k],sx(f.x,f.y)-5,sy(f.x,f.y)-10-(calm?0:Math.round(Math.sin(T*2.5+f.x*3)+.5))])}
 S.plots.forEach((p,i)=>{const q=PLOT(i),X=sx(q.x,q.y),Y=sy(q.x,q.y);if(S.wet[i]){cx.fillStyle='#2f1c2e66';for(let j=-6;j<7;j++)cx.fillRect(X-(13-Math.abs(j)*2),Y+j,(13-Math.abs(j)*2)*2,1)}if(p)L.push([q.x+q.y,PLT[p],X,Y])});
 for(const k in NPC){const n=NPC[k];sh(n.x,n.y);const lf=mode==='title'?0:(S.x-S.y)<(n.x-n.y);L.push([n.x+n.y,n.s[lf?'Fm':'F'][calm?0:(T*1.5+n.x)%4<.3?1:0],sx(n.x,n.y),sy(n.x,n.y)])}
 if(mode!=='title'){sh(CAT.x,CAT.y,.7);L.push([CAT.x+CAT.y,CATS[CAT.m?2+CAT.d:CAT.d],sx(CAT.x,CAT.y),sy(CAT.x,CAT.y)-(CAT.m&&T*8%2<1?1:0)])}
 let me;if(mode!=='title'){sh(S.x,S.y,fly?.8:1);const X=sx(S.x,S.y),Y=sy(S.x,S.y)-Math.round(alt+(fly&&!calm?Math.sin(T*4)*1.5:0)),st=(face[1]?'B':'F')+(face[0]?'m':''),fr=fly?0:step?(step|0)%4:0;me=[ME[st][fr],X,Y];if(alt>2){L.push([S.x+S.y+(fly?.55:0),BRM[(face[0]?1:0)+(face[1]?2:0)],X,Y-2])}L.push([S.x+S.y+(fly?.6:0),me[0],X,Y])}
 L.sort((a,b)=>a[0]-b[0]);
 for(const[,s,X,Y,i]of L){const x=X-s.ax,y=Y-s.ay;if(i!=null){cx.drawImage(s.c,i,0,8,s.h,x+i,y,8,s.h);night&&ex.drawImage(s.e,i,0,8,s.h,x+i,y,8,s.h)}else{cx.drawImage(s.c,x,y);night&&ex.drawImage(s.e,x,y)}}
 if(me){cx.globalAlpha=.32;cx.drawImage(me[0].c,me[1]-me[0].ax,me[2]-me[0].ay);cx.globalAlpha=1}
 // chimney smoke
 if(!calm)for(const o of OBJ){const q=o.s.smoke||(o.smoke&&[0,-20]);if(!q)continue;const X=sx(o.x,o.y)+q[0],Y=sy(o.x,o.y)+q[1];if(X<-30||X>W+30||Y<-10||Y>H+60)continue;for(let i=0;i<5;i++){const a=(T*.35+i/5)%1,r=Math.round(1+a*4);cx.globalAlpha=(1-a)*.55;cx.fillStyle=o.smoke||'#f4e8ee';const u=X+Math.round(Math.sin(a*5+i)*3+a*9),v=Y-Math.round(a*34);cx.fillRect(u-r,v-r+1,r*2,r*2-2);cx.fillRect(u-r+1,v-r,r*2-2,r*2)}cx.globalAlpha=1}
 const lit=S.lit&&time>18.5&&mode!=='title';
 if(night){ex.globalCompositeOperation='lighter';const f=Math.min(1,(735-A[0]-A[1]-A[2])/260);for(const[x,y,z,r]of LIT){const X=sx(x,y),Y=sy(x,y)-z;if(X<-r||X>W+r||Y<-r||Y>H+r)continue;ex.globalAlpha=f*(calm?.8:.76+Math.sin(T*3+x*5)*.05);ex.drawImage(glowC,X-r,Y-r*.8,r*2,r*1.6)}if(me){ex.globalAlpha=f*.45;ex.drawImage(glowC,me[1]-44,me[2]-48,88,72)}ex.globalAlpha=1;ex.fillStyle=`rgb(${A})`;ex.fillRect(0,0,W,H);
  cx.globalCompositeOperation='multiply';cx.drawImage(E,0,0);cx.globalCompositeOperation='source-over'}
 if(lit){const X=sx(35.9,39.9),Y=sy(35.9,39.9)-90,a=calm?.6:T*.5;cx.globalCompositeOperation='lighter';for(const b of[a,a+Math.PI]){const g=cx.createRadialGradient(X,Y,4,X,Y,420);g.addColorStop(0,'#ffe9a899');g.addColorStop(1,'#ffe9a800');cx.fillStyle=g;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X+Math.cos(b-.13)*430,Y+Math.sin(b-.13)*215);cx.lineTo(X+Math.cos(b+.13)*430,Y+Math.sin(b+.13)*215);cx.fill()}cx.drawImage(glowC,X-50,Y-50,100,100);cx.globalCompositeOperation='source-over'}
 for(const p of PT){cx.fillStyle=p.c;const z=p.l>.4?2:1;cx.fillRect(sx(p.x,p.y),sy(p.x,p.y)-Math.round(p.z),z,z)}
 // drifting petals / fireflies / rain
 if(!calm){const nt=time>19.5||time<5.5;for(let i=0;i<34;i++){const h=hash(i,3),g=hash(i,4);let X,Y;if(nt){X=h*W*1.4-CX*.9+Math.sin(T*.7+i)*14;Y=g*H*1.4-CY*.9+Math.cos(T*.9+i*2)*9}else{X=h*W*1.4-CX+T*(9+g*9);Y=g*H*1.4-CY+T*(6+h*6)+Math.sin(T+i)*4}X=((X%W)+W)%W;Y=((Y%H)+H)%H;if(nt?Math.sin(T*2+i*1.7)>.1:i<16){cx.fillStyle=nt?'#f4ff9d':'#ffc4cf';cx.fillRect(X|0,Y|0,nt?1:2,1);if(nt){cx.fillStyle='#e8ff7a44';cx.fillRect((X|0)-1,(Y|0)-1,3,3)}}}
  if(mode!=='title'&&S.day%4===3&&S.t<17){cx.fillStyle='#cfe6f466';for(let i=0;i<W*H/900;i++){const X=((hash(i,1)*W-T*70-CX)%W+W)%W,Y=((hash(i,2)*H+T*330-CY)%H+H)%H;cx.fillRect(X|0,Y|0,1,5)}cx.fillStyle='#4a5a8a22';cx.fillRect(0,0,W,H)}}
 // objective marker
 const q=mode==='play'&&Q[S.q].at();if(q){const X=sx(q.x,q.y),Y=sy(q.x,q.y)-(q.s?38:26)-(calm?0:Math.round(Math.abs(Math.sin(T*4))*3)),m=22;const ax=Math.max(m,Math.min(W-m,X)),ay=Math.max(m+26,Math.min(H-m-22,Y));if(ax===X&&ay===Y){[[7,'#2a1838'],[5,'#ffd76b']].forEach(([w,c],k)=>{cx.fillStyle=c;for(let j=0;j<w;j++)cx.fillRect(X-w+j+(k?1:1),Y-w+j+k,(w-j)*2-1,1)})}else{const an=Math.atan2(Y-H/2,X-W/2);for(const[c,r]of[['#2a1838',9],['#ffd76b',7]]){cx.fillStyle=c;cx.beginPath();for(const d of[0,2.4,-2.4])cx.lineTo(ax+Math.cos(an+d)*r,ay+Math.sin(an+d)*r);cx.fill()}}}
 if(fade>0||mode==='sleep'){cx.globalAlpha=Math.min(1,mode==='sleep'?1:fade);cx.fillStyle='#1b1236';cx.fillRect(0,0,W,H);cx.globalAlpha=1}}

/* ---------- boot ---------- */
const PLT=[0,1,2,3].map(p=>{const b=new Buf(18,22,9,18);if(p===1){b.art(-3,-5,['.l..l.','llG.ll','..GG..','..G...'],PAL)}if(p===2)b.art(-4,-10,['...ll....','.l.G.ll..','.llG.G...','..GGG..l.','l..G.GG..','.llGG....','...G.....'],PAL);if(p===3)b.art(-5,-14,[...ICON.flower,'.ll.G.ll..','..GGGG....'],PAL);if(p)b.rim();return b.done()});
const flip=(s,v)=>{const f=k=>{const c=mk(s.w,s.h),x=c.getContext('2d');v?(x.translate(0,s.h),x.scale(1,-1)):(x.translate(s.w,0),x.scale(-1,1));x.drawImage(s[k],0,0);return c};return{...s,c:f('c'),e:f('e'),ax:v?s.ax:s.w-s.ax,ay:v?s.h-s.ay:s.ay}};
const b0=broomSpr();b0.ay=16;const bv=flip(broomSpr(),1);bv.ay=17;const BRM=[bv,flip(bv),b0,flip(b0)];CATS=[catSpr(1),flip(catSpr(1)),catSpr(0),flip(catSpr(0))];
for(const k in NPC)NPC[k].s=person(NPC[k].o);
function look(){ME=person(S.look);delete heads.me;$('#me').src=headOf('me');$('#sws').innerHTML=[['hat','כובע',CLR],['robe','גלימה',CLR],['hair','שיער',HCL],['skin','עור',SKIN]].map(([k,n,C])=>`<div class="sw"><span>${n}</span>${Object.entries(C).map(([i,c])=>`<button style="background:${c}" class="${S.look[k]==i?'on':''}" data-l="${k}:${i}" aria-label="${n} ${i}"></button>`).join('')}</div>`).join('')}
$('#sws').onclick=e=>{const d=e.target.dataset.l;if(d){const[k,v]=d.split(':');S.look[k]=k==='skin'?+v:v;look()}};
function start(s){if(s)S=Object.assign(fresh(),s);try{AC=AC||new(window.AudioContext||webkitAudioContext)()}catch{}look();mode='play';$('#title').hidden=true;$('#game').hidden=false;cam=[S.x,S.y];CAT.x=S.x+.8;CAT.y=S.y+.8;fly=blocked(S.x,S.y,0)?1:0;hk='';hud()}
const intro=()=>say([['me','הבית החדש שלי, והמטאטא עוד לא הגיע. כדאי ללכת אל האקדמיה, לאורך השביל ולמעלה.']]);
$('#go').onclick=()=>{const l=S.look;S=fresh();S.look=l;newDay(1);start();save();intro()};$('#cont').onclick=()=>start(saved);if(saved?.v===1)$('#cont').hidden=false;
ground=paintGround();buildWorld();newDay(1);resize();look();
setInterval(()=>mode==='play'&&save(),8000);
window.claude?.hot?.snapshot?.(()=>mode==='title'?null:S);window.claude?.hot?.ready?.(d=>{if(d?.v===1&&mode==='title')start(d)});
let lt=performance.now();(function loop(n){const dt=Math.min(.05,Math.max(0,(n-lt)/1000));lt=n;sim(dt);draw();requestAnimationFrame(loop)})(lt);
