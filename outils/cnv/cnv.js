/* ============ CNV : DU REPROCHE À LA DEMANDE (ajouté par le site : outils/cnv/) ============ */
titles.cnv = ['CNV — du reproche à la demande', 'Observation, sentiment, besoin, demande, lus avec Watzlawick'];
const CNV_FIELDS = [
  {k:'situation', n:'1. Situation', l:'Qui, quand, enjeu', h:'Choisir un cas récent et d\'intensité modérée.', rows:2},
  {k:'reproche', n:'2. Reproche brut', l:'La phrase telle qu\'elle vient', h:'Ne rien corriger.', rows:2},
  {k:'deja', n:'3. Déjà essayé', l:'Tentatives et réaction obtenue', h:'« Plus je…, plus l\'autre… »', rows:2},
  {k:'obs', n:'4. Observation', l:'Fait daté et vérifiable', h:'Test de la caméra : qu\'aurait-elle enregistré ?', rows:2},
  {k:'sent', n:'5. Sentiment', l:'Un à trois mots', h:'Tu peux passer ce champ à voix haute.', rows:1, chips:['inquiet', 'frustré', 'déçu', 'perplexe', 'fatigué']},
  {k:'besoin', n:'6. Besoin', l:'Ce qui compte pour toi', h:'Un besoin ne dépend pas d\'une personne précise.', rows:1, chips:['clarté', 'fiabilité', 'autonomie', 'reconnaissance', 'coopération']},
  {k:'demande', n:'7. Demande', l:'Action, délai, ouverture au non', h:'« Serais-tu d\'accord pour… ? »', rows:2},
  {k:'autre', n:'8. Besoin de l\'autre', l:'Hypothèse à vérifier', h:'« Peut-être cherche-t-il à… »', rows:1},
  {k:'ecart', n:'9. Écart avec le déjà essayé', l:'En quoi est-ce différent ?', h:'Changement 1 (mêmes règles, autres mots) ou changement 2 (la règle de l\'échange change) ?', rows:2, choice:true},
  {k:'essai', n:'10. Essai', l:'Quand et à qui', h:'Un seul petit pas.', rows:1, indice:true}
];
const CNV_EMPTY = () => ({situation:'', reproche:'', deja:'', obs:'', sent:'', besoin:'', demande:'', autre:'', ecart:'', ecartType:'', essai:'', indice:'', relecture:'', decision:''});
let cnvState = CNV_EMPTY(), cnvLoaded = false, cnvClearArmed = false;
async function cnvLoad(){ if(cnvLoaded) return; const v = await storeGet('cnv:state'); if(v && typeof v === 'object') cnvState = Object.assign(CNV_EMPTY(), v); cnvLoaded = true; }
function cnvSave(){ storeSet('cnv:state', cnvState); }
function cnvHasContent(){ return Object.keys(cnvState).some(k => String(cnvState[k] || '').trim()); }

/* --- Contrôles automatiques : des alertes, jamais un blocage --- */
function cnvAlerts(k){
  const v = (cnvState[k] || '').trim(), low = v.toLowerCase(), A = [];
  if(['situation', 'reproche', 'deja', 'autre'].includes(k) && !v) A.push('Champ vide.');
  if(k === 'obs' && /\b(toujours|jamais|encore)\b/.test(low)) A.push('« toujours », « jamais » ou « encore » : une généralisation ? Garde un fait daté.');
  if(k === 'sent' && /(\bque\b|\bqu['’]|ignor[ée]|trahi|manipul[ée])/.test(low)) A.push('Ce mot décrit peut-être ce que l\'autre fait (« ignoré », « trahi »…) ou une pensée (« que ») plutôt qu\'un sentiment.');
  if(k === 'besoin' && /\b(que tu|que vous|qu['’](il|elle|ils|elles|on))\b/.test(low)) A.push('« que tu… », « qu\'il… » : c\'est peut-être une solution attendue de l\'autre, pas un besoin.');
  if(k === 'demande' && /(\barr[eê]te|\bne\b[^.?!]{0,40}\bplus\b|\bn['’][^.?!]{0,40}\bplus\b|\bil faut\b)/.test(low)) A.push('« arrête », « ne… plus », « il faut » : une exigence ou une formule négative ? Dis ce que tu demandes, et laisse la place au non.');
  if(k === 'ecart' && !cnvState.ecartType) A.push('Aucun choix coché : changement 1 ou changement 2 ?');
  if(k === 'essai'){
    const dated = /\d|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|aujourd|semaine|mois|soir|matin|prochain/.test(low);
    if(!v || !dated) A.push('Date manquante : quand aura lieu l\'essai ?');
    if(!(cnvState.indice || '').trim()) A.push('Indice manquant : qu\'est-ce qui montrera que quelque chose change ?');
  }
  return A;
}
function cnvAlertHtml(k){ const A = cnvAlerts(k); return A.map(a => '<p class="cnv-alert">⚠️ ' + escapeHtml(a) + '</p>').join(''); }

function cnvRender(){
  const f = document.getElementById('cnvForm'); if(!f) return;
  f.innerHTML = CNV_FIELDS.map(x => {
    let h = `<div class="card cnv-step"><label class="field-label" for="cnv_${x.k}"><strong>${escapeHtml(x.n)}</strong> — ${escapeHtml(x.l)}</label>
      <p class="cnv-help">${escapeHtml(x.h)}</p>`;
    if(x.choice) h += `<div class="row-btns" role="group" aria-label="Changement 1 ou 2">${[['c1', 'Changement 1'], ['c2', 'Changement 2'], ['nsp', 'Je ne sais pas encore']].map(c =>
      `<button type="button" class="chip${cnvState.ecartType === c[0] ? ' on' : ''}" aria-pressed="${cnvState.ecartType === c[0]}" onclick="cnvSetEcart('${c[0]}')">${c[1]}</button>`).join('')}</div>`;
    h += `<textarea id="cnv_${x.k}" rows="${x.rows}" oninput="cnvField('${x.k}',this)">${escapeHtml(cnvState[x.k])}</textarea>`;
    if(x.chips) h += `<div class="row-btns">${x.chips.map(c => `<button type="button" class="chip" onclick="cnvAddWord('${x.k}','${c}')">+ ${c}</button>`).join('')}</div>`;
    if(x.indice) h += `<label class="field-label" for="cnv_indice">Indice observable</label><input type="text" id="cnv_indice" value="${escapeHtml(cnvState.indice)}" oninput="cnvField('indice',this)" placeholder="Ex : un risque signalé avant l'échéance">`;
    return h + `<div id="cnvA_${x.k}">${cnvAlertHtml(x.k)}</div></div>`;
  }).join('') +
  `<div class="card cnv-step"><label class="field-label" for="cnv_relecture"><strong>Après l'échange</strong> — réaction observée</label>
    <textarea id="cnv_relecture" rows="2" oninput="cnvField('relecture',this)" placeholder="Ce que l'autre a répondu, ce qui a changé ou non">${escapeHtml(cnvState.relecture)}</textarea>
    <div class="row-btns" role="group" aria-label="Décision">${['Poursuivre', 'Ajuster', 'Arrêter'].map(d => `<button type="button" class="chip${cnvState.decision === d ? ' on' : ''}" aria-pressed="${cnvState.decision === d}" onclick="cnvSetDecision('${d}')">${d}</button>`).join('')}</div></div>`;
  cnvRenderSynth();
}
function cnvField(k, el){
  cnvState[k] = el.value; cnvSave();
  const target = k === 'indice' ? 'essai' : k, box = document.getElementById('cnvA_' + target);
  if(box) box.innerHTML = cnvAlertHtml(target);
  cnvRenderSynth(); updateTabs();
}
function cnvAddWord(k, w){
  const cur = (cnvState[k] || '').trim();
  if(cur.toLowerCase().split(/[,;]\s*/).includes(w)) return;
  cnvState[k] = cur ? cur + ', ' + w : w; cnvSave(); cnvRender(); updateTabs();
}
function cnvSetEcart(t){ cnvState.ecartType = cnvState.ecartType === t ? '' : t; cnvSave(); cnvRender(); updateTabs(); }
function cnvSetDecision(d){ cnvState.decision = cnvState.decision === d ? '' : d; cnvSave(); cnvRender(); updateTabs(); }

/* --- Synthèse --- */
function cnvBare(t){ return String(t || '').trim().replace(/^[«"“]\s*/, '').replace(/\s*[»"”]$/, '').replace(/[.]$/, '').trim(); }
function cnvPhrase(){
  const o = cnvBare(cnvState.obs), s = cnvBare(cnvState.sent), b = cnvBare(cnvState.besoin);
  let d = cnvBare(cnvState.demande).replace(/^serais[- ]tu d['’]accord pour\s*/i, '').replace(/\s*\?$/, '');
  if(!o && !s && !b && !d) return '';
  const lc = x => x ? x.charAt(0).toLowerCase() + x.slice(1) : x;
  return '« Quand ' + (lc(o) || '[observation]') + ', je me sens ' + (s || '[sentiment]') + ', parce que j\'ai besoin de ' + (b || '[besoin]') + '. Serais-tu d\'accord pour ' + (d || '[demande]') + ' ? »';
}
function cnvRenderSynth(){
  const el = document.getElementById('cnvSynth'); if(!el) return;
  const p = cnvPhrase(), r = cnvBare(cnvState.reproche);
  const alerts = CNV_FIELDS.reduce((n, x) => n + cnvAlerts(x.k).length, 0);
  el.innerHTML = (r ? '<p><strong>Reproche brut :</strong> « ' + escapeHtml(r) + ' »</p>' : '') +
    (p ? '<p style="margin-top:6px"><strong>Version CNV :</strong> ' + escapeHtml(p) + '</p>' : '<p>La synthèse apparaîtra quand tu auras rempli les étapes 4 à 7.</p>') +
    (cnvState.autre.trim() ? '<p style="margin-top:6px"><strong>Besoin de l\'autre (hypothèse à vérifier) :</strong> ' + escapeHtml(cnvState.autre.trim()) + '</p>' : '') +
    (cnvState.essai.trim() || cnvState.indice.trim() ? '<p style="margin-top:6px"><strong>Essai :</strong> ' + escapeHtml(cnvState.essai.trim() || '—') + (cnvState.indice.trim() ? ' · <strong>indice :</strong> ' + escapeHtml(cnvState.indice.trim()) : '') + '</p>' : '') +
    (alerts ? '<p class="cnv-help" style="margin-top:6px">' + alerts + ' alerte(s) à examiner ci-dessus (elles ne bloquent rien).</p>' : '');
}
function cnvText(){
  const L = ['CNV — du reproche à la demande'];
  CNV_FIELDS.forEach(x => {
    let v = (cnvState[x.k] || '').trim();
    if(x.choice) v = ({c1:'Changement 1', c2:'Changement 2', nsp:'Je ne sais pas encore'}[cnvState.ecartType] || 'non choisi') + (v ? ' — ' + v : '');
    L.push(x.n + ' : ' + (v || '—'));
    if(x.indice) L.push('    Indice observable : ' + ((cnvState.indice || '').trim() || '—'));
  });
  const p = cnvPhrase(); if(p) L.push('\nVersion CNV : ' + p);
  if(cnvState.relecture.trim() || cnvState.decision) L.push('Après l\'échange : ' + (cnvState.relecture.trim() || '—') + (cnvState.decision ? ' (décision : ' + cnvState.decision + ')' : ''));
  const A = []; CNV_FIELDS.forEach(x => cnvAlerts(x.k).forEach(a => A.push(x.n + ' : ' + a)));
  if(A.length){ L.push('\nAlertes (contrôles par mots-clés, à examiner) :'); A.forEach(a => L.push('- ' + a)); }
  return L.join('\n');
}
async function cnvCopy(){ if(!cnvHasContent()){ showToast('Rien à copier'); return; } await uCopy(cnvText(), 'cnvOut'); }
async function cnvToAgent(){
  if(!cnvHasContent()){ showToast('Remplis d\'abord quelques étapes'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  await openSkill('skill-cnv');
  const i = document.getElementById('skillInput');
  i.value = cnvText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Exercice ajouté — relis avant de lancer l’agent');
}
async function cnvSaveToCase(){
  if(!cnvHasContent()){ showToast('Rien à enregistrer'); return; }
  if(!activeCaseId){ showToast('Choisis d\'abord un sujet actif en haut de la page'); return; }
  const data = await getCaseData(activeCaseId) || {entries:[]};
  data.entries.push({kind:'note', text: cnvText(), date: new Date().toISOString()});
  await saveCaseData(activeCaseId, data); await touchCaseUpdatedAt(activeCaseId);
  showToast('Synthèse CNV ajoutée à l\'historique du sujet');
}
function cnvExample(){
  if(cnvHasContent() && !confirm('Remplacer ton exercice par l\'exemple fictif ?')) return;
  cnvState = Object.assign(CNV_EMPTY(), {
    situation: 'Camille (pilote du projet) et Sam (responsable des livraisons), cette semaine ; enjeu : le prochain lot.',
    reproche: 'Vous livrez toujours en retard, on ne peut pas compter sur vous.',
    deja: 'Relances plus fréquentes ; l\'équipe répond de moins en moins. Plus je relance, moins Sam signale les risques.',
    obs: 'Les deux derniers lots sont arrivés après la date convenue.',
    sent: 'inquiète', besoin: 'fiabilité, pour tenir mes propres engagements',
    demande: 'Serais-tu d\'accord pour 20 minutes jeudi, afin de voir ce qui bloque le prochain lot ?',
    autre: 'Priorités stables', ecartType: 'c2', ecart: 'Je ne relance plus : je demande un échange court pour comprendre ce qui bloque.',
    essai: 'Jeudi, avec Sam', indice: 'Un risque signalé avant l\'échéance'
  });
  cnvSave(); cnvRender(); updateTabs(); showToast('Exemple fictif chargé');
}
function cnvClear(){
  if(!cnvHasContent()){ showToast('Rien à effacer'); return; }
  if(!cnvClearArmed){ cnvClearArmed = true; showToast('Touche encore « Tout effacer » pour confirmer'); setTimeout(() => { cnvClearArmed = false; }, 5000); return; }
  cnvClearArmed = false; cnvState = CNV_EMPTY(); cnvSave(); cnvRender(); updateTabs(); showToast('Exercice effacé');
}

/* --- Deux boucles dessinées (Camille et Sam) --- */
function cnvLoopSvg(good){
  const edge = 'var(--muted)', ink = 'var(--ink)', c1 = '#2E7DB8', c2 = '#B5652A', frame = good ? '#2E8B57' : '#C71F26';
  const person = (cx, c, long) => `<g fill="${c}" fill-opacity="0.14" stroke="${c}" stroke-width="2">` +
    (long ? `<path d="M${cx-30} 108C${cx-36} 40 ${cx+36} 40 ${cx+30} 108Z"/>` : `<path d="M${cx-22} 74Q${cx} 40 ${cx+22} 74Z"/>`) +
    `<circle cx="${cx}" cy="86" r="23"/><path d="M${cx-38} 150Q${cx-36} 112 ${cx} 112Q${cx+36} 112 ${cx+38} 150Z"/>` +
    (good ? `<path d="M${cx-9} 94Q${cx} 103 ${cx+9} 94" fill="none"/><circle cx="${cx-8}" cy="84" r="1.5"/><circle cx="${cx+8}" cy="84" r="1.5"/>`
          : `<path d="M${cx-14} 77l10 4M${cx+14} 77l-10 4M${cx-9} 99Q${cx} 91 ${cx+9} 99" fill="none"/><circle cx="${cx-8}" cy="86" r="1.5"/><circle cx="${cx+8}" cy="86" r="1.5"/>`) + '</g>';
  const box = (x, y, w, a, b) => `<rect x="${x}" y="${y}" width="${w}" height="68" rx="8" fill="var(--panel)" stroke="${frame}" stroke-width="1.5"/>` +
    `<text x="${x + w/2}" y="${y+29}" text-anchor="middle" font-weight="600" fill="${ink}">${a}</text><text x="${x + w/2}" y="${y+49}" text-anchor="middle" fill="${ink}">${b}</text>`;
  const id = good ? 'cnvArrG' : 'cnvArrB';
  const T = good
    ? ['Boucle conforme CNV : la demande ouvre le dialogue', ['1. Camille exprime O, S, B, D', 'Fait, inquiétude, fiabilité, demande'], ['2. Sam répond librement', 'Il dit ce qui bloque, ou non'], ['3. Camille reformule et vérifie', '« Tu as besoin de priorités stables ? »'], ['4. Un essai est convenu', 'Puis relu sur un fait observé'], 'la confiance peut croître']
    : ['Boucle dysfonctionnelle : plus Camille relance, moins Sam parle', ['1. Camille reproche', '« Vous livrez toujours en retard »'], ['2. Sam se sent attaqué', 'Il se justifie, contre-attaque'], ['3. Sam se retire', 'Il signale de moins en moins les risques'], ['4. Camille s\'inquiète', 'Elle relance et contrôle plus'], 'plus de la même chose'];
  return `<svg viewBox="0 0 760 400" role="img" aria-label="${T[0]}" font-size="13" style="width:100%;height:auto;display:block">` +
    `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${edge}"/></marker></defs>` +
    `<text x="24" y="28" font-size="15" font-weight="600" fill="${ink}">${T[0]}</text>` +
    person(100, c1, true) + `<text x="100" y="170" text-anchor="middle" font-weight="600" fill="${ink}">Camille, projet</text>` +
    person(660, c2, false) + `<text x="660" y="170" text-anchor="middle" font-weight="600" fill="${ink}">Sam, livraisons</text>` +
    `<g fill="none" stroke="${edge}" stroke-width="1.5"><path d="M530 106H560V192" marker-end="url(#${id})"/><path d="M560 260V346H530" marker-end="url(#${id})"/><path d="M230 346H200V260" marker-end="url(#${id})"/><path d="M200 192V106H230" marker-end="url(#${id})"/></g>` +
    box(230, 72, 300, T[1][0], T[1][1]) + box(468, 192, 268, T[2][0], T[2][1]) + box(230, 312, 300, T[3][0], T[3][1]) + box(24, 192, 268, T[4][0], T[4][1]) +
    `<text x="380" y="222" text-anchor="middle" font-weight="600" fill="${ink}">Boucle R</text><text x="380" y="242" text-anchor="middle" font-size="11.5" fill="var(--muted)">${T[5]}</text></svg>`;
}
(function(){ const b = document.getElementById('cnvLoopBad'), g = document.getElementById('cnvLoopGood');
  if(b) b.innerHTML = cnvLoopSvg(false); if(g) g.innerHTML = cnvLoopSvg(true); })();
async function renderCnv(){ await cnvLoad(); cnvRender(); }
cnvLoad();

