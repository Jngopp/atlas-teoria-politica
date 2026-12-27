(()=>{
'use strict';
const $=s=>document.querySelector(s), key='zhengdu-study-2', day=86400000;
const def=()=>({log:[],deck:[],index:0,step:0,help:[],answer:null});
let data=def(),cat=[],current=0,query='',limit=24;
try{data=JSON.parse(localStorage.getItem(key))||data}catch{alert('No se pudo leer el historial nuevo. Revisá el almacenamiento.');return}
function persist(){try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('No se pudo guardar en este dispositivo. Exportá el progreso antes de salir.')}}
const css=document.createElement('style');
css.textContent=`
#app{padding-bottom:104px}.topbar .stats{display:none}
#lookup,.zd button{border:1px solid #dcd6c7;border-radius:12px;background:#fffef9;color:#203e3c;padding:11px 14px;font-weight:600;min-height:44px}
#lookup{background:#193f3b;color:white;font-size:14px}
.zd{margin:16px;color:#203e3c;line-height:1.55}.zd h1,.zd h2{font:600 29px/1.2 Georgia,serif;margin:10px 0 15px}.zd h2{font-size:22px}
.zd article,.zd details{background:#fffefa;padding:18px;border:1px solid #e6dccb;border-radius:17px;margin:14px 0}
.zd .ink{position:relative;overflow:hidden;background:linear-gradient(120deg,#112f30,#235752);color:#fffaf0;padding:25px}
.zd .ink:after{content:'讀';font:180px/1 serif;color:#ffffff0e;position:absolute;right:3px;top:0;pointer-events:none}
.zd .ink p{max-width:460px}.zd .label{font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#a14730}.zd .ink .label{color:#efcf94}
.zd button:hover,.zd button:focus-visible{outline:2px solid #b27946}.zd .go{background:#ad402d;color:white;border-color:transparent}.zd .ink .go{background:#f3dba9;color:#173936}
.zd .row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.zd .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px}
.zd .grid button{text-align:left}.zd .cn{font:500 29px/1.8 "Noto Serif SC",serif;overflow-wrap:anywhere}.zd .muted{color:#626d67;font-size:14px}
.zd input,.zd textarea{width:100%;background:white;border:1px solid #acbcb3;padding:14px;font:inherit;border-radius:12px;color:#203e3c}
.zd .option{display:block;width:100%;text-align:left;margin:8px 0}.zd summary{cursor:pointer;font-weight:700}.zd progress{width:100%;accent-color:#ad402d}
.zd .right{background:#e2f2e7}.zd .wrong{background:#fbe4d6}.zd .token{padding:4px;border:0;font-size:22px}.zd .sel{background:#f8d397}.zd .entry{border-bottom:1px solid #dedacd;padding:16px 0}.zd .entry b{color:#a14730}
#app .bottom-nav{display:grid;grid-template-columns:repeat(5,1fr)}#app .bottom-nav button{font-size:18px;min-width:0}#app .bottom-nav span{font-size:11px}
.zd .route{display:grid;grid-template-columns:34px 1fr 14px;gap:10px;align-items:center}
.zd .route i{font:600 15px system-ui;color:#a13c26;background:#f7e9df;border-radius:10px;padding:7px 0;text-align:center}
.zd .route small{display:block;font-size:14px;font-weight:400;color:#56665e}
.zd .route.active{border-color:#357065;background:#f1f7f2}
.zd .route.active i{color:#fff;background:#24534a}
.zd .route:after{content:'›';font-size:22px}
.zd .grid b{color:#a13c26;font-size:19px}
#sizezh{background:#fffdf9;border:1px solid #dcd6c7;border-radius:12px;min-width:44px;height:44px;font-size:17px;color:#1b443e;margin-left:auto;margin-right:7px}
#app .topbar{gap:4px}
#app .brand{padding:0}
body.bigzh .zd .cn,body.bigzh .read-cn,body.bigzh .rd-layer-text,body.bigzh .th-excerpt{font-size:34px!important;line-height:1.65}
body.bigzh .zd .token{font-size:29px}
#sizezh[aria-pressed=true]{background:#f6dfc1}
dialog::backdrop{background:#102c2b80}
@media(max-width:720px){
html{scroll-padding:66px 0 82px;-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{--muted:#615c55;--bg:#faf7f0}
body:has(dialog[open]),body:has(#modal:not(.hidden)){overflow:hidden}
#app{min-height:100dvh;padding-bottom:calc(72px + env(safe-area-inset-bottom))}
#app .topbar{padding:calc(5px + env(safe-area-inset-top)) 13px 5px;background:#faf7f0fa}
#app .brand{font-size:16px;min-height:44px}
#lookup{font-size:14px;padding:8px 11px}
#app .bottom-nav{height:calc(62px + env(safe-area-inset-bottom));padding:4px 7px calc(4px + env(safe-area-inset-bottom));gap:2px}
#app .bottom-nav button{display:flex;flex-direction:column;gap:1px;justify-content:center;align-items:center;padding:2px 0;font:600 19px/1.15 serif;color:#5d6763}
#app .bottom-nav span{font:600 12px/1.3 system-ui;margin:0}
#app .bottom-nav .active{background:#e1ede7;color:#17483e}
.screen,.zd{margin:0;padding:10px clamp(12px,3.7vw,20px) 15px;overflow-wrap:anywhere;line-height:1.48}
.zd article,.zd details,.card,.unit-card,.read-card,.smart-card{margin:8px 0;padding:13px;border-radius:15px}
.zd .ink,.screen .hero{margin:0 0 10px;padding:16px;border-radius:18px;background:linear-gradient(120deg,#123734,#28594f)}
.zd .ink:after{font-size:140px}
.zd h1,.screen .hero h1{font-size:clamp(23px,6.3vw,29px);margin:6px 0}
.zd h2,.screen .section-title{font:700 19px/1.28 system-ui;margin:16px 0 9px}
.zd p,.screen .hero p{margin:7px 0 10px;font-size:16px;line-height:1.5}
.zd .ink p{font-size:15px;max-width:88%}
.zd .label{font-size:12px;letter-spacing:1px}
.zd .ink .go{width:100%;margin-top:3px}
.zd .row{gap:6px;margin:9px 0}
.zd .row button{flex:1 1 auto}
.zd button{padding:9px 11px;font-size:15px;line-height:1.35}
.zd .option{margin:7px 0;font-size:16px;padding:12px}
.zd .route{padding:10px;gap:9px}
.zd .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.zd .grid button{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 10px}
.zd .cn,.read-cn{font-size:clamp(24px,6.8vw,30px);line-height:1.62;overflow-wrap:anywhere}
.zd .token{font-size:23px;padding:5px;min-width:44px;background:#f3f3eb;margin:2px}
.zd .token.sel{background:#ffd58e}
.zd .muted,.note,.read-pinyin,.translation,.unit-head small,.word-entry small,.hanzi-card small{font-size:14px;line-height:1.48}
.screen button,.shell button{min-height:44px}
.screen input,.screen select,.shell input,.shell textarea,.screen textarea,.zd input{font-size:16px;max-width:100%;min-height:44px}
.unit-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
.unit-actions button,.unit-actions small,.rd-layer-actions button,.cc-supp button,.th-era-tabs button{font-size:14px;line-height:1.35}
.unit-actions br{display:none}
.unit-actions small{margin-left:6px;font-weight:500}
.unit-head{gap:9px}.unit-num{width:36px;height:36px}
.shell{padding:0 13px calc(20px + env(safe-area-inset-bottom));min-height:100dvh;overflow-wrap:anywhere}
.modal-top{padding:calc(4px + env(safe-area-inset-top)) 0 5px;margin-bottom:10px}
.close-btn{min-width:44px}
.th-era-tabs{position:static;grid-template-columns:repeat(3,minmax(0,1fr))}
.rd-layer-actions,.tools-row,.cc-scope,.skill-grid,.rd-bench-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.smart-grid,.rd-assist{grid-template-columns:repeat(3,minmax(0,1fr))}
.screen button,.shell button,.screen div,.shell div,.zd button{min-width:0;overflow-wrap:anywhere}
.shell .close-btn{min-width:44px}
.zd button.token{min-width:44px}
dialog[open]{width:100%!important;max-width:100%;max-height:100dvh!important;height:100dvh;margin:0!important;border-radius:0!important;overscroll-behavior:contain}
dialog .zd{padding:0 14px calc(24px + env(safe-area-inset-bottom))}
.zd .searchtop{position:sticky;top:0;background:#fffaf1;padding:calc(6px + env(safe-area-inset-top)) 0 9px;border-bottom:1px solid #dbd8cb;z-index:2}
.zd .searchtop .row{margin:0 0 6px;align-items:center;justify-content:space-between}
.zd .searchtop button{flex:none;border:0;background:transparent;padding:6px;color:#19524a}
.zd .searchtop h2{margin:0;font-size:17px}
.zd #findzh{padding:10px 12px}
.zd .entry{padding:10px 0}
.zd .entry .row{margin:7px 0 3px}
.zd .entry p{margin:4px 0;font-size:15px}
.zd .entry small{color:#665e55;font-size:13px}
.zd #matches .cn{font-size:26px}
@media(max-width:379px){#app .brand span+span{display:none}.zd .grid button{font-size:14px;gap:6px;padding:7px}.zd .searchtop h2{font-size:15px}.zd .searchtop button{font-size:14px}.rd-bench-grid,.tools-row,.th-concepts{grid-template-columns:1fr}.smart-grid{grid-template-columns:1fr 1fr}}
@media(max-height:480px){.zd .searchtop .row{display:flex}.zd .searchtop{position:static}#app .topbar{position:static}}
}
.quickjump{display:none}
@media(max-width:720px){
.quickjump{display:block;margin:10px 14px 0}
.quickjump select{width:100%;min-height:46px;border:1px solid #cedad1;border-radius:12px;background:#fffefa;color:#204138;font:600 16px system-ui;padding:8px 12px}
.unit-card.fold>:not(.unit-head){display:none}
.unit-card .unit-head[role=button]{align-items:center;cursor:pointer;min-height:44px}
.unit-card .unit-head[role=button]:after{content:'−';font-size:22px;margin-left:auto;color:#235249}
.unit-card.fold .unit-head:after{content:'+'}
.unit-card.fold{padding:9px 12px}
.unit-card .unit-head[role=button]:focus-visible{outline:2px solid #235249}
}
`;document.head.append(css);
const rows=`人民|rénmín|pueblo, población|人民代表|representante del pueblo
政府|zhèngfǔ|gobierno, poder ejecutivo|地方政府|gobierno local
国家|guójiā|Estado, país, nación|国家权力|poder del Estado
民主|mínzhǔ|democracia, democrático|民主制度|sistema democrático
政治|zhèngzhì|política, político|政治权力|poder político
政策|zhèngcè|política pública, medida|教育政策|política educativa
权利|quánlì|derecho, derechos|公民的权利|derechos del ciudadano
权力|quánlì|poder, potestad, autoridad|政府的权力|poder del gobierno
法律|fǎlǜ|ley, leyes, derecho|遵守法律|respetar la ley
公民|gōngmín|ciudadano, ciudadanía
选举|xuǎnjǔ|elección, elecciones, elegir
投票|tóupiào|votar, voto
自由|zìyóu|libertad, libre
社会|shèhuì|sociedad
政党|zhèngdǎng|partido político
宪法|xiànfǎ|constitución
主权|zhǔquán|soberanía
中国|Zhōngguó|China
你好|nǐ hǎo|hola, saludo
谢谢|xièxie|gracias
我|wǒ|yo, me
你|nǐ|vos, tú
谁|shéi|quién
来|lái|venir, encargarse de una acción
决定|juédìng|decidir, decisión|谁来决定？|¿Quién decide?
可以|kěyǐ|poder, tener permiso
必须|bìxū|deber, tener que
不能|bù néng|no poder
委员会|wěiyuánhuì|comisión, comité
方案|fāng'àn|plan, propuesta
讨论|tǎolùn|debatir, discutir
通过|tōngguò|aprobar, atravesar, por medio de|通过方案|aprobar una propuesta
但是|dànshì|pero, sin embargo
批准|pīzhǔn|autorizar, aprobar
提出|tíchū|proponer, presentar
这个|zhège|este, esta
社稷|shèjì|altares de la tierra y los granos, Estado en contexto clásico
贵|guì|valioso, caro
轻|qīng|ligero, de menor peso
君|jūn|soberano, señor
民|mín|pueblo, gobernados
买|mǎi|comprar
卖|mài|vender
书|shū|libro
水|shuǐ|agua
家|jiā|casa, familia
朋友|péngyou|amigo, amiga
学习|xuéxí|estudiar, aprender
中文|Zhōngwén|chino, idioma chino`.split('\n').map(l=>l.split('|'));
const norm=s=>String(s).toLowerCase().replace(/u:|ü|ǚ|ǘ|ǜ|ǖ/g,'v').replaceAll('ñ','~n').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),pin=s=>norm(s).replace(/[\s'’1-5-]/g,'');
function build(){
 const map=new Map();
 function add(h,p,m,source,ex,tr){
 if(!h||!m)return;
 const id=h+'|'+pin(p||'');let o=map.get(id);
 if(!o){o={h,p,m,source,ex,tr};map.set(id,o)}
 else if(!o.m.includes(m))o.m+=' · '+m;
 }
 rows.forEach(([h,p,m,e,t])=>add(h,p,m,'Uso y contexto',e,t));
 ZhengduTheory.data.modules.forEach(u=>u.concepts.forEach(([h,p,m])=>add(h,p,m,u.title)));
 [...allWords(),...allChars()].forEach(o=>add(o.h,o.p,o.m,o.foundation?'HSK '+o.level:'Curso'));
 cat=[...map.values()].map((o,i)=>({...o,i,n:norm(o.m),py:pin(o.p||'')}));
}
const B=(a,t,c='')=>`<button class="${c}" data-do="${a}">${t}</button>`,row=(...a)=>'<div class="row">'+a.join('')+'</div>';
const lookup=document.createElement('button');lookup.id='lookup';lookup.textContent='⌕  Diccionario';$('.topbar').append(lookup);
const size=document.createElement('button');size.id='sizezh';size.title='Ampliar o reducir caracteres chinos';size.setAttribute('aria-label',size.title);
function font(large){document.body.classList.toggle('bigzh',large);size.textContent=large?'字−':'字+';size.setAttribute('aria-pressed',String(large))}
font(!!data.large);size.onclick=()=>{data.large=!data.large;font(data.large);persist()};lookup.before(size);
const dialog=document.createElement('dialog');dialog.style='width:min(94vw,680px);border:0;padding:0;border-radius:20px;max-height:88dvh;background:#fffaf1';document.body.append(dialog);
function dictionary(q=''){
 query=q;limit=24;
 dialog.innerHTML='<div class="zd"><div class="searchtop">'+row(B('close','← Volver'),'<h2>Diccionario</h2>',B('saved','★ Guardadas'))+'<input type="search" id="findzh" aria-label="Buscar palabra" placeholder="pueblo, 人民 o renmin"></div>'+row(...['democracia','poder','人民','hola'].map(t=>B('q:'+t,t)))+'<div id="matches"></div></div>';
 dialog.showModal();dialog.scrollTop=0;const input=$('#findzh');input.value=q;input.oninput=()=>{query=input.value;limit=24;results()};input.focus();results()
}
function results(){
 const n=norm(query),p=pin(query);
 const list=cat.map(o=>{
 let r=n==='★'?(data.deck.includes(o.h)?0:10):!n?0:o.h===n?0:o.n===n||p&&o.py===p?1:o.n.split(/[,;·/]/).some(t=>t.trim()===n)?2:o.h.startsWith(n)||o.n.startsWith(n)?3:o.h.includes(n)||o.n.includes(n)?4:p&&o.py.includes(p)?5:10;
 return {o,r}}).filter(x=>x.r<10).sort((a,b)=>a.r-b.r);
 $('#matches').innerHTML=`<div class="muted" aria-live="polite">${list.length} resultados · ${cat.length} entradas disponibles${ZhengduFoundation.ready?'':' · Base HSK adicional pendiente'}</div>`+
 (!list.length?'<p>Sin coincidencias. Probá con una palabra más corta o en singular.</p>':'')+
 list.slice(0,limit).map(({o})=>`<div class="entry"><span lang="zh-Hans" class="cn">${esc(o.h)}</span>　<b>${esc(o.p)}</b><div>${esc(o.m)}</div><small>${esc(o.source)}</small>${o.ex?'<p>'+esc(o.ex)+' — '+esc(o.tr)+'</p>':''}${row(B('play:'+o.i,'▷ Escuchar'),B('keep:'+o.i,data.deck.includes(o.h)?'★ Quitar':'☆ Repasar'))}</div>`).join('')+(list.length>limit?B('more','Ver más'):'')
}
build();document.addEventListener('zhengdu-foundation-ready',()=>{build();if(dialog.open)results()});
const units=[
['¿Quién puede decidir?','Permiso y obligación','你|可以|决定。','Nǐ kěyǐ juédìng.','Podés decidir.','Tenés que decidir.','委员会|可以|讨论|这个|方案，|但是|不能|通过|这个|方案。','Wěiyuánhuì kěyǐ tǎolùn zhège fāng’àn, dànshì bù néng tōngguò zhège fāng’àn.','La comisión puede debatir la propuesta, pero no aprobarla.','La comisión ya rechazó la propuesta.','可以 autoriza. 不能 limita la competencia. No se relata una votación.','Marcá los dos modales en orden de aparición.',[1,6],'学生|可以|提出|建议，|但|不能|决定|上课时间。','Los alumnos pueden sugerir, pero no decidir el horario.','Los alumnos están obligados a fijar el horario.'],
['¿Ya ocurrió?','Tiempo y negación','他|昨天|没|来。','Tā zuótiān méi lái.','Ayer no vino.','Mañana no viene.','政府|还没|公布|结果。','Zhèngfǔ hái méi gōngbù jiéguǒ.','El gobierno todavía no publicó el resultado.','El gobierno se niega a publicar el resultado.','还没 indica algo pendiente. No informa sobre la intención.','Marcá la expresión que indica que sigue pendiente.',[1],'委员会|还没|批准|方案。','La propuesta aún no fue aprobada por la comisión.','La comisión rechazó el plan.'],
['¿De quién es la propuesta?','Modificadores con 的','这|是|我|买|的|书。','Zhè shì wǒ mǎi de shū.','Este es el libro que compré.','Compré este libro para vos.','代表|讨论|政府|提出|的|方案。','Dàibiǎo tǎolùn zhèngfǔ tíchū de fāng’àn.','Los representantes debaten el plan que presentó el gobierno.','El gobierno debate el plan de los representantes.','El grupo anterior a 的 modifica a 方案. Identificá primero el núcleo.','Marcá quién presentó la propuesta.',[2],'政府|接受|学生|提出|的|建议。','El gobierno acepta la sugerencia de los alumnos.','Los alumnos aceptan la sugerencia del gobierno.'],
['¿Quién sostiene la idea?','Voces y atribución','她|说|明天|会|下雨。','Tā shuō míngtiān huì xiàyǔ.','Ella dice que mañana va a llover.','Ella pregunta si va a llover.','记者|说，|部长|认为|改革|很|重要。','Jìzhě shuō, bùzhǎng rènwéi gǎigé hěn zhòngyào.','El periodista informa que el ministro considera importante la reforma.','El ministro dice que el periodista propone la reforma.','说 introduce el relato. 认为 señala a quién corresponde la valoración.','Marcá a quien valora la reforma.',[2],'学生|说，|老师|认为|投票|很|重要。','El docente valora el voto según el alumno.','El alumno valora el voto según el docente.'],
['¿Qué pesa más?','Mencio · 7B14 · clásico','这|本|书|很|重。','Zhè běn shū hěn zhòng.','Este libro pesa mucho.','Este libro es barato.','民|为|贵，|社稷|次|之，|君|为|轻。','Mín wéi guì, shèjì cì zhī, jūn wéi qīng.','El pueblo tiene el mayor peso, luego los altares de la tierra y los granos y por último el soberano.','El soberano vale más que el pueblo.','贵 y 轻 expresan una jerarquía. 社稷 alude al orden político mediante sus altares. El pasaje no especifica elecciones.','Marcá primero al actor de mayor peso y después al de menor peso.',[0,6],'百姓|最|重要，|国家|排在|第二位，|君主|排在|最后。','La paráfrasis moderna ubica al soberano al final.','La paráfrasis moderna prescribe el sufragio universal.']
];
const nav=$('.bottom-nav'),prior=render;
nav.innerHTML=[['home','日','Hoy'],['learn','学','Curso'],['read','读','Leer'],['theory','思','Ideas'],['stats','記','Progreso']].map(([k,c,t])=>`<button class="nav-btn" data-tab="${k}">${c}<span>${t}</span></button>`).join('');
let page='home';
const show=body=>{screen.innerHTML='<div class="zd">'+body+'</div>';window.scrollTo(0,0)};
function due(){return data.deck.filter(h=>(data.log.findLast(e=>e.word===h)?.due||0)<=Date.now())}
function home(){
 const u=units[data.index];
 show(`<article class="ink"><div class="label">Lectura guiada · ${data.index+1} de ${units.length}</div><h1>${u[0]}</h1><p>${u[1]}</p>${B('lesson',data.step||data.answer?'Continuar · '+(data.step+1)+'/4 →':'Empezar taller →','go')}</article>
 <div class="grid">${B('dict','<b>词</b> Diccionario')}${B('review','<b>习</b> Repaso · '+due().length)}${B('audio','<b>声</b> Tonos')}${B('practice','<b>练</b> Práctica')}</div>
 <h2>Itinerario de lectura</h2>${units.map((x,i)=>B('unit:'+i,'<i>'+(data.log.some(e=>e.unit===i&&e.step===3)?'✓':'0'+(i+1))+'</i><span>'+x[0]+'<small>'+x[1]+'</small></span>','option route'+(data.index===i?' active':''))).join('')}
 <article><div class="label">Biblioteca del curso</div><p>${D.units.length} unidades · ${ZhengduTheory.data.modules.length} módulos históricos</p>${row(B('learn','Ruta completa'),B('hanzi','Caracteres'),B('words','Vocabulario'),B('read','Laboratorio'))}</article>`)
}
function stats(){
 const l=data.log,tests=l.filter(e=>e.step===3&&e.first),score=a=>a.length?a.filter(e=>e.ok&&!e.help.length).length+' / '+a.length:'Sin datos';
 show(`<h1>Tu progreso</h1><article><div class="label">Primer encuentro · texto de aplicación</div><h2>${score(tests)} autónomos</h2>Se cuentan los aciertos sin consultas previas. La paráfrasis de Mencio se evalúa como aplicación guiada y no acredita lectura clásica independiente.<p>Respuestas correctas con ayuda en todo el taller: ${l.filter(e=>e.ok&&e.help.length).length}</p>Discriminación auditiva: ${score(l.filter(e=>e.audio))}<p>Repasos diferidos acertados: ${score(l.filter(e=>e.word&&e.delayed))}</p></article>
 <article><h2>Cuaderno</h2>${data.deck.length} palabras · ${due().length} pendientes${row(B('review','Repasar'),B('saved','Ver palabras'))}</article>
 <article><h2>Últimos intentos</h2>${l.slice(-10).reverse().map(e=>'<p>'+new Date(e.t).toLocaleDateString('es-AR')+' · '+esc(e.word||e.audio||units[e.unit][0])+' · '+(e.ok?'Correcto':'A revisar')+' '+esc(e.help.join(', '))+'</p>').join('')||'Todavía no hay intentos.'}</article>${row(B('profile','Perfil del curso'),B('export','Exportar historial'))}`)
}
render=function(t='home'){
 if(document.readyState==='loading'&&t==='learn')t=page;
 page=t;current++;
 nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));
 if(t==='home')home();else if(t==='stats')stats();else if(t==='lesson')lesson();else prior(t)
};
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>render(b.dataset.tab));$('.brand').onclick=()=>render('home');
function help(t){if(!data.answer&&!data.help.includes(t)){data.help.push(t);persist()}}
lookup.onclick=()=>{if(page==='lesson')help('diccionario');dictionary()};
let sel=[];
function lesson(keep=false){
 const offset=window.scrollY;
 const u=units[data.index],s=data.step,a=data.answer,k=s===0?2:s===3?13:6,tokens=u[k].split('|'),zh=tokens.join(''),right=u[k+(s===3?1:2)],wrong=u[k+(s===3?2:3)];
 const options=data.order??(data.order=Math.random()<.5?1:0);persist();
 const order=options?[right,wrong]:[wrong,right];
 const marked=s===2&&!a;
 show(`<div class="label">${esc(u[1])} · ${s+1}/4</div><progress value="${s+1}" max="4"></progress><h2>${['Conversación','Lectura política','Evidencia textual','Aplicación'][s]}</h2><article>
 ${marked?'<p>'+u[11]+'</p>':''}<div class="cn" lang="zh-Hans">${marked?tokens.map((t,i)=>B('token:'+i,t,'token'+(sel.includes(i)?' sel':''))).join(''):data.help.includes('segmentos')?tokens.join('　'):zh}</div>
 ${data.help.includes('pinyin')?'<p>'+u[k+1]+'</p>':''}
 ${data.help.includes('traducción')?'<p>'+right+'</p>':''}
 ${a?'':row(B('listen','▷ Audio'),...(s!==2?[B('hint:segmentos','Separar')]:[]),...(s!==3?[B('hint:pinyin','Pinyin')]:[]),B('hint:traducción','Traducción'))}
 ${!a?'<div class="muted">Las ayudas y el diccionario quedan registrados. Intentá explicarlo en voz alta primero.</div>':''}</article>
 ${a?`<article class="${a.ok?'right':'wrong'}"><b>${a.ok?'Correcto':'Revisemos la frase'} · ${a.help.length?'Con ayuda':'Sin ayuda'}</b><p>${right}</p>${s===2?'<p>'+u[12].map(i=>tokens[i]).join(' → ')+'</p>':''}${s===1||s===2?u[10]:''}${s===0?u[3]:''}</article>${row(B('next',s===3?'Terminar':'Continuar','go'),B('dict','Diccionario'))}`:marked?row(B('check','Comprobar','go'),B('clear','Borrar selección')):'<p>¿Qué expresa la frase?</p>'+order.map((o,i)=>B('choose:'+i,o,'option')).join('')}
 ${a?'':B('skip','Todavía no sé')}${row(B('home','← Hoy'))}`);
 if(keep)window.scrollTo(0,offset);
}
function submit(ok){
 if(data.answer)return;
 const {index:unit,step,help}=data;
 data.answer={unit,step,help,ok,t:Date.now(),first:!data.log.some(e=>e.unit===unit&&e.step===step)};
 data.log.push(data.answer);persist();lesson()
}
function reset(){data.answer=null;data.help=[];data.order=null;sel=[];persist()}
function review(){
 page='review';const h=due()[0],o=cat.find(x=>x.h===h);
 if(!o)return show('<h2>Al día</h2><p>Guardá términos desde el diccionario. Los repasos se distribuyen a 1, 3, 7, 14 y 28 días.</p>'+row(B('dict','Diccionario'),B('home','Volver')));
 show('<div class="label">Recuerdo activo · '+due().length+' pendientes</div><article><div class="cn">'+esc(h)+'</div><p>Decí el significado antes de comprobarlo.</p>'+B('flip','Mostrar respuesta','go')+'</article>');
 $('[data-do="flip"]').onclick=e=>{e.target.parentNode.innerHTML='<div class="cn">'+esc(h)+'</div>'+esc(o.p)+' · '+esc(o.m)+row(B('miss','Repasar mañana'),B('hit','Lo recordé','go'));};
 screen.querySelector('article').onclick=e=>{
 const act=e.target.dataset.do;if(!['hit','miss'].includes(act))return;
 const prev=data.log.findLast(v=>v.word===h),ok=act==='hit',i=prev?.level||0,t=Date.now();
 data.log.push({word:h,ok,t,help:[],delayed:!!prev,level:ok?Math.min(4,i+1):Math.max(0,i-1),due:t+day*(ok?[1,3,7,14,28][i]:1)});persist();review()
 }
}
function audio(){
 page='audio';let i=Math.random()<.5?0:1;
 show('<div class="label">Tonos 3 y 4 · voz sintética</div><h2>¿Comprar o vender?</h2><article>Escuchá y elegí. Si tu dispositivo no tiene voz en mandarín, podés salir sin calificación.'+row(B('hear','▷ Escuchar','go'))+'<div id="pick"></div></article>'+B('home','Volver'));
 $('[data-do="hear"]').onclick=()=>{speak(['买书','卖书'][i]);$('#pick').innerHTML=row(B('buy','Comprar libros'),B('sell','Vender libros'))};
 $('#pick').onclick=e=>{const a=e.target.dataset.do;if(!['buy','sell'].includes(a))return;const ok=(a==='buy')===(i===0);data.log.push({audio:'买 / 卖',ok,t:Date.now(),help:[]});persist();$('#pick').innerHTML='<p>'+(ok?'Correcto. ':'Escuchá otra vez. ')+['买书 mǎi shū · comprar libros','卖书 mài shū · vender libros'][i]+'</p>'+B('audio','Otra ronda')}
}
function action(e){
 const btn=e.target.closest('[data-do]');if(!btn)return;
 const [a,v]=btn.dataset.do.split(':'),i=Number(v),o=cat[i];
 switch(a){
 case 'dict':lookup.click();break;
 case 'close':dialog.close();break;
 case 'q':case 'saved':dictionary(v||'★');break;
 case 'more':limit+=24;results();break;
 case 'play':speak(o.h);break;
 case 'keep':data.deck=data.deck.includes(o.h)?data.deck.filter(h=>h!==o.h):[...data.deck,o.h];persist();results();break;
 case 'unit':if(i!==data.index){data.index=i;data.step=0;reset()}render('lesson');break;
 case 'hint':help(v);lesson(true);break;
 case 'listen':help('audio');speak(units[data.index][[2,6,6,13][data.step]].replaceAll('|',''));break;
 case 'choose':submit(i===(data.order?0:1));break;
 case 'token':sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i];lesson(true);break;
 case 'clear':sel=[];lesson(true);break;
 case 'check':submit(String(sel)===String(units[data.index][12]));break;
 case 'skip':submit(false);break;
 case 'next':if(!data.answer)return;data.step++;if(data.step===4){data.index=(data.index+1)%units.length;data.step=0}reset();render(data.step?'lesson':'home');break;
 case 'audio':audio();break;
 case 'review':review();break;
 case 'export':{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,course:state,study:data})],{type:'application/json'}));link.download='zhengdu-progreso.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break}
 default:if(['home','lesson','practice','profile','hanzi','words','learn','read'].includes(a))render(a)
 }
}
const mobile=window.matchMedia?.('(max-width:720px)');
if(mobile){
 let focused=-1;
 const arrange=()=>{
 const cards=[...screen.querySelectorAll('.unit-card:not(.route-future)')];
 if(!mobile.matches||!cards.length||screen.querySelector('.quickjump'))return;
 const jump=document.createElement('div');jump.className='quickjump';
 jump.innerHTML='<select aria-label="Ir a una unidad"><option value="">Ir a una unidad…</option>'+cards.map((card,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(D.units[i]?.title)+'</option>').join('')+'</select>';
 screen.prepend(jump);
 function expand(i,on){
 const card=cards[i],head=card.querySelector('.unit-head');
 card.classList.toggle('fold',!on);head.setAttribute('aria-expanded',String(on))
 }
 const first=cards.findIndex((c,i)=>!state.unitPass[i]);
 cards.forEach((card,i)=>{
 const head=card.querySelector('.unit-head');
 head.tabIndex=0;head.setAttribute('role','button');
 expand(i,i===(focused<0?Math.max(0,first):focused));
 head.onclick=()=>{focused=i;expand(i,card.classList.contains('fold'))};
 head.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();head.click()}}
 });
 jump.querySelector('select').onchange=e=>{
 if(!e.target.value)return;
 const i=Number(e.target.value);focused=i;expand(i,true);cards[i].scrollIntoView({block:'start'});e.target.value=''
 }
 };
 new MutationObserver(arrange).observe(screen,{childList:true});
 mobile.addEventListener?.('change',arrange);
 arrange()
}

dialog.addEventListener('click',action);screen.addEventListener('click',action);dialog.onclose=()=>{if(page==='home')home();if(page==='stats')stats()};
render('home');
})();
window.studyReady=true;
