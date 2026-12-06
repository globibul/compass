/* ============ CARTOGRAPHIER LE CLIENT : TERRITOIRES ET BOUCLES (ajouté par le site : outils/cartographie/) ============ */
titles.cartographie = ['Cartographier le client', 'Territoires et boucles, avec des formes à placer'];
const CM_COLS = ['#D2B06A', '#C08552', '#A3B18A', '#6F8C8A', '#8A6F86', '#C49A9A'];
const CM_EMPTY = () => ({zones:[], els:[], links:[]});
let cmPast = [], cmFuture = [], cmTyping = false, cmLast = null, cmNudge = null;
let cm = CM_EMPTY(), cmKey = null, cmSel = null, cmLinkMode = false, cmLinkFrom = null, cmDrag = null, cmHi = null, cmTimer = null, cmClearTimer = null;

const cmId = () => Math.random().toString(36).slice(2, 9);
function cmStoreKey(){ return 'carto:' + (activeCaseId || 'aucun'); }
async function cmLoad(){ const k = cmStoreKey(); if(cmKey === k) return; const v = await storeGet(k); cm = Object.assign(CM_EMPTY(), (v && typeof v === 'object') ? v : {}); cmKey = k; cmSel = null; cmHi = null; cmPast = []; cmFuture = []; }
function cmSave(){ clearTimeout(cmTimer); const k = cmKey, data = JSON.parse(JSON.stringify(cm)); cmTimer = setTimeout(() => storeSet(k, data), 250); }
/* Historique : un instantané avant chaque modification ; Ctrl+Z annule, Ctrl+Y rétablit. */
function cmPush(){ cmPast.push(JSON.stringify(cm)); if(cmPast.length > 80) cmPast.shift(); cmFuture = []; }
function cmUndo(){ if(!cmPast.length){ showToast('Rien à annuler'); return; } cmFuture.push(JSON.stringify(cm)); cm = JSON.parse(cmPast.pop()); cmAfterHist(); }
function cmRedo(){ if(!cmFuture.length){ showToast('Rien à rétablir'); return; } cmPast.push(JSON.stringify(cm)); cm = JSON.parse(cmFuture.pop()); cmAfterHist(); }
function cmAfterHist(){ if(cmSel && !cmFind(cmSel.type, cmSel.id)) cmSel = null; cmLinkFrom = null; cmHi = null; cmTyping = false; cmSave(); cmRender(); updateTabs(); }
function cmHasContent(){ return cm.zones.length + cm.els.length > 0; }
function cmElW(e){ return Math.max(84, Math.min(220, (e.nom || '').length * 7.4 + 28)); }
function cmFind(type, id){ return (type === 'zone' ? cm.zones : type === 'el' ? cm.els : cm.links).find(x => x.id === id); }
function cmName(id){ const e = cm.els.find(x => x.id === id); return e ? (e.nom || 'élément') : '?'; }

function cmAdd(type){
  cmPush(); cmTyping = false;
  const n = (type === 'zone' ? cm.zones : cm.els).length, x = type === 'zone' ? 200 + (n * 263) % 600 : 150 + (n * 173) % 700, y = type === 'zone' ? 170 + (n * 131) % 260 : 110 + (n * 97) % 380;
  if(type === 'zone') cm.zones.push({id:cmId(), nom:'Territoire ' + (n + 1), x, y, rx:150, ry:100, col:CM_COLS[n % CM_COLS.length]});
  else cm.els.push({id:cmId(), nom:'Élément ' + (n + 1), x, y});
  const it = (type === 'zone' ? cm.zones : cm.els).slice(-1)[0];
  cmSel = {type, id:it.id}; cmSave(); cmRender(); updateTabs();
  setTimeout(() => { const i = document.getElementById('cmName'); if(i){ i.focus(); i.select(); } }, 30);
}
function cmToggleLink(){ cmLinkMode = !cmLinkMode; cmLinkFrom = null; cmRender(); }
function cmStatus(){
  const s = document.getElementById('cmStatus'); if(!s) return;
  const b = document.getElementById('cmLinkBtn'); b.setAttribute('aria-pressed', cmLinkMode); b.classList.toggle('on', cmLinkMode);
  document.getElementById('cmUndoBtn').disabled = !cmPast.length; document.getElementById('cmRedoBtn').disabled = !cmFuture.length;
  s.textContent = cmLinkMode ? (cmLinkFrom ? 'Relier : touche maintenant l’élément d’arrivée (de « ' + cmName(cmLinkFrom) + ' »).' : 'Relier : touche l’élément de départ.')
    : (cm.els.length < 2 ? 'Ajoute des territoires et au moins deux éléments.' : 'Glisse pour déplacer ; touche un élément pour le modifier.');
}

/* Géométrie : bord d'une étiquette (approchée par une ellipse) et courbe d'un lien */
function cmEdge(e, ang){ const rx = cmElW(e) / 2 + 4, ry = 21, c = Math.cos(ang), s = Math.sin(ang); const r = 1 / Math.sqrt((c / rx) ** 2 + (s / ry) ** 2); return [e.x + r * c, e.y + r * s]; }
function cmLinkGeo(l){
  const a = cm.els.find(x => x.id === l.a), b = cm.els.find(x => x.id === l.b); if(!a || !b) return null;
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, bend = Math.min(60, d * 0.18);
  const cx = (a.x + b.x) / 2 + nx * bend, cy = (a.y + b.y) / 2 + ny * bend;
  const p1 = cmEdge(a, Math.atan2(cy - a.y, cx - a.x)), p2 = cmEdge(b, Math.atan2(cy - b.y, cx - b.x));
  return {p1, p2, c:[cx, cy], m:[0.25 * p1[0] + 0.5 * cx + 0.25 * p2[0], 0.25 * p1[1] + 0.5 * cy + 0.25 * p2[1]]};
}

/* Boucles : cycles simples du graphe orienté ; R si le nombre de liens − est pair, B sinon */
function cmLoops(){
  const ids = cm.els.map(e => e.id), idx = Object.fromEntries(ids.map((id, i) => [id, i])), out = [];
  const adj = {}; cm.links.forEach(l => { if(idx[l.a] !== undefined && idx[l.b] !== undefined && l.a !== l.b) (adj[l.a] = adj[l.a] || []).push(l); });
  ids.forEach((s, si) => {
    const path = [], seen = new Set([s]);
    (function dfs(u){
      if(out.length >= 30) return;
      (adj[u] || []).forEach(l => {
        if(l.b === s){ out.push(path.concat([l])); return; }
        if(idx[l.b] > si && !seen.has(l.b)){ seen.add(l.b); path.push(l); dfs(l.b); path.pop(); seen.delete(l.b); }
      });
    })(s);
  });
  return out.map(ls => { const neg = ls.filter(l => l.s === '-').length; return {links:ls, type: neg % 2 ? 'B' : 'R', noms: ls.map(l => cmName(l.a)).concat([cmName(ls[0].a)])}; });
}

function cmRender(){
  const g = document.getElementById('cmLayer'); if(!g) return;
  const sel = cmSel || {}, hiSet = new Set(cmHi ? cmHi.links.map(l => l.id) : []);
  const zones = cm.zones.map(z => `<g class="cm-zone${sel.id === z.id ? ' on' : ''}" data-t="zone" data-id="${z.id}" onpointerdown="cmDown(event,'zone','${z.id}')">
      <ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx}" ry="${z.ry}" fill="${z.col}" class="cm-zfill" filter="url(#cmSoft)"/>
      <ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx}" ry="${z.ry}" class="cm-zhit"/>
      <text x="${z.x}" y="${z.y - z.ry + 26}" text-anchor="middle" class="cm-zname">${escapeHtml(z.nom)}</text>
      </g>`).join('');
  const hz = cm.zones.find(z => z.id === sel.id);
  const handle = hz ? `<g class="cm-hg" onpointerdown="cmDown(event,'resize','${hz.id}')"><circle cx="${hz.x + hz.rx * 0.72}" cy="${hz.y + hz.ry * 0.72}" r="12" class="cm-handle"/><text x="${hz.x + hz.rx * 0.72}" y="${hz.y + hz.ry * 0.72 + 4}" text-anchor="middle" class="cm-htxt">◢</text></g>` : '';
  const links = cm.links.map(l => { const G = cmLinkGeo(l); if(!G) return ''; const hi = hiSet.has(l.id), neg = l.s === '-';
    return `<g class="cm-link${sel.id === l.id ? ' on' : ''}${hi ? ' hi' : ''}">
      <path d="M${G.p1[0].toFixed(1)},${G.p1[1].toFixed(1)} Q${G.c[0].toFixed(1)},${G.c[1].toFixed(1)} ${G.p2[0].toFixed(1)},${G.p2[1].toFixed(1)}" class="cm-lpath ${neg ? 'neg' : 'pos'}" marker-end="url(#${hi ? 'cmArrH' : neg ? 'cmArrM' : 'cmArrP'})"/>
      <g class="cm-sign" role="button" tabindex="0" aria-label="Lien ${escapeHtml(cmName(l.a))} vers ${escapeHtml(cmName(l.b))}, signe ${neg ? 'moins' : 'plus'} : toucher pour inverser" onpointerdown="event.stopPropagation()" onclick="cmFlip('${l.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cmFlip('${l.id}')}">
        <circle cx="${G.m[0].toFixed(1)}" cy="${G.m[1].toFixed(1)}" r="12" class="cm-sbg ${neg ? 'neg' : 'pos'}"/><text x="${G.m[0].toFixed(1)}" y="${(G.m[1] + 5).toFixed(1)}" text-anchor="middle" class="cm-stxt">${neg ? '−' : '+'}</text></g></g>`; }).join('');
  const els = cm.els.map(e => { const w = cmElW(e);
    return `<g class="cm-el${sel.id === e.id ? ' on' : ''}${cmLinkFrom === e.id ? ' from' : ''}" data-t="el" data-id="${e.id}" onpointerdown="cmDown(event,'el','${e.id}')">
      <rect x="${e.x - w / 2}" y="${e.y - 19}" width="${w}" height="38" rx="19" class="cm-pill"/>
      <text x="${e.x}" y="${e.y + 5}" text-anchor="middle" class="cm-etxt">${escapeHtml(e.nom)}</text></g>`; }).join('');
  g.innerHTML = zones + links + els + handle;
  cmStatus(); cmEditRender(); cmLoopsRender();
}
function cmEditRender(){
  const el = document.getElementById('cmEdit'); if(!el) return;
  const it = cmSel && cmFind(cmSel.type, cmSel.id);
  if(!it){ el.innerHTML = '<p class="cm-edit-hint">Glisse un territoire ou un élément pour le déplacer. Touche-le pour le modifier ici (double-clic : renommer ; flèches du clavier : déplacer finement).</p>'; return; }
  if(cmSel.type === 'link'){
    el.innerHTML = `<span>Lien <strong>${escapeHtml(cmName(it.a))}</strong> → <strong>${escapeHtml(cmName(it.b))}</strong></span>
      <button class="chip${it.s !== '-' ? ' on' : ''}" onclick="cmSetSign('+')">+ même sens</button><button class="chip${it.s === '-' ? ' on' : ''}" onclick="cmSetSign('-')">− sens inverse</button>
      <button class="btn ghost small" onclick="cmDelete()">Supprimer le lien</button>`; return; }
  const links = cmSel.type === 'el' ? cm.links.filter(l => l.a === it.id || l.b === it.id) : [];
  el.innerHTML = `<label class="field-label" for="cmName">${cmSel.type === 'zone' ? 'Nom du territoire' : 'Nom de l’élément'}</label>
    <input type="text" id="cmName" maxlength="40" value="${escapeHtml(it.nom)}" oninput="cmRename(this.value)">
    ${cmSel.type === 'zone' ? `<div class="cm-cols">${CM_COLS.map(c => `<button class="cm-col${it.col === c ? ' on' : ''}" style="background:${c}" aria-label="Couleur ${c}" onclick="cmSetCol('${c}')"></button>`).join('')}</div>` : ''}
    ${links.length ? `<div class="cm-lk">${links.map(l => `<button class="chip" onclick="cmSel={type:'link',id:'${l.id}'};cmRender()">${escapeHtml(cmName(l.a))} ${l.s === '-' ? '−' : '+'}→ ${escapeHtml(cmName(l.b))}</button>`).join('')}</div>` : ''}
    <button class="btn ghost small" onclick="cmDelete()">Supprimer</button>`;
}
function cmLoopsRender(){
  const el = document.getElementById('cmLoops'); if(!el) return;
  const L = cmLoops();
  el.innerHTML = L.length ? `<div class="cm-loops">${L.map((b, i) => `<button class="cm-loop ${b.type}${cmHi && cmHi.key === b.noms.join('>') ? ' on' : ''}" onclick="cmHilite(${i})"><b>${b.type}</b> ${escapeHtml(b.noms.join(' → '))}</button>`).join('')}</div>
    <p class="hint" style="margin-top:6px">Toucher une boucle pour la surligner. R : la boucle amplifie (cercle vertueux ou vicieux) ; B : elle ramène vers un équilibre ou une limite.</p>`
    : '<p class="hint">Aucune boucle fermée pour l’instant : relie des éléments jusqu’à revenir au point de départ.</p>';
}
function cmHilite(i){ const b = cmLoops()[i]; const key = b.noms.join('>'); cmHi = (cmHi && cmHi.key === key) ? null : {key, links:b.links}; cmRender(); }

/* Glisser-déposer (souris et doigt) */
function cmPt(ev){ const svg = document.getElementById('cmSvg'), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function cmDown(ev, type, id){
  ev.stopPropagation(); ev.preventDefault();
  if(cmLinkMode && type === 'el'){
    if(!cmLinkFrom){ cmLinkFrom = id; cmRender(); return; }
    if(cmLinkFrom !== id && !cm.links.some(l => l.a === cmLinkFrom && l.b === id)){ cmPush(); const l = {id:cmId(), a:cmLinkFrom, b:id, s:'+'}; cm.links.push(l); cmSel = {type:'link', id:l.id}; cmSave(); }
    cmLinkFrom = null; cmRender(); return;
  }
  cmTyping = false;
  const now = Date.now(); if(type !== 'resize' && cmLast && cmLast.id === id && now - cmLast.t < 400){ cmLast = null; cmRenameFocus(type, id); return; } if(type !== 'resize') cmLast = {id, t:now};
  const it = cmFind(type === 'resize' ? 'zone' : type, id), p = cmPt(ev);
  if(type !== 'resize') cmSel = {type, id};
  cmDrag = {type, id, dx:p.x - it.x, dy:p.y - it.y, moved:false, snap:JSON.stringify(cm)};
  const svg = document.getElementById('cmSvg'); svg.setPointerCapture(ev.pointerId);
  cmRender();
}
function cmMove(ev){
  if(!cmDrag) return; const it = cmFind(cmDrag.type === 'resize' ? 'zone' : cmDrag.type, cmDrag.id); if(!it) return; const p = cmPt(ev);
  if(cmDrag.type === 'resize'){ it.rx = Math.max(60, Math.min(480, Math.abs(p.x - it.x) / 0.72)); it.ry = Math.max(45, Math.min(300, Math.abs(p.y - it.y) / 0.72)); }
  else { it.x = Math.max(20, Math.min(980, p.x - cmDrag.dx)); it.y = Math.max(20, Math.min(580, p.y - cmDrag.dy)); }
  if(!cmDrag.moved){ cmPast.push(cmDrag.snap); if(cmPast.length > 80) cmPast.shift(); cmFuture = []; }
  cmDrag.moved = true; cmRender();
}
function cmUp(){ if(cmDrag && cmDrag.moved) cmSave(); cmDrag = null; }
function cmBgDown(){ cmTyping = false; if(cmLinkMode){ cmLinkFrom = null; } cmSel = null; cmRender(); }
function cmRenameFocus(type, id){ cmSel = {type, id}; cmDrag = null; cmRender(); setTimeout(() => { const i = document.getElementById('cmName'); if(i){ i.focus(); i.select(); } }, 0); }

function cmRename(v){ const it = cmFind(cmSel.type, cmSel.id); if(!cmTyping){ cmPush(); cmTyping = true; } it.nom = v; cmSave(); const g = document.getElementById('cmLayer'); const keep = document.activeElement; cmRender(); const i = document.getElementById('cmName'); if(keep && keep.id === 'cmName' && i){ i.focus(); i.setSelectionRange(v.length, v.length); } }
function cmSetCol(c){ cmPush(); cmFind('zone', cmSel.id).col = c; cmSave(); cmRender(); }
function cmSetSign(s){ cmPush(); cmFind('link', cmSel.id).s = s; cmSave(); cmRender(); }
function cmFlip(id){ cmPush(); cmTyping = false; const l = cmFind('link', id); l.s = l.s === '-' ? '+' : '-'; cmSel = {type:'link', id}; cmSave(); cmRender(); }
function cmDelete(){
  if(!cmSel) return; cmPush(); const {type, id} = cmSel;
  if(type === 'zone') cm.zones = cm.zones.filter(z => z.id !== id);
  if(type === 'el'){ cm.els = cm.els.filter(e => e.id !== id); cm.links = cm.links.filter(l => l.a !== id && l.b !== id); }
  if(type === 'link') cm.links = cm.links.filter(l => l.id !== id);
  cmSel = null; cmHi = null; cmSave(); cmRender(); updateTabs();
}
function cmKey_(ev){
  const scr = document.getElementById('screen-cartographie'); if(!scr || !scr.classList.contains('active')) return;
  const inField = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''), mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if(mod && !inField && k === 'z' && !ev.shiftKey){ ev.preventDefault(); cmUndo(); return; }
  if(mod && !inField && (k === 'y' || (k === 'z' && ev.shiftKey))){ ev.preventDefault(); cmRedo(); return; }
  if(inField) return;
  if((ev.key === 'Delete' || ev.key === 'Backspace') && cmSel){ ev.preventDefault(); cmDelete(); }
  if(cmSel && cmSel.type !== 'link' && /^Arrow/.test(ev.key)){
    ev.preventDefault(); const it = cmFind(cmSel.type, cmSel.id); if(!it) return; const st = ev.shiftKey ? 20 : 5;
    if(!cmNudge){ cmPush(); } clearTimeout(cmNudge); cmNudge = setTimeout(() => { cmNudge = null; }, 800);
    if(ev.key === 'ArrowLeft') it.x = Math.max(20, it.x - st); if(ev.key === 'ArrowRight') it.x = Math.min(980, it.x + st);
    if(ev.key === 'ArrowUp') it.y = Math.max(20, it.y - st); if(ev.key === 'ArrowDown') it.y = Math.min(580, it.y + st);
    cmSave(); cmRender();
  }
  if(ev.key === 'Escape'){ cmLinkMode = false; cmLinkFrom = null; cmSel = null; cmRender(); }
}

function cmText(){
  const L = ['CARTE DU CLIENT — territoires et boucles (Boussole ' + document.getElementById('versionTag').textContent + ')', '', '## Territoires'];
  cm.zones.forEach(z => { const inside = cm.els.filter(e => ((e.x - z.x) / z.rx) ** 2 + ((e.y - z.y) / z.ry) ** 2 <= 1).map(e => e.nom); L.push('- ' + z.nom + (inside.length ? ' : ' + inside.join(', ') : '')); });
  if(!cm.zones.length) L.push('- —');
  L.push('', '## Liens (+ même sens, − sens inverse)'); cm.links.forEach(l => L.push('- ' + cmName(l.a) + ' → ' + cmName(l.b) + ' (' + (l.s === '-' ? '−' : '+') + ')')); if(!cm.links.length) L.push('- —');
  const B = cmLoops(); L.push('', '## Boucles repérées'); B.forEach(b => L.push('- ' + b.type + ' : ' + b.noms.join(' → '))); if(!B.length) L.push('- aucune boucle fermée');
  L.push('', 'Rappel : carte d’hypothèses, à corriger avec le client.');
  return L.join('\n');
}
async function cmCopy(){ if(!cmHasContent()){ showToast('La carte est vide'); return; } await uCopy(cmText(), 'cmOut'); }
async function cmToAgent(){
  if(!cmHasContent()){ showToast('La carte est vide'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  await openSkill('skill-boucles');
  const i = document.getElementById('skillInput'); i.value = cmText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Carte ajoutée — relis avant de lancer l’agent');
}
async function cmSaveToCase(){
  if(!cmHasContent()){ showToast('La carte est vide'); return; }
  if(!activeCaseId){ showToast('Choisis d\'abord un sujet actif en haut de la page'); return; }
  const data = await getCaseData(activeCaseId) || {entries:[]};
  data.entries.push({kind:'note', text:cmText(), date:new Date().toISOString()});
  await saveCaseData(activeCaseId, data); await touchCaseUpdatedAt(activeCaseId); showToast('Description de la carte ajoutée à l\'historique');
}
function cmExport(){
  if(!cmHasContent()){ showToast('La carte est vide'); return; }
  const svg = document.getElementById('cmSvg').cloneNode(true); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.querySelectorAll('.cm-handle, .cm-htxt').forEach(n => n.remove());
  const css = `.cm-bg{fill:#FBF7F0}.cm-zfill{opacity:.55}.cm-zhit{fill:none}.cm-zname{font:700 17px sans-serif;fill:#3E2E20}.cm-pill{fill:#FFFDF8;stroke:#8C6A4A;stroke-width:1.6}.cm-etxt{font:600 14px sans-serif;fill:#2B2118}.cm-lpath{fill:none;stroke-width:2.4}.cm-lpath.pos{stroke:#5E7A4A}.cm-lpath.neg{stroke:#9C5B46;stroke-dasharray:7 5}.cm-sbg.pos{fill:#E3EAD8;stroke:#5E7A4A}.cm-sbg.neg{fill:#F3DFD7;stroke:#9C5B46}.cm-stxt{font:800 16px sans-serif;fill:#2B2118}`;
  const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; svg.insertBefore(st, svg.firstChild);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:'image/svg+xml'}));
  a.download = 'carte-client.svg'; document.body.appendChild(a); a.click(); a.remove(); showToast('Image enregistrée (carte-client.svg)');
}
function cmExample(){
  if(cmHasContent() && !confirm('Remplacer la carte en cours par l\'exemple fictif ? (Ctrl+Z pour revenir)')) return;
  cmPush();
  const z = (nom, x, y, rx, ry, col) => ({id:cmId(), nom, x, y, rx, ry, col}), e = (nom, x, y) => ({id:cmId(), nom, x, y});
  const E = [e('Charge de travail', 300, 230), e('Arrêts maladie', 520, 140), e('Intérim', 720, 230), e('Qualité des soins', 560, 360), e('Contrôles de la direction', 330, 475), e('Confiance', 780, 440)];
  const lk = (a, b, s) => ({id:cmId(), a:E[a].id, b:E[b].id, s});
  cm = {zones:[z('Service de nuit', 360, 300, 260, 200, '#6F8C8A'), z('Direction', 360, 505, 215, 90, '#C08552'), z('Équipe de jour', 720, 330, 200, 210, '#A3B18A')],
    els:E, links:[lk(0,1,'+'), lk(1,2,'+'), lk(2,0,'-'), lk(2,3,'-'), lk(3,4,'-'), lk(4,5,'-'), lk(5,3,'+'), lk(4,0,'+')]};
  cmSel = null; cmHi = null; cmSave(); cmRender(); updateTabs(); showToast('Exemple fictif chargé');
}
function cmClear(){
  const b = document.getElementById('cmReset');
  if(!cmClearTimer){ b.textContent = 'Confirmer : vider la carte'; cmClearTimer = setTimeout(() => { cmClearTimer = null; b.textContent = 'Vider'; }, 4000); return; }
  clearTimeout(cmClearTimer); cmClearTimer = null; b.textContent = 'Vider';
  cmPush(); cm = CM_EMPTY(); cmSel = null; cmHi = null; cmSave(); cmRender(); updateTabs(); showToast('Carte vidée (Ctrl+Z pour revenir)');
}
function cmHowtoInit(){
  const d = document.getElementById('cmHowto'); if(!d || d.dataset.init) return; d.dataset.init = '1';
  try{ if(localStorage.getItem('boussole:cm-howto') !== 'ferme') d.open = true; }catch(e){ d.open = true; }
  d.addEventListener('toggle', () => { try{ localStorage.setItem('boussole:cm-howto', d.open ? 'ouvert' : 'ferme'); }catch(e){} });
  const svg = document.getElementById('cmSvg'); svg.addEventListener('pointermove', cmMove); svg.addEventListener('pointerup', cmUp); svg.addEventListener('pointercancel', cmUp);
  document.addEventListener('keydown', cmKey_);
}
async function renderCartographie(){ cmHowtoInit(); await cmLoad(); cmRender(); }

