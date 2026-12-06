/* ============ ÉDITEUR DE LA CARTE DES ACTEURS (ajouté par le site : outils/carte-acteurs/) ============ */
const CA_LINKS = {simple:'Relation de travail', fort:'Alliance forte', faible:'Lien faible', conflit:'Tension ou conflit', rupture:'Rupture'};
const CA_ARROWS = {none:'Sans flèche', ab:'A → B', ba:'B → A', both:'A ↔ B'};
const CA_POS = {'+':'Favorable', '0':'Hésitant', '-':'Opposé', '':'Non observé'};
const CA_R = [0, 30, 42, 56];
const CA_EMPTY = () => ({actors:[], links:[]});
let ca = CA_EMPTY(), caKey = null, caSel = null, caLinkMode = false, caLinkFrom = null, caDrag = null, caTimer = null, caClearTimer = null;
let caPast = [], caFuture = [], caTyping = false, caLast = null;

const caId = () => Math.random().toString(36).slice(2, 9);
function caStoreKey(){ return 'acteurs:' + (activeCaseId || 'aucun'); }
async function caLoad(){ const k = caStoreKey(); if(caKey === k) return; const v = await storeGet(k); ca = Object.assign(CA_EMPTY(), (v && typeof v === 'object') ? v : {}); caKey = k; caSel = null; caPast = []; caFuture = []; }
function caSave(){ clearTimeout(caTimer); const k = caKey, d = JSON.parse(JSON.stringify(ca)); caTimer = setTimeout(() => storeSet(k, d), 250); }
/* Historique : un instantané avant chaque modification ; Ctrl+Z revient en arrière, Ctrl+Y rétablit. */
function caPush(){ caPast.push(JSON.stringify(ca)); if(caPast.length > 80) caPast.shift(); caFuture = []; }
function caUndo(){ if(!caPast.length){ showToast('Rien à annuler'); return; } caFuture.push(JSON.stringify(ca)); ca = JSON.parse(caPast.pop()); caFix(); caSave(); caRender(); }
function caRedo(){ if(!caFuture.length){ showToast('Rien à rétablir'); return; } caPast.push(JSON.stringify(ca)); ca = JSON.parse(caFuture.pop()); caFix(); caSave(); caRender(); }
function caFix(){ if(caSel && !caFind(caSel.type, caSel.id)) caSel = null; caLinkFrom = null; caTyping = false; }
function caFind(type, id){ return (type === 'actor' ? ca.actors : ca.links).find(x => x.id === id); }
function caName(id){ const a = ca.actors.find(x => x.id === id); return a ? (a.nom || 'acteur') : '?'; }
function caHasContent(){ return ca.actors.length > 0; }

function caAdd(groupe){
  caPush(); const n = ca.actors.length;
  const a = {id:caId(), nom:groupe ? 'Groupe ' + (n + 1) : 'Acteur ' + (n + 1), x:150 + (n * 181) % 700, y:120 + (n * 113) % 330, t:2, g:!!groupe, pos:'', enjeu:'', incert:''};
  ca.actors.push(a); caSel = {type:'actor', id:a.id}; caSave(); caRender();
  setTimeout(() => { const i = document.getElementById('caName'); if(i){ i.focus(); i.select(); } }, 30);
}
function caToggleLink(){ caLinkMode = !caLinkMode; caLinkFrom = null; caRender(); }
function caStatusRender(){
  const s = document.getElementById('caStatus'); if(!s) return;
  const b = document.getElementById('caLinkBtn'); b.setAttribute('aria-pressed', caLinkMode); b.classList.toggle('on', caLinkMode);
  document.getElementById('caUndoBtn').disabled = !caPast.length; document.getElementById('caRedoBtn').disabled = !caFuture.length;
  s.textContent = caLinkMode ? (caLinkFrom ? 'Relier : touche l’acteur d’arrivée (depuis « ' + caName(caLinkFrom) + ' »).' : 'Relier : touche un premier acteur.')
    : (ca.actors.length ? ca.actors.length + ' acteur' + (ca.actors.length > 1 ? 's' : '') + ', ' + ca.links.length + ' lien' + (ca.links.length > 1 ? 's' : '') + '.' : 'Commence par ＋ Acteur ou par l’exemple fictif.');
}

/* Géométrie */
function caRad(a){ return CA_R[a.t || 2]; }
function caEnds(l){
  const a = ca.actors.find(x => x.id === l.a), b = ca.actors.find(x => x.id === l.b); if(!a || !b) return null;
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const pa = caRad(a) + 5, pb = caRad(b) + 5;
  return {x1:a.x + ux * pa, y1:a.y + uy * pa, x2:b.x - ux * pb, y2:b.y - uy * pb, ux, uy, len:Math.max(0, d - pa - pb)};
}
function caLinkSvg(l){
  const E = caEnds(l); if(!E || E.len < 4) return '';
  const on = caSel && caSel.id === l.id, cls = 'ca-l ca-' + l.type + (on ? ' on' : '');
  const ms = (l.f === 'ba' || l.f === 'both') ? ' marker-start="url(#caArr)"' : '', me = (l.f === 'ab' || l.f === 'both') ? ' marker-end="url(#caArr)"' : '';
  let d = `M${E.x1.toFixed(1)},${E.y1.toFixed(1)} L${E.x2.toFixed(1)},${E.y2.toFixed(1)}`, extra = '';
  if(l.type === 'conflit'){
    const n = Math.max(4, Math.floor(E.len / 12)), px = -E.uy, py = E.ux; d = `M${E.x1.toFixed(1)},${E.y1.toFixed(1)}`;
    for(let i = 1; i < n; i++){ const t = i / n, o = (i % 2 ? 7 : -7); d += ` L${(E.x1 + (E.x2 - E.x1) * t + px * o).toFixed(1)},${(E.y1 + (E.y2 - E.y1) * t + py * o).toFixed(1)}`; }
    d += ` L${E.x2.toFixed(1)},${E.y2.toFixed(1)}`;
  }
  if(l.type === 'rupture'){
    const mx = (E.x1 + E.x2) / 2, my = (E.y1 + E.y2) / 2, px = -E.uy, py = E.ux;
    extra = [-5, 5].map(o => { const cx = mx + E.ux * o, cy = my + E.uy * o; return `<path d="M${(cx - px * 11).toFixed(1)},${(cy - py * 11).toFixed(1)} L${(cx + px * 11).toFixed(1)},${(cy + py * 11).toFixed(1)}" class="ca-bar"/>`; }).join('');
  }
  return `<g class="ca-link" onpointerdown="caLinkDown(event,'${l.id}')"><path d="${d}" class="ca-hit"/><path d="${d}" class="${cls}"${ms}${me}/>${extra}</g>`;
}
function caActorSvg(a){
  const r = caRad(a), on = caSel && caSel.id === a.id, from = caLinkFrom === a.id;
  const lines = caWrap(a.nom || '', a.t === 1 ? 9 : a.t === 3 ? 15 : 12);
  const txt = lines.map((t, i) => `<text x="${a.x}" y="${(a.y + 5 + (i - (lines.length - 1) / 2) * 15).toFixed(1)}" text-anchor="middle" class="ca-name">${escapeHtml(t)}</text>`).join('');
  const pos = a.pos ? `<text x="${a.x}" y="${a.y + r + 22}" text-anchor="middle" class="ca-pos ca-pos${a.pos === '-' ? 'm' : a.pos === '+' ? 'p' : 'z'}">${a.pos === '-' ? '−' : a.pos}</text>` : '';
  const enj = a.enjeu ? `<path transform="translate(${a.x + r * 0.78} ${a.y - r * 0.78})" d="M0-9L2.6-2.8 9-2.8 3.9 1.4 5.6 8 0 4.2-5.6 8-3.9 1.4-9-2.8-2.6-2.8Z" class="ca-star"/><text x="${a.x + r * 0.78 + 13}" y="${a.y - r * 0.78 + 4}" class="ca-note">E : ${escapeHtml(caShort(a.enjeu))}</text>` : '';
  const unc = a.incert ? `<path d="M${a.x - r * 0.8} ${a.y - r * 0.8 - 12}l12 12-12 12-12-12z" class="ca-diam"/><text x="${a.x - r * 0.8}" y="${a.y - r * 0.8 + 4}" text-anchor="middle" class="ca-q">?</text><text x="${a.x - r * 0.8 - 16}" y="${a.y - r * 0.8 + 4}" text-anchor="end" class="ca-note">${escapeHtml(caShort(a.incert))}</text>` : '';
  return `<g class="ca-actor${on ? ' on' : ''}${from ? ' from' : ''}" onpointerdown="caDown(event,'${a.id}')">
    <circle cx="${a.x}" cy="${a.y}" r="${r}" class="ca-c"/>${a.g ? `<circle cx="${a.x}" cy="${a.y}" r="${r - 6}" class="ca-c2"/>` : ''}${txt}</g>${pos}${enj}${unc}`;
}
function caShort(t){ t = t.trim(); return t.length > 22 ? t.slice(0, 21) + '…' : t; }
function caWrap(t, n){ const w = t.split(/\s+/), L = []; let cur = ''; w.forEach(x => { if((cur + ' ' + x).trim().length > n && cur){ L.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if(cur) L.push(cur); return L.slice(0, 3); }

function caRender(){
  const g = document.getElementById('caLayer'); if(!g) return;
  g.innerHTML = ca.links.map(caLinkSvg).join('') + ca.actors.map(caActorSvg).join('')
    + (ca.actors.length ? '' : '<text x="500" y="285" text-anchor="middle" class="ca-empty">Ajoute un premier acteur, ou charge l’exemple fictif</text>');
  caStatusRender(); caEditRender();
}
function caEditRender(){
  const el = document.getElementById('caEdit'); if(!el) return;
  const it = caSel && caFind(caSel.type, caSel.id);
  if(!it){ el.innerHTML = ''; return; }
  const chips = (obj, cur, fn) => (Array.isArray(obj) ? obj : Object.entries(obj)).map(([k, l]) => `<button class="chip${cur === k ? ' on' : ''}" aria-pressed="${cur === k}" onclick="${fn}('${k}')">${l}</button>`).join('');
  if(caSel.type === 'link'){
    el.innerHTML = `<p class="ca-et">Lien <strong>${escapeHtml(caName(it.a))}</strong> — <strong>${escapeHtml(caName(it.b))}</strong> (A — B)</p>
      <div class="chips">${chips(CA_LINKS, it.type, 'caSetLink')}</div><div class="chips">${chips(CA_ARROWS, it.f || 'none', 'caSetArrow')}</div>
      <button class="btn ghost small" onclick="caDelete()">Supprimer le lien</button>`; return; }
  el.innerHTML = `<div class="ca-grid">
    <div><label class="field-label" for="caName">Nom (un rôle de préférence)</label><input type="text" id="caName" maxlength="40" value="${escapeHtml(it.nom)}" onfocus="caTyping=false" oninput="caSetField('nom', this.value)"></div>
    <div><span class="field-label">Taille (poids perçu)</span><div class="chips">${chips([['1', 'Petit'], ['2', 'Moyen'], ['3', 'Grand']], String(it.t), 'caSetSize')}</div></div>
    <div><span class="field-label">Forme</span><div class="chips">${chips([['0', 'Acteur (cercle)'], ['1', 'Groupe (double cercle)']], it.g ? '1' : '0', 'caSetGroup')}</div></div>
    <div><span class="field-label">Position face au changement</span><div class="chips">${chips([['+', 'Favorable'], ['0', 'Hésitant'], ['-', 'Opposé'], ['', 'Non observé']], it.pos || '', 'caSetPos')}</div></div>
    <div><label class="field-label" for="caEnjeu">★ Enjeu : ce qu'il peut gagner ou perdre</label><input type="text" id="caEnjeu" maxlength="60" value="${escapeHtml(it.enjeu || '')}" onfocus="caTyping=false" oninput="caSetField('enjeu', this.value)"></div>
    <div><label class="field-label" for="caIncert">◇ Zone d'incertitude qu'il maîtrise (Crozier)</label><input type="text" id="caIncert" maxlength="60" value="${escapeHtml(it.incert || '')}" onfocus="caTyping=false" oninput="caSetField('incert', this.value)"></div>
  </div><button class="btn ghost small" onclick="caDelete()">Supprimer l'acteur</button>`;
}
function caSetField(k, v){ const it = caFind('actor', caSel.id); if(!it) return; if(!caTyping){ caPush(); caTyping = true; } it[k] = v; caSave(); document.getElementById('caLayer').innerHTML = ca.links.map(caLinkSvg).join('') + ca.actors.map(caActorSvg).join(''); caStatusRender(); }
function caMut(fn){ const it = caFind(caSel.type, caSel.id); if(!it) return; caPush(); fn(it); caSave(); caRender(); }
function caSetSize(v){ caMut(a => a.t = +v); }
function caSetGroup(v){ caMut(a => a.g = v === '1'); }
function caSetPos(v){ caMut(a => a.pos = v); }
function caSetLink(v){ caMut(l => l.type = v); }
function caSetArrow(v){ caMut(l => l.f = v); }
function caRenameFocus(id){ caSel = {type:'actor', id}; caDrag = null; caRender(); setTimeout(() => { const i = document.getElementById('caName'); if(i){ i.focus(); i.select(); } }, 0); }
function caDelete(){
  if(!caSel) return; caPush(); const {type, id} = caSel;
  if(type === 'actor'){ ca.actors = ca.actors.filter(a => a.id !== id); ca.links = ca.links.filter(l => l.a !== id && l.b !== id); }
  else ca.links = ca.links.filter(l => l.id !== id);
  caSel = null; caSave(); caRender();
}

/* Souris et doigt */
function caPt(ev){ const svg = document.getElementById('caSvg'), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function caDown(ev, id){
  ev.stopPropagation(); ev.preventDefault(); caTyping = false;
  if(caLinkMode){
    if(!caLinkFrom){ caLinkFrom = id; caRender(); return; }
    if(caLinkFrom !== id && !ca.links.some(l => (l.a === caLinkFrom && l.b === id) || (l.a === id && l.b === caLinkFrom))){ caPush(); const l = {id:caId(), a:caLinkFrom, b:id, type:'simple', f:'none'}; ca.links.push(l); caSel = {type:'link', id:l.id}; caSave(); }
    caLinkFrom = null; caRender(); return;
  }
  const now = Date.now(); if(caLast && caLast.id === id && now - caLast.t < 400){ caLast = null; caRenameFocus(id); return; } caLast = {id, t:now};
  const a = caFind('actor', id), p = caPt(ev);
  caSel = {type:'actor', id}; caDrag = {id, dx:p.x - a.x, dy:p.y - a.y, snap:JSON.stringify(ca), moved:false};
  document.getElementById('caSvg').setPointerCapture(ev.pointerId); caRender();
}
function caLinkDown(ev, id){ ev.stopPropagation(); caTyping = false; caSel = {type:'link', id}; caRender(); }
function caMove(ev){
  if(!caDrag) return; const a = caFind('actor', caDrag.id); if(!a) return; const p = caPt(ev);
  if(!caDrag.moved){ caPast.push(caDrag.snap); caFuture = []; caDrag.moved = true; }
  const r = caRad(a); a.x = Math.max(r, Math.min(1000 - r, p.x - caDrag.dx)); a.y = Math.max(r, Math.min(560 - r, p.y - caDrag.dy));
  document.getElementById('caLayer').innerHTML = ca.links.map(caLinkSvg).join('') + ca.actors.map(caActorSvg).join('');
}
function caUp(){ if(caDrag && caDrag.moved){ caSave(); caStatusRender(); } caDrag = null; }
function caBgDown(){ caTyping = false; caLinkFrom = null; caSel = null; caRender(); }
function caKeys(ev){
  const pg = document.getElementById('actorPage'); if(!pg || pg.style.display === 'none' || !document.getElementById('screen-skill-run').classList.contains('active')) return;
  const inField = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if(mod && !inField && k === 'z' && !ev.shiftKey){ ev.preventDefault(); caUndo(); return; }
  if(mod && !inField && (k === 'y' || (k === 'z' && ev.shiftKey))){ ev.preventDefault(); caRedo(); return; }
  if(inField) return;
  if((ev.key === 'Delete' || ev.key === 'Backspace') && caSel){ ev.preventDefault(); caDelete(); }
  if(ev.key === 'Escape'){ caLinkMode = false; caLinkFrom = null; caSel = null; caRender(); }
}

function caText(){
  const L = ['CARTE DES ACTEURS (dessinée) — Boussole ' + document.getElementById('versionTag').textContent];
  ca.actors.forEach(a => L.push('- ' + a.nom + (a.g ? ' (groupe)' : '') + ' ; poids ' + ['', 'faible', 'moyen', 'fort'][a.t || 2] + ' ; position : ' + CA_POS[a.pos || ''].toLowerCase()
    + (a.enjeu ? ' ; enjeu : ' + a.enjeu : '') + (a.incert ? ' ; zone d’incertitude : ' + a.incert : '')));
  if(ca.links.length) L.push('Liens :'); ca.links.forEach(l => { const s = l.f === 'ab' ? ' → ' : l.f === 'ba' ? ' ← ' : l.f === 'both' ? ' ↔ ' : ' — '; L.push('- ' + caName(l.a) + s + caName(l.b) + ' : ' + CA_LINKS[l.type].toLowerCase()); });
  L.push('Carte d’hypothèses, à vérifier avec les personnes concernées.');
  return L.join('\n');
}
async function caCopy(){ if(!caHasContent()){ showToast('La carte est vide'); return; } await uCopy(caText(), 'caOut'); }
function caToInput(){
  if(!caHasContent()){ showToast('La carte est vide'); return; }
  const i = document.getElementById('skillInput'); i.value = (i.value.trim() ? i.value.trim() + '\n\n' : '') + caText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Carte ajoutée à la description');
}
function caExport(){
  if(!caHasContent()){ showToast('La carte est vide'); return; }
  const svg = document.getElementById('caSvg').cloneNode(true); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const css = `.cm-bg{fill:#FBF7F0}.ca-c{fill:#fff;stroke:#1B365D;stroke-width:2.5}.ca-c2{fill:none;stroke:#1B365D;stroke-width:1.5}.ca-name{font:700 13px sans-serif;fill:#1C1F22}.ca-l{fill:none;stroke:#1C1F22;stroke-width:1.8}.ca-fort{stroke-width:6}.ca-faible{stroke-dasharray:6 6}.ca-conflit{stroke:#C0582F;stroke-width:2.5}.ca-rupture{stroke-width:1.8}.ca-bar{stroke:#C0582F;stroke-width:2.5}.ca-hit{display:none}.ca-arrhead{fill:#1C1F22}.ca-star{fill:#C0582F}.ca-note{font:12px sans-serif;fill:#1C1F22}.ca-diam{fill:#fff;stroke:#C0582F;stroke-width:2}.ca-q{font:700 12px sans-serif;fill:#C0582F}.ca-pos{font:800 20px sans-serif;fill:#1C1F22}`;
  const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; svg.insertBefore(st, svg.firstChild);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:'image/svg+xml'}));
  a.download = 'carte-acteurs.svg'; document.body.appendChild(a); a.click(); a.remove(); showToast('Image enregistrée (carte-acteurs.svg)');
}
function caExample(){
  if(caHasContent() && !confirm('Remplacer la carte en cours par l\'exemple fictif ? (Ctrl+Z pour revenir)')) return;
  caPush();
  const A = (nom, x, y, t, g, pos, enjeu, incert) => ({id:caId(), nom, x, y, t, g, pos, enjeu:enjeu || '', incert:incert || ''});
  const act = [A('Direction', 500, 95, 2, false, '+', 'délai'), A('Manager', 500, 270, 3, false, '0', '', 'arbitrages'), A('Équipe', 240, 390, 3, true, '-', 'charge'),
    A('Fonction support', 790, 230, 2, false, '-', '', 'règles'), A('Client', 790, 420, 2, false, '+', 'qualité')];
  const L = (a, b, type, f) => ({id:caId(), a:act[a].id, b:act[b].id, type, f});
  ca = {actors:act, links:[L(0, 1, 'simple', 'ab'), L(1, 2, 'fort', 'none'), L(1, 3, 'conflit', 'none'), L(2, 4, 'simple', 'none'), L(2, 3, 'faible', 'none'), L(0, 3, 'rupture', 'none')]};
  caSel = null; caSave(); caRender(); showToast('Exemple fictif chargé');
}
function caClear(){
  const b = document.getElementById('caReset');
  if(!caClearTimer){ b.textContent = 'Confirmer : vider'; caClearTimer = setTimeout(() => { caClearTimer = null; b.textContent = 'Vider'; }, 4000); return; }
  clearTimeout(caClearTimer); caClearTimer = null; b.textContent = 'Vider';
  caPush(); ca = CA_EMPTY(); caSel = null; caSave(); caRender(); showToast('Carte vidée (Ctrl+Z pour revenir)');
}
let caInit = false;
async function caRenderPage(){
  if(!caInit){ caInit = true; const svg = document.getElementById('caSvg'); svg.addEventListener('pointermove', caMove); svg.addEventListener('pointerup', caUp); svg.addEventListener('pointercancel', caUp); document.addEventListener('keydown', caKeys); }
  await caLoad(); caRender();
}

