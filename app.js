/* vidIQ Pro V2 — mit dauerhafter Speicherung (localStorage) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':Math.round(n).toLocaleString('de-DE');
const fmtFull=n=>Math.round(n).toLocaleString('de-DE');
const now=()=>new Date().toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
let seed=42; const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
const ri=(a,b)=>Math.floor(rnd()*(b-a+1))+a;
const pick=a=>a[Math.floor(rnd()*a.length)];

/* ============ SPEICHER (alles bleibt nach Neustart erhalten) ============ */
const STORE_KEY='vidiq_pro_v2';
const DEFAULTS={
  channel:{handle:'@the.auronorigin',name:'The Auron Origin',niche:'Tech & KI',subs:0,connected:true},
  settings:{language:'Deutsch',alerts:{trend:true,report:true,competitor:true,keywords:false}},
  savedKeywords:[], seoDraft:{title:'',desc:'',tags:'',category:'Tech'},
  savedIdeas:[], completedDrafts:[], activity:[], onboarded:false, lastSaved:null
};
const freshDefaults=()=>JSON.parse(JSON.stringify(DEFAULTS));
function normalizeStore(raw){
  if(!raw || typeof raw!=='object' || Array.isArray(raw))throw Error('Ungültiges Datenformat');
  const d=freshDefaults();
  for(const key of ['channel','settings','seoDraft']){
    if(raw[key]!==undefined && (!raw[key] || typeof raw[key]!=='object' || Array.isArray(raw[key])))throw Error('Ungültiges Feld: '+key);
  }
  for(const key of ['savedKeywords','savedIdeas','completedDrafts','activity']){
    if(raw[key]!==undefined && !Array.isArray(raw[key]))throw Error('Ungültige Liste: '+key);
  }
  const result={...d,...raw,channel:{...d.channel,...(raw.channel||{})},settings:{...d.settings,...(raw.settings||{}),alerts:{...d.settings.alerts,...(raw.settings?.alerts||{})}},seoDraft:{...d.seoDraft,...(raw.seoDraft||{})}};
  if(!result.channel || typeof result.channel.handle!=='string' || typeof result.channel.name!=='string')throw Error('Ungültiger Kanal');
  if(!result.settings.alerts || typeof result.settings.alerts!=='object' || Array.isArray(result.settings.alerts))throw Error('Ungültige Einstellungen');
  if(!result.savedKeywords.every(x=>typeof x==='string') || !result.savedIdeas.every(x=>typeof x==='string'))throw Error('Ungültige Einträge');
  if(!result.activity.every(x=>x && typeof x.t==='string' && typeof x.msg==='string'))throw Error('Ungültiger Verlauf');
  if(!result.completedDrafts.every(x=>x && typeof x.title==='string' && typeof x.desc==='string' && typeof x.tags==='string'))throw Error('Ungültige Entwürfe');
  return result;
}
let DB;
try{
  const old=localStorage.getItem(STORE_KEY);
  DB=normalizeStore(old?JSON.parse(old):{});
  if(!old){
    const legacy=JSON.parse(localStorage.getItem('vidiq_saved')||'[]');
    if(Array.isArray(legacy))DB.savedKeywords=[...new Set(legacy.filter(x=>typeof x==='string'))];
    if(DB.savedKeywords.length)localStorage.setItem(STORE_KEY,JSON.stringify(DB));
  }
}catch(e){DB=freshDefaults();console.warn('Speicher konnte nicht geladen werden:',e)}
function persist(action){
  const stamp=now();
  if(action){DB.activity.unshift({t:stamp,msg:action});DB.activity=DB.activity.slice(0,100)}
  DB.lastSaved=new Date().toISOString();
  let ok=true;
  try{localStorage.setItem(STORE_KEY,JSON.stringify(DB))}catch(e){ok=false;console.error('Speichern fehlgeschlagen',e)}
  const label=ok?'💾 Gespeichert · '+stamp:'⚠️ Nicht gespeichert – bitte Daten exportieren';
  for(const id of ['#saveBadge','#saveStatus']){const el=$(id);if(el)el.textContent=label}
  if(!ok)toast('⚠️ Speichern fehlgeschlagen! Bitte Speicherplatz prüfen und Daten exportieren.');
  return ok;
}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#toastWrap').appendChild(t);setTimeout(()=>t.remove(),3800)}
function log(msg){DB.activity.unshift({t:now(),msg});DB.activity=DB.activity.slice(0,100);persist()}

/* ============ DATEN (Beispieldaten für die Analyse) ============ */
const KEYWORDS=[
 {kw:'KI Tools 2026',vol:74000,comp:62,opp:88,cpc:4.20,trend:94},
 {kw:'ChatGPT Tutorial Deutsch',vol:60500,comp:71,opp:79,cpc:3.80,trend:88},
 {kw:'beste Kamera für YouTube',vol:33100,comp:45,opp:91,cpc:2.90,trend:72},
 {kw:'YouTube SEO Tipps',vol:27100,comp:38,opp:95,cpc:2.10,trend:81},
 {kw:'iPhone 17 Review',vol:90500,comp:84,opp:64,cpc:3.40,trend:97},
 {kw:'Günstige Gaming PC Builds',vol:49500,comp:58,opp:82,cpc:2.60,trend:76},
 {kw:'AI Video erstellen',vol:18100,comp:29,opp:96,cpc:5.10,trend:99},
 {kw:'Notion Tutorial',vol:22100,comp:41,opp:89,cpc:1.80,trend:68},
 {kw:'Home Office Setup 2026',vol:15400,comp:33,opp:93,cpc:2.20,trend:74},
 {kw:'Passive Einkommen Online',vol:60500,comp:77,opp:71,cpc:6.30,trend:85},
 {kw:'MacBook vs Windows',vol:27100,comp:52,opp:84,cpc:2.70,trend:63},
 {kw:'DeepSeek vs ChatGPT',vol:40500,comp:49,opp:87,cpc:3.90,trend:96},
];
const COMPETITORS=[
 {name:'PixelSchmiede',subs:89200,avgViews:38900,uploads:518,score:81,eng:5.8,growth:8.1},
 {name:'DigitalWerkstatt',subs:245000,avgViews:61200,uploads:890,score:84,eng:5.2,growth:5.4},
 {name:'CreatorLab',subs:67300,avgViews:29800,uploads:264,score:79,eng:7.1,growth:18.7},
 {name:'GadgetZone',subs:412000,avgViews:98400,uploads:1204,score:82,eng:4.6,growth:3.2},
 {name:'NextGenTech',subs:15800,avgViews:12400,uploads:98,score:76,eng:8.3,growth:42.1},
];
const VIDEOS=[
 {t:'10 KI Tools, die dir 2026 Stunden sparen',v:84200,d:'12:34',score:94,ctr:11.2,date:'vor 3 Tagen',g:'linear-gradient(135deg,#7c3aed,#3b82f6)',e:'🤖'},
 {t:'Ich habe 30 Tage nur mit AI gearbeitet — Ergebnis?',v:62100,d:'14:02',score:89,ctr:9.8,date:'vor 1 Woche',g:'linear-gradient(135deg,#ec4899,#f59e0b)',e:'🧪'},
 {t:'YouTube SEO: Warum deine Videos keine Views bekommen',v:45800,d:'10:18',score:91,ctr:12.4,date:'vor 2 Wochen',g:'linear-gradient(135deg,#22d3ee,#22c55e)',e:'📈'},
];
const IDEA_TEMPLATES=[
 {t:'{n} {topic}, die du 2026 kennen musst',cat:'Liste',score:92},
 {t:'Ich habe {n} Tage lang {topic} getestet — ehrliches Fazit',cat:'Experiment',score:89},
 {t:'Warum {topic} alle falsch machen (und wie du es richtig machst)',cat:'Mythos',score:94},
 {t:'{topic} für Anfänger: Kompletter Guide 2026',cat:'Tutorial',score:87},
 {t:'{n} Fehler bei {topic}, die dich Views kosten',cat:'Fehler',score:90},
 {t:'{topic} vs. Alternative: Der große Vergleich',cat:'Vergleich',score:85},
 {t:'So habe ich {topic} in {n} Tagen gelernt',cat:'Challenge',score:88},
 {t:'Die Zukunft von {topic} — was niemand dir sagt',cat:'Trend',score:93},
];
const TOPICS=['KI Tools','YouTube SEO','Home Office Setup','AI Video','Gaming PC','Notion Workflows','Passive Einkommen','iPhone Kamera'];
let currentPage='dashboard', kwTab='all';

function chName(){return DB.channel.name||DB.channel.handle}
function chHandle(){return DB.channel.handle||'@the.auronorigin'}
function scoreColor(s){return s>=85?'var(--green)':s>=65?'var(--amber)':'var(--red)'}
function scorePill(s){return s>=85?'<span class="pill pill-green">● Exzellent</span>':s>=65?'<span class="pill pill-amber">● Gut</span>':'<span class="pill pill-red">● Schwach</span>'}
function bar(v,color){return `<div class="bar"><div style="width:${v}%;background:${color||'var(--grad)'}"></div></div>`}
function helpBox(text,sub){return `<div class="help-box"><b>💡 Was mache ich hier?</b><br>${text}${sub?`<div class="sub">${sub}</div>`:''}</div>`}

/* ============ CHARTS ============ */
function drawLine(id,data,labels,color='#a855f7'){
  const c=document.getElementById(id);if(!c)return;
  const dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
  c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);
  const max=Math.max(...data)*1.15,min=Math.min(...data)*0.85,pad=28;
  const px=i=>pad+i*(w-pad*2)/(data.length-1),py=v=>h-24-((v-min)/(max-min))*(h-48);
  x.strokeStyle='#262640';for(let i=0;i<4;i++){const y=24+i*(h-48)/3;x.beginPath();x.moveTo(pad,y);x.lineTo(w-pad,y);x.stroke()}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,color+'55');g.addColorStop(1,color+'00');
  x.beginPath();data.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));
  x.lineTo(px(data.length-1),h-24);x.lineTo(px(0),h-24);x.closePath();x.fillStyle=g;x.fill();
  x.beginPath();data.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));
  x.strokeStyle=color;x.lineWidth=2.5;x.stroke();
  data.forEach((v,i)=>{x.beginPath();x.arc(px(i),py(v),3.5,0,7);x.fillStyle='#fff';x.fill();x.strokeStyle=color;x.lineWidth=2;x.stroke()});
  x.fillStyle='#6b6b88';x.font='10px Inter';x.textAlign='center';labels.forEach((l,i)=>{if(i%2===0)x.fillText(l,px(i),h-8)});
}
function drawBars(id,data,labels,color='#7c3aed'){
  const c=document.getElementById(id);if(!c)return;
  const dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
  c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);
  const max=Math.max(...data)*1.15,bw=(w-40)/data.length;
  data.forEach((v,i)=>{const bh=(v/max)*(h-50),bx=20+i*bw+4;
    const g=x.createLinearGradient(0,h-30-bh,0,h-30);g.addColorStop(0,color);g.addColorStop(1,color+'44');
    x.fillStyle=g;x.beginPath();x.roundRect(bx,h-30-bh,bw-8,bh,6);x.fill();
    x.fillStyle='#9a9ab5';x.font='10px Inter';x.textAlign='center';x.fillText(labels[i],bx+(bw-8)/2,h-14);
    x.fillStyle='#f1f1f8';x.font='bold 11px Inter';x.fillText(fmt(v),bx+(bw-8)/2,h-36-bh)});
}

/* ============ SEITEN ============ */
function renderDashboard(){
  const doneKw=DB.savedKeywords.length>0, doneSeo=!!(DB.seoDraft.title&&DB.seoDraft.title.length>10);
  return `
  <div class="page-head"><div><h1>Willkommen, ${chName()} 👋</h1><p>Dein Kanal <b>${chHandle()}</b> ist verbunden. Alles, was du hier tust, wird automatisch gespeichert — auch nach Neustart.</p></div></div>
  ${helpBox('Das ist deine Startseite. Folge den 4 Schritten unten von links nach rechts — so baust du dir ein optimiertes Video auf.','Du musst nichts starten oder installieren. Einfach klicken, tippen, fertig.')}
  <div class="next-steps">
    <button class="next-step ${doneKw?'done':''}" onclick="go('keywords')"><div class="n">${doneKw?'✓':'1'}</div><b>Keywords finden</b><span>${doneKw?DB.savedKeywords.length+' gespeichert ✓':'Suche, was Leute googlen'}</span></button>
    <button class="next-step" onclick="go('ideas')"><div class="n">2</div><b>Video-Idee wählen</b><span>Ideen mit Potenzial-Score</span></button>
    <button class="next-step ${doneSeo?'done':''}" onclick="go('seo')"><div class="n">${doneSeo?'✓':'3'}</div><b>Video optimieren</b><span>${doneSeo?'Entwurf gespeichert ✓':'Titel, Beschreibung, Tags prüfen'}</span></button>
    <button class="next-step" onclick="go('settings')"><div class="n">4</div><b>Kanal prüfen</b><span>Einstellungen &amp; Audit</span></button>
  </div>
  <div class="grid grid-4" style="margin-bottom:16px">
    <div class="card"><div class="sub">Aufrufe (30 Tage)</div><div class="stat-num">2,84M</div><div class="stat-delta up">▲ +18,4%</div></div>
    <div class="card"><div class="sub">Abonnenten</div><div class="stat-num">${DB.channel.subs?fmt(DB.channel.subs):'—'}</div><div class="stat-delta up">▲ +3.240 neu</div></div>
    <div class="card"><div class="sub">Ø CTR</div><div class="stat-num">10,6%</div><div class="stat-delta up">▲ +1,2%</div></div>
    <div class="card"><div class="sub">Gespeicherte Keywords</div><div class="stat-num">${DB.savedKeywords.length}</div><div class="stat-delta up">♥ dauerhaft gespeichert</div></div>
  </div>
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card" style="grid-column:span 2"><h3>Aufrufe — letzte 12 Monate</h3><div class="sub">Beispieldaten für ${chHandle()}</div><canvas class="chart" id="chViews"></canvas></div>
    <div class="card"><h3>SEO Score</h3><div class="sub">Kanal-Gesundheit</div>
      <div class="score-ring" style="background:conic-gradient(var(--green) 0 87%,#262640 87% 100%);margin-top:16px"><div style="position:relative;text-align:center"><b>87</b><small>/ 100</small></div></div>
      <div style="margin-top:10px;text-align:center">${scorePill(87)}</div></div>
  </div>
  <div class="grid grid-2">
    <div class="card"><h3>🔥 Top Videos</h3><div class="sub">Deine erfolgreichsten Inhalte</div>
      ${VIDEOS.map(v=>`<div class="video-card" style="margin-top:12px" onclick="go('seo')"><div class="thumb" style="background:${v.g}" data-dur="${v.d}">${v.e}</div><div><div class="vtitle">${v.t}</div><div class="vmeta">${fmt(v.v)} Aufrufe · CTR ${v.ctr}% · ${v.date}</div></div><div style="margin-left:auto;text-align:center"><div class="idea-score" style="color:${scoreColor(v.score)}">${v.score}</div><div class="sub">Score</div></div></div>`).join('')}
    </div>
    <div class="card"><h3>💎 Beste Keyword-Chancen</h3><div class="sub">Hohe Nachfrage, wenig Konkurrenz</div>
      ${[...KEYWORDS].sort((a,b)=>b.opp-a.opp).slice(0,4).map(k=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid var(--border)"><div><b style="font-size:14px">${k.kw}</b><div class="sub">${fmtFull(k.vol)} Suchen/Monat</div></div><div style="display:flex;align-items:center;gap:10px">${bar(k.opp,'var(--green)')}<b style="color:var(--green)">${k.opp}</b></div></div>`).join('')}
      <button class="btn btn-ghost btn-sm" style="margin-top:14px" onclick="go('keywords')">Alle Keywords ansehen →</button>
    </div>
  </div>`;
}

function renderKeywords(){
  const list=KEYWORDS.filter(k=>kwTab==='all'||(kwTab==='gold'&&k.opp>=85)||(kwTab==='trend'&&k.trend>=85));
  return `
  <div class="page-head"><div><h1>Keywords finden</h1><p>Schritt 1: Finde heraus, wonach deine Zuschauer suchen.</p></div></div>
  ${helpBox('Tippe ein Thema ein (z. B. „KI Tools") und klicke auf Suchen. Die Tabelle zeigt, wie oft gesucht wird und wie stark die Konkurrenz ist.','Mit ♥ Merken speicherst du ein Keyword dauerhaft — es bleibt auch nach PC-Neustart erhalten.')}
  <div class="card" style="margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap">
    <div style="flex:1;min-width:220px"><input id="kwSearch" placeholder="Thema eingeben... z. B. 'KI Tools'"></div>
    <button class="btn btn-primary" onclick="searchKeyword()">🔍 Suchen</button>
  </div>
  <div class="tabs">
    <button class="tab ${kwTab==='all'?'active':''}" onclick="kwTab='all';render()">Alle</button>
    <button class="tab ${kwTab==='gold'?'active':''}" onclick="kwTab='gold';render()">💎 Goldene Chancen (85+)</button>
    <button class="tab ${kwTab==='trend'?'active':''}" onclick="kwTab='trend';render()">↗ Trending</button>
  </div>
  <div class="card" style="padding:0;overflow-x:auto"><table>
    <tr><th>Keyword</th><th>Suchvolumen</th><th>Konkurrenz</th><th>Chance</th><th>Trend</th><th></th></tr>
    ${list.map(k=>{const isSaved=DB.savedKeywords.includes(k.kw);return `<tr>
      <td><b>${k.kw}</b> ${k.trend>=90?'<span class="pill pill-red">🔥 Trending</span>':''}</td>
      <td class="mono">${fmtFull(k.vol)}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${bar(k.comp,k.comp>70?'var(--red)':k.comp>45?'var(--amber)':'var(--green)')}<span>${k.comp}</span></div></td>
      <td><b style="color:${scoreColor(k.opp)}">${k.opp}/100</b></td>
      <td><span class="pill ${k.trend>=85?'pill-green':'pill-purple'}">↗ ${k.trend}</span></td>
      <td>${isSaved?'<span class="saved-tag">♥ Gespeichert ✓</span>':`<button class="btn btn-ghost btn-sm" onclick="saveKw('${k.kw.replace(/'/g,"\\'")}')">♥ Merken</button>`}</td>
    </tr>`}).join('')}
  </table></div>
  <div class="grid grid-2" style="margin-top:16px">
    <div class="card"><h3>Suchvolumen-Vergleich</h3><canvas class="chart" id="chKw"></canvas></div>
    <div class="card"><h3>Long-Tail Ideen</h3><div class="sub">Klicken zum Übernehmen in den SEO-Check</div>
      <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px">
      ${['KI Tools für Anfänger 2026','beste KI Tools kostenlos','KI Tools Vergleich Test','ChatGPT Prompts Deutsch','AI Video Generator kostenlos','YouTube SEO Checkliste'].map(t=>`<span class="chip" onclick="useAsTitle('${t}')">⌕ ${t}</span>`).join('')}
      </div></div>
  </div>`;
}

function renderIdeas(){
  const ideas=IDEA_TEMPLATES.map(t=>({...t,topic:pick(TOPICS),n:ri(3,15)}));
  return `
  <div class="page-head"><div><h1>Video-Ideen</h1><p>Schritt 2: Wähle eine Idee mit hohem Potenzial.</p></div>
  <button class="btn btn-primary" onclick="render();toast('✦ Neue Ideen geladen')">↻ Neue Ideen</button></div>
  ${helpBox('Jede Karte ist eine mögliche Video-Idee. Die Zahl links ist der Potenzial-Score (höher = besser).','Mit „Als Titel übernehmen" landet die Idee direkt im SEO-Check — gespeichert und bereit zum Optimieren.')}
  <div class="grid grid-2">
  ${ideas.map(i=>{const title=i.t.replace('{topic}',i.topic).replace('{n}',i.n);return `<div class="card" style="display:flex;gap:16px;align-items:flex-start">
    <div style="text-align:center;flex-shrink:0"><div class="idea-score" style="color:${scoreColor(i.score)}">${i.score}</div><div class="sub">Potenzial</div></div>
    <div style="flex:1"><span class="pill pill-purple">${i.cat}</span>
      <div style="font-weight:700;font-size:16px;margin:8px 0;line-height:1.4">${title}</div>
      <div class="sub">Thema: ${i.topic}</div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" onclick="useAsTitle('${title.replace(/'/g,"\\'")}')">→ Im SEO-Check öffnen</button><button class="btn btn-ghost btn-sm" onclick="saveIdea('${title.replace(/'/g,"\\'")}')">♥ Merken</button></div>
    </div></div>`}).join('')}
  </div>`;
}

function renderSeo(){
  const d=DB.seoDraft;
  return `
  <div class="page-head"><div><h1>Video optimieren</h1><p>Schritt 3: Titel, Beschreibung &amp; Tags prüfen — <b>wird automatisch gespeichert</b>.</p></div></div>
  ${helpBox('Tippe deinen Video-Titel, die Beschreibung und Tags ein. Rechts siehst du sofort deinen SEO-Score.','Alles wird bei jedem Tippen automatisch gespeichert (siehe „Gespeichert" oben rechts). Du kannst die Seite jederzeit schließen und später weitermachen.')}
  <div class="grid grid-3">
    <div class="card" style="grid-column:span 2">
      <h3>Dein Video</h3>
      <div style="display:grid;gap:14px;margin-top:14px">
        <div><label>Titel</label><input id="seoTitle" value="${(d.title||'').replace(/"/g,'&quot;')}" maxlength="100" placeholder="z. B. 10 KI Tools, die dir 2026 Stunden sparen" oninput="onSeoInput()"><div class="sub" id="titleCount"></div></div>
        <div><label>Beschreibung</label><textarea id="seoDesc" rows="4" placeholder="Beschreibe kurz, worum es in deinem Video geht..." oninput="onSeoInput()">${d.desc||''}</textarea><div class="sub" id="descCount"></div></div>
        <div><label>Tags (mit Komma trennen)</label><input id="seoTags" value="${(d.tags||'').replace(/"/g,'&quot;')}" placeholder="z. B. KI Tools, ChatGPT, Tutorial" oninput="onSeoInput()"><div class="sub" id="tagCount"></div></div>
        <div class="grid grid-2">
          <div><label>Kategorie</label><select id="seoCat" onchange="onSeoInput()">${['Tech','Bildung','Unterhaltung','Gaming','Finance'].map(c=>`<option ${d.category===c?'selected':''}>${c}</option>`).join('')}</select></div>
          <div><label>Sprache</label><select><option>Deutsch</option><option>Englisch</option></select></div>
        </div>
        <button class="btn btn-primary" onclick="finishSeo()">✅ Fertig — Entwurf speichern</button>
      </div>
    </div>
    <div class="card"><h3>SEO Score</h3>
      <div class="score-ring" id="seoRing" style="background:conic-gradient(var(--green) 0 0%,#262640 0% 100%);margin-top:14px"><div style="position:relative;text-align:center"><b id="seoScoreNum">0</b><small>/ 100</small></div></div>
      <div style="text-align:center;margin-top:10px" id="seoPill"></div>
      <div style="margin-top:18px" id="seoChecks"></div>
    </div>
  </div>`;
}

function renderCompetitors(){
  return `
  <div class="page-head"><div><h1>Wettbewerber</h1><p>So schneidest du im Vergleich zu anderen Kanälen ab.</p></div></div>
  ${helpBox(`Hier siehst du, wie <b>${chHandle()}</b> im Vergleich zu 5 anderen Kanälen steht.`,'Das hilft dir zu verstehen, was erfolgreiche Kanäle anders machen.')}
  <div class="card" style="padding:0;overflow-x:auto;margin-bottom:16px"><table>
    <tr><th>Kanal</th><th>Abonnenten</th><th>Ø Aufrufe</th><th>Uploads</th><th>Engagement</th><th>Wachstum</th><th>Score</th></tr>
    <tr style="background:rgba(124,58,237,.1)"><td><b>${chHandle()}</b> <span class="pill pill-purple">DU</span></td><td class="mono">${DB.channel.subs?fmt(DB.channel.subs):'—'}</td><td class="mono">45,2K</td><td>342</td><td>6,4%</td><td><span class="pill pill-green">▲ 12,3%</span></td><td><b style="color:var(--green)">87</b></td></tr>
    ${COMPETITORS.map(c=>`<tr><td><b>${c.name}</b></td><td class="mono">${fmt(c.subs)}</td><td class="mono">${fmt(c.avgViews)}</td><td>${c.uploads}</td><td>${c.eng}%</td><td><span class="pill pill-green">▲ ${c.growth}%</span></td><td><b style="color:${scoreColor(c.score)}">${c.score}</b></td></tr>`).join('')}
  </table></div>
  <div class="grid grid-3">
    <div class="card"><h3>📊 Upload-Frequenz</h3><canvas class="chart" id="chComp"></canvas></div>
    <div class="card"><h3>💡 Erkenntnisse</h3>
      <div class="check-item"><div class="check-icon ok">✓</div><div><b>CreatorLab wächst am schnellsten</b><div class="sub">+18,7% — kurze Shorts-Strategie</div></div></div>
      <div class="check-item"><div class="check-icon warn">!</div><div><b>DigitalWerkstatt postet zu oft</b><div class="sub">890 Videos, aber sinkende Retention</div></div></div>
      <div class="check-item"><div class="check-icon ok">✓</div><div><b>Dein Engagement ist Top 2</b><div class="sub">6,4% — deine Community liebt dich</div></div></div>
    </div>
    <div class="card"><h3>🎯 Empfehlung</h3><p style="font-size:14px;color:var(--muted);line-height:1.6;margin-top:8px">Poste <b style="color:var(--text)">3× pro Woche</b> und fokussiere auf KI-Themen — dort ist die Konkurrenz am schwächsten.</p>
    <button class="btn btn-primary" style="margin-top:14px" onclick="go('ideas')">Ideen generieren →</button></div>
  </div>`;
}

function renderThumbnail(){
  const styles=[
    {g:'linear-gradient(135deg,#7c3aed,#ec4899)',e:'🤖',t:'10 KI TOOLS',s:'die ALLES ändern',ctr:'12,4%'},
    {g:'linear-gradient(135deg,#0ea5e9,#22c55e)',e:'🚀',t:'NIEMAND SAGT DIR DAS',s:'2026 Geheimnis',ctr:'11,1%'},
    {g:'linear-gradient(135deg,#f59e0b,#ef4444)',e:'⚡',t:'STOPP! ❌',s:'Fehler vermeiden',ctr:'9,8%'},
  ];
  return `
  <div class="page-head"><div><h1>Thumbnail Lab</h1><p>Welche Vorschau klickt am besten?</p></div></div>
  ${helpBox('Ein gutes Thumbnail entscheidet, ob jemand dein Video anklickt. Hier siehst du 3 Vorschläge mit Klick-Prognose (CTR).','Weniger Text (max. 4 Wörter) + starkes Motiv = mehr Klicks.')}
  <div class="grid grid-3">
  ${styles.map((s,i)=>`<div class="card"><div class="thumb-preview" style="background:${s.g}"><span>${s.e}</span><div class="thumb-text">${s.t}<br><small style="font-size:15px;font-weight:700">${s.s}</small></div></div>
    <div style="display:flex;justify-content:space-between;margin-top:12px"><span class="pill pill-green">CTR ${s.ctr}</span><span class="pill pill-purple">Variante ${String.fromCharCode(65+i)}</span></div>
    <div style="margin-top:10px">${bar(85-i*12)}</div>
    <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:12px" onclick="toast('🧪 Variante ${String.fromCharCode(65+i)} ausgewählt — notiert im Verlauf');log('Thumbnail Variante ${String.fromCharCode(65+i)} gewählt')">Diese Variante wählen</button></div>`).join('')}
  </div>`;
}

function renderAudit(){
  const rows=[
    {l:'Kanalbanner optimiert',ok:true},{l:'Kanalbeschreibung vollständig',ok:true},
    {l:'Kanaltrailer vorhanden',ok:true},{l:'Playlists organisiert',ok:true},
    {l:'Endscreens & Cards genutzt',ok:false},{l:'Community-Tab aktiv',ok:true},
    {l:'Kanallogo professionell',ok:true},{l:'SEO-Keywords im Kanalnamen',ok:false},
  ];
  return `
  <div class="page-head"><div><h1>Kanal-Audit</h1><p>Checkliste für ${chHandle()} — was ist schon gut, was fehlt noch?</p></div></div>
  <div class="grid grid-3">
    <div class="card"><h3>Gesundheit</h3><div class="score-ring" style="background:conic-gradient(var(--purple2) 0 78%,#262640 78% 100%);margin-top:14px"><div style="position:relative;text-align:center"><b>78</b><small>/ 100</small></div></div><div style="text-align:center;margin-top:10px"><span class="pill pill-purple">● Gut</span></div></div>
    <div class="card" style="grid-column:span 2"><h3>Checkliste</h3>
    ${rows.map(r=>`<div class="check-item"><div class="check-icon ${r.ok?'ok':'warn'}">${r.ok?'✓':'!'}</div><div>${r.l}</div></div>`).join('')}
    </div>
  </div>`;
}

function renderTrends(){
  const trends=[
    {t:'AI Video Generator kostenlos',g:342,tag:'🔥 Explosiv'},{t:'DeepSeek R1 Tutorial',g:289,tag:'↗ Steigend'},
    {t:'iPhone 17 Kamera Test',g:198,tag:'↗ Steigend'},{t:'Notion AI Features',g:156,tag:'● Stabil'},
    {t:'Home Office Setup Budget',g:134,tag:'● Stabil'},{t:'ChatGPT Agent Mode',g:421,tag:'🔥 Explosiv'},
  ];
  return `
  <div class="page-head"><div><h1>Trends</h1><p>Was gerade auf YouTube explodiert.</p></div></div>
  ${helpBox('Diese Themen werden gerade viel gesucht. Wer früh ein Video dazu macht, bekommt oft viele Aufrufe.','Klicke auf ein Thema, um es direkt im SEO-Check zu verwenden.')}
  <div class="grid grid-2">
  ${trends.map(t=>`<div class="card" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="useAsTitle('${t.t}')">
    <div><b>${t.t}</b><div class="sub">+${t.g}% Suchvolumen (7 Tage)</div></div>
    <div style="text-align:right"><span class="pill ${t.tag.includes('Explosiv')?'pill-red':'pill-green'}">${t.tag}</span><div style="margin-top:8px">${bar(Math.min(100,t.g/4))}</div></div>
  </div>`).join('')}
  </div>`;
}

function renderSaved(){
  return `
  <div class="page-head"><div><h1>Gespeicherte Keywords</h1><p>${DB.savedKeywords.length} Keywords — dauerhaft gespeichert, auch nach Neustart.</p></div></div>
  ${DB.savedKeywords.length===0?`<div class="card" style="text-align:center;padding:48px"><div style="font-size:48px">♥</div><h3>Noch keine Keywords</h3><p class="sub">Gehe zu „Keywords finden" und klicke auf ♥ Merken.</p><button class="btn btn-primary" style="margin-top:14px" onclick="go('keywords')">Keywords finden →</button></div>`
  :`<div class="card" style="padding:0"><table><tr><th>Keyword</th><th>Status</th><th></th></tr>
  ${DB.savedKeywords.map((k,i)=>`<tr><td><b>${k}</b></td><td><span class="saved-tag">♥ Gespeichert ✓</span></td><td><button class="btn btn-ghost btn-sm" onclick="useAsTitle('${k.replace(/'/g,"\\'")}')">Im SEO-Check nutzen</button> <button class="btn btn-ghost btn-sm" onclick="removeKw(${i})">Entfernen</button></td></tr>`).join('')}</table></div>`}`;
}

function escapeHtmlText(value){return String(value).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]))}
function renderHistory(){
  return `
  <div class="page-head"><div><h1>Verlauf &amp; Speicher</h1><p>Hier siehst du alles, was du getan hast — und dass es gespeichert ist.</p></div>
  <div style="display:flex;gap:8px"><button class="btn btn-ghost" onclick="exportData()">📥 Sicherung exportieren</button><button class="btn btn-ghost" onclick="document.getElementById('importFile').click()">📤 Importieren</button><input type="file" id="importFile" accept=".json" class="hidden" onchange="importData(event)"></div></div>
  ${helpBox('Deine Daten liegen <b>lokal auf diesem Gerät</b> (Browser-Speicher). Sie bleiben nach PC-Neustart erhalten.','Mit „Sicherung exportieren" kannst du eine Kopie als Datei herunterladen — z. B. als Backup auf einem USB-Stick.')}
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card"><div class="sub">Kanal</div><div class="stat-num" style="font-size:20px">${chHandle()}</div><div class="saved-tag">✓ Verbunden &amp; gespeichert</div></div>
    <div class="card"><div class="sub">Gespeicherte Keywords</div><div class="stat-num">${DB.savedKeywords.length}</div><div class="saved-tag">✓ Gespeichert</div></div>
    <div class="card"><div class="sub">Letzte Speicherung</div><div class="stat-num" style="font-size:20px">${DB.lastSaved?new Date(DB.lastSaved).toLocaleString('de-DE'):'—'}</div><div class="saved-tag">✓ Automatisch</div></div>
  </div>
  <div class="card"><h3>📜 Deine Aktivitäten (neueste zuerst)</h3>
  ${DB.activity.length===0?'<p class="sub" style="margin-top:10px">Noch keine Aktivitäten. Alles, was du tust (speichern, optimieren, wählen), wird hier protokolliert.</p>':
  DB.activity.map(a=>`<div class="activity-item"><span class="activity-time">${escapeHtmlText(a.t)}</span><span>${escapeHtmlText(a.msg)}</span></div>`).join('')}
  </div>
  <div class="card" style="margin-top:16px"><h3>Gesicherte Video-Entwürfe</h3>
  ${DB.completedDrafts.length?DB.completedDrafts.map((d,i)=>`<div class="activity-item"><b>${escapeHtmlText(d.title)}</b> <button class="btn btn-ghost btn-sm" onclick="openCompletedDraft(${i})">Öffnen</button></div>`).join(''):'<p class="sub">Noch keine abgeschlossenen Entwürfe.</p>'}
  </div>`;
}
function openCompletedDraft(i){
  const d=DB.completedDrafts[i];if(!d)return;
  DB.seoDraft={title:d.title,desc:d.desc,tags:d.tags,category:d.category};
  persist();go('seo');
}

function renderSettings(){
  const c=DB.channel, s=DB.settings;
  return `
  <div class="page-head"><div><h1>Einstellungen</h1><p>Hier verbindest du deinen Kanal. Alles wird sofort gespeichert.</p></div></div>
  ${helpBox('Trage hier deinen YouTube-Kanal ein und klicke auf „Speichern". Danach zeigt die App überall <b>deinen</b> Kanal — nicht mehr ein Test-Kanal.','Die Daten bleiben auf diesem Gerät gespeichert, auch nach Neustart.')}
  <div class="grid grid-2">
    <div class="card"><h3>🔗 Dein YouTube-Kanal</h3>
      <div style="display:grid;gap:14px;margin-top:14px">
        <div><label>Kanal-Handle (mit @)</label><input id="setHandle" value="${chHandle()}"><div class="sub">Findest du auf youtube.com — z. B. @the.auronorigin</div></div>
        <div><label>Anzeigename</label><input id="setName" value="${c.name||''}" placeholder="z. B. The Auron Origin"></div>
        <div><label>Deine Nische</label><select id="setNiche">${['Tech & KI','Gaming','Bildung','Finance','Unterhaltung','Musik','Sonstiges'].map(n=>`<option ${c.niche===n?'selected':''}>${n}</option>`).join('')}</select></div>
        <div><label>Abonnenten (ungefähr, optional)</label><input id="setSubs" type="number" value="${c.subs||''}" placeholder="z. B. 1200"></div>
        <button class="btn btn-primary" onclick="saveChannel()">💾 Kanal speichern</button>
        <div class="saved-tag" id="channelSavedMsg">✓ Aktuell verbunden: ${chHandle()}</div>
      </div></div>
    <div class="card"><h3>🔔 Benachrichtigungen</h3>
      ${[['trend','Trend-Alerts'],['report','Wöchentlicher Bericht'],['competitor','Wettbewerber-Aktivitäten'],['keywords','Neue Keyword-Chancen']].map(([k,t])=>`<div class="check-item"><div>${t}</div><label style="margin-left:auto"><input type="checkbox" ${s.alerts[k]?'checked':''} onchange="saveAlert('${k}',this.checked)" style="width:auto"></label></div>`).join('')}
      <h3 style="margin-top:20px">⚠️ Daten verwalten</h3>
      <p class="sub" style="margin:8px 0">Alles löschen und von vorne beginnen:</p>
      <button class="btn btn-ghost" onclick="resetAll()">Alles zurücksetzen</button>
    </div>
  </div>`;
}

/* ============ SEO-LOGIK (mit Autosave) ============ */
function onSeoInput(){
  const title=$('#seoTitle').value, desc=$('#seoDesc').value, tags=$('#seoTags').value, cat=$('#seoCat').value;
  DB.seoDraft={title,desc,tags,category:cat}; persist(); calcSeo();
}
function calcSeo(){
  const title=$('#seoTitle').value, desc=$('#seoDesc').value, tags=$('#seoTags').value;
  let score=0; const checks=[];
  const hasKw=/ki|ai|tool|youtube|seo|tutorial|guide|test|2026/i.test(title);
  checks.push({ok:title.length>=30&&title.length<=70,l:`Titel-Länge ideal (${title.length} Zeichen)`}); if(title.length>=30&&title.length<=70)score+=20;
  checks.push({ok:hasKw,l:'Keyword im Titel'}); if(hasKw)score+=20;
  checks.push({ok:desc.length>150,l:`Beschreibung ausführlich (${desc.length} Zeichen)`}); if(desc.length>150)score+=20;
  const tc=tags.split(',').filter(t=>t.trim()).length;
  checks.push({ok:tc>=3,l:`${tc} Tags (min. 3)`}); if(tc>=3)score+=15;
  checks.push({ok:/2026|tutorial|guide|test/i.test(title+desc),l:'Aktualitäts-Signal (Jahr/Guide/Test)'}); if(/2026|tutorial|guide|test/i.test(title+desc))score+=15;
  checks.push({ok:title.length>0&&title.length<100,l:'Titel nicht abgeschnitten'}); if(title.length>0&&title.length<100)score+=10;
  $('#seoScoreNum').textContent=score;
  $('#seoRing').style.background=`conic-gradient(${scoreColor(score)} 0 ${score}%,#262640 ${score}% 100%)`;
  $('#seoPill').innerHTML=scorePill(score);
  $('#seoChecks').innerHTML=checks.map(c=>`<div class="check-item"><div class="check-icon ${c.ok?'ok':'bad'}">${c.ok?'✓':'✕'}</div><div style="font-size:13px">${c.l}</div></div>`).join('');
  $('#titleCount').textContent=`${title.length}/100 Zeichen · ${hasKw?'Keyword gefunden ✓':'Keyword fehlt ✕'}`;
  $('#descCount').textContent=`${desc.length} Zeichen · ${desc.length>150?'ausreichend ✓':'zu kurz ✕'}`;
  $('#tagCount').textContent=`${tc} Tags · ${tc>=3?'gut ✓':'mehr Tags empfohlen'}`;
}
function finishSeo(){
  const t=$('#seoTitle').value.trim();
  if(!t){toast('⚠️ Bitte zuerst einen Titel eingeben');return}
  DB.completedDrafts.push({...DB.seoDraft,savedAt:new Date().toISOString()});
  persist(`✅ Video-Entwurf gespeichert: „${t.slice(0,50)}${t.length>50?'…':''}" (Score ${$('#seoScoreNum').textContent}/100)`);
  toast('✅ Gespeichert! Dein Entwurf ist im Verlauf zu finden.');
  go('history');
}

/* ============ AKTIONEN ============ */
function saveKw(kw){
  if(DB.savedKeywords.includes(kw)){toast('Bereits gespeichert');return}
  DB.savedKeywords.push(kw); persist(`♥ Keyword gespeichert: „${kw}"`);
  toast(`♥ „${kw}" gespeichert — bleibt auch nach Neustart erhalten`); render();
}
function removeKw(i){const k=DB.savedKeywords[i];DB.savedKeywords.splice(i,1);persist(`Keyword entfernt: „${k}"`);toast('Entfernt');render()}
function saveIdea(title){DB.savedIdeas.push(title);persist(`♥ Video-Idee gemerkt: „${title.slice(0,50)}…"`);toast('♥ Idee gemerkt und gespeichert')}
function useAsTitle(title){DB.seoDraft.title=title;persist(`Titel übernommen: „${title.slice(0,50)}…"`);toast('→ Titel übernommen. Jetzt im SEO-Check optimieren.');go('seo')}
function searchKeyword(){const q=$('#kwSearch').value.trim();if(!q){toast('⚠️ Bitte ein Thema eingeben');return}log(`🔍 Suche: „${q}"`);toast(`🔍 „${q}" — Opportunity ${ri(65,97)}/100. Nutze ♥ Merken zum Speichern.`)}
function saveChannel(){
  const handle=$('#setHandle').value.trim()||'@the.auronorigin';
  const name=$('#setName').value.trim()||handle;
  DB.channel={handle:handle.startsWith('@')?handle:'@'+handle,name,niche:$('#setNiche').value,subs:parseInt($('#setSubs').value)||0,connected:true};
  persist(`🔗 Kanal verbunden: ${DB.channel.handle} (${DB.channel.name})`);
  updateChannelUI(); toast(`✅ Kanal ${DB.channel.handle} gespeichert! Überall sichtbar.`); render();
}
function saveAlert(k,v){DB.settings.alerts[k]=v;persist(`Benachrichtigung „${k}" ${v?'an':'aus'}`);toast('Einstellung gespeichert ✓')}
function resetAll(){if(!confirm('Wirklich alles löschen? Kanal, Keywords und Entwürfe gehen verloren.'))return;
  localStorage.removeItem(STORE_KEY);localStorage.removeItem('vidiq_saved');DB=freshDefaults();persist('Alles zurückgesetzt');updateChannelUI();toast('Zurückgesetzt — neu gestartet mit @the.auronorigin');render()}
function exportData(){
  const blob=new Blob([JSON.stringify(DB,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='vidiq-sicherung.json';a.click();
  log('📥 Sicherung exportiert');toast('📥 Sicherung heruntergeladen');
}
function importData(e){
  const f=e.target.files[0];if(!f)return;
  f.text().then(txt=>{try{const candidate=normalizeStore(JSON.parse(txt));localStorage.setItem(STORE_KEY,JSON.stringify(candidate));DB=candidate;persist('📤 Sicherung importiert');updateChannelUI();toast('✅ Importiert!');render()}catch(err){toast('⚠️ Datei ungültig oder Speicherung fehlgeschlagen')}});
}
function updateChannelUI(){
  $('#channelName').textContent=chHandle();
  $('#channelAvatar').textContent=(chName()[0]||'A').toUpperCase();
  $('#topAvatar').textContent=(chName()[0]||'A').toUpperCase();
  $('#channelSubs').textContent=DB.channel.subs?fmt(DB.channel.subs)+' Abonnenten · verbunden ✓':'Verbunden ✓';
}
function go(page){currentPage=page;$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));render();window.scrollTo(0,0);$('#sidebar').classList.remove('open')}

function render(){
  const pages={dashboard:renderDashboard,keywords:renderKeywords,ideas:renderIdeas,competitors:renderCompetitors,seo:renderSeo,thumbnail:renderThumbnail,audit:renderAudit,trends:renderTrends,saved:renderSaved,history:renderHistory,settings:renderSettings};
  $('#pageContent').innerHTML=(pages[currentPage]||renderDashboard)();
  if(currentPage==='dashboard')drawLine('chViews',[42,55,48,62,58,71,66,84,79,92,88,105],['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez']);
  if(currentPage==='keywords')drawBars('chKw',KEYWORDS.slice(0,6).map(k=>k.vol),KEYWORDS.slice(0,6).map(k=>k.kw.split(' ')[0]));
  if(currentPage==='competitors')drawBars('chComp',COMPETITORS.map(c=>c.uploads/100),COMPETITORS.map(c=>c.name.split(' ')[0]),'#22d3ee');
  if(currentPage==='seo')calcSeo();
}

/* ============ ONBOARDING & HILFE ============ */
function showOnboarding(){
  $('#modalWrap').classList.remove('hidden');
  $('#modalWrap').innerHTML=`<div class="modal">
    <h2>👋 Willkommen bei vidIQ Pro!</h2>
    <p style="color:var(--muted);line-height:1.6">Diese App hilft dir, bessere YouTube-Videos zu machen. Alles, was du hier tust, wird <b style="color:var(--text)">automatisch gespeichert</b> — auch nach PC-Neustart.</p>
    <div class="field" style="margin-top:16px"><label>Dein YouTube-Kanal (Handle mit @)</label><input id="obHandle" value="@the.auronorigin"></div>
    <div class="field"><label>Anzeigename</label><input id="obName" value="The Auron Origin"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Später</button>
      <button class="btn btn-primary" onclick="finishOnboarding()">Los geht's →</button>
    </div>
    <p class="sub" style="margin-top:12px;font-size:12px;color:var(--muted)">Du kannst das jederzeit in den Einstellungen ändern.</p>
  </div>`;
}
function finishOnboarding(){
  const h=$('#obHandle').value.trim()||'@the.auronorigin';
  DB.channel.handle=h.startsWith('@')?h:'@'+h;
  DB.channel.name=$('#obName').value.trim()||DB.channel.handle;
  DB.channel.connected=true; DB.onboarded=true;
  persist(`👋 Willkommens-Setup abgeschlossen: ${DB.channel.handle}`);
  updateChannelUI(); closeModal(); toast(`✅ ${DB.channel.handle} verbunden! Viel Erfolg! 🚀`); render();
}
function showHelp(){
  $('#modalWrap').classList.remove('hidden');
  $('#modalWrap').innerHTML=`<div class="modal">
    <h2>❓ Hilfe &amp; Anleitung</h2>
    <div style="line-height:1.8;font-size:14px">
      <p><b>So funktioniert die App (4 Schritte):</b></p>
      <p>1️⃣ <b>Keywords finden</b> — Suche, wonach Leute suchen. ♥ Merken speichert dauerhaft.</p>
      <p>2️⃣ <b>Video-Ideen</b> — Wähle eine Idee, klicke „Im SEO-Check öffnen".</p>
      <p>3️⃣ <b>Video optimieren</b> — Titel, Beschreibung, Tags eingeben. Score steigt live. Wird automatisch gespeichert.</p>
      <p>4️⃣ <b>Kanal prüfen</b> — Einstellungen &amp; Audit.</p>
      <p style="margin-top:10px"><b>💾 Speicherung:</b> Alles bleibt auf diesem Gerät erhalten — auch nach Neustart. Unter „Verlauf &amp; Speicher" kannst du eine Sicherung exportieren.</p>
      <p><b>🔗 Kanal ändern:</b> Einstellungen → Handle eintragen → Speichern.</p>
    </div>
    <div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Verstanden</button></div>
  </div>`;
}
function closeModal(){$('#modalWrap').classList.add('hidden');$('#modalWrap').innerHTML=''}

/* ============ EVENTS ============ */
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#sidebarToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#newVideoBtn').addEventListener('click',()=>go('seo'));
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();$('#globalSearch').focus()}});
$('#modalWrap').addEventListener('click',e=>{if(e.target.id==='modalWrap')closeModal()});

$('#globalSearch').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase().trim(), box=$('#searchResults');
  if(q.length<2){box.classList.add('hidden');return}
  const kws=KEYWORDS.filter(k=>k.kw.toLowerCase().includes(q));
  const comps=COMPETITORS.filter(c=>c.name.toLowerCase().includes(q));
  const vids=VIDEOS.filter(v=>v.t.toLowerCase().includes(q));
  if(!kws.length&&!comps.length&&!vids.length){box.innerHTML='<div class="sr-item">Keine Treffer — versuche „KI Tools"</div>';box.classList.remove('hidden');return}
  box.innerHTML=
    kws.map(k=>`<div class="sr-item" onclick="go('keywords')"><span>⌕ <b>${k.kw}</b></span><span class="pill pill-purple">Keyword · ${k.opp}/100</span></div>`).join('')+
    comps.map(c=>`<div class="sr-item" onclick="go('competitors')"><span>◎ <b>${c.name}</b></span><span class="pill pill-cyan">Kanal · ${fmt(c.subs)}</span></div>`).join('')+
    vids.map(v=>`<div class="sr-item" onclick="go('seo')"><span>▶ <b>${v.t}</b></span><span class="pill pill-green">${fmt(v.v)} Views</span></div>`).join('');
  box.classList.remove('hidden');
});
document.addEventListener('click',e=>{if(!e.target.closest('#searchResults')&&!e.target.closest('#globalSearch'))$('#searchResults').classList.add('hidden')});

/* ============ START ============ */
updateChannelUI(); persist(); render();
if(!DB.onboarded){setTimeout(showOnboarding,500)}
else{setTimeout(()=>toast(`👋 Willkommen zurück, ${chHandle()}! Alles ist noch da.`),600)}
