/* ============ GRILLE SERA : ÉCOUTER EN 4 DIMENSIONS (ajouté par le site : outils/sera/) ============ */
titles.sera = ['Grille SERA', 'Sens, Énergie, Relations, Apprentissages : écouter en 4 dimensions'];
const SERA_DIMS = [
  {k:'S', nom:'Sens', ico:'images/sera-sens.png', col:'#1B365D', sous:'Où allons-nous et pourquoi ? Valeurs, finalités, représentations partagées.',
   qs:[['q1',"Qu'est-ce qui donne du sens à votre travail au quotidien ?"],
       ['q2',"Si votre organisation (service, hôpital…) allait bien dans trois ans, à quoi le reconnaîtriez-vous ?", 'Recadrage'],
       ['q3',"Quelles règles ou habitudes vous semblent utiles, et lesquelles semblent là sans raison claire ?"]]},
  {k:'E', nom:'Énergie', ico:'images/sera-energie.png', col:'#2A9D8F', sous:"Qu'est-ce qui mobilise ou épuise ? Engagement, fuites d'énergie, excès de contrôle.",
   qs:[['q4',"Qu'est-ce qui vous donne envie de vous investir, et qu'est-ce qui vous en retire ?"],
       ['q5',"Quelles démarches ou quels contrôles vous prennent du temps sans vous aider à faire votre travail ?", 'Ultrasolution']]},
  {k:'R', nom:'Relations', ico:'images/sera-relations.png', col:'#2A9D8F', sous:'Comment travaillons-nous ensemble ? Coopération, appartenance, territoires, tensions.',
   qs:[['q6',"Avec quels services votre travail est-il le plus lié ? Où cela se passe-t-il bien, et où cela coince-t-il ?"],
       ['q7',"Quand un désaccord survient, comment se règle-t-il chez vous ?"],
       ['q8',"Qui vous aide le plus au quotidien, et qui vous semble le plus difficile à joindre ?"]]},
  {k:'A', nom:'Apprentissages', ico:'images/sera-apprentissages.png', col:'#1B365D', sous:"Comment apprenons-nous de l'expérience ? Retours d'expérience, intelligence collective.",
   qs:[['q9',"Qu'avez-vous déjà essayé pour résoudre cette difficulté, et qu'en avez-vous retenu ?", 'Tentative de solution'],
       ['q10',"Quand quelque chose ne marche pas, qu'est-ce qui permet d'en tirer une leçon à l'échelle de l'équipe ?"]]}
];
const SERA_LECT = {ressource:'Ressource', tension:'Tension', explorer:'À explorer'};
const SERA_EMPTY = () => ({qui:'', niveau:'', date:'', r:{}, lect:{}});
let seraState = SERA_EMPTY(), seraLoaded = false, seraTimer = null, seraClearTimer = null;

async function seraLoad(){ if(seraLoaded) return; const v = await storeGet('sera:state'); if(v && typeof v === 'object') seraState = Object.assign(SERA_EMPTY(), v); seraLoaded = true; }
function seraSave(){ clearTimeout(seraTimer); seraTimer = setTimeout(() => storeSet('sera:state', seraState), 300); }
function seraHasContent(){
  return !!(seraState.qui || seraState.niveau || Object.values(seraState.r).some(x => x && ((x.fait || '').trim() || (x.interp || '').trim())) || Object.keys(seraState.lect).length);
}
function seraSet(k, v){ seraState[k] = v; seraSave(); seraSynth(); updateTabs(); }
function seraAns(q, f, v){ seraState.r[q] = Object.assign({fait:'', interp:''}, seraState.r[q]); seraState.r[q][f] = v; seraSave(); seraSynth(); updateTabs(); }
function seraLect(k, v){ if(seraState.lect[k] === v) delete seraState.lect[k]; else seraState.lect[k] = v; seraSave(); seraRenderForm(); seraSynth(); updateTabs(); }

/* L'image qui porte SERA : quatre dimensions reliées entre elles, toujours présentes ensemble. */
function seraFigure(){
  const P = [[150,105],[450,105],[150,295],[450,295]];
  const links = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].map(([a,b]) => {
    const [x1,y1] = P[a], [x2,y2] = P[b], d = Math.hypot(x2-x1, y2-y1), ux = (x2-x1)/d, uy = (y2-y1)/d;
    return `<line x1="${(x1+ux*58).toFixed(1)}" y1="${(y1+uy*58).toFixed(1)}" x2="${(x2-ux*58).toFixed(1)}" y2="${(y2-uy*58).toFixed(1)}" class="sera-link" marker-start="url(#seraArr)" marker-end="url(#seraArr)"/>`;
  }).join('');
  const nodes = SERA_DIMS.map((d,i) => { const [x,y] = P[i];
    return `<g class="sera-node" role="button" tabindex="0" aria-label="${escapeHtml(d.nom)} : aller aux questions" onclick="seraGoDim('${d.k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();seraGoDim('${d.k}')}">`
      + `<circle cx="${x}" cy="${y}" r="50" fill="${d.col}"/><image href="${d.ico}" x="${x-26}" y="${y-26}" width="52" height="52"/>`
      + `<text x="${x}" y="${i < 2 ? y-62 : y+76}" text-anchor="middle" class="sera-nom"><tspan class="sera-l">${escapeHtml(d.nom[0])}</tspan>${escapeHtml(d.nom.slice(1))}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 600 400" class="sera-svg" role="img" aria-labelledby="seraFigT"><title id="seraFigT">Grille SERA : Sens, Énergie, Relations, Apprentissages, quatre dimensions reliées entre elles</title>
    <defs><marker id="seraArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sera-arrow"/></marker></defs>
    ${links}<circle cx="300" cy="195" r="40" class="sera-core"/><text x="300" y="204" text-anchor="middle" class="sera-core-t">SERA</text>${nodes}</svg>`;
}
function seraGoDim(k){ const el = document.getElementById('sera-dim-' + k); if(el){ el.open = true; el.scrollIntoView({behavior:'smooth', block:'start'}); } }

function seraRenderForm(){
  const f = document.getElementById('seraForm'); if(!f) return;
  f.innerHTML = SERA_DIMS.map(d => `<details class="card sera-dim" id="sera-dim-${d.k}" open style="border-left:6px solid ${d.col}">
    <summary><span class="sera-badge" style="background:${d.col}"><img src="${d.ico}" alt=""></span> <strong>${escapeHtml(d.nom)}</strong> <span class="sera-sub">${escapeHtml(d.sous)}</span></summary>
    ${d.qs.map(([q, txt, tag]) => { const a = seraState.r[q] || {};
      return `<div class="sera-q"><p class="sera-qt"><b>${q.toUpperCase()}</b> ${escapeHtml(txt)}${tag ? ` <span class="sera-tag" title="Lecture Palo Alto">${escapeHtml(tag)}</span>` : ''}</p>
        <div class="sera-2col"><div><label class="field-label" for="sera_${q}_f">Ce qui est dit ou observé (faits, mots exacts)</label><textarea id="sera_${q}_f" rows="2" oninput="seraAns('${q}','fait',this.value)">${escapeHtml(a.fait || '')}</textarea></div>
        <div><label class="field-label" for="sera_${q}_i">Mon interprétation (hypothèse)</label><textarea id="sera_${q}_i" rows="2" oninput="seraAns('${q}','interp',this.value)">${escapeHtml(a.interp || '')}</textarea></div></div></div>`; }).join('')}
    <p class="field-label" style="margin-top:8px">Dans cet entretien, ${escapeHtml(d.nom)} apparaît plutôt comme…</p>
    <div class="chips" role="group" aria-label="Lecture de la dimension ${escapeHtml(d.nom)}">${Object.entries(SERA_LECT).map(([v, l]) => `<button class="chip${seraState.lect[d.k] === v ? ' on' : ''}" aria-pressed="${seraState.lect[d.k] === v}" onclick="seraLect('${d.k}','${v}')">${l}</button>`).join('')}</div>
  </details>`).join('');
}
function seraSynth(){
  const el = document.getElementById('seraSynth'); if(!el) return;
  el.innerHTML = `<div class="sera-synth">${SERA_DIMS.map(d => {
    const n = d.qs.filter(([q]) => { const a = seraState.r[q]; return a && ((a.fait || '').trim() || (a.interp || '').trim()); }).length;
    const l = seraState.lect[d.k];
    return `<div class="sera-cell" style="border-top:5px solid ${d.col}"><strong>${escapeHtml(d.nom)}</strong><span>${n} / ${d.qs.length} questions</span><span class="sera-lect ${l || ''}">${l ? SERA_LECT[l] : 'lecture non choisie'}</span></div>`;
  }).join('')}</div>
  <p class="hint" style="margin-top:8px">Les dimensions s'influencent : regarder par exemple si une tension de Relations explique une fuite d'Énergie, ou si un manque de Sens freine les Apprentissages. Ce sont des hypothèses à croiser avec d'autres entretiens.</p>`;
}
function seraText(){
  const L = ['GRILLE SERA — entretien (Boussole ' + document.getElementById('versionTag').textContent + ')',
    'Personne : ' + (seraState.qui || '—') + ' · Niveau : ' + (seraState.niveau || '—') + ' · Date : ' + (seraState.date || '—')];
  SERA_DIMS.forEach(d => {
    L.push('', '## ' + d.nom + ' — lecture : ' + (seraState.lect[d.k] ? SERA_LECT[seraState.lect[d.k]] : 'non choisie'));
    d.qs.forEach(([q, txt]) => { const a = seraState.r[q] || {};
      L.push(q.toUpperCase() + ' ' + txt, '  Fait / mots : ' + ((a.fait || '').trim() || '—'), '  Hypothèse : ' + ((a.interp || '').trim() || '—')); });
  });
  L.push('', 'Rappel : un entretien = un point de vue ; interprétations à traiter comme des hypothèses.');
  return L.join('\n');
}
async function seraCopy(){ if(!seraHasContent()){ showToast('Rien à copier'); return; } await uCopy(seraText(), 'seraOut'); }
async function seraToAgent(){
  if(!seraHasContent()){ showToast('Remplis d\'abord quelques questions'); return; }
  if(skillRunning){ showToast('Un agent est en cours d’analyse — attends la fin'); return; }
  await openSkill('skill-sera');
  const i = document.getElementById('skillInput');
  i.value = seraText(); i.scrollIntoView({block:'center'}); updateTabs(); showToast('Entretien ajouté — relis avant de lancer l’agent');
}
async function seraSaveToCase(){
  if(!seraHasContent()){ showToast('Rien à enregistrer'); return; }
  if(!activeCaseId){ showToast('Choisis d\'abord un sujet actif en haut de la page'); return; }
  const data = await getCaseData(activeCaseId) || {entries:[]};
  data.entries.push({kind:'note', text: seraText(), date: new Date().toISOString()});
  await saveCaseData(activeCaseId, data); await touchCaseUpdatedAt(activeCaseId);
  showToast('Entretien SERA ajouté à l\'historique du sujet');
}
function seraExample(){
  if(seraHasContent() && !confirm('Remplacer l\'entretien en cours par l\'exemple fictif ?')) return;
  seraState = {qui:'Infirmière de jour (exemple fictif)', niveau:'Terrain', date:'', lect:{S:'ressource', E:'tension', R:'tension', A:'explorer'}, r:{
    q1:{fait:'« Le moment où un patient sort en allant mieux. »', interp:'Le sens tient au soin direct.'},
    q4:{fait:'« Je m\'investis quand on me laisse organiser mon tour. »', interp:'L\'autonomie donne de l\'énergie.'},
    q5:{fait:'« La double saisie des transmissions : 40 minutes par jour. »', interp:'Contrôle vécu comme sans utilité (H).'},
    q6:{fait:'« Avec les urgences, ça coince le soir. »', interp:'Territoire disputé sur les lits (H).'},
    q9:{fait:'« On a fait des réunions de plus ; ça n\'a rien changé. »', interp:'Plus de la même chose ?'}}};
  seraSave(); seraFill(); updateTabs(); showToast('Exemple fictif chargé');
}
function seraClear(){
  const b = document.getElementById('seraReset');
  if(!seraClearTimer){ b.textContent = 'Confirmer : vider la grille'; seraClearTimer = setTimeout(() => { seraClearTimer = null; b.textContent = 'Nouvel entretien (vider)'; }, 4000); return; }
  clearTimeout(seraClearTimer); seraClearTimer = null; b.textContent = 'Nouvel entretien (vider)';
  seraState = SERA_EMPTY(); seraSave(); seraFill(); document.getElementById('seraOut').style.display = 'none'; updateTabs(); showToast('Grille vidée');
}
function seraFill(){
  document.getElementById('sera_qui').value = seraState.qui || '';
  document.getElementById('sera_niveau').value = seraState.niveau || '';
  document.getElementById('sera_date').value = seraState.date || '';
  seraRenderForm(); seraSynth();
}
async function renderSera(){
  await seraLoad();
  const fig = document.getElementById('seraFig'); if(fig && !fig.innerHTML) fig.innerHTML = seraFigure();
  seraFill();
}
