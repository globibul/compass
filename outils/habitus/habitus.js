/* ============ HABITUS : LIRE CE QUI VA DE SOI (territoire Bourdieu ; ajouté par le site : outils/habitus/) ============ */
titles.habitus = ['Habitus', 'Lire ce qui va de soi (Bourdieu)'];
const HB_BLOCS = [
  {k:'situation', nom:'La situation', col:'#6F8C8A', sous:'Où, avec qui : rester sur des rôles, jamais des noms.', fs:[
    ['situation', 'La situation en une phrase', 'Ex. : les réunions de coordination entre médecins et cadres de santé'],
    ['groupes', 'Les groupes ou rôles en présence', 'Ex. : médecins seniors, internes, cadres de santé, infirmières']]},
  {k:'evidence', nom:'Ce qui va de soi', col:'#A3B18A', sous:'Les manières de faire répétées, que personne ne questionne.', fs:[
    ['manieres', 'Manières de faire, de parler, de se tenir qui reviennent', 'Qui parle en premier, quel vocabulaire, où chacun s’assoit…'],
    ['naturel', 'Ce qui paraît « naturel » ici', 'Ex. : « c’est normal que le chef décide seul »'],
    ['deplace', 'Ce qui serait « déplacé », impensable', 'Ex. : qu’une infirmière contredise un médecin en réunion']]},
  {k:'positions', nom:'Trajectoires et capitaux', col:'#C08552', sous:'D’où viennent ces dispositions, et quelles ressources comptent.', fs:[
    ['trajectoires', 'Trajectoires (formation, métier d’origine, ancienneté)', ''],
    ['capitaux', 'Capitaux qui comptent ici : économique, culturel (diplômes, savoirs), social (réseaux), symbolique (prestige)', '']]},
  {k:'champ', nom:'Le champ et ses décalages', col:'#8A6F86', sous:'L’univers et ses règles du jeu ; quand une disposition ne colle plus.', fs:[
    ['enjeux', 'Enjeux du champ : ce qui se gagne, ce qui se perd', ''],
    ['decalages', 'Décalages : des dispositions qui ne collent plus à la situation nouvelle (Bourdieu parle d’hystérésis)', 'Ex. : des réflexes de l’ancienne organisation après une fusion']]},
  {k:'moi', nom:'Mon habitus d’intervenant', col:'#B07D4F', sous:'Ce que ma formation me fait trouver normal.', fs:[
    ['moi', 'Ce qui me paraît naturel, et pourrait colorer ma lecture', '']]},
  {k:'piste', nom:'Pistes', col:'#7F8F5B', sous:'Rendre visible ce qui va de soi, sans juger.', fs:[
    ['hypothese', 'Une hypothèse sur ce qui se reproduit (la boucle)', ''],
    ['question', 'Une question ouverte pour faire voir l’évidence', 'Ex. : « Comment cette habitude s’est-elle installée, et qui en profite ou en souffre ? »']]}
];
const HB_EMPTY = () => ({r:{}});
let hbState = HB_EMPTY(), hbLoaded = false, hbTimer = null, hbClearTimer = null;

async function hbLoad(){ if(hbLoaded) return; const v = await storeGet('habitus:state'); if(v && typeof v === 'object') hbState = Object.assign(HB_EMPTY(), v); hbLoaded = true; }
function hbSave(){ clearTimeout(hbTimer); hbTimer = setTimeout(() => storeSet('habitus:state', hbState), 300); }
function hbHasContent(){ return Object.values(hbState.r).some(x => (x || '').trim()); }
function hbSet(k, v){ hbState.r[k] = v; hbSave(); hbSynth(); updateTabs(); }
function hbVal(k){ return (hbState.r[k] || '').trim(); }

/* L'image : la boucle de l'habitus. Conditions d'existence → dispositions → pratiques → conditions. */
function hbFigure(){
  const N = [[300,70,'Conditions','d’existence','#C08552'],[470,215,'Habitus','dispositions','#6F8C8A'],[130,215,'Pratiques','ce qui va de soi','#A3B18A']];
  const nodes = N.map(([x,y,a,b,c]) => `<ellipse cx="${x}" cy="${y}" rx="92" ry="44" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="2"/>`
    + `<text x="${x}" y="${y - 2}" text-anchor="middle" class="am-t">${a}</text><text x="${x}" y="${y + 18}" text-anchor="middle" class="am-s">${b}</text>`).join('');
  return `<svg viewBox="0 0 600 290" class="am-svg" role="img" aria-labelledby="hbFigT"><title id="hbFigT">La boucle de l'habitus : les conditions d'existence forment des dispositions, qui produisent des pratiques, qui reconduisent souvent les conditions</title>
    <defs><marker id="hbArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" class="hb-arrow"/></marker></defs>
    <path d="M392 82 C450 100 480 140 480 168" class="hb-link" marker-end="url(#hbArr)"/>
    <path d="M378 232 C320 262 270 262 222 232" class="hb-link" marker-end="url(#hbArr)"/>
    <path d="M120 170 C120 130 160 92 208 82" class="hb-link" marker-end="url(#hbArr)"/>
    <text x="300" y="168" text-anchor="middle" class="hb-r">R</text><text x="300" y="186" text-anchor="middle" class="am-s">se reproduit</text>
    <text x="300" y="282" text-anchor="middle" class="am-s">… sauf quand la situation change : décalage (hystérésis)</text>
    ${nodes}</svg>`;
}
function hbRenderForm(){
  const f = document.getElementById('hbForm'); if(!f) return;
  f.innerHTML = HB_BLOCS.map(b => `<details class="card am-bloc" open style="border-left:6px solid ${b.col}">
    <summary><strong>${escapeHtml(b.nom)}</strong> <span class="am-sub">${escapeHtml(b.sous)}</span></summary>
    <div class="am-grid">${b.fs.map(([k, lab, ph]) => `<div><label class="field-label" for="hb_${k}">${escapeHtml(lab)}</label>`
      + (k === 'situation' ? `<input type="text" id="hb_${k}" maxlength="160" placeholder="${escapeHtml(ph)}" value="${escapeHtml(hbState.r[k] || '')}" oninput="hbSet('${k}', this.value)">`
        : `<textarea id="hb_${k}" rows="2" placeholder="${escapeHtml(ph)}" oninput="hbSet('${k}', this.value)">${escapeHtml(hbState.r[k] || '')}</textarea>`) + `</div>`).join('')}</div>
  </details>`).join('');
}
function hbSynth(){
  const el = document.getElementById('hbSynth'); if(!el) return;
  el.innerHTML = `<div class="am-synth hb-synth">${HB_BLOCS.map(b => { const n = b.fs.filter(([k]) => hbVal(k)).length;
    return `<div class="am-cell" style="border-top:5px solid ${b.col}"><strong>${escapeHtml(b.nom)}</strong><span>${n} / ${b.fs.length}</span></div>`; }).join('')}</div>`
    + ((hbVal('manieres') || hbVal('naturel')) && !hbVal('moi') ? '<p class="hint" style="margin-top:8px">Avant de conclure, note aussi ce qui te paraît naturel à toi : ton propre habitus colore la lecture.</p>' : '')
    + (hbVal('hypothese') ? '<p class="hint" style="margin-top:8px">Une hypothèse de reproduction n’est pas une fatalité : chercher ce qui, dans la situation, peut déplacer les règles du jeu.</p>' : '');
}
function hbText(){
  const L = ['HABITUS — lire ce qui va de soi (Boussole ' + document.getElementById('versionTag').textContent + ')'];
  HB_BLOCS.forEach(b => { L.push('', '## ' + b.nom); b.fs.forEach(([k, lab]) => L.push('- ' + lab + ' : ' + (hbVal(k) || '—'))); });
  L.push('', 'Rappel : décrire des dispositions et des positions, sans juger les personnes ni les réduire à leur origine.');
  return L.join('\n');
}
async function hbCopy(){ if(!hbHasContent()){ showToast('Rien à copier'); return; } await uCopy(hbText(), 'hbOut'); }
async function hbToAgent(){
  if(!hbHasContent()){ showToast('Remplis d\'abord quelques champs'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  await openSkill('skill-habitus');
  const i = document.getElementById('skillInput');
  i.value = hbText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Exercice ajouté — relis avant de lancer l’agent');
}
async function hbSaveToCase(){
  if(!hbHasContent()){ showToast('Rien à enregistrer'); return; }
  if(!activeCaseId){ showToast('Choisis d\'abord un sujet actif en haut de la page'); return; }
  const data = await getCaseData(activeCaseId) || {entries:[]};
  data.entries.push({kind:'note', text: hbText(), date: new Date().toISOString()});
  await saveCaseData(activeCaseId, data); await touchCaseUpdatedAt(activeCaseId);
  showToast('Lecture de l\'habitus ajoutée à l\'historique du sujet');
}
function hbExample(){
  if(hbHasContent() && !confirm('Remplacer l\'exercice en cours par l\'exemple fictif ?')) return;
  hbState = {r:{
    situation:'Réunions de coordination entre médecins et cadres de santé (exemple fictif)',
    groupes:'Médecins seniors, internes, cadres de santé, une infirmière référente',
    manieres:'Les médecins parlent en premier et debout ; les cadres prennent les notes ; l’infirmière parle seulement si on l’interroge.',
    naturel:'« C’est au médecin de trancher. »',
    deplace:'Qu’une cadre propose un ordre du jour.',
    trajectoires:'Médecins formés dans un CHU très hiérarchisé ; cadres venues du soin, promues après 15 ans.',
    capitaux:'Le diplôme médical (culturel et symbolique) pèse plus que la connaissance du terrain.',
    enjeux:'La maîtrise des lits et des plannings.',
    decalages:'Depuis la fusion des services, les anciennes préséances ne correspondent plus aux responsabilités réelles. (H)',
    moi:'Formé en management, je trouve « naturel » de vouloir un ordre du jour partagé.',
    hypothese:'La prise de notes par les cadres reconduit leur place de soutien, et donc leur faible poids dans les décisions.',
    question:'« Si l’on changeait qui anime la réunion, qu’est-ce qui changerait ? »'}};
  hbSave(); hbFill(); updateTabs(); showToast('Exemple fictif chargé');
}
function hbClear(){
  const b = document.getElementById('hbReset');
  if(!hbClearTimer){ b.textContent = 'Confirmer : vider'; hbClearTimer = setTimeout(() => { hbClearTimer = null; b.textContent = 'Vider'; }, 4000); return; }
  clearTimeout(hbClearTimer); hbClearTimer = null; b.textContent = 'Vider';
  hbState = HB_EMPTY(); hbSave(); hbFill(); document.getElementById('hbOut').style.display = 'none'; updateTabs(); showToast('Exercice vidé');
}
function hbFill(){ hbRenderForm(); hbSynth(); }
async function renderHabitus(){
  await hbLoad();
  const fig = document.getElementById('hbFig'); if(fig && !fig.innerHTML) fig.innerHTML = hbFigure();
  hbFill();
}

