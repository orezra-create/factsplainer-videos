// Builds index.html from src.html (written in Hebrew) and i18n/<lang>.json (Hebrew text -> translation).
// Needs acorn: npm i acorn (NODE_PATH may point at it). Run: node build.js
const fs=require('fs'),path=require('path'),ac=require('acorn'),H=/[\u0590-\u05ff]/,at=f=>path.join(__dirname,f);
const LANGS=[['he','עברית'],['en','English'],['es','Español']].filter(([k])=>k=='he'||fs.existsSync(at(`i18n/${k}.json`)));
const html=fs.readFileSync(at('src.html'),'utf8'),m=html.match(/<script>([\s\S]*)<\/script>/),src=m[1];
const units=[],id=new Map(),of=t=>{if(!id.has(t)){id.set(t,units.length);units.push(t)}return id.get(t)};
const list=[];
(function visit(n,p){
 const add=(k,t,x={})=>list.push({k,s:n.start,e:n.end,t,...x});
 const key=p?.type=='Property'&&p.key==n&&!p.computed;
 if(n.type=='Literal'&&n.regex&&H.test(n.raw))add('re',n.regex.pattern,{f:n.regex.flags});
 else if(n.type=='Literal'&&typeof n.value=='string'&&H.test(n.value))add(key?'key':'s',n.value);
 else if(n.type=='Identifier'&&H.test(n.name)){if(!key)throw Error('Hebrew identifier '+n.name);add('key',n.name)}
 else if(n.type=='TemplateLiteral'&&n.quasis.some(q=>H.test(q.value.cooked)))add('t',n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?`$${i}$`:'')).join(''),{x:n.expressions.map(e=>[e.start,e.end])});
 for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(x=>x?.type&&visit(x,n));else if(v?.type)visit(v,n)}
})(ac.parse(src,{ecmaVersion:2024}),null);
list.sort((a,b)=>a.s-b.s||b.e-a.e);
const gen=(s,e)=>{let o='',i=s;for(const u of list){if(u.s<i||u.e>e||u.s<s)continue;o+=src.slice(i,u.s);if(/[\w$]$/.test(o))o+=' ';const n=of(u.t);
 o+=u.k=='key'?`[L$(${n})]`:u.k=='re'?`new RegExp(L$(${n}),'${u.f}')`:u.k=='t'?`L$(${[n,...u.x.map(([a,b])=>`(${gen(a,b)})`)]})`:`L$(${n})`;i=u.e}return o+src.slice(i,e)};
const code=gen(0,src.length).split('\n').map(l=>H.test(l)&&l.includes('//')?l.replace(/\/\/[^\n]*$/,c=>H.test(c)?'':c):l).join('\n');
if(H.test(code))throw Error('Hebrew left in code: '+code.match(/.{0,40}[\u0590-\u05ff].{0,40}/)?.[0]);
// markup outside the script: text nodes and aria-labels
const shell=html.slice(html.indexOf('<body>'),m.index);for(const x of shell.matchAll(/aria-label="([^"]*)"|>([^<>]+)</g)){const t=(x[1]??x[2]).trim();if(H.test(t))of(t)}
const tables={he:units};let bad=0;
for(const[k]of LANGS.slice(1)){const d=JSON.parse(fs.readFileSync(at(`i18n/${k}.json`),'utf8'));
 const ph=t=>[...new Set(t.match(/\$\d+\$/g))].sort().join(),tags=t=>(t.match(/<[^>]*>/g)||[]).map(x=>x.replace(/"[^"]*"/g,'')).join('');
 tables[k]=units.map(t=>{const v=d[t];if(v==null){console.log(k,'missing:',t.slice(0,90));bad++;return t}
  if(H.test(v)||tags(t)!=tags(v)||ph(t)!=ph(v)&&!/אני מצטער/.test(t)){console.log(k,'check:',v.slice(0,160));bad++}
  if(v&&(/^\s/.test(t)!=/^\s/.test(v)||/\s$/.test(t)!=/\s$/.test(v))){console.log(k,'space:',JSON.stringify(t.slice(0,50)),JSON.stringify(v.slice(0,50)))}return v});
 if(process.argv.includes('-d')){const seen=new Map();units.forEach((t,i)=>{const v=tables[k][i];seen.set(v,[...(seen.get(v)||[]),t])});for(const[v,a]of seen)if(a.length>1)console.log(k,'same:',v.slice(0,40),'<-',a.map(x=>x.slice(0,30)).join(' / '))}}
const J=x=>JSON.stringify(x).replace(/<\//g,'<\\/').replace(/<!--/g,'<\\!--');
const loader=`
const TEXT={${Object.entries(tables).map(([k,v])=>`${k}:${J(v)}`).join(',\n')}},LANGS=${J(LANGS)};
const startGame=(()=>{const $=i=>document.getElementById(i),shell=['game','over'].map(i=>[i,$(i).outerHTML]),old=TEXT.he;let gen=0,stop=null,byes=[];
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const run=lang=>{const me=++gen,first=me==1,T=TEXT[lang],live=f=>(...a)=>{if(me==gen)return f(...a)};byes.forEach(f=>f());byes=[];stop?.abort();stop=new AbortController;const sig=stop.signal;
 const opt=o=>({...(typeof o=='object'?o:{capture:!!o}),signal:sig});
 for(const[i,h]of shell)if(!first)$(i).outerHTML=h;const R=document.documentElement;R.lang=lang;R.dir=lang=='he'?'rtl':'ltr';
 if(lang!='he'){const t=s=>{const i=old.indexOf(s.trim());return i<0?s:T[i]};for(const i of['game','over'])for(const e of[$(i),...$(i).querySelectorAll('*')]){const a=e.getAttribute('aria-label');if(a)e.setAttribute('aria-label',t(a));for(const n of e.childNodes)if(n.nodeType==3&&n.data.trim())n.data=t(n.data)}}
 document.title=T[old.indexOf('שער 9')]||document.title;
 GAME(lang,(i,...a)=>a.length?T[i].replace(/\\$(\\d+)\\$/g,(_,n)=>a[n]):T[i],first,l=>{store('gate9-lang',l);run(l)},f=>byes.push(f),f=>requestAnimationFrame(live(f)),(f,ms)=>setTimeout(live(f),ms),(f,ms)=>{const i=setInterval(()=>me==gen?f():clearInterval(i),ms);return i},(t,f,o)=>addEventListener(t,f,opt(o)),(t,f,o)=>document.addEventListener(t,f,opt(o)))};
const pickLang=()=>{const ok=l=>TEXT[l]&&l,h=ok(location.hash.slice(1));if(h)return h;const s=ok(store('gate9-lang'));if(s)return s;if(store('gate9-save'))return'he';
 for(const n of navigator.languages||[navigator.language]){const l=ok(String(n).slice(0,2).toLowerCase().replace('iw','he'));if(l)return l}return'en'};
return()=>run(pickLang())})();
`;
const out=html.slice(0,m.index)+`<script>${loader}</script>\n<script>\nfunction GAME(LANG,L$,FIRST_RUN,setLang,atBye,requestAnimationFrame,setTimeout,setInterval,addEventListener,onDoc)${code.trim()}\nstartGame();\n</script>`+html.slice(m.index+m[0].length);
fs.writeFileSync(at('index.html'),out);
// the demo is the same game, stopped after day 2
if(out.split('const DEMO=false').length!=2)throw Error('DEMO flag not found');fs.mkdirSync(at('demo'),{recursive:true});fs.writeFileSync(at('demo/index.html'),out.replace('const DEMO=false','const DEMO=true'));
console.log('built',LANGS.map(x=>x[0]).join(),units.length,'texts',(out.length/1024|0)+' KB',bad?bad+' problems':'ok');
