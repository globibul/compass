/* ============ ATELIER INDICATEURS (ajouté par le site : outils/atelier-kpi/) ============ */
titles.kpi = ['Atelier indicateurs', 'Relier les KPI aux boucles et aux acteurs'];
const KPI_ROLES = [
  ['', '— rôle dans la boucle —'],
  ['signal', 'Signal : il montre l\'état du système'],
  ['objectif', 'Objectif : une cible à atteindre'],
  ['ressource', 'Ressource : ce qui s\'accumule ou s\'épuise'],
  ['correctif', 'Correctif : il mesure une action de réparation'],
  ['delai', 'Délai : il réagit tard aux actions'],
  ['flou', 'Je ne sais pas encore']
];
let kpiState = {actors:[], kpis:[]}, kpiLoaded = false, kpiClearArmed = false, kpiSeq = 0;
function kpiStrip(h){ const d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').trim(); }
function kpiLoop(i){ return BOUCLES.cards[i]; }
function kpiLoopName(i){ return kpiStrip(kpiLoop(i).title).replace(/^\d+\.\s*/, ''); }
function kpiId(){ kpiSeq++; return 'k' + Date.now().toString(36) + kpiSeq; }
async function kpiLoad(){
  if(kpiLoaded) return;
  const v = await storeGet('kpi:state');
  if(v && typeof v === 'object') kpiState = {actors: Array.isArray(v.actors) ? v.actors : [], kpis: Array.isArray(v.kpis) ? v.kpis : []};
  kpiLoaded = true;
}
function kpiSave(){ storeSet('kpi:state', kpiState); }
function kpiHasContent(){ return kpiState.actors.length > 0 || kpiState.kpis.length > 0; }
function kpiNew(){ return {id:kpiId(), name:'', measure:'', values:'', contrib:[], impact:[], loops:[], role:'', effect:''}; }
function kpiActor(id){ return kpiState.actors.find(a => a.id === id); }

/* --- Acteurs --- */
function kpiAddActor(name){
  const el = document.getElementById('kpiActorName');
  const n = (name !== undefined ? name : el.value).trim();
  if(!n){ showToast('Écris d\'abord le nom du rôle'); return; }
  if(kpiState.actors.some(a => a.n.toLowerCase() === n.toLowerCase())){ showToast('Cet acteur est déjà dans la liste'); return; }
  kpiState.actors.push({id:kpiId(), n});
  if(name === undefined) el.value = '';
  kpiSave(); kpiRender(); updateTabs();
}
function kpiRemoveActor(id){
  kpiState.actors = kpiState.actors.filter(a => a.id !== id);
  kpiState.kpis.forEach(k => { k.contrib = k.contrib.filter(x => x !== id); k.impact = k.impact.filter(x => x !== id); });
  kpiSave(); kpiRender(); updateTabs();
}
function kpiFromConstel(){
  const names = (typeof coTokens !== 'undefined' ? coTokens : []).map(t => t.n).filter(n => n && n !== 'Moi');
  if(!names.length){ showToast('La constellation est vide (écran Constellations)'); return; }
  let added = 0;
  names.forEach(n => { if(!kpiState.actors.some(a => a.n.toLowerCase() === n.toLowerCase())){ kpiState.actors.push({id:kpiId(), n}); added++; } });
  kpiSave(); kpiRender(); updateTabs();
  showToast(added ? added + ' acteur(s) repris de la constellation' : 'Ces acteurs sont déjà dans la liste');
}

/* --- Indicateurs --- */
function kpiAdd(){ kpiState.kpis.push(kpiNew()); kpiSave(); kpiRender(); updateTabs();
  const l = document.querySelectorAll('#kpiList .kpi-card'); if(l.length) l[l.length-1].querySelector('input').focus(); }
function kpiDel(i){ kpiState.kpis.splice(i, 1); kpiSave(); kpiRender(); updateTabs(); }
function kpiField(i, f, el){ kpiState.kpis[i][f] = el.value; kpiSave(); kpiRenderMap(); updateTabs(); }
function kpiToggle(i, list, v){
  const arr = kpiState.kpis[i][list], j = arr.indexOf(v);
  if(j >= 0) arr.splice(j, 1); else arr.push(v);
  kpiSave(); kpiRender();
}

function kpiChips(i, list, opts){
  const sel = kpiState.kpis[i][list];
  if(!opts.length) return '<p style="font-size:.84rem;color:var(--muted)">Ajoute d\'abord des acteurs (étape 1).</p>';
  return '<div style="display:flex;flex-wrap:wrap;gap:6px">' + opts.map(o => {
    const on = sel.indexOf(o.v) >= 0;
    return `<button type="button" class="chip${on ? ' on' : ''}" aria-pressed="${on}" onclick="kpiToggle(${i},'${list}',${typeof o.v === 'number' ? o.v : "'" + o.v + "'"})">${escapeHtml(o.t)}</button>`;
  }).join('') + '</div>';
}
function kpiRender(){
  const ab = document.getElementById('kpiActors');
  if(!ab) return;
  ab.innerHTML = kpiState.actors.length
    ? kpiState.actors.map(a => `<span class="chip on" style="cursor:default">${escapeHtml(a.n)} <button type="button" onclick="kpiRemoveActor('${a.id}')" aria-label="Retirer ${escapeHtml(a.n)}" style="border:0;background:transparent;cursor:pointer;font-weight:700;color:inherit">×</button></span>`).join('')
    : '<p style="font-size:.84rem;color:var(--muted)">Aucun acteur pour l\'instant.</p>';
  const actorOpts = kpiState.actors.map(a => ({v:a.id, t:a.n}));
  const loopOpts = BOUCLES.cards.map((c, j) => ({v:j, t:kpiLoopName(j)}));
  const list = document.getElementById('kpiList');
  if(!kpiState.kpis.length){
    list.innerHTML = '<div class="card"><p>Aucun indicateur. Ajoute ceux que l\'équipe suit vraiment (5 à 8 au plus), ou regarde l\'exemple fictif.</p></div>';
  } else list.innerHTML = kpiState.kpis.map((k, i) => {
    const loopsTxt = k.loops.map(j => { const c = kpiLoop(j);
      return `<li><strong>${escapeHtml(kpiLoopName(j))}</strong> — ${escapeHtml(kpiStrip(c.q))} <em>(${escapeHtml(kpiStrip(c.w))})</em></li>`; }).join('');
    return `<div class="card kpi-card" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong style="font-size:1.02rem">📈 Indicateur ${i+1}</strong><button class="btn ghost small" onclick="kpiDel(${i})">Retirer</button></div>
      <label class="field-label" for="kpin_${k.id}">Nom de l'indicateur</label>
      <input type="text" id="kpin_${k.id}" value="${escapeHtml(k.name)}" oninput="kpiField(${i},'name',this)" placeholder="Ex : délai moyen de traitement des demandes">
      <label class="field-label" for="kpim_${k.id}">Ce qu'il mesure, et comment il est calculé</label>
      <textarea id="kpim_${k.id}" rows="2" oninput="kpiField(${i},'measure',this)">${escapeHtml(k.measure)}</textarea>
      <label class="field-label" for="kpiv_${k.id}">Cible et valeur actuelle (si connues)</label>
      <input type="text" id="kpiv_${k.id}" value="${escapeHtml(k.values)}" oninput="kpiField(${i},'values',this)" placeholder="Ex : cible 48 h ; aujourd'hui 72 h">
      <p class="field-label" style="margin-top:10px">Contributeurs : qui fait bouger ce chiffre ?</p>${kpiChips(i, 'contrib', actorOpts)}
      <p class="field-label" style="margin-top:10px">Impactés : qui en subit les effets ?</p>${kpiChips(i, 'impact', actorOpts)}
      <p class="field-label" style="margin-top:10px">Boucles systémiques où il joue</p>${kpiChips(i, 'loops', loopOpts)}
      ${loopsTxt ? '<ul style="margin:8px 0 0 18px;font-size:.88rem">' + loopsTxt + '</ul>' : ''}
      <label class="field-label" for="kpir_${k.id}">Son rôle dans la boucle</label>
      <select id="kpir_${k.id}" onchange="kpiField(${i},'role',this)">${KPI_ROLES.map(r => `<option value="${r[0]}"${k.role === r[0] ? ' selected' : ''}>${escapeHtml(r[1])}</option>`).join('')}</select>
      <label class="field-label" for="kpie_${k.id}">Comportements induits : que fait-on pour faire bouger ce chiffre ? Qu'est-ce que cela évite de regarder ?</label>
      <textarea id="kpie_${k.id}" rows="2" oninput="kpiField(${i},'effect',this)">${escapeHtml(k.effect)}</textarea>
    </div>`;
  }).join('');
  kpiRenderMap();
}

/* --- Carte et questions --- */
function kpiLabel(k, i){ return (k.name || '').trim() || ('Indicateur ' + (i+1)); }
function kpiQuestionsList(){
  const Q = [], K = kpiState.kpis, A = kpiState.actors;
  K.forEach((k, i) => {
    const n = '« ' + kpiLabel(k, i) + ' »';
    if(!k.contrib.length) Q.push(n + ' : personne n\'est noté comme contributeur. Qui peut réellement le faire bouger ?');
    if(!k.impact.length) Q.push(n + ' : personne n\'est noté comme impacté. Qui vit les effets de ce chiffre au quotidien ?');
    if(k.contrib.length && k.impact.length && !k.contrib.some(x => k.impact.includes(x)))
      Q.push(n + ' : ceux qui le font bouger ne sont pas ceux qui en subissent les effets. Les impactés ont-ils voix au chapitre ?');
    if(!k.loops.length) Q.push(n + ' : il n\'est relié à aucune boucle. Que se passe-t-il quand il se dégrade, puis quand on réagit ?');
    if(k.role === 'objectif' && k.loops.includes(4)) Q.push(n + ' : objectif dans une boucle « Écart au standard ». La cible a-t-elle déjà été baissée sans le dire ?');
    if(k.role === 'correctif' && (k.loops.includes(6) || k.loops.includes(7))) Q.push(n + ' : il mesure un correctif. Mesure-t-on aussi la solution de fond, ou seulement le soulagement ?');
    if(k.role === 'objectif' && !k.effect.trim()) Q.push(n + ' : c\'est un objectif, mais les comportements qu\'il induit ne sont pas décrits. Que fait-on pour l\'atteindre ?');
    if(k.loops.includes(8) || k.role === 'delai') Q.push(n + ' : il réagit avec retard. Que faisons-nous pendant le délai, et à quelle fréquence le regardons-nous ?');
  });
  A.forEach(a => {
    const imp = K.filter(k => k.impact.includes(a.id)).length, con = K.filter(k => k.contrib.includes(a.id)).length;
    if(imp >= 2 && con === 0) Q.push('« ' + a.n + ' » subit ' + imp + ' indicateurs sans contribuer à aucun. Qu\'est-ce que cela produit chez eux ?');
    if(K.length && imp === 0 && con === 0) Q.push('« ' + a.n + ' » n\'est relié à aucun indicateur. Est-il absent du tableau de bord, ou de la situation ?');
  });
  const used = new Set(); K.forEach(k => k.loops.forEach(j => used.add(j)));
  used.forEach(j => { const ks = K.filter(k => k.loops.includes(j)); if(ks.length >= 2) Q.push(ks.length + ' indicateurs jouent dans « ' + kpiLoopName(j) + ' ». Ils se renforcent ou se contredisent ?'); });
  return Q;
}
function kpiRenderMap(){
  const box = document.getElementById('kpiMap'), qb = document.getElementById('kpiQuestions');
  if(!box) return;
  const K = kpiState.kpis, A = kpiState.actors;
  if(!K.length){ box.innerHTML = '<p>La carte apparaîtra quand tu auras ajouté des indicateurs.</p>'; qb.innerHTML = ''; return; }
  const cell = (k, a) => { const c = k.contrib.includes(a.id), m = k.impact.includes(a.id);
    return c && m ? '<td style="text-align:center"><strong>C + I</strong></td>' : c ? '<td style="text-align:center">C</td>' : m ? '<td style="text-align:center">I</td>' : '<td></td>'; };
  const th = 'style="text-align:left;padding:4px 8px;border-bottom:1px solid var(--line)"';
  let h = '<p style="font-size:.86rem;color:var(--muted)">C = contribue (fait bouger le chiffre) · I = impacté (en subit les effets)</p><div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:.88rem;width:100%"><thead><tr><th ' + th + '>Indicateur</th>' +
    A.map(a => '<th ' + th + '>' + escapeHtml(a.n) + '</th>').join('') + '<th ' + th + '>Boucles</th><th ' + th + '>Rôle</th></tr></thead><tbody>';
  K.forEach((k, i) => { h += '<tr style="border-bottom:1px solid var(--line)"><td style="padding:4px 8px"><strong>' + escapeHtml(kpiLabel(k, i)) + '</strong></td>' + A.map(a => cell(k, a)).join('') +
    '<td style="padding:4px 8px">' + (k.loops.map(j => escapeHtml(kpiLoopName(j))).join(', ') || '—') + '</td><td style="padding:4px 8px">' + escapeHtml((KPI_ROLES.find(r => r[0] === k.role) || ['', ''])[1].split(' :')[0].replace(/^—.*/, '') || '—') + '</td></tr>'; });
  box.innerHTML = h + '</tbody></table></div>';
  const Q = kpiQuestionsList();
  qb.innerHTML = '<p><strong>Questions à poser en atelier</strong> (calculées à partir de tes choix : des pistes, pas des conclusions)</p>' +
    (Q.length ? '<ul style="margin:6px 0 0 18px">' + Q.map(q => '<li style="margin-bottom:4px">' + escapeHtml(q) + '</li>').join('') + '</ul>' : '<p>Aucune question particulière pour l\'instant.</p>');
}

/* --- Texte, IA, exemple, effacement --- */
function kpiText(){
  const L = ['Atelier indicateurs : relier les KPI aux boucles et aux acteurs'], A = kpiState.actors;
  const nm = ids => ids.map(id => (kpiActor(id) || {n:'?'}).n).join(', ') || 'non renseigné';
  if(A.length) L.push('Acteurs : ' + A.map(a => a.n).join(', '));
  kpiState.kpis.forEach((k, i) => {
    L.push('\n' + (i+1) + '. ' + kpiLabel(k, i));
    if(k.measure.trim()) L.push('   Mesure : ' + k.measure.trim());
    if(k.values.trim()) L.push('   Cible et valeur : ' + k.values.trim());
    L.push('   Contributeurs : ' + nm(k.contrib));
    L.push('   Impactés : ' + nm(k.impact));
    L.push('   Boucles : ' + (k.loops.map(kpiLoopName).join(', ') || 'non renseigné'));
    if(k.role) L.push('   Rôle dans la boucle : ' + (KPI_ROLES.find(r => r[0] === k.role) || ['', k.role])[1]);
    if(k.effect.trim()) L.push('   Comportements induits : ' + k.effect.trim());
  });
  const Q = kpiQuestionsList();
  if(Q.length){ L.push('\nQuestions à poser (calculées, à vérifier) :'); Q.forEach(q => L.push('- ' + q)); }
  return L.join('\n');
}
async function kpiCopy(){ if(!kpiState.kpis.length){ showToast('Aucun indicateur à copier'); return; } await uCopy(kpiText(), 'kpiOut'); }
async function kpiToAgent(){
  if(!kpiState.kpis.length){ showToast('Ajoute au moins un indicateur'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  const t = 'Voici les indicateurs (KPI) suivis, reliés aux acteurs et aux boucles. Lis-les comme un espace de compréhension du système : quelles boucles ces indicateurs entretiennent-ils, quels comportements induisent-ils, où peut se loger « plus de la même chose », et quel indicateur d\'apprentissage proposer ?\n\n' + kpiText();
  await openSkill('skill-boucles');
  const i = document.getElementById('skillInput');
  i.value = i.value.trim() ? i.value.trim() + '\n\n' + t : t;
  i.scrollIntoView({block:'center'}); updateTabs(); showToast('Indicateurs ajoutés — relis avant de lancer l’agent');
}
function kpiExample(){
  if(kpiHasContent() && !confirm('Remplacer ton atelier par l\'exemple fictif ?')) return;
  const a = ['Direction', 'Managers de proximité', 'Équipe support', 'Clients'].map(n => ({id:kpiId(), n}));
  const [dir, man, sup, cli] = a.map(x => x.id);
  kpiState = {actors:a, kpis:[
    {id:kpiId(), name:'Délai moyen de traitement des tickets', measure:'Temps entre l\'ouverture et la clôture d\'un ticket', values:'Cible 48 h ; aujourd\'hui 72 h', contrib:[sup, man], impact:[cli, sup], loops:[6, 7], role:'objectif', effect:'On clôt vite les tickets ; certains sont rouverts quelques jours plus tard.'},
    {id:kpiId(), name:'Taux de tickets rouverts', measure:'Part des tickets rouverts dans les 15 jours', values:'Non suivi jusqu\'ici', contrib:[sup], impact:[cli], loops:[7], role:'signal', effect:''},
    {id:kpiId(), name:'Satisfaction client', measure:'Note moyenne de l\'enquête trimestrielle', values:'Cible 8/10 ; aujourd\'hui 6,9', contrib:[sup, man], impact:[dir], loops:[4, 8], role:'signal', effect:'La cible a été ramenée de 8,5 à 8 l\'an dernier.'},
    {id:kpiId(), name:'Heures de formation de l\'équipe', measure:'Heures par personne et par trimestre', values:'Aujourd\'hui 2 h', contrib:[man, dir], impact:[sup], loops:[0], role:'ressource', effect:'Reportées quand la charge monte.'}
  ]};
  kpiSave(); kpiRender(); updateTabs(); showToast('Exemple fictif chargé');
}
function kpiClear(){
  if(!kpiHasContent()){ showToast('Rien à effacer'); return; }
  if(!kpiClearArmed){ kpiClearArmed = true; showToast('Touche encore « Tout effacer » pour confirmer'); setTimeout(() => { kpiClearArmed = false; }, 5000); return; }
  kpiClearArmed = false; kpiState = {actors:[], kpis:[]}; kpiSave(); kpiRender(); updateTabs(); showToast('Atelier effacé');
}
async function kpiAddToSerie(){
  await wsLoad();
  if(wsState.order.indexOf('a6') >= 0){ showToast('A6 est déjà dans ta série'); return; }
  wsState.order.push('a6'); wsSave(); updateTabs(); showToast('A6 · Nos indicateurs ajouté à ta série');
}
async function renderKpi(){ await kpiLoad(); kpiRender(); }
kpiLoad().then(() => updateTabs());

