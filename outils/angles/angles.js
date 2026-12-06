/* ============ ANGLES MORTS : CE QUI EST DIT, CE QUI N'EST PAS DIT (ajouté par le site : outils/angles/) ============ */
titles.angles = ['Angles morts', 'Ce qui est dit, ce qui n’est pas dit'];
const AM_BLOCS = [
  {k:'dit', nom:'Ce qui est dit', col:'#B07D4F', sous:'Au-dessus de l’eau : les mots, les sujets, ce qui revient.', fs:[
    ['situation', 'La situation en une phrase', 'Ex. : la réorganisation des plannings du service de nuit'],
    ['dit', 'Ce qui est dit (mots exacts, sujets qui reviennent, par qui)', '« On manque de monde », répété par l’encadrement à chaque réunion…']]},
  {k:'nondit', nom:'Ce qui n’est pas dit', col:'#6F8C8A', sous:'Sous l’eau : des hypothèses, à vérifier.', fs:[
    ['evites', 'Sujets évités, changés de conversation, réponses à côté', ''],
    ['absents', 'Qui est absent, ou dont personne ne parle', ''],
    ['chiffres', 'Faits ou chiffres jamais cités', ''],
    ['emotions', 'Émotions visibles mais non nommées', ''],
    ['regles', 'Règles implicites (« ici, on ne… »)', ''],
    ['surprend', 'Ce qui surprend, ou ne rentre dans aucun territoire de la carte', '']]},
  {k:'moi', nom:'Mon angle mort à moi', col:'#8A6F86', sous:'Ce que ma place d’observateur m’empêche peut-être de voir.', fs:[
    ['position', 'Ma position, ma méthode préférée, ce que j’espère trouver', 'Ex. : je viens de la qualité, je cherche des processus…'],
    ['autres', 'Qui pourrait voir la situation autrement ?', '']]},
  {k:'verif', nom:'Vérifier sans accuser', col:'#7F8F5B', sous:'Passer de l’hypothèse à une question ouverte.', fs:[
    ['question', 'Une question ouverte pour vérifier (sans accuser)', 'Ex. : « Qu’est-ce qui n’a pas encore été dit sur ce sujet ? »'],
    ['indice', 'Un indice observable, et quand regarder', 'Ex. : qui prend la parole à la prochaine réunion — dans 15 jours']]}
];
const AM_EMPTY = () => ({r:{}});
let amState = AM_EMPTY(), amLoaded = false, amTimer = null, amClearTimer = null;

async function amLoad(){ if(amLoaded) return; const v = await storeGet('angles:state'); if(v && typeof v === 'object') amState = Object.assign(AM_EMPTY(), v); amLoaded = true; }
function amSave(){ clearTimeout(amTimer); amTimer = setTimeout(() => storeSet('angles:state', amState), 300); }
function amHasContent(){ return Object.values(amState.r).some(x => (x || '').trim()); }
function amSet(k, v){ amState.r[k] = v; amSave(); amSynth(); updateTabs(); }
function amVal(k){ return (amState.r[k] || '').trim(); }

/* L'image : un iceberg. Le dit au-dessus de l'eau, le non-dit dessous, et l'œil de l'observateur sur le côté. */
function amFigure(){
  return `<svg viewBox="0 0 600 300" class="am-svg" role="img" aria-labelledby="amFigT"><title id="amFigT">Iceberg : ce qui est dit émerge, ce qui n'est pas dit reste sous l'eau ; l'observateur a lui aussi un angle mort</title>
    <defs><linearGradient id="amSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F8C8A" stop-opacity=".35"/><stop offset="1" stop-color="#6F8C8A" stop-opacity=".75"/></linearGradient></defs>
    <rect x="0" y="110" width="600" height="190" fill="url(#amSea)"/>
    <path d="M0 110 Q 75 100 150 110 T 300 110 T 450 110 T 600 110" class="am-wave"/>
    <path d="M250 110 L282 52 L300 64 L318 40 L352 110 Z" class="am-ice-top"/>
    <path d="M250 110 L352 110 L410 170 L398 238 L330 280 L250 272 L190 214 L206 150 Z" class="am-ice-low"/>
    <text x="300" y="30" text-anchor="middle" class="am-t">Ce qui est dit</text>
    <text x="300" y="185" text-anchor="middle" class="am-t am-tl">Ce qui n'est pas dit</text>
    <text x="300" y="206" text-anchor="middle" class="am-s">évité · absents · chiffres · émotions</text>
    <text x="300" y="224" text-anchor="middle" class="am-s">règles implicites · surprises</text>
    <text x="510" y="28" text-anchor="middle" class="am-s">l'observateur</text>
    <text x="510" y="44" text-anchor="middle" class="am-s">a aussi un angle mort</text>
    <g transform="translate(510,72)"><path d="M-26 0 Q0 -20 26 0 Q0 20 -26 0Z" class="am-eye"/><circle r="7" class="am-pupil"/></g>
    <path d="M490 84 L420 150" class="am-cone"/><path d="M506 90 L470 210" class="am-cone"/>
</svg>`;
}

function amRenderForm(){
  const f = document.getElementById('amForm'); if(!f) return;
  f.innerHTML = AM_BLOCS.map(b => `<details class="card am-bloc" open style="border-left:6px solid ${b.col}">
    <summary><strong>${escapeHtml(b.nom)}</strong> <span class="am-sub">${escapeHtml(b.sous)}</span></summary>
    <div class="am-grid">${b.fs.map(([k, lab, ph]) => `<div><label class="field-label" for="am_${k}">${escapeHtml(lab)}</label>`
      + (k === 'situation' ? `<input type="text" id="am_${k}" maxlength="160" placeholder="${escapeHtml(ph)}" value="${escapeHtml(amState.r[k] || '')}" oninput="amSet('${k}', this.value)">`
        : `<textarea id="am_${k}" rows="2" placeholder="${escapeHtml(ph)}" oninput="amSet('${k}', this.value)">${escapeHtml(amState.r[k] || '')}</textarea>`) + `</div>`).join('')}</div>
  </details>`).join('');
}
function amSynth(){
  const el = document.getElementById('amSynth'); if(!el) return;
  el.innerHTML = `<div class="am-synth">${AM_BLOCS.map(b => { const n = b.fs.filter(([k]) => amVal(k)).length;
    return `<div class="am-cell" style="border-top:5px solid ${b.col}"><strong>${escapeHtml(b.nom)}</strong><span>${n} / ${b.fs.length} rempli${n > 1 ? 's' : ''}</span></div>`; }).join('')}</div>`
    + (amVal('dit') && !AM_BLOCS[1].fs.some(([k]) => amVal(k)) ? '<p class="hint" style="margin-top:8px">Le dit est noté : regarde maintenant ce qui manque autour.</p>' : '')
    + (AM_BLOCS[1].fs.some(([k]) => amVal(k)) && !amVal('question') ? '<p class="hint" style="margin-top:8px">Des hypothèses de non-dit sont posées : formule une question ouverte pour les vérifier, sans accuser.</p>' : '')
    + (amVal('question') ? '<p class="hint" style="margin-top:8px">Le non-dit reste une hypothèse tant que la question n’a pas été posée.</p>' : '');
}
function amText(){
  const L = ['ANGLES MORTS — ce qui est dit, ce qui n’est pas dit (Boussole ' + document.getElementById('versionTag').textContent + ')'];
  AM_BLOCS.forEach(b => { L.push('', '## ' + b.nom + (b.k === 'nondit' ? ' (hypothèses)' : ''));
    b.fs.forEach(([k, lab]) => L.push('- ' + lab + ' : ' + (amVal(k) || '—'))); });
  L.push('', 'Rappel : le non-dit est une hypothèse, à vérifier par une question ouverte, jamais par une accusation.');
  return L.join('\n');
}
async function amCopy(){ if(!amHasContent()){ showToast('Rien à copier'); return; } await uCopy(amText(), 'amOut'); }
async function amToAgent(){
  if(!amHasContent()){ showToast('Remplis d\'abord quelques champs'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  await openSkill('skill-angles-morts');
  const i = document.getElementById('skillInput');
  i.value = amText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Exercice ajouté — relis avant de lancer l’agent');
}
async function amSaveToCase(){
  if(!amHasContent()){ showToast('Rien à enregistrer'); return; }
  if(!activeCaseId){ showToast('Choisis d\'abord un sujet actif en haut de la page'); return; }
  const data = await getCaseData(activeCaseId) || {entries:[]};
  data.entries.push({kind:'note', text: amText(), date: new Date().toISOString()});
  await saveCaseData(activeCaseId, data); await touchCaseUpdatedAt(activeCaseId);
  showToast('Angles morts ajoutés à l\'historique du sujet');
}
function amExample(){
  if(amHasContent() && !confirm('Remplacer l\'exercice en cours par l\'exemple fictif ?')) return;
  amState = {r:{
    situation:'Réorganisation des plannings de nuit (exemple fictif)',
    dit:'« On manque de monde », dit par l’encadrement à chaque réunion ; « les nouveaux plannings sont injustes », dit par deux infirmières.',
    evites:'Quand on parle des arrêts maladie, la discussion repart sur les intérimaires.',
    absents:'Les aides-soignantes de nuit ne viennent jamais aux réunions (horaires).',
    chiffres:'Le nombre de demandes de mutation n’est jamais cité.',
    emotions:'De la fatigue visible, une colère contenue ; personne ne la nomme.',
    regles:'« Ici, on ne se plaint pas devant la direction. » (H)',
    surprend:'L’ancienne cadre est souvent évoquée, jamais nommée.',
    position:'Je viens de la qualité : je cherche d’abord des processus, peut-être pas assez les relations.',
    autres:'Les aides-soignantes de nuit ; l’équipe de jour qui reçoit les transmissions.',
    question:'« Qu’est-ce qui n’a pas encore été dit sur ces plannings, et qui pourrait le dire ? »',
    indice:'Qui prend la parole à la prochaine réunion d’équipe, dans 15 jours.'}};
  amSave(); amFill(); updateTabs(); showToast('Exemple fictif chargé');
}
function amClear(){
  const b = document.getElementById('amReset');
  if(!amClearTimer){ b.textContent = 'Confirmer : vider'; amClearTimer = setTimeout(() => { amClearTimer = null; b.textContent = 'Vider'; }, 4000); return; }
  clearTimeout(amClearTimer); amClearTimer = null; b.textContent = 'Vider';
  amState = AM_EMPTY(); amSave(); amFill(); document.getElementById('amOut').style.display = 'none'; updateTabs(); showToast('Exercice vidé');
}
function amFill(){ amRenderForm(); amSynth(); }
async function renderAngles(){
  await amLoad();
  const fig = document.getElementById('amFig'); if(fig && !fig.innerHTML) fig.innerHTML = amFigure();
  amFill();
}

