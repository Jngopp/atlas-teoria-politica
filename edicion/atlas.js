/* Atlas de Teoría Política · edición VI. Una vista por URL, sin superposición de aplicaciones. */
(()=>{
'use strict';
const $=(sel,root=document)=>root.querySelector(sel), all=(sel,root=document)=>[...root.querySelectorAll(sel)];
const e=s=>String(s??'').replace(/[<>"'&]/g,m=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[m]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(), slug=AtlasDB.slug;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1), uniq=a=>[...new Set(a.filter(Boolean))], vals=Object.values;
const n2=n=>String(n).padStart(2,'0'), opts=(rows,id)=>rows.map(([k,t])=>`<option value="${e(k)}" ${k===id?'selected':''}>${e(t)}</option>`).join('');
const db=ATLAS_DB, W=db.works, A=db.authors, C=db.concepts, P=db.problems, R=RECORRIDOS;
const raw=Object.fromEntries(WORKS.map(w=>[w.id,w])), guides=Object.fromEntries(WORKS.map(w=>[w.id,getRichStudyGuide(w)]));
// Preferir las secciones específicas a los agregados de plantilla del dossier anterior.
for(const w of WORKS){
 const rich=guides[w.id],manual=DEEP_GUIDES[w.id],study=POSTDOC_GUIDES[w.id];
 if(study){
  for(const [key,src] of Object.entries({debates:'debates',comparisons:'comparisons',reception:'reception',study:'exam',secondary:'bibliography'}))
   rich[key]=uniq([...(study[src]||[]),...(manual?.[key]||[])]);
  rich.keys={...(manual?.keys||{}),...study.concepts};
 }else if(manual){
  Object.assign(rich,manual);
  rich.summary=rich.summary.filter(s=>s!==w.context&&s!==w.thesis);
 }
}
// Conservar la fuente de las voces del glosario, sin universalizar el sentido local.
const names={de:'dé (德)',li:'lǐ (禮)',ren:'rén (仁)',junzi:'jūnzǐ',fa:'fǎ (法)',shu:'shù (術)',shi:'shì (勢)',wu_wei:'wú wéi',epistemologia_de_ignorancia:'epistemología de la ignorancia',teoria_no_ideal:'teoría no ideal',moeurs:'mœurs',Estado_nación:'Estado-nación',público_privado:'público y privado',amigo_enemigo:'amigo-enemigo',poder_saber:'poder-saber',no_dominación:'no-dominación',filósofo_rey:'filósofo-rey'};
const termName=k=>names[k]||k.replaceAll('_',' ');
const authored=Object.fromEntries(WORKS.map(w=>[w.id,POSTDOC_GUIDES[w.id]?.concepts||DEEP_GUIDES[w.id]?.keys||{}]));
for(const w of vals(W)){
 for(const [key,definition] of Object.entries(authored[w.id])){
 const id='concept:'+slug(key);
 const c=C[id]??={id,slug:slug(key),label:termName(key),definition,definitionStatus:'contextual',workIds:[],origin:w.id};
 if(!c.workIds.includes(w.id))c.workIds.push(w.id);
 if(!w.conceptIds.includes(id))w.conceptIds.push(id);
 }
}
const contexts=WORLD_CONTEXTS, ctx=id=>contexts.find(c=>c.id===id);

const planosDe=c=>LAMINAS.filter(m=>m.p===contexts.indexOf(c)||(c.id==='long-19th'&&m.id==='caribe'));
for(const c of contexts){
 c.places=planosDe(c).flatMap(m=>m.spots.filter(p=>p.w.length).map(p=>({name:p.n,lon:p.g[0],lat:p.g[1],note:p.note,works:p.w,plano:m.id})));
 c.works=uniq(c.places.flatMap(p=>p.works));
}
for(const p of vals(P)){p.workIds=DEBATES[p.id].ids;p.intro=DEBATES[p.id].text;}
for(const w of vals(W))w.problemIds=vals(P).filter(p=>p.workIds.includes(w.id)).map(p=>p.id);
for(const a of vals(A))a.workIds=AtlasDB.worksByAuthor(a.id).map(w=>w.id);
for(const c of vals(C))if(VOCABULARIO[c.slug]){c.definition=VOCABULARIO[c.slug];c.definitionStatus='editorial'}
// Las consultas de AtlasDB y las páginas tienen que devolver los mismos vínculos.
db.relations=db.relations.filter(r=>!['uses_concept','addresses_problem','situated_in_context'].includes(r.predicate));
for(const c of contexts)db.contexts['context:'+c.id].workIds=c.works;
for(const w of vals(W)){
 for(const [predicate,targetType,ids] of [['addresses_problem','problem',w.problemIds],['uses_concept','concept',w.conceptIds],['situated_in_context','context',contexts.filter(c=>c.works.includes(w.id)).map(c=>'context:'+c.id)]]){
  for(const targetId of ids)db.relations.push({id:'rel:'+w.id+'-'+predicate+'-'+targetId,sourceType:'work',sourceId:w.id,predicate,targetType,targetId,status:'curated'});
 }
}
const families=CLASSIC_GENEALOGIES.map(g=>({id:g.id||'argentina',title:g.name,question:g.desc,workIds:g.works.filter(k=>W[k])}));
const sets={obra:[vals(W),'Obra','Biblioteca','biblioteca'],autor:[vals(A),'Autoría','Autores','autores'],concepto:[vals(C),'Concepto','Conceptos','enciclopedia'],problema:[vals(P),'Problema','Problemas','problemas'],recorrido:[R,'Recorrido','Recorridos','recorridos'],contexto:[contexts,'Contexto','Mundo y contextos','mundo'],tradicion:[vals(db.traditions),'Tradición','Tradiciones','tradiciones'],epoca:[vals(db.eras),'Período','Períodos y regiones','epocas'],genealogia:[families,'Genealogía','Genealogías','visualizaciones']};
const entries=[],paths=new Map(),label=x=>x.title||x.name||cap(x.label), get=id=>W[id]||A[id]||C[id]||P[id]||db.traditions[id]||db.eras[id];
const works=x=>x.kindTag==='obra'?[x]:x.workIds.map(k=>W[k]).filter(Boolean);
for(const [tag,[set,kind]] of Object.entries(sets))for(const x of set){
 x.kindTag=tag;x.kind=tag==='autor'&&x.kind==='person'?'Autor':kind;x.path=tag+'/'+x.id.split(':').pop();x.workIds??=x.works||[];
 entries.push(x);paths.set(x.path,x);
}
const authorLinks=a=>uniq(db.relations.filter(r=>r.targetType==='author'&&r.sourceType==='author'&&(r.sourceId===a.id||r.targetId===a.id)).map(r=>A[r.sourceId===a.id?r.targetId:r.sourceId]));
const desc=x=>x.thesis||x.definition||x.question||x.summary||works(x).slice(0,3).map(w=>w.title).join(' · ');
const copyIntro=x=>x.kindTag==='obra'?x.problemText:desc(x);
for(const x of entries){
 x.key=norm(label(x)); x.query=norm([x.key,x.path.split('/').pop().replaceAll('-',' '),x.kind,desc(x),x.problemText,x.authorLabel,x.dateLabel,...works(x).map(w=>w.authorLabel+' '+w.title),...(x.conceptIds||[]).map(k=>C[k]?.label)].join(' '));
 if(x.kindTag==='obra')x.deep=norm(JSON.stringify(guides[x.id]));
}
function search(q,list=entries){
 const bits=norm(q).split(/[\s+]+/).filter(Boolean);if(!bits.length)return list;
 const score=x=>x.key===norm(q)?9:x.key.startsWith(norm(q))?7:x.key.includes(norm(q))?6:bits.every(b=>x.key.includes(b))?5:x.authorLabel&&bits.every(b=>norm(x.authorLabel+' '+x.title).includes(b))?4:bits.every(b=>x.query.includes(b))?3:1;
 return list.filter(x=>bits.every(b=>x.query.includes(b)||x.deep?.includes(b))).sort((a,b)=>score(b)-score(a)||a.key.localeCompare(b.key,'es'));
}
const icons={
 search:'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 arrow:'M3 12h17m-6-6 6 6-6 6', chevron:'m6 9 6 6 6-6',menu:'M3 5h18M3 12h18M3 19h18',
 moon:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 bookmark:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',x:'m5 5 14 14M19 5 5 19',check:'m4 12 5 5L20 6',
 obra:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 5v15',
 autor:'M4 21v-2c0-6 16-6 16 0v2zM16 7a4 5 0 1 1-8 0 4 5 0 1 1 8 0',
 concepto:'m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5',
 problema:'M12 3v17M7 21h10M3 7l9-2 9 2M5 7l-4 8q4 4 8 0L5 7Zm14 0-4 8q4 4 8 0Zm-18 8h8m6 0h8',
 compare:'M3 4h7v16H3zm11 0h7v16h-7z',link:'M9 15l6-6M11 6l2-2a5 5 0 0 1 7 7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2',
 note:'M14 3H4v18h16V11M9 15l1-4 9-9 3 3-9 9z', network:'M6 16l5-9m2 0 5 9M8 19h8M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M8 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 external:'M6 18 18 6M6 6h12v12',recorrido:'M2 18h14a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h10m-3-3 3 3-3 3',clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'};
const icon=(name,n=19)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${icons[name]||icons.obra}"/></svg>`;
const arrow=icon('arrow'), external=(url,t)=>/^https?:\/\//i.test(url)?`<a class="external" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(t)} ${icon('external',15)}</a>`:e(t);
const link=(x,t,cls='')=>x?`<a class="${cls}" href="#/${x.path}" data-entry="${x.path}">${e(t||label(x))}</a>`:'';
const chips=arr=>`<div class="chips">${uniq(arr).map(x=>link(x)).join('')}</div>`;
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('atlas.'+key))??d}catch{return d}};
const save=(key,val)=>{try{localStorage.setItem('atlas.'+key,JSON.stringify(val));return true}catch{toast('Sin almacenamiento disponible. Exportá antes de salir.');return false}};
let recent=read('recent',[]), saved=read('saved',[]),notes=read('notes',{}),complete=read('complete',{}),size=Number(read('font',18)),selected=read('compare',[]),dark=read('dark',false);
let current,route,params,timer,tipTimer;
const panel=$('#panel'),main=$('main'),base=()=>location.href.split('#')[0],href=x=>'#/'+x.path;
const bookmark=x=>saved.some(i=>i.href===href(x)), item=x=>({title:label(x),href:href(x),type:x.kind});
function toast(msg){let p=$('#aviso');p.textContent=msg;p.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>p.classList.remove('on'),2700)}
function act(id,t,ico='',cls='btn',title=t){return `<button class="${cls}" data-do="${id}" title="${e(title)}" aria-label="${e(title)}">${ico?icon(ico):''}${t}</button>`}
const navs=[['Inicio','inicio'],['Enciclopedia',[['biblioteca','Obras'],['autores','Autores'],['enciclopedia','Conceptos'],['problemas','Problemas'],['tradiciones','Tradiciones'],['epocas','Períodos y regiones']]],['Recorridos','recorridos'],['Mundo y contextos','mundo'],['Herramientas',[['comparar','Comparar obras'],['explorar','Red de autores'],['visualizaciones','Genealogías'],['papers','Fuentes y artículos'],['guias','Guías del canon'],['disciplina','Disciplina hoy'],['criterios','Criterios editoriales']]]];
const brand='<a class="brand" href="#/inicio"><img width="39" height="39" alt="" src="edicion/sello.svg">Atlas</a>';
// Enlaces editoriales al catálogo privado de Ágora. No comparten datos de escucha ni apuntes.
const agoraBase="https://agora-teoria-politica.jorgenicolad2014.chatgpt.site", agoraEpisodes={"platon":[1,20,21,22,23],"aristoteles":[2,24,25,26,27],"polibio":[3,30],"ciceron":[3,31,32],"agustin-de-hipona":[4,36,37],"tomas-de-aquino":[4,40,41,42],"nicolas-maquiavelo":[5,47,48,49],"thomas-hobbes":[7,66,67,68],"john-locke":[7,72,73,74],"jean-jacques-rousseau":[8,80,81,82],"immanuel-kant":[9,85,86],"g-w-f-hegel":[9,97,98,99],"karl-marx":[10,111,112,113,114],"max-weber":[11,124,125,126],"carl-schmitt":[12],"hannah-arendt":[13],"antonio-gramsci":[14,131,132],"john-rawls":[15],"robert-nozick":[15],"herodoto":[16],"seneca":[33],"dante-alighieri":[43],"marsilio-de-padua":[44],"tomas-moro":[50],"jean-bodin":[59],"johannes-althusius":[62],"hugo-grocio":[65],"james-harrington":[69],"baruch-spinoza":[70,71],"montesquieu":[76,77],"david-hume":[78],"adam-smith":[83],"edmund-burke":[87],"thomas-paine":[88],"emmanuel-joseph-sieyes":[89],"alexander-hamilton":[90],"james-madison":[91],"mary-wollstonecraft":[92],"benjamin-constant":[96],"alexis-de-tocqueville":[104,105,106],"john-stuart-mill":[107,108,109],"friedrich-engels":[115],"friedrich-nietzsche":[118],"vladimir-i-lenin":[128,129],"rosa-luxemburgo":[130],"hamilton-madison-y-jay":[90,91],"karl-marx-y-friedrich-engels":[10,111,112,113,114,115]};
const agoraLink=(n,text,klass='btn')=>`<a class="${klass}" href="${agoraBase}${n==null?'':n>=16?'#manual-'+String(n-15).padStart(3,'0'):'#episodio-'+n}" target="_blank" rel="noopener noreferrer" title="Abrir Ágora (acceso privado, otra pestaña)">${e(text)}</a>`;
function header(){
 const on=current?sets[current.kindTag][3]:route;
 $('#cabecera').innerHTML=`<div class="wrap bar">${brand}<nav aria-label="Principal">${navs.map(([t,v])=>typeof v==='string'?`<a class="${on===v?'active':''}" href="#/${v}">${t}</a>`:`<details class="${v.some(a=>a[0]===on)?'active':''}"><summary>${t}${icon('chevron',14)}</summary><div>${v.map(([k,l])=>`<a href="#/${k}">${l}</a>`).join('')}</div></details>`).join('')}${agoraLink(null,'Ágora','')}</nav><div class="tools">${act('search','','search','plain','Buscar en el Atlas (Ctrl K)')}<a href="#/cuaderno" class="plain" title="Mi cuaderno" aria-label="Mi cuaderno">${icon('bookmark')}<span>Mi cuaderno</span></a>${act('dark','',dark?'sun':'moon','plain',dark?'Modo claro':'Modo oscuro')}${act('menu','','menu','plain mobile','Menú')}</div></div><div id="progress"></div>`;
 $('footer').innerHTML=`<div class="wrap foot">${brand}<div>Atlas de Teoría Política <br>Edición VI · Buenos Aires</div><a href="#/criterios">Proyecto y fuentes</a><a href="#/disciplina">Disciplina hoy</a><a href="#/cuaderno">Mi cuaderno</a>${agoraLink(null,'Podcast Ágora','')}<button data-do="top">Volver arriba ↑</button></div>`;
 document.documentElement.dataset.dark=dark;document.documentElement.style.setProperty('--size',size+'px');
}
function cards(list){return `<div class="plates">${list.map(r=>`<a href="#/${r.path}" class="plate p${r.i}"><div class="engraving"><b>${n2(r.i+1)}</b></div><div class="caption"><small>${['Egipto · China · Grecia','Contractualismo','Pensamiento argentino'][r.i]}</small><h3>${r.title} ${arrow}</h3><p>${r.question}</p></div></a>`).join('')}</div>`}
const heading=(t,path,button)=>`<div class="heading"><h2>${t}</h2>${path?`<a href="#/${path}">${button} ${arrow}</a>`:''}</div>`;
function home(){
 return `<div class="hero"><div class="art"></div><div class="wrap"><div class="heroText"><div class="kicker">Enciclopedia digital</div><h1>Atlas de<br>Teoría <i>Política</i></h1>
 <p>Una historia de las ideas sobre el poder, la justicia y la vida en común.</p>
 <form class="global" id="heroform">${icon('search',23)}<input id="homeQuery" autocomplete="off" aria-label="Buscar en el Atlas" placeholder="Buscar autores, obras, conceptos…"><kbd>Ctrl K</kbd></form>
 <div class="try">Explorá ${[A['author:platon'],C['concept:soberania'],W.leviathan].map(x=>link(x)).join('<span>·</span>')}</div><div class="actions" style="margin-top:18px">${agoraLink(null,'Escuchar el podcast Ágora')}</div></div></div></div>
 <div class="portals"><div class="wrap">${['obra','autor','concepto','problema'].map(tag=>{let [a,,t,d]=sets[tag];return `<a href="#/${d}">${icon(tag,31)}<div><strong>${a.length}</strong><span>${tag==='obra'?'Obras':t}</span></div>${arrow}</a>`}).join('')}</div></div>
 <div class="wrap section">${heading('Recorridos de lectura','recorridos','Ver los ocho')}${cards(R.slice(0,3))}
 <div class="homeGrid"><div>${heading('Grandes preguntas','problemas','Ver todas')}${['liberty-domination','justice','community-common-good','hegemony-ideology'].map(id=>`<a class="question" href="#/${P[id].path}">${e(P[id].question)}${arrow}</a>`).join('')}</div>
 <div class="study"><div class="kicker">Lectura comparada</div><h2>¿Quién frena al que gobierna?</h2><p>Del cónsul romano a la división de poderes. Seguí el argumento en Polibio, Maquiavelo y <i>El Federalista</i>.</p><a href="#/comparar?obras=polybius,discourses,federalist">Abrir comparación ${arrow}</a></div></div>
 ${recent.length?heading('Volver a leer','cuaderno','Mi cuaderno')+rows(recent.map(i=>paths.get(i.href?.slice(2))).filter(Boolean).slice(0,3)):''}</div>`;
}
const intro=(over,t,lede='')=>`<div class="intro"><div class="kicker">${e(over)}</div><h1>${e(t)}</h1>${lede?`<p>${e(lede)}</p>`:''}</div>`;
const wrap=html=>'<div class="wrap section page">'+html+'</div>';
function row(x,detail=''){
 let w=x.kindTag==='obra',p=x.kindTag==='recorrido';
 return `<a class="row" href="#/${x.path}"><div class="meta">${w?e(x.dateLabel):p?'Recorrido '+n2(x.i+1):works(x).length+(works(x).length===1?' obra':' obras')}</div><div><h3>${e(label(x))}</h3>${w?`<b>${e(x.authorLabel)}</b>`:''}<p>${e(detail||copyIntro(x))}</p></div>${arrow}</a>`;
}
const rows=xs=>`<div class="rows">${xs.map(x=>row(x)).join('')}</div>`;
const empty=t=>`<p class="empty">${e(t)}</p>`;
function listing(tag){
 let [xs,,title]=sets[tag];
 if(tag==='recorrido')return wrap(intro('Seminarios del Atlas',title,'Ocho preguntas, tres textos por recorrido. Contrastá pasajes, resolvé un caso y escribí tu argumento en el cuaderno.')+cards(R.slice(0,3))+heading('Más recorridos')+rows(R.slice(3)));
 if(tag==='genealogia')return wrap(intro('Conexiones',title,'Seguí un problema a través de obras y tradiciones. El orden de lectura propone contrastes. Las relaciones entre autores pueden explorarse por separado.')+'<a class="btn primary" href="#/explorar">Ver red de autores '+arrow+'</a>'+rows(xs));
 return wrap(intro('Enciclopedia',title,{autor:'Personas, autorías colectivas y tradiciones textuales del Atlas.',obra:'Leé la tesis, reconstruí el argumento y contrastá sus interpretaciones.',concepto:'237 definiciones de orientación y 274 términos definidos desde una obra. Filtrá por tipo de definición o por período.',problema:'Veinticuatro controversias con selecciones de obras para discutirlas.',epoca:'La biblioteca combina períodos y tradiciones regionales. Para recorrer fechas usá el Mundo y contextos.'}[tag])+
 `<form id="filters" class="filters" data-tag="${tag}"><label>${icon('search')}<input name="q" aria-label="Filtrar" value="${e(params.get('q'))}" placeholder="Filtrar ${title.toLowerCase()}…" autocomplete="off"></label>
 ${tag!=='epoca'?`<select name="periodo" aria-label="Período o región">${opts([['','Período o región'],...vals(db.eras).map(o=>[o.id,o.label])],params.get('periodo'))}</select>`:''}
 ${tag==='concepto'?`<select name="tipo" aria-label="Tipo de definición">${opts([['','Todas las definiciones'],['general','De orientación'],['local','Según la obra']],params.get('tipo'))}</select>`:''}
 ${tag==='obra'?`<select name="tema"  aria-label="Problema">${opts([['','Todos los problemas'],...vals(P).map(x=>[x.id,x.label])],params.get('tema'))}</select><select name="trad" aria-label="Tradición">${opts([['','Todas las tradiciones'],...vals(db.traditions).sort(alpha).map(x=>[x.id,x.label])],params.get('trad'))}</select>`:''}
 ${act('clear','Limpiar','','textlink')}</form><div id="results"></div>`);
}
const alpha=(a,b)=>label(a).localeCompare(label(b),'es');
function filter(update=false){
 const f=$('#filters'),tag=f.dataset.tag,settings=new URLSearchParams(new FormData(f));
 for(const k of [...settings.keys()])if(!settings.get(k))settings.delete(k);
 if(update)history.replaceState(null,'','#/'+route+(settings.size?'?'+settings:''));
 let list=search(settings.get('q')||'',sets[tag][0]).filter(x=>!settings.get('periodo')||works(x).some(w=>w.eraId===settings.get('periodo'))).filter(x=>(!settings.has('trad')||x.traditionId===settings.get('trad'))&&(!settings.has('tema')||x.problemIds.includes(settings.get('tema'))));
 if(settings.get('tipo'))list=list.filter(x=>settings.get('tipo')==='local'?x.origin:!x.origin);
 if(['autor','concepto','tradicion'].includes(tag)&&!settings.has('q'))list=[...list].sort(alpha);
 $('#results').innerHTML=`<div class="count" role="status">${list.length} de ${sets[tag][0].length} entradas</div>`+(!list.length?empty('Sin coincidencias. Probá con menos filtros o con otro término.'):['obra','epoca'].includes(tag)?rows(list):`<div class="tiles">${list.map(x=>`<a href="#/${x.path}"><span>${x.origin?'Según la obra · ':''}${works(x).length} ${works(x).length===1?'obra':'obras'} ${arrow}</span><h3>${e(label(x))}</h3>${tag!=='tradicion'?'<p>'+e(desc(x))+'</p>':''}</a>`).join('')}</div>`);
}
// Enlaces léxicos conservadores. Se omiten apellidos ambiguos y se enlaza una vez por bloque.
const lex=new Map(),lastNames=new Map();
for(const a of vals(A)){
 if(a.kind!=='Autor')continue;
 const last=a.name.split(' ').at(-1);
 if(last.length>3)lastNames.set(last,lastNames.has(last)?null:a);
 lex.set(a.name.toLowerCase(),a);
}
for(const [s,a] of lastNames)if(a)lex.set(s.toLowerCase(),a);
for(const c of vals(C))if((!c.origin||c.label.includes(' '))&&c.label.length>=4&&!['problemas','juicio','grupo social','control','orden','acción política','medida','forma valor','historia','razón','acción','público','ciudad','filosofía','trabajo','sociedad'].includes(c.label))lex.set(c.label.toLowerCase(),c);
const matcher=new RegExp('(?<![\\p{L}\\p{N}])('+[...lex.keys()].filter(k=>/^[\p{L}\s-]+$/u.test(k)).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\p{N}])','giu');
function wiki(text,limit=3){
 const seen=new Set();return e(text).replace(matcher,s=>{const x=lex.get(s.toLowerCase());if(!x||x===current||seen.has(x)||seen.size>=limit||x.kindTag==='autor'&&s===s.toLowerCase())return s;
 seen.add(x);return link(x,s,'inline')});
}
const para=a=>uniq([a].flat()).map(s=>'<p>'+wiki(s)+'</p>').join('');
const list=(arr,tag='ul')=>`<${tag}>${uniq([arr].flat()).map(t=>'<li>'+wiki(t)+'</li>').join('')}</${tag}>`;
const fold=(t,body)=>body?`<details class="fold"><summary>${e(t)}${icon('chevron')}</summary>${body}</details>`:'';
const common=(xs,k)=>uniq(xs.flatMap(x=>x[k])).map(get).filter(x=>x!==current);
const compareUrl=ids=>'#/comparar?obras='+ids.slice(0,4).join(',');
const compareLink=ids=>ids.length>1?`<a class="btn" href="${compareUrl(ids)}">${icon('compare')} Comparar ${Math.min(4,ids.length)} obras</a>`:'';
const studies=x=>R.filter(r=>r.workIds.some(k=>works(x).includes(W[k])));
const localKey=w=>Object.entries(authored[w.id]).find(([k])=>'concept:'+slug(k)===current.id)?.[1];
const savebtn=x=>act('save',bookmark(x)?'Guardado':'Guardar',bookmark(x)?'check':'bookmark',bookmark(x)?'btn active':'btn');
const sourceLine=s=>`<div class="source"><b>${e(s[1])}</b> ${external(s[4],s[3])}</div>`;
const cluster=(t,content)=>content?`<div class="group"><small>${e(t)}</small>${content}</div>`:'';
function related(w){
 return vals(W).filter(v=>v!==w).map(v=>{
 const c=v.conceptIds.filter(k=>w.conceptIds.includes(k)),p=v.problemIds.filter(k=>w.problemIds.includes(k)),r=R.find(r=>r.workIds.includes(w.id)&&r.workIds.includes(v.id));
 return {v,score:(r?8:0)+c.length*3+p.length*2+(v.authorId===w.authorId?2:0),reason:r?'Recorrido compartido · '+r.title:[...c,...p].map(k=>label(get(k))).slice(0,3).join(' · ')};
 }).filter(z=>z.reason).sort((a,b)=>b.score-a.score).slice(0,5);
}
const CRUCES={
 justicia:['peasant republic rawls','Un juez egipcio que posterga una restitución, un alma platónica en conflicto y una sociedad que organiza sus desigualdades son tres objetos de juicio distintos. Al comparar las respuestas, determiná si se evalúa una conducta, una relación entre partes o una estructura de instituciones.'],
 libertad:['leviathan berlin pettit','Una puerta abierta que alguien puede cerrar a voluntad permite separar tres problemas. ¿Encuentro un obstáculo? ¿Soy dueño de mi decisión? ¿Dependo del permiso revocable de otro? Las diferencias se aprecian mejor si mantenés constante la conducta del que tiene la llave.'],
 soberania:['bodin leviathan rousseau','Bodin examina la autoridad perpetua de la república. Hobbes explica la unidad de una multitud mediante la representación. Rousseau plantea por qué la voluntad del soberano no puede ser representada. ¿Qué conserva aquí la idea de unidad al cambiar el sujeto que la encarna?'],
 poder:['leviathan arendt foucault','El representante de Hobbes puede actuar en nombre de todos. Para Arendt, la acción concertada se sostiene mientras el grupo permanezca unido. En la prisión analizada por Foucault, una forma de distribuir los cuerpos puede producir efectos incluso sin órdenes personales. Identificá qué desaparecería en cada caso si se retirara el jefe.'],
 democracia:['tocqueville ranciere odonnell','Una misma comunidad puede ser relativamente igualitaria, excluir de la palabra a parte de sus habitantes y concentrar decisiones en un Ejecutivo electo. Un estado social, una irrupción igualitaria y un régimen de gobierno exigen criterios de análisis diferentes.'],
 pueblo:['rousseau germani-politica-sociedad laclau','Un cuerpo capaz de querer leyes, una población que ingresa a la vida política y una identidad que articula reclamos son tres maneras de recortar el objeto. Antes de buscar al pueblo, decidí qué evidencia permitiría reconocerlo.'],
 'sociedad-civil':['hegel gramsci portantiero-usos-gramsci','En Hegel importa cómo la interdependencia de necesidades particulares adquiere mediación institucional. En Gramsci interesa cómo se organiza una dirección moral e intelectual. La lectura argentina de Portantiero vuelve a preguntar qué cambia al trasladar ese problema a otra relación entre Estado y sociedad.'],
 secularizacion:['citygod marsilius spinoza','Separar los fines del gobierno terreno de la salvación, cuestionar la jurisdicción coercitiva del clero y defender la libertad de filosofar son operaciones distintas. Llamarlas etapas inevitables de un mismo proceso borraría el horizonte de cada intervención.'],
 tolerancia:['spinoza locke','Una cosa es la imposibilidad de gobernar por completo el juicio de otros. Otra es el argumento que delimita el oficio de la autoridad civil. La asociación con el Segundo tratado ayuda a discutir los límites del gobierno. Para reconstruir la tesis religiosa de Locke hace falta consultar además su Carta sobre la tolerancia.'],
 'obligacion-politica':['leviathan locke rousseau','¿Qué rompe el vínculo? Mirá en Hobbes la imposibilidad de proteger, en Locke la ruptura de la confianza y en Rousseau la usurpación de la soberanía. Las respuestas permiten identificar a quién se debe obediencia y bajo qué condiciones.'],
 estado:['weber gramsci oszlak-estado-argentino','La reivindicación de un monopolio de la violencia legítima, la articulación entre dirección y coerción y el proceso histórico de adquisición de capacidades son tres problemas relacionados. Para explicar una intervención del Estado argentino, indicá qué datos necesita cada perspectiva.']
};
function article(x){
 const sections=[],add=(id,t,body)=>{if(body)sections.push({id,t,body})};
 const ws=works(x),tag=x.kindTag;
 let side='',lead=copyIntro(x),by='',extras='',rels=studies(x),headingText=label(x);
 const concepts=common(ws,'conceptIds'),problems=common(ws,'problemIds');
 const authorId=tag==='autor'?x.id:tag==='obra'?x.authorId:null;
 const podcastIds=authorId?agoraEpisodes[authorId.replace(/^author:/,'')]:null;
 if(podcastIds?.length)add('agora','Podcast en Ágora',para('Escuchá los episodios dedicados a esta autoría. Ágora conserva su acceso privado y se abre en otra pestaña.')+'<div class="actions">'+podcastIds.map(n=>agoraLink(n,n>=16?'Episodio '+String(n-15).padStart(3,'0'):'Cápsula '+String(n).padStart(2,'0'))).join('')+'</div>');
 if(tag==='obra'){
  let w=x,g=guides[x.id],course=CourseAtlas.get(raw[x.id]),mini=MINI_CLASSES[x.id],r=rels[0],s=r?.steps.find(a=>a[0]===x.id);
  by=`${link(A[x.authorId])} <span>·</span> ${e(x.dateLabel)} <span>·</span> <a href="#/mundo?obra=${x.id}">Ver en el mapa ↗</a>`;
  extras=act('compare','Comparar','compare')+act('speech','Escuchar','', 'btn');
  add('tesis','Tesis y contexto',`<div class="callout"><small>Interpretación del Atlas</small>${para(w.thesis)}</div>${para(w.contextText)}${s?sourceLine(s)+para(s[2])+link(r,'Leer en el recorrido →','inline'):''}`);
  add('lectura','Cómo leer la obra',para(g.summary)+(course?.reading?fold('Pasajes sugeridos del curso',list(course.reading)):'')+(mini?.lecture?fold('Clase breve',para(mini.lecture)):'')); 
  add('argumento','Estructura del argumento',list(g.architecture,'ol'));
  add('vocabulario','Conceptos en esta obra',`<dl>${Object.entries(authored[w.id]).map(([k,v])=>`<dt>${link(C['concept:'+slug(k)],cap(termName(k)))||e(cap(termName(k)))}</dt><dd>${wiki(v)}</dd>`).join('')}</dl>`+chips(concepts));
  for(const [id,t,items] of [['debates','Controversias',g.debates],['dialogos','Lecturas en diálogo',g.comparisons],['recepcion','Recepción',g.reception]]){
   add(id,t,para(items.slice(0,3))+(items.length>3?fold('Ampliar la discusión',para(items.slice(3))):''));
  }
  add('estudio','Taller de lectura',(course?`<div class="callout"><small>${e(course.title)}</small>${para(course.question)}${para(course.sequence)}${para(course.bridge)}${para(course.avoid)}</div>`:'')+list(g.study)+act('note','Escribir una respuesta','note'));
  let src=raw[x.id].reader,refs=g.secondary.filter(v=>!/^Buscar artículos|^Consultar |^Revisar /i.test(v));
  add('fuentes','Texto y bibliografía',`<h3>Obra primaria</h3>${para(x.authorLabel+'. '+x.title+' ('+x.dateLabel+').')}${src?external(src,'Consultar edición o catálogo'):''}${w.id==='kant-paz'?' · '+external(KANT_STUDY,'Estudio en Stanford')+'<p class="hint">AA indica volumen y página de la edición de la Academia de Berlín. La edición enlazada en español utiliza la traducción de F. Rivera Pastor.</p>':''}${s?sourceLine(s):''}<div id="personal"></div>
  <h3>Bibliografía de orientación</h3><p class="hint">Las referencias de la guía incluyen estudios y pistas bibliográficas. Comprobá la edición y las páginas antes de citar.</p>
  <ul class="sources">${refs.map(v=>`<li>${external('https://scholar.google.com/scholar?q='+encodeURIComponent(v),v)}</li>`).join('')}</ul><a class="btn" href="#/papers?q=${encodeURIComponent(x.authorLabel+' '+x.title)}">Buscar artículos ${arrow}</a>`);
  let near=related(x);
  add('conexiones','Por dónde seguir',`<div class="rows">${near.map(({v,reason})=>row(v,reason)).join('')}</div>`);
  side=cluster('Clasificación',chips([get(x.eraId),get(x.traditionId)]))+cluster('Contexto histórico',chips(contexts.filter(c=>c.works.includes(x.id))))+cluster('Problemas',chips(problems))+cluster('Lectura',`<a href="#/${x.path}?s=fuentes">Texto y bibliografía ↓</a>`);
 }else if(tag==='recorrido'){
  const r=x;side=cluster('Tu avance','<div id="avance"></div>')+cluster('Conceptos',chips(concepts.slice(0,7)));extras=compareLink(x.workIds);
  add('apertura','Punto de partida',para(r.intro));
  r.steps.forEach((s,i)=>{const w=W[s[0]];add('lectura'+(i+1),n2(i+1)+' · '+w.authorLabel,`<h3>${link(w)} · ${e(w.dateLabel)}</h3>${sourceLine(s)}${para(s[2])}<div class="actions">${link(w,'Abrir obra →','btn')}<button class="btn" data-read="${i}"></button></div>`)});
  add('caso','Poné a prueba tu lectura',`<div class="quiz"><h3>${e(r.test)}</h3>${r.options.map((s,i)=>`<button data-answer="${i}">${String.fromCharCode(65+i)}. ${e(s)}</button>`).join('')}<p id="feedback" role="status"></p></div>`);
  add('ensayo','Consigna de ensayo',para(r.essay)+act('note','Redactar en mi cuaderno','note')+compareLink(r.workIds));
  add('continuar','Siguiente recorrido',row(R[(r.i+1)%R.length]));rels=[];
 }else if(tag==='contexto'){
  lead=x.question;side=cluster('Período',e(x.dates))+cluster('Otros contextos',chips(contexts.filter(c=>c!==x)));
  add('mapa','Geografía política',mapHTML(x));
  add('panorama','Orden político',para([x.summary,x.order,x.society]));
  add('conflictos','Legitimidad y conflictos',para([x.legitimacy,x.conflicts]));
  add('tiempo','Cronología',x.events.map(([d,t])=>`<p><b>${e(d)}</b> · ${wiki(t)}</p>`).join(''));
  add('entidades','Formaciones políticas',para(x.entityNote)+x.entities.map(o=>fold(o.name,para([o.dates+' · '+o.kind,o.note]))).join(''));
  add('obras','Obras del período',rows(ws));
 }else{
  let isAuthor=tag==='autor',isConcept=tag==='concepto',isProblem=tag==='problema';
  if(isAuthor)lead=ws[0].problemText;
  if(isConcept&&x.origin){
   const source=W[x.origin];
   by='Uso en '+link(source)+' · '+link(A[source.authorId]);
   add('sentido','La pregunta que le da sentido',para(source.problemText)+para(source.thesis)+link(source,'Reconstruir el argumento →','inline'));
  }
  if(tag==='epoca'||tag==='tradicion')lead=ws.length+(ws.length===1?' obra en la biblioteca':' obras en la biblioteca');
  if(isConcept&&CRUCES[x.slug]){
   let [ids,body]=CRUCES[x.slug];
   add('contrapunto','Una distinción para leer',para(body)+compareLink(ids.split(' ')));
  }
  if(isProblem)add('controversia','El desacuerdo',para(x.intro));
  if(isAuthor){
   const other=authorLinks(x);
   by=uniq(ws.map(w=>w.dateLabel)).join(' · ')+' · Fechas de las obras';
   add('perfil','Perfil intelectual',para([ws[0].contextText,guides[ws[0].id].summary[0]])+chips(x.members.map(get)));
   add('corpus','Obras y argumentos',ws.map(w=>`<h3>${link(w)}</h3>${para([w.thesis,guides[w.id].architecture[0]])}`).join(''));
   if(other.length)add('red','Vínculos entre autores',para('Pistas de comparación y autorías compartidas. Cada relación requiere reconstruir su propio contexto.')+chips(other)+`<a class="btn" href="#/explorar?autor=${x.slug}">Ver la red ${arrow}</a>`);
  }else{
   const local=ws.filter(w=>x.origin!==w.id).map(w=>({w,v:isConcept&&localKey(w)}));
   if(tag==='genealogia')add('secuencia','Secuencia de lectura',ws.map((w,i)=>`<div class="line"><small>${n2(i+1)} · ${e(w.dateLabel)}</small><h3>${link(A[w.authorId])} · ${link(w)}</h3>${para(w.problemText)}${i?compareLink([ws[i-1].id,w.id]):''}</div>`).join(''));
   else add('lecturas',isConcept?'Sentidos y usos':isProblem?'Respuestas en disputa':'Obras y argumentos',local.map(({w,v})=>`<div class="entry"><small>${e(w.dateLabel)} · ${link(A[w.authorId])}</small><h3>${link(w)}</h3>${isConcept&&!v?'<small>Por afinidad temática</small>':''}${para(v||w.thesis)}</div>`).join(''));
  }
  if(ws.length>1){
   const choices=ws.map(w=>[w.id,w.authorLabel+' · '+w.title]);
   add('contraste','Contrastar dos textos',`<form id="pair"><select aria-label="Primera obra">${opts(choices,ws[0].id)}</select><select aria-label="Segunda obra">${opts(choices,ws[1].id)}</select><button class="btn primary">Comparar argumentos ${arrow}</button></form>`);
  }
  const primary=ws[0],neighbor=related(primary).find(z=>!ws.includes(z.v));
  add('profundizar','Para discutir',para(guides[primary.id].debates[0])+link(primary,'Ver el debate en '+primary.title+' →','inline')+(neighbor?row(neighbor.v,neighbor.reason):''));
  side=cluster('Conceptos vecinos',chips(concepts.slice(0,10)))+cluster('Problemas afines',chips(problems.slice(0,5)))+cluster('Contextos',chips(contexts.filter(c=>ws.some(w=>c.works.includes(w.id)))));
 }
 if(rels.length)side=cluster('Recorridos',chips(rels))+side;
 const [,,title,path]=sets[tag];
 const toc=sections.map(({id,t},i)=>`<a href="#/${x.path}?s=${id}" data-section="${id}"><span>${n2(i+1)}</span>${e(t)}</a>`).join('');
 return wrap(`<div class="crumb"><a href="#/inicio">Inicio</a> / <a href="#/${path}">${title}</a> / ${e(x.kind)}</div>
 <div class="articleHead"><div><h1>${e(headingText)}</h1>${by?`<div class="by">${by}</div>`:''}<p>${e(lead)}</p></div><div class="actions">${savebtn(x)}${act('note','Nota','note')}${act('cite','Citar','link')}${extras}</div></div>
 <div class="articleGrid"><aside class="toc"><small>En esta entrada</small><div>${toc}</div><div class="type">${act('less','A−','','btn','Reducir letra')}${act('more','A+','','btn','Ampliar letra')}${act('focus','Lectura','','btn','Alternar lectura sin distracciones')}</div></aside>
 <article>${sections.map(({id,t,body})=>`<section id="s-${id}"><h2>${e(t)}</h2>${body}</section>`).join('')}</article><aside class="margins">${side}</aside></div>`);
}
function markRead(){
 const done=complete[current.id]||[];
 all('[data-read]').forEach((b,i)=>{b.textContent=done.includes(i)?'✓ Leído':'Marcar como leído';b.classList.toggle('active',done.includes(i))});
 $('#avance').innerHTML=`<progress value="${done.length}" max="3"></progress> ${done.length} de 3 lecturas`;
}
const yearOf=m=>Math.abs(m.date)+(m.date<0?' a. C.':m.date<=1000?' d. C.':'');
const mapUrl=m=>'#/mundo?mapa='+m.id, mapSrc=m=>'edicion/mapas/'+m.id+'.webp';
const inkOf={'+':'#005675','-':'#9c2617','*':'#642a87'};
function terrain(m,preview=false){
 const l=m.km*1100/m.v[2];
 return `<svg class="terreno" viewBox="0 0 1100 688" role="group" aria-label="${e(m.title)}, ${yearOf(m)}"><image href="${mapSrc(m)}" width="1100" height="688"/>
 <g class="grados">${m.ticks.map(([side,p,t])=>side?`<text x="6" y="${p+4}">${t}</text>`:`<text x="${p}" y="18" text-anchor="middle">${t}</text>`).join('')}</g>
 <g class="letra">${m.areas.map(([x,y,words,t,size])=>words.map((a,i)=>`<text class="zona ${t?'agua':''}" style="font-size:${size}px" x="${x}" y="${y+(i-(words.length-1)/2)*(size+6)+size*.33}">${e(a)}</text>`).join('')).join('')}</g>
 ${m.spots.map(({x,y,n,w,s,l:[u,v],line},i)=>{
  const compact=m.spots.some((p,j)=>i!==j && Math.hypot(p.x-x,p.y-y)<27);
  const hit=w.length>0,col=inkOf[s]||'#223934';
  return `<g class="poblacion ${hit?'conobra':''}" ${hit&&!preview?`data-city="${i}" tabindex="0" role="button" aria-label="${e(n)}, ${w.length} ${w.length===1?'obra':'obras'}"`:''}>
  ${line?`<line class="letra" x1="${x}" y1="${y}" x2="${line[0]}" y2="${line[1]}" stroke="#39312b" stroke-width="1.2"/>`:''}
  ${hit?`<circle class="anillo" cx="${x}" cy="${y}" r="${compact?7:14}" stroke="#892907" stroke-width="2.5" fill="#fffbed" fill-opacity=".5"/><circle cx="${x}" cy="${y}" r="${compact?5.3:9.5}" fill="#fffbed" stroke="${col}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${compact?2.6:5.5}" fill="${col}"/>`:`<circle cx="${x}" cy="${y}" r="${compact?3:s?5.3:3.8}" stroke="#fffbec" stroke-width="1.6" fill="${col}"/>`}
  <text class="letra" x="${u}" y="${v+(hit?6:5.5)}" fill="${col}">${e(n)}</text>
  ${hit?`<circle cx="${x}" cy="${y}" r="${compact?6:14}" fill="transparent"/>`:''}</g>`;
 }).join('')}
 <g transform="translate(24 659)" class="km"><rect x="-10" y="-16" width="${l+91}" height="32" rx="2" fill="#fffcf1" fill-opacity=".9"/><path d="M0 -5v9h${l}v-9M${l/2} -5v9" fill="none" stroke="#243c39" stroke-width="1.6"/><path d="M0 -4h${l/2}V4H0Z" fill="#243c39"/><text x="${l+9}" y="5">${m.km} km</text></g>
 <g transform="translate(1065 46)" class="brujula"><text y="-11" text-anchor="middle">N</text><path d="M0 -3L-10 31L0 24L10 31Z" stroke="#fffced" stroke-width="3.8" fill="#1e3737"/><path d="M0 -3L-10 31L0 24L10 31Z" stroke="#1e3737" stroke-width="1.4" fill="#1e3737"/><path d="M0 2V23L8 28Z" fill="#fffced"/></g></svg>`;
}
function legendOf(m){
 const signs=m.id==='egeo'?[['+','Liga de Atenas'],['-','Liga de Esparta']]:m.id==='filipo'?[['*','Liga de Corinto']]:[];
 return `<div class="claves"><div class="simbolos"><b>Referencias</b><span><i class="doble"></i>Lugar con obras</span><span><i class="sencillo"></i>Localidad</span>${signs.map(([k,t])=>`<span><i class="sencillo" style="background:${inkOf[k]}"></i>${t}</span>`).join('')}<span><i class="limite"></i>Límite aproximado</span><span><i class="rio"></i>Río</span></div>
 <div class="politica">${m.fills.map(([c,h,n])=>`<span><i style="background-color:${c}" class="trama${h}"></i>${e(n)}</span>`).join('')}<span><i style="background-color:#eae1cb"></i>Otros territorios</span></div></div>`;
}
function mapHTML(c){
 const ms=planosDe(c);
 return `<div class="miniAtlas"><a href="${mapUrl(ms[0])}">${terrain(ms[0],true)}</a>${ms.map(m=>`<a class="accesoMapa" href="${mapUrl(m)}"><b>${yearOf(m)}</b> ${e(m.title)} ${arrow}</a>`).join('')}</div>`;
}
const geoText=([x,y])=>[y,x].map((v,i)=>Math.abs(v).toFixed(2).replace('.',',')+'° '+(i?v<0?'O':'E':v<0?'S':'N')).join(' · ');
function sourcesMap(m){
 return `<details class="procedencia"><summary>Fuentes y criterios cartográficos <span>+</span></summary>
 <div><p><b>Territorios</b> · Adaptación de ${external('https://github.com/Seshat-Global-History-Databank/cliopatria','Seshat, Cliopatria')} (${external('https://doi.org/10.1038/s41597-025-04516-9','Bennett et al., 2025')}, ${external('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}). Selección por año, recorte, reproyección, generalización de límites y ajuste al litoral. Los registros resumen intervalos de duración variable. El beige reúne entidades sin destacar y áreas sin delimitación en la fuente.</p>
 <p><b>Base física</b> · ${external('https://www.naturalearthdata.com/','Natural Earth')}. Relieve, tierras y ríos a 1:10 millones. Lagos a 1:50 millones. El litoral y la hidrografía actuales sirven de referencia. Deltas, cauces y lagos pudieron ocupar otros lugares.</p>
 <p><b>Proyección</b> · Azimutal equidistante sobre WGS84, centro ${geoText(m.v)}. Escala válida desde el centro. Norte del meridiano central. Retícula de ${m.grid}°.</p>
 <p><b>Para contrastar y ampliar</b> · Las referencias complementarias pueden corresponder a otros años o escalas.</p>${m.refs.map(([t,url])=>external(url,t)).join('')}</div></details>`;
}
function atlas(){
 const work=params.get('obra'),m=LAMINAS.find(z=>z.id===params.get('mapa'))||LAMINAS.find(z=>z.spots.some(p=>p.w.includes(work)))||LAMINAS.find(z=>z.id==='egeo');
 const c=contexts[m.p],n=LAMINAS.indexOf(m),prev=LAMINAS.at(n-1),next=LAMINAS[(n+1)%LAMINAS.length];
 return `<div class="carta" id="map" data-chart="${m.id}">
 <div class="maptop"><div><div class="kicker">Atlas histórico · ${LAMINAS.length} láminas</div><h1>Mundo y contextos</h1></div>
 <div class="selector"><label>Período<select id="period">${opts(contexts.map((v,i)=>[String(i),v.label]),String(m.p))}</select></label>
 <label>Lámina<select id="chart">${LAMINAS.map((v,i)=>(i&&v.p===LAMINAS[i-1].p?'':(i?'</optgroup>':'')+`<optgroup label="${e(contexts[v.p].label)}">`)+`<option value="${v.id}" ${m===v?'selected':''}>${yearOf(v)} · ${e(v.title)}</option>`).join('')}</optgroup></select></label></div></div>
 <div class="mapstrip"><a href="${mapUrl(prev)}" aria-label="Anterior, ${e(prev.title)}" title="${e(prev.title)}">←</a>
 <div>${LAMINAS.filter(z=>z.p===m.p).map(z=>`<a href="${mapUrl(z)}" ${z===m?'aria-current="page"':''}><b>${yearOf(z)}</b> ${e(z.region)}</a>`).join('')}</div><a href="${mapUrl(next)}" aria-label="Siguiente, ${e(next.title)}" title="${e(next.title)}">→</a></div>
 <div class="mapgrid">
 <div class="hoja">
 <div class="toolsmap"><span class="numlam">${n2(n+1)} / ${LAMINAS.length}</span><h2>${e(m.title)} <em>· ${yearOf(m)}</em></h2>
 <div class="maptools"><button data-cmd="text" aria-pressed="true" aria-label="Mostrar u ocultar nombres" title="Nombres">Aa</button><button data-cmd="out" aria-label="Alejar" title="Alejar">−</button><button data-cmd="reset" aria-label="Restablecer encuadre" title="Restablecer encuadre">100%</button><button data-cmd="in" aria-label="Acercar" title="Acercar">+</button><button data-cmd="wide" aria-pressed="false" aria-label="Ampliar lámina" title="Ampliar lámina"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12"/></svg></button></div></div>
 <div class="franja" tabindex="0" aria-label="Mapa ampliable. Usá el zoom y arrastrá para desplazarte">${terrain(m)}</div>
 <div class="contextLink"></div>${legendOf(m)}
 <div class="piecarto">Atlas de Teoría Política · Cliopatria, Seshat (CC BY 4.0) y Natural Earth <a href="${mapSrc(m)}" download="${m.id}.webp">Base sin rótulos ↓</a></div>
 </div>
 <aside class="guiaMapa"><div class="kicker">Clave de lectura</div><h3>${e(m.q)}</h3><p>${e(m.text)}</p>
 <div class="puntos" id="s-obrasmapa"><b>Lugares y obras</b><div>${m.spots.map((p,i)=>p.w.length?`<button data-city="${i}">${e(p.n)} <sup>${p.w.length}</sup></button>`:'').join('')}</div></div>
 <div id="sitio" aria-live="polite"></div>
 </aside></div>
 <div class="mapnota"><div><h3>Cómo leer este corte</h3><p>${e(m.note)}</p><p class="origen">Los puntos sitúan escenas, debates y trayectorias. La fecha corresponde al mapa. Cada obra lleva su propia datación.</p><a href="#/${c.path}?s=tiempo">Cronología de la época ${arrow}</a></div>${sourcesMap(m)}</div>
 ${heading('Contextos históricos')}${contexts.map((z,j)=>`<div class="indiceCart"><a href="#/${z.path}"><small>${e(z.dates)}</small><h3>${e(z.label)} ${arrow}</h3></a><div>${LAMINAS.filter(v=>v.p===j).map(v=>`<a href="${mapUrl(v)}"><b>${yearOf(v)}</b> ${e(v.title)}</a>`).join('')}</div></div>`).join('')}
 </div>`;
}
function drawMap(){
 const root=$('#map'),m=LAMINAS.find(v=>v.id===root.dataset.chart),frame=$('.franja',root),svg=$('.terreno',root),tools=$('.maptools',root),wide=$('[data-cmd="wide"]',tools);
 let activeCity=0;
 const target=params.get('obra'),place=params.get('lugar');
 let zoom=1,start=null,suppress=false;
 const tab=$('.mapstrip [aria-current]',root);
 tab.parentNode.scrollLeft=tab.offsetLeft-(tab.parentNode.clientWidth-tab.clientWidth)/2;
 $('#period',root).onchange=ev=>location.hash=mapUrl(LAMINAS.find(v=>v.p===+ev.target.value));
 $('#chart',root).onchange=ev=>location.hash='#/mundo?mapa='+ev.target.value;
 function selectCity(i,center=false,write=false){
  let p=m.spots[i];if(!p?.w.length)return;activeCity=i;
  all('[data-city]',root).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.city===i)));
  let links=p.w.map(id=>W[id]).sort((a,b)=>Number(b.id===target)-Number(a.id===target)).map(w=>`<a href="#/${w.path}" class="fichaMapa ${w.id===target?'elegida':''}"><span>${e(w.authorLabel)} · ${e(w.dateLabel)}</span>${e(w.title)} ${arrow}</a>`).join('');
  $('#sitio',root).innerHTML=`<div class="sitioHead"><h3>${e(p.n)}</h3><span>${geoText(p.g)}</span></div><p>${e(p.note)}</p><div class="fichasMapa">${links}</div>`;
  $('.contextLink',root).innerHTML=`<button>${e(p.n)} · ${p.w.length} ${p.w.length===1?'obra':'obras'} ↓</button>`;
  if(write)history.replaceState(null,'',mapUrl(m)+'&lugar='+i);
  if(center&&zoom>1)frame.scrollTo(p.x/1100*svg.clientWidth-frame.clientWidth/2,p.y/688*svg.clientHeight-frame.clientHeight/2);
 }
 selectCity(place!==null&&m.spots[+place]?.w.length?+place:Math.max(0,m.spots.findIndex(p=>p.w.includes(target))));
 function scale(z,ax=.5,ay=.5){
  const u=(frame.scrollLeft+ax*frame.clientWidth)/svg.clientWidth,v=(frame.scrollTop+ay*frame.clientHeight)/svg.clientHeight;
  zoom=Math.max(1,Math.min(4,z));svg.style.width=(zoom*100)+'%';
  frame.scrollTo(u*svg.clientWidth-ax*frame.clientWidth,v*svg.clientHeight-ay*frame.clientHeight);
  frame.classList.toggle('ampliado',zoom>1);
  $('[data-cmd="reset"]',tools).textContent=Math.round(zoom*100)+'%';
  $('[data-cmd="out"]',tools).disabled=zoom===1;
  $('[data-cmd="in"]',tools).disabled=zoom===4;
 }
 function toggleWide(){
  const active=root.classList.toggle('extendido');
  wide.setAttribute('aria-pressed',active);wide.title=active?'Volver a la vista de lectura':'Ampliar lámina';wide.setAttribute('aria-label',wide.title);
  scale(1);
  if(active&&innerWidth<740){scale(Math.min(3,930/frame.clientWidth));selectCity(activeCity,true)}
  wide.focus({preventScroll:true});
 }
 scale(1);
 $('.contextLink',root).onclick=()=>{if(root.classList.contains('extendido'))toggleWide();$('#s-obrasmapa').scrollIntoView()};
 root.addEventListener('click',ev=>{
  let p=ev.target.closest('[data-city]'),btn=ev.target.closest('[data-cmd]');
  if(p&&!suppress)selectCity(+p.dataset.city,!svg.contains(p),true);
  if(!btn)return;
  switch(btn.dataset.cmd){
   case 'in':{const first=zoom===1&&innerWidth<740;scale(first?2:zoom*1.5);if(first)selectCity(activeCity,true);break}
   case 'out':scale(zoom/1.5);break;
   case 'reset':scale(1);break;
   case 'text':btn.setAttribute('aria-pressed',!svg.classList.toggle('silencio'));break;
   case 'wide':toggleWide();break;
  }
 });
 root.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&root.classList.contains('extendido'))toggleWide();
  if(!frame.contains(ev.target))return;
  if(['Enter',' '].includes(ev.key)&&ev.target.matches('[data-city]')){ev.preventDefault();selectCity(+ev.target.dataset.city,false,true)}
  if(ev.key==='+')scale(zoom*1.5);
  if(ev.key==='-')scale(zoom/1.5);
 });
 frame.ondblclick=ev=>{
  if(ev.target.closest('[data-city]'))return;
  const box=frame.getBoundingClientRect();scale(zoom>=4?1:zoom*1.5,(ev.clientX-box.left)/box.width,(ev.clientY-box.top)/box.height);
 };
 frame.onpointerdown=ev=>{
  suppress=false;if(zoom===1||ev.pointerType==='touch'||ev.button!==0)return;
  start=[ev.clientX,ev.clientY,frame.scrollLeft,frame.scrollTop];
 };
 frame.onpointermove=ev=>{
  if(!start||!ev.buttons)return;
  let dx=ev.clientX-start[0],dy=ev.clientY-start[1];
  if(Math.hypot(dx,dy)<4&&!suppress)return;
  suppress=true;frame.setPointerCapture(ev.pointerId);frame.scrollTo(start[2]-dx,start[3]-dy);
 };
 frame.onpointerup=frame.onpointercancel=()=>{start=null;setTimeout(()=>suppress=false,10)};
}

function graph(){
 const a=A['author:'+params.get('autor')]||A['author:platon'], ws=works(a),nodes=authorLinks(a);
 const options=vals(A).sort(alpha).map(o=>[o.slug,o.name]);
 const direct=b=>db.relations.find(r=>r.sourceType==='author'&&r.targetType==='author'&&[r.sourceId,r.targetId].includes(a.id)&&[r.sourceId,r.targetId].includes(b.id));
 const near=uniq(ws.flatMap(w=>related(w).map(r=>A[r.v.authorId]))).filter(b=>b!==a&&!nodes.includes(b));
 const group=b=>{let r=direct(b);
 if(!r)return uniq(works(b).flatMap(v=>[...v.conceptIds,...v.problemIds]).filter(k=>ws.some(w=>w.conceptIds.includes(k)||w.problemIds.includes(k)))).map(k=>label(get(k))).slice(0,2).join(' · ')||'Recorrido compartido';
 return r.predicate==='member_of'?'Autoría vinculada':r.status==='needs_review'?'Vínculo por investigar':r.predicate==='documented_influence'?'Posible influencia':cap(db.relationTypes[r.predicate].label)};
 const branch=b=>`<a class="node" href="#/explorar?autor=${b.slug}"><b>${e(b.name)}</b><span>${e(group(b))}</span></a>`;
 return wrap(intro('Genealogías','Red de autores','Elegí un nombre para centrar la red. Cada rama abre otra red. Los vínculos editoriales son hipótesis de lectura y requieren cotejo con las fuentes.')+
 `<div class="actions"><select id="net" aria-label="Autor central">${opts(options,a.slug)}</select><a href="#/visualizaciones" class="btn">Ver genealogías ${arrow}</a></div>
 <div class="network"><div><small>Vínculos editoriales</small>${nodes.map(branch).join('')||empty('Sin vínculos clasificados.')}</div>
 <div class="center"><small>Autoría central</small><h2>${link(a)}</h2><p>${e(ws[0].problemText)}</p>${link(a,'Abrir perfil →','btn')}</div>
 <div><small>Afinidades de lectura</small>${near.slice(0,5).map(branch).join('')||empty('Sin otras afinidades.')}</div></div>
 ${heading('Contrastar con '+a.name)}${[...nodes,...near.slice(0,5)].filter(b=>works(b)[0]!==ws[0]).map(b=>`<a class="question" href="${compareUrl([ws[0].id,works(b)[0].id])}">${e(b.name)} · ${e(works(b)[0].title)}${arrow}</a>`).join('')}`);
}
function compare(){
 if(params.has('obras'))selected=uniq(params.get('obras').split(',')).filter(k=>Object.hasOwn(W,k)).slice(0,4);
 else if(!selected.length)selected=['leviathan','locke','rousseau'];
 const ws=selected.map(k=>W[k]).filter(Boolean);
 const fields=[['Pregunta',w=>wiki(w.problemText)],['Tesis',w=>wiki(w.thesis)],['Contexto',w=>wiki(w.contextText)],['Vocabulario',w=>chips(w.conceptIds.map(get))],['Argumento',w=>list(guides[w.id].architecture,'ol')],['Controversia',w=>wiki(guides[w.id].debates[0])],['Lectura',w=>{let s=R.flatMap(r=>r.steps).find(s=>s[0]===w.id);return s?sourceLine(s)+para(s[2]):link(w,'Ver guía y bibliografía →')}]];
 const shared=common(ws,'conceptIds').concat(common(ws,'problemIds')).filter(x=>ws.every(w=>x.workIds.includes(w.id)));
 const rec=R.find(r=>ws.length>1&&ws.every(w=>r.workIds.includes(w.id)));
 const grid=ws.length?`<div class="tableScroll" tabindex="0"><table><thead><tr><th>Obra</th>${ws.map(w=>`<th><button data-remove="${w.id}" aria-label="Quitar ${e(w.title)}">${icon('x')}</button>${link(w)}<div>${e(w.authorLabel)} · ${e(w.dateLabel)}</div></th>`).join('')}</tr></thead><tbody>${fields.map(([title,fn])=>`<tr><th>${title}</th>${ws.map(w=>`<td>${fn(w)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty('Elegí una obra para empezar.');
 return wrap(intro('Mesa de lectura','Comparar obras','Elegí hasta cuatro textos. Leé cada fila como una pregunta común y seguí los enlaces para reconstruir los argumentos completos.')+
 `<div class="actions">${ws.length<4?`<select aria-label="Agregar una obra" id="pick">${opts([['','Agregar obra…'],...vals(W).filter(w=>!ws.includes(w)).sort((a,b)=>a.authorLabel.localeCompare(b.authorLabel,'es')).map(w=>[w.id,w.authorLabel+' · '+w.title])])}</select>`:''}${act('share','Copiar enlace','link')}${act('reset','Vaciar')}${act('print','Imprimir')}</div>
 ${ws.length>1?`<div class="callout"><small>Ejes compartidos</small>${shared.length?chips(shared):'<p>Sin etiquetas comunes. Compará qué problema construye cada texto.</p>'}${rec?para(rec.essay)+link(rec,'Abrir recorrido →'):''}</div>`:''}${grid}${heading('Comparaciones propuestas')}<div class="chips">${R.map(r=>`<a href="${compareUrl(r.workIds)}">${e(r.title)}</a>`).join('')}</div>`);
}
function notebook(){
 const bookmarks=saved.map(i=>paths.get(i.href?.slice(2))).filter(Boolean),hist=recent.map(i=>paths.get(i.href?.split('?')[0].slice(2))).filter(Boolean);
 const annotated=Object.keys(notes).filter(k=>paths.has(k)&&notes[k]);
 return wrap(intro('Biblioteca personal','Mi cuaderno','Tus notas, lecturas y archivos se conservan únicamente en este navegador. El archivo de notas incluye enlaces a las entradas guardadas.')+act('export','Exportar notas y enlaces','note')+
 heading('Recorridos en curso')+(R.some(r=>complete[r.id]?.length)?R.filter(r=>complete[r.id]?.length).map(r=>row(r,complete[r.id].length+' de 3 lecturas')).join(''):link(R[0],'Empezar el primer recorrido →','btn'))+
 heading('Anotaciones')+(annotated.map(k=>`<div class="callout"><h3>${link(paths.get(k))}</h3><p class="preserve">${e(notes[k])}</p><button class="btn" data-edit="${k}">Editar nota</button></div>`).join('')||empty('Usá Nota en cualquier entrada para registrar una idea o una pregunta.'))+
 heading('Guardados')+(bookmarks.length?rows(bookmarks):empty('Usá Guardar en una entrada para volver a encontrarla acá.'))+heading('Historial de lectura')+(hist.length?rows(uniq(hist)):empty('Las últimas entradas que abras aparecerán acá.')));
}
function research(){
 let q=params.get('q')||'';
 return wrap(intro('Investigación','Fuentes y artículos','Buscá literatura en catálogos académicos o accedé a repositorios y revistas de Argentina y del mundo.')+
 `<form id="papers"><input type="search" required aria-label="Consulta bibliográfica" value="${e(q)}" placeholder="Autor, título o palabras clave"><button class="btn primary">Buscar ${arrow}</button></form><div id="matches" aria-live="polite"></div>`+
 heading('Directorio')+`<div class="tiles">${SOURCES.map(([t,u,d],i)=>`<div><h3>${external(u,t)}</h3><p>${e(i?d:'Índice de trabajos y autores académicos.')}</p></div>`).join('')}</div>`);
}
async function papers(){
 let q=$('#papers input').value.trim();if(!q)return;
 const root=$('#matches'),token=encodeURIComponent(q);
 history.replaceState(null,'','#/papers?q='+token);
 root.innerHTML=`<div class="chips">${[['Google Académico','https://scholar.google.com/scholar?q='],['CONICET Digital','https://ri.conicet.gov.ar/simple-search?query='],['Revistas UBA','https://www.google.com/search?q=site%3Apublicaciones.sociales.uba.ar+'],['SciELO','https://search.scielo.org/?lang=es&q='],['OpenAlex','https://openalex.org/works?search=']].map(([t,u])=>external(u+token,t)).join('')}</div><div class="live">Consultando OpenAlex…</div>`;
 const box=$('.live',root);
 try{
 const res=await fetch('https://api.openalex.org/works?per_page=10&search='+token,{signal:AbortSignal.timeout(7500)});
 if(!res.ok)throw Error();
 const data=await res.json();
 box.innerHTML=data.results.map(r=>`<p>${external(r.doi||r.id,r.display_name)}<br>${e(r.authorships?.slice(0,4).map(a=>a.author.display_name).join(', '))} · ${e(r.publication_year)}</p>`).join('')||'Sin resultados en OpenAlex.';
 }catch{box.textContent='OpenAlex no respondió a la consulta integrada. Los enlaces de arriba abren tu búsqueda directamente en cada catálogo.'}
}
function resources(){
 if(route==='disciplina')return wrap(intro('Investigación','Disciplina hoy','Mapa de enfoques y directorio de consulta. Las afiliaciones y actividades del relevamiento pueden cambiar.')+heading('Enfoques')+METHODS.map(([t,d])=>fold(t,para(d))).join('')+heading('Centros e instituciones')+HUBS.map(o=>fold(o.name,para([o.place,o.method,(o.people||[]).join(' · ')])+external(o.url,'Sitio institucional'))).join('')+heading('Asociaciones y redes')+ASSOCIATIONS.map(o=>fold(o.name,para(o.desc)+external(o.url,'Consultar'))).join('')+heading('Archivo de encuentros')+EVENTS.map(o=>fold(o.name,para([o.date+' · '+o.place,o.desc])+external(o.url,'Programa'))).join(''));
 if(route==='guias')return wrap(intro('Método','Guías del canon','Compará cómo tres grandes historias organizan la disciplina. Después aplicá sus criterios a una misma obra.')+GUIDES.map(([a,t,d],i)=>`<div class="callout"><small>${e(a)}</small><h2>${e(t)}</h2>${para(d)}${para(['En República, ¿la pregunta por la justicia admite una respuesta válida también fuera de Atenas?','¿Qué instituciones de la polis y qué experiencia de conflicto permitieron que surgiera esa pregunta?','¿Qué se vuelve visible al imaginar la ciudad como un alma ampliada? ¿Qué se pierde al hacerlo?'][i])}</div>`).join('')+link(W.republic,'Aplicar las tres lecturas a República →','btn'));
 return wrap(intro('Acerca del proyecto','Criterios editoriales','¿Qué hace un texto cuando vuelve discutibles las razones para mandar y obedecer?')+`<article class="method"><h2>Una historia abierta</h2><p>Una petición, un tratado y una conferencia pública hacen cosas distintas con la palabra. Este Atlas los lee en sus situaciones históricas y los reúne cuando permiten formular una pregunta compartida. El criterio de inclusión es el trabajo que cada texto hace sobre el orden político. El canon también forma parte de la discusión.</p>
 <h2>Cómo usar las fichas</h2><p>Las tesis, clases y definiciones son reconstrucciones editoriales. Una lectura posible nunca reemplaza la consulta de la fuente primaria. Las fechas indican composición, circulación o edición original según el caso. Las autorías incluyen tradiciones, compilaciones y colaboradores.</p>
 <p>Los recorridos señalan un pasaje y distinguen textos, estudios y registros bibliográficos. Las páginas cambian entre traducciones. Para citar una obra revisá el pasaje en tu edición y consigná traductor, año, editorial y localizador. El botón Citar identifica la entrada digital consultada.</p>
 <h2>Qué significa un enlace</h2><p>Los enlaces dentro de los párrafos reconocen nombres y términos. Las afinidades de lectura reúnen temas o recorridos compartidos. La red conserva hipótesis editoriales del Atlas sobre recepción y crítica. Establecer influencia histórica requiere indicios de acceso y apropiación, por ejemplo una cita, una traducción o una carta.</p>
 <h2>Alcance y créditos</h2><p>Las selecciones y bibliografías están abiertas a revisión. Los directorios registran instituciones y encuentros del relevamiento original. Los grabados son ilustraciones contemporáneas generadas con IA. Las fronteras se adaptaron de ${external('https://doi.org/10.1038/s41597-025-04516-9','Cliopatria · Seshat')} (CC BY 4.0). La base física procede de ${external('https://www.naturalearthdata.com/','Natural Earth')} a escalas 1:10 y 1:50 millones. Cada lámina incluye su ficha técnica. Tipografías Lora y DM Sans con licencia OFL.</p>
 <p>Las notas y ediciones que agregues quedan en tu navegador. Las búsquedas bibliográficas externas envían a los servicios elegidos los términos consultados.</p></article>`);
}
function openPanel(title,body){
 panel.innerHTML=`<div class="panelTitle"><h2 id="tituloPanel">${e(title)}</h2>${act('close','','x','plain','Cerrar')}</div>${body}`;
 if(!panel.open)panel.showModal();
}
function showSearch(q=''){
 openPanel('Buscar en el Atlas',`<label class="global">${icon('search')}<input type="search" id="lookup" autocomplete="off" aria-label="Buscar" placeholder="Ej. democracia, Perón, República…" value="${e(q)}"></label><div id="suggest"></div>`);$('#lookup').focus();$('#lookup').setSelectionRange(q.length,q.length);suggest();
}
function suggest(){
 const q=$('#lookup').value,items=q?search(q):[W.republic,A['author:aristoteles'],C['concept:justicia'],R[2],W.polybius,C['concept:libertad'],R[1]];
 $('#suggest').innerHTML=`<div class="count" role="status">${q?items.length+' resultados'+(items.length>40?' · Primeros 40':''):'Sugerencias'}</div>`+items.slice(0,40).map(x=>`<a class="hit" href="#/${x.path}"><small>${x.kind}</small><span>${e(label(x))}${x.authorLabel?'<em>'+e(x.authorLabel)+'</em>':''}</span>${arrow}</a>`).join('')+(items.length?'':empty('Probá con otro término o con menos palabras.'));
}
let noteKey='';
function note(x){noteKey=x.path;openPanel('Nota de lectura',`<p>${e(label(x))}</p><textarea id="note" aria-label="Tu nota" placeholder="Escribí una pregunta, un pasaje o una hipótesis…">${e(notes[x.path])}</textarea><div class="actions">${act('write','Guardar nota','check','btn primary')}${notes[x.path]?act('erase','Eliminar'):''}</div>`);$('#note').focus()}
function citation(){
 const date=new Date(),m=date.toLocaleDateString('es-AR',{year:'numeric',month:'long',day:'numeric'}),url=base()+href(current),t=label(current);
 const apa=`Atlas de Teoría Política. (s. f.). ${t}. Recuperado el ${m}, de ${url}`;
 const chic=`Atlas de Teoría Política. “${t}”. Consultado el ${m}. ${url}.`;
 const bib=`@misc{atlas-${slug(t)},\n  author = {{Atlas de Teoría Política}},\n  title = {{${t}}},\n  url = {${url}},\n  note = {Consulta del ${m}}\n}`;
 openPanel('Citar esta entrada',`<p>Estas referencias corresponden a la ficha del Atlas. Para citar el texto original, usá la edición que leíste.</p><select id="format" aria-label="Formato de cita">${opts([['apa','APA 7'],['chicago','Chicago'],['bibtex','BibTeX']])}</select><textarea id="citeText" aria-label="Referencia" readonly></textarea>${act('copy','Copiar cita','link','btn primary')} ${act('url','Copiar enlace')}`);
 const change=()=>$('#citeText').value={apa,chicago:chic,bibtex:bib}[$('#format').value];$('#format').onchange=change;change();
}
async function copy(t){try{await navigator.clipboard.writeText(t);panel.close();toast('Copiado al portapapeles')}catch{openPanel('Copiá el texto',`<textarea id="manual" readonly>${e(t)}</textarea>`);$('#manual').select()}}
function download(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function exportNotes(){
 const body=['# Mi cuaderno · Atlas de Teoría Política',...saved.map(s=>'['+s.title+']('+base()+s.href+')'),...Object.entries(notes).filter(([k])=>paths.has(k)).map(([k,t])=>'## ['+label(paths.get(k))+']('+base()+'#/'+k+')\n\n'+t),...R.filter(r=>complete[r.id]?.length).map(r=>r.title+' · '+complete[r.id].map(i=>r.steps[i][1]).join(', '))];
 download('Cuaderno-Atlas.md',new Blob([body.join('\n\n')],{type:'text/markdown;charset=utf-8'}))
}
// Reutiliza los datos IndexedDB de las ediciones anteriores.
function personal(id,op='get',value){
 return new Promise((resolve,reject)=>{let q=indexedDB.open('atlas-teoria-politica',1);
 q.onupgradeneeded=()=>q.result.createObjectStore('primaryTexts',{keyPath:'workId'});q.onerror=()=>reject(q.error);
 q.onsuccess=()=>{const con=q.result,tx=con.transaction('primaryTexts',op==='get'?'readonly':'readwrite'),r=tx.objectStore('primaryTexts')[op](value||id);tx.oncomplete=()=>{con.close();resolve(r.result)};tx.onabort=()=>reject(tx.error)};
 });
}
async function personalUI(id){
 const div=$('#personal');
 try{const rec=await personal(id);if(!div.isConnected)return;
 div.innerHTML=`<p class="hint">Tu edición se guarda sólo en este navegador.</p>${rec?e(rec.name)+' '+act('fileopen','Abrir')+' '+act('filedel','Quitar'):''}<label class="btn">${rec?'Reemplazar':'Agregar mi edición'}<input type="file" accept=".pdf,.txt,.epub,.md" hidden></label>`;
 $('input',div).onchange=async ev=>{let f=ev.target.files[0];if(!f)return;try{await personal(id,'put',{workId:id,name:f.name,blob:f,type:f.type,updatedAt:Date.now()});if(div.isConnected)personalUI(id)}catch{toast('No se pudo guardar el archivo. Revisá el espacio disponible.')}};
 if(rec){$('[data-do=filedel]',div).onclick=async()=>{if(confirm('¿Quitar la edición guardada de esta obra?')){await personal(id,'delete');if(div.isConnected)personalUI(id)}};
 $('[data-do=fileopen]',div).onclick=()=>{if(rec.blob.type==='application/pdf'){let u=URL.createObjectURL(rec.blob);window.open(u,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(u),90000)}else download(rec.name,rec.blob)}}
 }catch{div.textContent='Este navegador no permite guardar archivos locales.'}
}
function compareWith(ids){
 const value=uniq(ids).slice(0,4);save('compare',value);location.hash=compareUrl(value);
}
let speaking=false;
function speak(b){
 if(!window.speechSynthesis){toast('Este navegador no ofrece lectura en voz alta');return}
 if(speaking){speechSynthesis.cancel();speaking=false;b.textContent='Escuchar';return}
 let queue=[current.title,current.thesis,...guides[current.id].summary,...guides[current.id].architecture].flatMap(t=>t.match(/.{1,180}(?:\s+|$)/g)||[t]);
 speaking=true;b.textContent='Detener audio';
 function next(){if(!speaking||!b.isConnected)return;if(!queue.length){speaking=false;b.textContent='Escuchar';return}
 let u=new SpeechSynthesisUtterance(queue.shift());u.lang='es-AR';u.onend=next;u.onerror=()=>{if(b.isConnected&&speaking){toast('No hay una voz disponible.');speaking=false;b.textContent='Escuchar'}};speechSynthesis.speak(u)}
 next();
}
function goSection(){
 const id=params.get('s'),s=id&&document.getElementById('s-'+id);
 if(s){s.scrollIntoView({block:'start'});s.setAttribute('tabindex','-1');s.focus({preventScroll:true})}
 else window.scrollTo(0,0);
 track();
}
function track(){
 const sections=all('article section'),at=sections.filter(s=>s.getBoundingClientRect().top<145).at(-1)||sections[0];
 if(at)all('[data-section]').forEach(a=>a.classList.toggle('active',a.dataset.section===at.id.slice(2)));
 $('#progress').style.width=(sections.length?Math.min(100,scrollY*100/Math.max(1,document.documentElement.scrollHeight-innerHeight)):0)+'%';
}
function render(){
 const [p,q]=location.hash.replace(/^#\/?/,'').split('?');params=new URLSearchParams(q);let old=current;
 try{route=decodeURIComponent(p)||'inicio'}catch{route='error'}
 route=route==='conceptos'?'enciclopedia':route;
 current=paths.get(route);
 panel.close();$('#vista').hidden=true;clearTimeout(tipTimer);
 if(current&&old===current){goSection();return}
 if(speaking){speaking=false;window.speechSynthesis?.cancel()}
 main.classList.remove('focus');header();
 const cat=Object.keys(sets).find(tag=>sets[tag][3]===route),screens={inicio:home,mundo:atlas,comparar:compare,explorar:graph,cuaderno:notebook,papers:research,guias:resources,criterios:resources,disciplina:resources};
 main.innerHTML=current?article(current):Object.hasOwn(screens,route)?screens[route]():cat?listing(cat):wrap(intro('404','Entrada no encontrada','Revisá la dirección o buscá en la enciclopedia.')+act('search','Buscar','search'));
 document.title=route==='inicio'?'Atlas de Teoría Política':$('h1').textContent+' · Atlas de Teoría Política';
 if(current){recent=[item(current),...recent.filter(k=>k.href!==href(current))].slice(0,20);save('recent',recent)}
 if($('#filters'))filter();
 if($('#personal'))personalUI(current.id);
 if($('#avance'))markRead();
 if($('#map'))drawMap();
 if($('#papers')&&params.get('q'))papers();
 if(route==='comparar'&&params.has('obras'))save('compare',selected);
 main.focus({preventScroll:true});goSection();
}
const closeMenus=()=>{all('header details').forEach(d=>d.open=false);$('header nav').classList.remove('open')};
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a'),b=ev.target.closest('button,[data-place]'),d=ev.target.closest('header details');
 if(!ev.target.closest('header nav')&&b?.dataset.do!=='menu')closeMenus();
 if(d)all('header details').filter(s=>s!==d).forEach(s=>s.open=false);
 if(ev.target===panel){let r=panel.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)panel.close()}
 if(a){
  if(a.matches('.skip')){ev.preventDefault();main.focus();return}
  if(a.hash===location.hash&&a.origin===location.origin&&!ev.metaKey&&!ev.ctrlKey){ev.preventDefault();panel.close();closeMenus();goSection()}
  return;
 }
 if(!b)return;const o=b.dataset;
 if(o.read!==undefined){const v=+o.read,k=current.id,s=complete[k]||[];complete[k]=s.includes(v)?s.filter(i=>i!==v):[...s,v];save('complete',complete);markRead()}
 if(o.answer!==undefined){
 const right=current.answer===+o.answer;all('[data-answer]').forEach(x=>x.className=x===b?(right?'correct':'wrong'):'');
 $('#feedback').textContent=right?'Correcto. '+current.reason:'Revisá la inferencia. '+current.reason;
 }
 if(o.remove)compareWith(selected.filter(k=>k!==o.remove));
 if(o.edit)note(paths.get(o.edit));
 switch(o.do){
 case 'menu':$('header nav').classList.toggle('open');break;
 case 'dark':dark=!dark;save('dark',dark);header();track();break;
 case 'top':scrollTo({top:0,behavior:'smooth'});break;
 case 'search':showSearch();break;
 case 'close':panel.close();break;
 case 'clear':history.replaceState(null,'','#/'+route);render();break;
 case 'more':case 'less':size=Math.min(26,Math.max(16,size+(o.do==='more'?1:-1)));save('font',size);document.documentElement.style.setProperty('--size',size+'px');break;
 case 'focus':main.classList.toggle('focus');b.textContent=main.classList.contains('focus')?'Volver':'Lectura';break;
 case 'save':saved=bookmark(current)?saved.filter(s=>s.href!==href(current)):[item(current),...saved];save('saved',saved);b.outerHTML=savebtn(current);break;
 case 'compare':compareWith(selected.includes(current.id)?selected:[current.id,...selected]);break;
 case 'share':copy(base()+compareUrl(selected));break;
 case 'print':window.print();break;
 case 'reset':compareWith([]);break;
 case 'export':exportNotes();break;
 case 'note':note(current);break;
 case 'erase':if(confirm('¿Eliminar esta nota?')){delete notes[noteKey];save('notes',notes);panel.close();if(route==='cuaderno')render()}break;
 case 'write':notes[noteKey]=$('#note').value.trim();if(save('notes',notes)){panel.close();toast('Cuaderno actualizado');if(route==='cuaderno')render()}break;
 case 'cite':citation();break;
 case 'copy':copy($('#citeText').value);break;
 case 'url':copy(location.href);break;
 case 'speech':speak(b);break;
 }
});
document.addEventListener('submit',ev=>{
 ev.preventDefault();const f=ev.target;
 if(f.id==='heroform')showSearch($('#homeQuery').value);
 if(f.id==='papers')papers();
 if(f.id==='pair'){const ids=all('select',f).map(v=>v.value);if(ids[0]===ids[1])toast('Elegí dos obras distintas');else compareWith(ids)}
});
document.addEventListener('input',ev=>{
 let el=ev.target;
 if(el.id==='homeQuery'){showSearch(el.value);el.value=''}
 else if(el.id==='lookup')suggest();
 else if(el.closest('#filters'))filter(true);
});
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.id==='net')location.hash='#/explorar?autor='+el.value;
 if(el.id==='pick'&&el.value)compareWith([...selected,el.value]);
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){closeMenus();hideTip()}
 if(((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'||ev.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName))&&!panel.open){ev.preventDefault();showSearch()}
 if(!panel.open||!$('#lookup'))return;
 if(ev.key==='Enter'&&ev.target.id==='lookup'){$('.hit')?.click();ev.preventDefault()}
 if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
 const xs=[$('#lookup'),...all('.hit')];xs[(xs.indexOf(ev.target)+(ev.key==='ArrowUp'?-1:1)+xs.length)%xs.length].focus();ev.preventDefault()
 }
});
function hideTip(){clearTimeout(tipTimer);$('#vista').hidden=true}
document.addEventListener('pointerover',ev=>{
 const a=ev.target.closest('article a[data-entry]');hideTip();
 if(!a||ev.pointerType!=='mouse')return;
 tipTimer=setTimeout(()=>{let x=paths.get(a.dataset.entry),box=$('#vista'),r=a.getBoundingClientRect();
 box.innerHTML=`<small>${x.kind}</small><h3>${e(label(x))}</h3><p>${e(desc(x))}</p>`;box.hidden=false;
 box.style.left=Math.max(10,Math.min(innerWidth-box.offsetWidth-12,r.left))+'px';box.style.top=(r.bottom+box.offsetHeight+15>innerHeight?Math.max(10,r.top-box.offsetHeight-8):r.bottom+8)+'px'},300)
});
window.addEventListener('scroll',()=>{hideTip();track()},{passive:true});
window.addEventListener('hashchange',render);
window.Atlas={entries,search,contexts,render};
render();
})();
