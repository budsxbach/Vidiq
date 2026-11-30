/* vidIQ Pro — YouTube SEO Suite (Mock Data Engine) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':Math.round(n).toLocaleString('de-DE');
const fmtFull=n=>Math.round(n).toLocaleString('de-DE');
let seed=42; const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
const ri=(a,b)=>Math.floor(rnd()*(b-a+1))+a;
const pick=a=>a[Math.floor(rnd()*a.length)];

const CHANNEL={name:'TechDaily DE',subs:128400,views:2840000,score:87,avatar:'T'};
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
 {name:'TechDaily DE',subs:128400,avgViews:45200,uploads:342,score:87,eng:6.4,growth:12.3,you:true},
 {name:'PixelSchmiede',subs:89200,avgViews:38900,uploads:518,score:81,eng:5.8,growth:8.1},
 {name:'DigitalWerkstatt',subs:245000,avgViews:61200,uploads:890,score:84,eng:5.2,growth:5.4},
 {name:'CreatorLab',subs:67300,avgViews:29800,uploads:264,score:79,eng:7.1,growth:18.7},
 {name:'GadgetZone',subs:412000,avgViews:98400,uploads:1204,score:82,eng:4.6,growth:3.2},
 {name:'NextGenTech',subs:15800,avgViews:12400,uploads:98,score:76,eng:8.3,growth:42.1},
];
const VIDEOS=[
 {t:'10 KI Tools, die dir 2026 Stunden sparen',v:84200,d:'12:34',score:94,ctr:11.2,avd:'8:41',date:'vor 3 Tagen',g:'linear-gradient(135deg,#7c3aed,#3b82f6)',e:'🤖'},
 {t:'Ich habe 30 Tage nur mit AI gearbeitet — Ergebnis?',v:62100,d:'14:02',score:89,ctr:9.8,avd:'9:15',date:'vor 1 Woche',g:'linear-gradient(135deg,#ec4899,#f59e0b)',e:'🧪'},
 {t:'YouTube SEO: Warum deine Videos keine Views bekommen',v:45800,d:'10:18',score:91,ctr:12.4,avd:'7:52',date:'vor 2 Wochen',g:'linear-gradient(135deg,#22d3ee,#22c55e)',e:'📈'},
 {t:'Mein 2026 Home Office Setup Tour',v:38700,d:'9:47',score:82,ctr:7.6,avd:'6:30',date:'vor 3 Wochen',g:'linear-gradient(135deg,#f59e0b,#ef4444)',e:'🖥️'},
 {t:'DeepSeek vs ChatGPT: Der ehrliche Test',v:91400,d:'16:21',score:96,ctr:13.1,avd:'11:08',date:'vor 1 Monat',g:'linear-gradient(135deg,#6366f1,#ec4899)',e:'⚔️'},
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
let saved=JSON.parse(localStorage.getItem('vidiq_saved')||'[]');
let currentPage='dashboard';
let kwTab='all';

function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#toastWrap').appendChild(t);setTimeout(()=>t.remove(),3200)}
function saveKeywords(){localStorage.setItem('vidiq_saved',JSON.stringify(saved))}
function scoreColor(s){return s>=85?'var(--green)':s>=65?'var(--amber)':'var(--red)'}
function scorePill(s){return s>=85?'<span class="pill pill-green">● Exzellent</span>':s>=65?'<span class="pill pill-amber">● Gut</span>':'<span class="pill pill-red">● Schwach</span>'}
function bar(v,color){return `<div class="bar"><div style="width:${v}%;background:${color||'var(--grad)'}"></div></div>`}

/* ---------- CHARTS (Canvas, kein Lib nötig) ---------- */
function drawLine(canvasId,data,labels,color='#a855f7'){
  const c=document.getElementById(canvasId);if(!c)return;
  const dpr=window.devicePixelRatio||1, w=c.clientWidth, h=c.clientHeight;
  c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);
  const max=Math.max(...data)*1.15,min=Math.min(...data)*0.85,pad=28;
  const px=i=>pad+i*(w-pad*2)/(data.length-1), py=v=>h-24-((v-min)/(max-min))*(h-48);
  x.strokeStyle='#262640';x.lineWidth=1;
  for(let i=0;i<4;i++){const y=24+i*(h-48)/3;x.beginPath();x.moveTo(pad,y);x.lineTo(w-pad,y);x.stroke()}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,color+'55');g.addColorStop(1,color+'00');
  x.beginPath();data.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));
  x.lineTo(px(data.length-1),h-24);x.lineTo(px(0),h-24);x.closePath();x.fillStyle=g;x.fill();
  x.beginPath();data.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));
  x.strokeStyle=color;x.lineWidth=2.5;x.lineJoin='round';x.stroke();
  data.forEach((v,i)=>{x.beginPath();x.arc(px(i),py(v),3.5,0,7);x.fillStyle='#fff';x.fill();x.strokeStyle=color;x.lineWidth=2;x.stroke()});
  x.fillStyle='#6b6b88';x.font='10px Inter';x.textAlign='center';
  labels.forEach((l,i)=>{if(i%2===0||labels.length<8)x.fillText(l,px(i),h-8)});
}
function drawBars(canvasId,data,labels,color='#7c3aed'){
  const c=document.getElementById(canvasId);if(!c)return;
  const dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
  c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);
  const max=Math.max(...data)*1.15,bw=(w-40)/data.length;
  data.forEach((v,i)=>{
    const bh=(v/max)*(h-50), bx=20+i*bw+4;
    const g=x.createLinearGradient(0,h-30-bh,0,h-30);g.addColorStop(0,color);g.addColorStop(1,color+'44');
    x.fillStyle=g;x.beginPath();x.roundRect(bx,h-30-bh,bw-8,bh,6);x.fill();
    x.fillStyle='#9a9ab5';x.font='10px Inter';x.textAlign='center';x.fillText(labels[i],bx+(bw-8)/2,h-14);
    x.fillStyle='#f1f1f8';x.font='bold 11px Inter';x.fillText(fmt(v),bx+(bw-8)/2,h-36-bh);
  });
}

/* ---------- PAGES ---------- */
function renderDashboard(){
  const viewsData=[42,55,48,62,58,71,66,84,79,92,88,105];
  const labels=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  return `
  <div class="page-head"><div><h1>Dashboard</h1><p>Willkommen zurück! Hier ist deine Kanal-Performance auf einen Blick.</p></div>
  <div style="display:flex;gap:8px"><button class="btn btn-ghost" onclick="toast('📊 Bericht exportiert (PDF)')">📥 Bericht</button><button class="btn btn-primary" onclick="go('ideas')">✦ Ideen generieren</button></div></div>

  <div class="grid grid-4" style="margin-bottom:16px">
    <div class="card"><div class="sub">Aufrufe (30 Tage)</div><div class="stat-num">2,84M</div><div class="stat-delta up">▲ +18,4% vs. Vormonat</div></div>
    <div class="card"><div class="sub">Abonnenten</div><div class="stat-num">128,4K</div><div class="stat-delta up">▲ +3.240 neu</div></div>
    <div class="card"><div class="sub">Ø CTR</div><div class="stat-num">10,6%</div><div class="stat-delta up">▲ +1,2% besser als Durchschnitt</div></div>
    <div class="card"><div class="sub">Ø Wiedergabezeit</div><div class="stat-num">8:24</div><div class="stat-delta down">▼ -0:32 — Retention prüfen</div></div>
  </div>

  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card" style="grid-column:span 2"><h3>Aufrufe — letzte 12 Monate</h3><div class="sub">Dein Wachstum im Vergleich zum Vorjahr (+42%)</div><canvas class="chart" id="chViews"></canvas></div>
    <div class="card"><h3>SEO Score</h3><div class="sub">Kanal-Gesundheit</div>
      <div class="score-ring" style="background:conic-gradient(var(--green) 0 87%,#262640 87% 100%);margin-top:16px"><div style="position:relative;text-align:center"><b>87</b><small>/ 100</small></div></div>
      <div style="margin-top:16px">${scorePill(87)}</div>
      <div style="margin-top:12px;font-size:13px;color:var(--muted)">Top 8% aller Kanäle in deiner Nische. Weiter so! 🚀</div>
    </div>
  </div>

  <div class="grid grid-2">
    <div class="card"><h3>🔥 Top Videos</h3><div class="sub">Deine erfolgreichsten Inhalte</div>
      ${VIDEOS.slice(0,3).map(v=>`<div class="video-card" style="margin-top:12px" onclick="go('seo')"><div class="thumb" style="background:${v.g}" data-dur="${v.d}">${v.e}</div><div><div class="vtitle">${v.t}</div><div class="vmeta">${fmt(v.v)} Aufrufe · CTR ${v.ctr}% · ${v.date}</div></div><div style="margin-left:auto;text-align:center"><div class="idea-score" style="color:${scoreColor(v.score)}">${v.score}</div><div class="sub">Score</div></div></div>`).join('')}
    </div>
    <div class="card"><h3>💎 Keyword-Chancen</h3><div class="sub">Hohe Nachfrage, wenig Konkurrenz</div>
      ${[...KEYWORDS].sort((a,b)=>b.opp-a.opp).slice(0,4).map(k=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid var(--border)"><div><b style="font-size:14px">${k.kw}</b><div class="sub">${fmtFull(k.vol)} Suchen/Monat</div></div><div style="display:flex;align-items:center;gap:10px">${bar(k.opp,'var(--green)')}<b style="color:var(--green)">${k.opp}</b></div></div>`).join('')}
      <button class="btn btn-ghost btn-sm" style="margin-top:14px" onclick="go('keywords')">Alle Keywords ansehen →</button>
    </div>
  </div>`;
}

function renderKeywords(){
  const list=KEYWORDS.filter(k=>kwTab==='all'||(kwTab==='gold'&&k.opp>=85)||(kwTab==='trend'&&k.trend>=85));
  return `
  <div class="page-head"><div><h1>Keyword Research</h1><p>Finde Keywords mit hoher Nachfrage und geringer Konkurrenz.</p></div></div>
  <div class="card" style="margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap">
    <div style="flex:1;min-width:220px"><input id="kwSearch" placeholder="Keyword suchen... z.B. 'KI Tools'"></div>
    <button class="btn btn-primary" onclick="searchKeyword()">Suchen</button>
    <button class="btn btn-ghost" onclick="toast('🔍 Erweiterte Suche: 1.240 Keywords gefunden')">Erweitert</button>
  </div>
  <div class="tabs">
    <button class="tab ${kwTab==='all'?'active':''}" onclick="kwTab='all';render()">Alle Keywords</button>
    <button class="tab ${kwTab==='gold'?'active':''}" onclick="kwTab='gold';render()">💎 Goldene Chancen (85+)</button>
    <button class="tab ${kwTab==='trend'?'active':''}" onclick="kwTab='trend';render()">↗ Trending (85+)</button>
  </div>
  <div class="card" style="padding:0;overflow-x:auto"><table>
    <tr><th>Keyword</th><th>Suchvolumen</th><th>Konkurrenz</th><th>Opportunity</th><th>Trend</th><th>CPC</th><th></th></tr>
    ${list.map(k=>`<tr>
      <td><b>${k.kw}</b> ${k.trend>=90?'<span class="pill pill-red">🔥 Trending</span>':''}</td>
      <td class="mono">${fmtFull(k.vol)}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${bar(k.comp,k.comp>70?'var(--red)':k.comp>45?'var(--amber)':'var(--green)')}<span>${k.comp}</span></div></td>
      <td><b style="color:${scoreColor(k.opp)}">${k.opp}/100</b></td>
      <td><span class="pill ${k.trend>=85?'pill-green':'pill-purple'}">↗ ${k.trend}</span></td>
      <td class="mono">$${k.cpc.toFixed(2)}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="saveKw('${k.kw.replace(/'/g,"\\'")}')">♥ Merken</button></td>
    </tr>`).join('')}
  </table></div>
  <div class="grid grid-2" style="margin-top:16px">
    <div class="card"><h3>Suchvolumen-Vergleich</h3><canvas class="chart" id="chKw"></canvas></div>
    <div class="card"><h3>Long-Tail Vorschläge</h3><div class="sub">Weniger Konkurrenz, schnellere Rankings</div>
      <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px">
      ${['KI Tools für Anfänger 2026','beste KI Tools kostenlos','KI Tools Vergleich Test','ChatGPT Prompts Deutsch','AI Video Generator kostenlos','YouTube SEO Checkliste'].map(t=>`<span class="chip" onclick="toast('Keyword übernommen: ${t}')">⌕ ${t}</span>`).join('')}
      </div>
    </div>
  </div>`;
}

function renderIdeas(){
  const ideas=IDEA_TEMPLATES.map(t=>({...t,topic:pick(TOPICS),n:ri(3,15)}));
  return `
  <div class="page-head"><div><h1>Video-Ideen Generator</h1><p>KI-generierte Ideen basierend auf Trends, Konkurrenz &amp; deinem Kanal.</p></div>
  <button class="btn btn-primary" onclick="render();toast('✦ 8 neue Ideen generiert')">↻ Neu generieren</button></div>
  <div class="grid grid-2">
  ${ideas.map(i=>`<div class="card" style="display:flex;gap:16px;align-items:flex-start">
    <div style="text-align:center;flex-shrink:0"><div class="idea-score" style="color:${scoreColor(i.score)}">${i.score}</div><div class="sub">Potenzial</div></div>
    <div style="flex:1"><span class="pill pill-purple">${i.cat}</span>
      <div style="font-weight:700;font-size:16px;margin:8px 0;line-height:1.4">${i.t.replace('{topic}',i.topic).replace('{n}',i.n)}</div>
      <div class="sub">Basierend auf: ${i.topic} · Trend ${ri(70,99)} · Konkurrenz ${ri(20,60)}</div>
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-primary btn-sm" onclick="toast('🎬 Skript-Entwurf erstellt!')">Skript erstellen</button><button class="btn btn-ghost btn-sm" onclick="toast('💾 Idee gespeichert')">Speichern</button></div>
    </div></div>`).join('')}
  </div>`;
}

function renderCompetitors(){
  return `
  <div class="page-head"><div><h1>Wettbewerber-Analyse</h1><p>Verstehe, was deine Konkurrenz erfolgreich macht.</p></div>
  <button class="btn btn-ghost" onclick="toast('➕ Wettbewerber hinzugefügt')">+ Wettbewerber</button></div>
  <div class="card" style="padding:0;overflow-x:auto;margin-bottom:16px"><table>
    <tr><th>Kanal</th><th>Abonnenten</th><th>Ø Aufrufe</th><th>Uploads</th><th>Engagement</th><th>Wachstum</th><th>SEO Score</th></tr>
    ${COMPETITORS.map(c=>`<tr style="${c.you?'background:rgba(124,58,237,.08)':''}">
      <td><b>${c.name}</b> ${c.you?'<span class="pill pill-purple">DU</span>':''}</td>
      <td class="mono">${fmt(c.subs)}</td><td class="mono">${fmt(c.avgViews)}</td><td>${c.uploads}</td>
      <td>${c.eng}%</td><td><span class="pill pill-green">▲ ${c.growth}%</span></td>
      <td><b style="color:${scoreColor(c.score)}">${c.score}</b></td></tr>`).join('')}
  </table></div>
  <div class="grid grid-3">
    <div class="card"><h3>📊 Upload-Frequenz</h3><div class="sub">Videos pro Woche</div><canvas class="chart" id="chComp"></canvas></div>
    <div class="card"><h3>💡 Erkenntnisse</h3>
      <div class="check-item"><div class="check-icon ok">✓</div><div><b>CreatorLab wächst am schnellsten</b><div class="sub">+18,7% — kurze Shorts-Strategie</div></div></div>
      <div class="check-item"><div class="check-icon warn">!</div><div><b>DigitalWerkstatt postet zu oft</b><div class="sub">890 Videos, aber sinkende Retention</div></div></div>
      <div class="check-item"><div class="check-icon ok">✓</div><div><b>Dein Engagement ist Top 2</b><div class="sub">6,4% — Community liebt dich</div></div></div>
    </div>
    <div class="card"><h3>🎯 Empfehlung</h3><p style="font-size:14px;color:var(--muted);line-height:1.6;margin-top:8px">Poste <b style="color:var(--text)">3× pro Woche</b> wie CreatorLab, aber behalte deine hohe Qualität. Fokussiere auf KI-Themen — dort ist die Konkurrenz am schwächsten.</p>
    <button class="btn btn-primary" style="margin-top:14px" onclick="go('ideas')">Ideen dazu generieren →</button></div>
  </div>`;
}

function renderSeo(){
  return `
  <div class="page-head"><div><h1>SEO-Check</h1><p>Analysiere dein Video vor dem Upload — optimiert für den YouTube-Algorithmus 2026.</p></div></div>
  <div class="grid grid-3">
    <div class="card" style="grid-column:span 2">
      <h3>Video-Details</h3>
      <div style="display:grid;gap:14px;margin-top:14px">
        <div><label>Titel</label><input id="seoTitle" value="10 KI Tools, die dir 2026 Stunden sparen" maxlength="100" oninput="calcSeo()"><div class="sub" id="titleCount">42/100 Zeichen · Keyword gefunden ✓</div></div>
        <div><label>Beschreibung</label><textarea id="seoDesc" rows="4" oninput="calcSeo()">In diesem Video zeige ich dir die 10 besten KI Tools für 2026. Von ChatGPT bis zu AI Video Generatoren — alles getestet und ehrlich bewertet. Perfekt für Creator und alle, die produktiver arbeiten wollen.</textarea><div class="sub" id="descCount"></div></div>
        <div><label>Tags (kommagetrennt)</label><input id="seoTags" value="KI Tools, ChatGPT, AI Video, Produktivität, YouTube SEO" oninput="calcSeo()"><div class="sub" id="tagCount"></div></div>
        <div class="grid grid-2">
          <div><label>Kategorie</label><select><option>Tech</option><option>Bildung</option><option>Unterhaltung</option></select></div>
          <div><label>Sprache</label><select><option>Deutsch</option><option>Englisch</option></select></div>
        </div>
      </div>
    </div>
    <div class="card"><h3>SEO Score</h3>
      <div class="score-ring" id="seoRing" style="background:conic-gradient(var(--green) 0 84%,#262640 84% 100%);margin-top:14px"><div style="position:relative;text-align:center"><b id="seoScoreNum">84</b><small>/ 100</small></div></div>
      <div style="text-align:center;margin-top:10px" id="seoPill">${scorePill(84)}</div>
      <div style="margin-top:18px" id="seoChecks"></div>
      <button class="btn btn-primary" style="width:100%;margin-top:16px" onclick="toast('✅ Video optimiert & bereit zum Upload!')">Optimieren &amp; Upload</button>
    </div>
  </div>`;
}

function renderThumbnail(){
  const styles=[
    {g:'linear-gradient(135deg,#7c3aed,#ec4899)',e:'🤖',t:'10 KI TOOLS',s:'die ALLES ändern',ctr:'12,4%'},
    {g:'linear-gradient(135deg,#0ea5e9,#22c55e)',e:'🚀',t:'NIEMAND SAGT DIR DAS',s:'2026 Geheimnis',ctr:'11,1%'},
    {g:'linear-gradient(135deg,#f59e0b,#ef4444)',e:'⚡',t:'STOPP! ❌',s:'Fehler vermeiden',ctr:'9,8%'},
  ];
  return `
  <div class="page-head"><div><h1>Thumbnail Lab</h1><p>A/B-Tests &amp; KI-Vorschläge für maximale Klickraten.</p></div>
  <button class="btn btn-primary" onclick="toast('🎨 Neue Varianten generiert')">✦ Neue Varianten</button></div>
  <div class="grid grid-3">
  ${styles.map((s,i)=>`<div class="card"><div class="thumb-preview" style="background:${s.g}"><span>${s.e}</span><div class="thumb-text">${s.t}<br><small style="font-size:15px;font-weight:700">${s.s}</small></div></div>
    <div style="display:flex;justify-content:space-between;margin-top:12px"><span class="pill pill-green">CTR ${s.ctr}</span><span class="pill pill-purple">Variante ${String.fromCharCode(65+i)}</span></div>
    <div style="margin-top:10px">${bar(85-i*12)}</div>
    <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:12px" onclick="toast('🧪 A/B-Test gestartet: Variante ${String.fromCharCode(65+i)}')">A/B-Test starten</button></div>`).join('')}
  </div>
  <div class="card" style="margin-top:16px"><h3>📐 Best Practices 2026</h3>
    <div class="grid grid-3" style="margin-top:12px">
      <div><b>✅ Kontrast</b><div class="sub">Helle Schrift auf dunklem Grund = +23% CTR</div></div>
      <div><b>✅ Max. 4 Wörter</b><div class="sub">Weniger Text, mehr Emotion</div></div>
      <div><b>✅ Gesicht zeigen</b><div class="sub">+18% Klicks bei Tech-Videos</div></div>
    </div></div>`;
}

function renderAudit(){
  const rows=[
    {l:'Kanalbanner optimiert',ok:true},{l:'Kanalbeschreibung vollständig',ok:true},
    {l:'Kanaltrailer vorhanden',ok:true},{l:'Playlists organisiert (12)',ok:true},
    {l:'Endscreens & Cards genutzt',ok:false},{l:'Community-Tab aktiv',ok:true},
    {l:'Kanallogo professionell',ok:true},{l:'SEO-Keywords im Kanalnamen',ok:false},
  ];
  return `
  <div class="page-head"><div><h1>Kanal-Audit</h1><p>Komplette Analyse deines Kanals — 47 Checks, 8 gefunden.</p></div></div>
  <div class="grid grid-3">
    <div class="card"><h3>Gesundheit</h3><div class="score-ring" style="background:conic-gradient(var(--purple2) 0 78%,#262640 78% 100%);margin-top:14px"><div style="position:relative;text-align:center"><b>78</b><small>/ 100</small></div></div><div style="text-align:center;margin-top:10px"><span class="pill pill-purple">● Gut</span></div></div>
    <div class="card" style="grid-column:span 2"><h3>Checkliste</h3>
    ${rows.map(r=>`<div class="check-item"><div class="check-icon ${r.ok?'ok':'warn'}">${r.ok?'✓':'!'}</div><div>${r.l}</div>${r.ok?'':'<button class="btn btn-ghost btn-sm" style="margin-left:auto" onclick="toast(\'🔧 Fix-Anleitung geöffnet\')">Fixen</button>'}</div>`).join('')}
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
  <div class="page-head"><div><h1>Trends &amp; Alerts</h1><p>Was gerade auf YouTube explodiert — in Echtzeit.</p></div></div>
  <div class="grid grid-2">
  ${trends.map(t=>`<div class="card" style="display:flex;justify-content:space-between;align-items:center">
    <div><b>${t.t}</b><div class="sub">+${t.g}% Suchvolumen (7 Tage)</div></div>
    <div style="text-align:right"><span class="pill ${t.tag.includes('Explosiv')?'pill-red':'pill-green'}">${t.tag}</span><div style="margin-top:8px">${bar(Math.min(100,t.g/4))}</div></div>
  </div>`).join('')}
  </div>
  <div class="card" style="margin-top:16px"><h3>🔔 Aktive Alerts</h3>
    <div class="check-item"><div class="check-icon ok">✓</div><div>Keyword "KI Tools" über 70K Suchen — Alert gesendet</div></div>
    <div class="check-item"><div class="check-icon warn">!</div><div>Wettbewerber CreatorLab hat 3 neue Videos hochgeladen</div></div>
  </div>`;
}

function renderSaved(){
  return `
  <div class="page-head"><div><h1>Gespeicherte Keywords</h1><p>${saved.length} Keywords gemerkt — synchronisiert auf allen Geräten.</p></div></div>
  ${saved.length===0?`<div class="card" style="text-align:center;padding:48px"><div style="font-size:48px">♥</div><h3>Noch keine Keywords</h3><p class="sub">Speichere Keywords aus der Keyword Research.</p><button class="btn btn-primary" style="margin-top:14px" onclick="go('keywords')">Keywords entdecken</button></div>`
  :`<div class="card" style="padding:0"><table><tr><th>Keyword</th><th>Gespeichert</th><th></th></tr>
  ${saved.map((k,i)=>`<tr><td><b>${k}</b></td><td class="sub">Heute</td><td><button class="btn btn-ghost btn-sm" onclick="saved.splice(${i},1);saveKeywords();render();toast('Entfernt')">Entfernen</button></td></tr>`).join('')}</table></div>`}`;
}

function renderSettings(){
  return `
  <div class="page-head"><div><h1>Einstellungen</h1><p>Passe vidIQ Pro an deine Bedürfnisse an.</p></div></div>
  <div class="grid grid-2">
    <div class="card"><h3>Kanal verbinden</h3>
      <div style="display:grid;gap:12px;margin-top:14px">
        <div><label>Kanal-URL</label><input value="youtube.com/@TechDailyDE"></div>
        <div><label>Nische</label><select><option>Tech &amp; Gadgets</option><option>Gaming</option><option>Bildung</option><option>Finance</option></select></div>
        <button class="btn btn-primary" onclick="toast('✅ Kanal neu synchronisiert')">Synchronisieren</button>
      </div></div>
    <div class="card"><h3>Benachrichtigungen</h3>
      ${['Trend-Alerts per E-Mail','Wöchentlicher Performance-Bericht','Wettbewerber-Aktivitäten','Neue Keyword-Chancen'].map((t,i)=>`<div class="check-item"><div>${t}</div><label style="margin-left:auto;display:flex;align-items:center;gap:8px"><input type="checkbox" ${i<3?'checked':''} style="width:auto"></label></div>`).join('')}
    </div>
  </div>`;
}

/* ---------- SEO CALC ---------- */
function calcSeo(){
  const title=$('#seoTitle').value, desc=$('#seoDesc').value, tags=$('#seoTags').value;
  let score=0; const checks=[];
  const hasKw=/ki|ai|tool|youtube|seo/i.test(title);
  checks.push({ok:title.length>=30&&title.length<=70,l:`Titel-Länge ideal (${title.length} Zeichen)`});
  if(title.length>=30&&title.length<=70)score+=20;
  checks.push({ok:hasKw,l:'Haupt-Keyword im Titel'});
  if(hasKw)score+=20;
  checks.push({ok:desc.length>150,l:`Beschreibung ausführlich (${desc.length} Zeichen)`});
  if(desc.length>150)score+=20;
  const tagCount=tags.split(',').filter(t=>t.trim()).length;
  checks.push({ok:tagCount>=3,l:`${tagCount} Tags (min. 3 empfohlen)`});
  if(tagCount>=3)score+=15;
  checks.push({ok:/2026|tutorial|guide|test/i.test(title+desc),l:'Aktualitäts-Signal (Jahr/Guide/Test)'});
  if(/2026|tutorial|guide|test/i.test(title+desc))score+=15;
  checks.push({ok:title.length<100,l:'Titel nicht abgeschnitten'});
  if(title.length<100)score+=10;
  $('#seoScoreNum').textContent=score;
  $('#seoRing').style.background=`conic-gradient(${scoreColor(score)} 0 ${score}%,#262640 ${score}% 100%)`;
  $('#seoPill').innerHTML=scorePill(score);
  $('#seoChecks').innerHTML=checks.map(c=>`<div class="check-item"><div class="check-icon ${c.ok?'ok':'bad'}">${c.ok?'✓':'✕'}</div><div style="font-size:13px">${c.l}</div></div>`).join('');
  $('#titleCount').textContent=`${title.length}/100 Zeichen · ${hasKw?'Keyword gefunden ✓':'Keyword fehlt ✕'}`;
  $('#descCount').textContent=`${desc.length} Zeichen · ${desc.length>150?'ausreichend ✓':'zu kurz ✕'}`;
  $('#tagCount').textContent=`${tagCount} Tags · ${tagCount>=3?'gut ✓':'mehr Tags empfohlen'}`;
}

/* ---------- ACTIONS ---------- */
function saveKw(kw){if(saved.includes(kw)){toast('Bereits gespeichert');return}saved.push(kw);saveKeywords();toast(`♥ "${kw}" gespeichert`)}
function searchKeyword(){const q=$('#kwSearch').value.trim();if(!q)return;toast(`🔍 "${q}" analysiert — Opportunity ${ri(65,97)}/100`)}
function go(page){currentPage=page;$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));render();window.scrollTo(0,0);$('#sidebar').classList.remove('open')}

function render(){
  const pages={dashboard:renderDashboard,keywords:renderKeywords,ideas:renderIdeas,competitors:renderCompetitors,seo:renderSeo,thumbnail:renderThumbnail,audit:renderAudit,trends:renderTrends,saved:renderSaved,settings:renderSettings};
  $('#pageContent').innerHTML=(pages[currentPage]||renderDashboard)();
  if(currentPage==='dashboard'){drawLine('chViews',[42,55,48,62,58,71,66,84,79,92,88,105],['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'])}
  if(currentPage==='keywords'){drawBars('chKw',KEYWORDS.slice(0,6).map(k=>k.vol),KEYWORDS.slice(0,6).map(k=>k.kw.split(' ')[0]))}
  if(currentPage==='competitors'){drawBars('chComp',COMPETITORS.map(c=>c.uploads/100),COMPETITORS.map(c=>c.name.split(' ')[0]),'#22d3ee')}
  if(currentPage==='seo'){calcSeo()}
}

/* ---------- EVENTS ---------- */
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#sidebarToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#newVideoBtn').addEventListener('click',()=>go('seo'));
$('#notifBtn').addEventListener('click',()=>{toast('🔔 3 neue Alerts: KI Tools Trend +342%');go('trends')});
$('#kwSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter')searchKeyword()});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();$('#globalSearch').focus()}});

/* Global Search */
$('#globalSearch').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase().trim(), box=$('#searchResults');
  if(q.length<2){box.classList.add('hidden');return}
  const kws=KEYWORDS.filter(k=>k.kw.toLowerCase().includes(q));
  const comps=COMPETITORS.filter(c=>c.name.toLowerCase().includes(q));
  const vids=VIDEOS.filter(v=>v.t.toLowerCase().includes(q));
  if(!kws.length&&!comps.length&&!vids.length){box.innerHTML='<div class="sr-item">Keine Treffer — versuche "KI Tools"</div>';box.classList.remove('hidden');return}
  box.innerHTML=
    kws.map(k=>`<div class="sr-item" onclick="go('keywords')"><span>⌕ <b>${k.kw}</b></span><span class="pill pill-purple">Keyword · ${k.opp}/100</span></div>`).join('')+
    comps.map(c=>`<div class="sr-item" onclick="go('competitors')"><span>◎ <b>${c.name}</b></span><span class="pill pill-cyan">Kanal · ${fmt(c.subs)}</span></div>`).join('')+
    vids.map(v=>`<div class="sr-item" onclick="go('seo')"><span>▶ <b>${v.t}</b></span><span class="pill pill-green">${fmt(v.v)} Views</span></div>`).join('');
  box.classList.remove('hidden');
});
document.addEventListener('click',e=>{if(!e.target.closest('#searchResults')&&!e.target.closest('#globalSearch'))$('#searchResults').classList.add('hidden')});

/* Init */
render();
setTimeout(()=>toast('👋 Willkommen bei vidIQ Pro! Drücke ⌘K zum Suchen.'),600);
