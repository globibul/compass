/* ============ ACTIVER : LE PARCOURS ET L'ÉTABLI (ajouté par le site : outils/parcours/) ============ */
titles.parcours = ['Le parcours et l’établi', 'Modalités d’intervention et outils de mise en mouvement'];
const PC_ETAPES = [
  {id:'arriver', nom:'Arriver et cadrer', col:'#D2B06A', t:.08},
  {id:'ecouter', nom:'Écouter et comprendre', col:'#A3B18A', t:.29},
  {id:'mouvement', nom:'Mettre en mouvement', col:'#C08552', t:.585},
  {id:'suivre', nom:'Suivre et clore', col:'#8A6F86', t:.87}
];
/* Modalités d'intervention, posées le long du parcours (t : position de 0 à 1 sur le chemin). */
const PC_MODAL = [
  {k:'m-demande', ico:'🎯', nom:'Entretien de demande', e:'arriver', t:0.04, go:'demande',
   desc:"Premier échange avec le demandeur : comprendre ce qui est demandé, par qui, pour qui, et ce qui a déjà été essayé.",
   avant:["Savoir qui demande, et qui paie si c'est différent", "Relire ce qui a déjà été transmis", "Préparer trois questions ouvertes"],
   pendant:["Faire décrire la situation par des faits", "Demander ce qui a déjà été essayé", "Demander à quoi on verra que ça va mieux", "Ne rien promettre sur le résultat"],
   apres:["Reformuler la demande par écrit et la faire valider", "Noter les hypothèses à part des faits", "Repérer qui n'était pas là"]},
  {k:'m-contrat', ico:'🤝', nom:'Contrat d’intervention', e:'arriver', t:0.12,
   desc:"Le cadre écrit : objectifs, périmètre, rôles du commanditaire, des personnes concernées et de l'intervenant (contrat à trois).",
   avant:["Identifier le commanditaire et les personnes concernées", "Clarifier ce qui n'est pas dans le périmètre", "Prévoir la confidentialité des propos"],
   pendant:["Fixer les objectifs et les signes de réussite observables", "Fixer le calendrier et les points d'étape", "Dire comment on s'arrête si le cadre n'est plus tenu"],
   apres:["Envoyer le contrat écrit", "Partager le cadre avec les personnes concernées", "Ranger le contrat dans le sujet actif"]},
  {k:'m-individuel', ico:'👂', nom:'Entretien individuel', e:'ecouter', t:0.21, go:'sera',
   desc:"Recueillir un point de vue, à plusieurs niveaux (direction, encadrement, terrain). La grille SERA peut orienter l'écoute.",
   avant:["Choisir des personnes à plusieurs niveaux", "Annoncer la confidentialité et le droit de ne pas répondre", "Préparer la grille de questions"],
   pendant:["Noter les mots exacts à part des interprétations", "Demander ce qui se passe plutôt que pourquoi", "Relever ce qui n'est pas dit"],
   apres:["Remercier et dire ce qui sera fait des propos", "Croiser avec les autres entretiens avant de conclure", "Anonymiser les notes"]},
  {k:'m-observation', ico:'👀', nom:'Observation sur le terrain', e:'ecouter', t:0.29,
   desc:"Voir le travail réel : une réunion, une relève, un moment de tension. Ce que l'on fait dit parfois autre chose que ce que l'on raconte.",
   avant:["Obtenir l'accord des personnes observées", "Choisir le moment et la durée", "Préparer une grille simple (qui parle, qui décide, qui attend)"],
   pendant:["Rester discret, ne pas intervenir", "Noter des faits datés", "Repérer les boucles qui se répètent"],
   apres:["Restituer d'abord aux personnes observées", "Comparer avec ce qui est dit en entretien", "Garder les hypothèses comme hypothèses"]},
  {k:'m-collectif', ico:'👥', nom:'Entretien collectif', e:'ecouter', t:0.37,
   desc:"Un groupe de 5 à 8 personnes d'un même métier ou d'un même service : faire émerger les points communs et les désaccords.",
   avant:["Composer un groupe sans lien hiérarchique direct", "Poser les règles : confidentialité, parole de chacun", "Préparer un support visible par tous"],
   pendant:["Faire parler chacun au moins une fois", "Noter les accords et les désaccords", "Ne pas trancher à la place du groupe"],
   apres:["Envoyer une synthèse validée par le groupe", "Dire ce qui sera remonté et à qui", "Repérer les absents"]},
  {k:'m-atelier', ico:'🧩', nom:'Atelier collectif', e:'mouvement', t:0.46, go:'ateliers',
   desc:"Un temps de travail en groupe pour produire quelque chose ensemble : une carte, des pistes, une décision à tester.",
   avant:["Définir ce que l'atelier doit produire", "Choisir les participants et la salle", "Préparer le déroulé minute par minute", "Prévoir le matériel (post-it, paperboard)"],
   pendant:["Rappeler l'objectif et les règles", "Alterner travail seul, en petits groupes et ensemble", "Garder le temps", "Faire une trace visible des résultats"],
   apres:["Envoyer le compte rendu sous 48 h", "Nommer qui fait quoi et quand", "Prévoir le prochain point"]},
  {k:'m-seminaire', ico:'🏕️', nom:'Séminaire', e:'mouvement', t:0.54,
   desc:"Une ou deux journées hors du cadre habituel, pour une équipe de direction ou un collectif : prendre de la distance et décider.",
   avant:["Cadrer l'objectif avec le commanditaire", "Choisir un lieu hors du travail", "Préparer un déroulé avec des temps informels", "Interroger quelques participants avant"],
   pendant:["Ouvrir par les attentes de chacun", "Varier les formats (plénière, sous-groupes, marche)", "Noter les décisions et les désaccords"],
   apres:["Envoyer les décisions et les responsables", "Prévoir un retour à un mois", "Mesurer ce qui a changé dans le quotidien"]},
  {k:'m-coaching', ico:'🧭', nom:'Coaching d’équipe', e:'mouvement', t:0.62,
   desc:"Accompagner une équipe sur plusieurs séances pour qu'elle change sa façon de travailler ensemble.",
   avant:["Faire valider l'objectif par toute l'équipe", "Fixer le nombre de séances et le rythme", "Clarifier la place du responsable"],
   pendant:["Travailler sur des situations réelles", "Faire observer les boucles de l'équipe", "Proposer une petite action à tester entre deux séances"],
   apres:["Faire le point sur l'action testée", "Noter ce qui change dans les relations", "Préparer la fin de l'accompagnement dès le début"]},
  {k:'m-prescription', ico:'🧪', nom:'Prescription de tâche', e:'mouvement', t:0.71, go:'skill-boucles-actions',
   desc:"Proposer une petite action concrète à essayer, souvent différente de ce qui a déjà été tenté (Palo Alto : sortir du « plus de la même chose »).",
   avant:["Repérer la tentative de solution qui entretient le problème", "Choisir une action petite et réalisable", "Vérifier qu'elle ne met personne en danger"],
   pendant:["Présenter l'action comme une expérience", "Fixer quand et comment on observe le résultat", "Accepter qu'elle soit refusée"],
   apres:["Demander ce qui s'est passé, sans juger", "Noter les effets inattendus", "Ajuster ou arrêter"]},
  {k:'m-supervision', ico:'🪞', nom:'Supervision et point d’étape', e:'suivre', t:0.79,
   desc:"Prendre du recul sur l'intervention, seul avec un pair ou avec le commanditaire : où en est-on, que voit-on mal ?",
   avant:["Relire le contrat et les objectifs", "Lister ce qui a changé et ce qui résiste", "Noter son propre angle mort"],
   pendant:["Distinguer les faits et les impressions", "Regarder sa propre place dans le système", "Décider de continuer, d'ajuster ou d'arrêter"],
   apres:["Mettre à jour le plan d'intervention", "Informer le commanditaire si le cadre change"]},
  {k:'m-indicateurs', ico:'📈', nom:'Suivi des indicateurs', e:'suivre', t:0.87, go:'kpi',
   desc:"Suivre quelques signes concrets de changement, choisis avec les personnes concernées.",
   avant:["Choisir peu d'indicateurs, observables", "Fixer la valeur de départ", "Décider qui les relève et quand"],
   pendant:["Relever sans sanctionner", "Regarder les effets sur les boucles"],
   apres:["Partager les résultats avec les personnes concernées", "Abandonner un indicateur qui ne sert plus"]},
  {k:'m-cloture', ico:'🌅', nom:'Bilan et clôture', e:'suivre', t:0.95,
   desc:"Finir proprement : ce qui a changé, ce qui reste, et comment l'équipe continue sans l'intervenant.",
   avant:["Relire les objectifs du contrat", "Recueillir l'avis des personnes concernées"],
   pendant:["Faire le bilan avec les faits", "Nommer ce qui reste à faire", "Remercier"],
   apres:["Envoyer le bilan écrit", "Archiver le sujet", "Prévoir un point à distance (3 à 6 mois)"]}
];
/* Outils de mise en mouvement, posés sur l'établi (x, y : position ; r : légère rotation). */
const PC_OUTILS = [
  {k:'o-cartographie', ico:'✏️', nom:'Cartographier le client', z:'boucles', x:150, y:150, r:-6, go:'cartographie',
   desc:"Tracer les territoires du client et ses boucles avec des formes à placer : zones, éléments reliés par des flèches + ou −, boucles R et B repérées automatiquement.",
   avant:["Choisir la situation à cartographier", "Lister les acteurs et les éléments qui bougent"],
   pendant:["Placer les territoires", "Relier les éléments par des flèches + ou −", "Nommer chaque boucle (R ou B)"],
   apres:["Montrer la carte aux personnes concernées", "Garder la carte dans le sujet actif"]},
  {k:'o-actions', ico:'🧪', nom:'Actions à tester', z:'boucles', x:300, y:120, r:4, go:'skill-boucles-actions',
   desc:"Partir des boucles identifiées pour proposer des actions à essayer, petites et réversibles.",
   avant:["Avoir identifié au moins une boucle", "Savoir qui pourra agir"],
   pendant:["Choisir une action par boucle", "Fixer comment on verra l'effet"],
   apres:["Observer l'effet sur la boucle", "Garder, ajuster ou abandonner"]},
  {k:'o-casser', ico:'🔂', nom:'Faire moins de la même chose', z:'boucles', x:140, y:270, r:3,
   desc:"Quand une solution entretient le problème, on cherche à arrêter ou inverser cette solution plutôt qu'à en ajouter une autre (Watzlawick, Changements).",
   avant:["Nommer la tentative de solution répétée", "Vérifier qu'elle entretient bien le problème"],
   pendant:["Chercher une action à 180 degrés", "Proposer de l'essayer une seule fois"],
   apres:["Observer ce qui change dans la boucle", "Noter les réactions"]},
  {k:'o-recadrage', ico:'🔄', nom:'Recadrage', z:'boucles', x:260, y:250, r:-3, go:'reframe',
   desc:"Changer le cadre de lecture d'une situation pour en changer le sens, sans changer les faits.",
   avant:["Comprendre le cadre actuel (les mots de la personne)", "Préparer deux ou trois autres lectures possibles"],
   pendant:["Proposer, ne pas imposer", "Utiliser le langage de la personne"],
   apres:["Observer si le comportement change", "Ne pas insister si le recadrage ne prend pas"]},
  {k:'o-paradoxe', ico:'🎭', nom:'Intervention paradoxale', z:'boucles', x:390, y:200, r:5, go:'skill-paradox-design',
   desc:"Prescrire le symptôme ou freiner le changement pour débloquer une situation figée. À manier avec prudence.",
   avant:["Vérifier que les approches directes ont échoué", "Vérifier que personne n'est mis en danger", "Avoir une relation de confiance"],
   pendant:["Présenter la consigne de façon cohérente et sérieuse", "Rester disponible"],
   apres:["Expliquer la démarche si c'est utile", "Observer l'effet et arrêter si c'est mal vécu"]},
  {k:'o-u', ico:'∪', nom:'Parcours en U', z:'boucles', x:420, y:300, r:-4, go:'u',
   desc:"Ralentir collectivement : observer, prendre du recul, puis prototyper (Théorie U, Otto Scharmer).",
   avant:["Prévoir le temps nécessaire", "Préparer le journaling"],
   pendant:["Suspendre le jugement", "Laisser le temps du silence"],
   apres:["Choisir un prototype à tester", "Planifier le retour"]},
  {k:'o-constel', ico:'✳️', nom:'Constellations', z:'relations', x:610, y:130, r:-4, go:'constel',
   desc:"Placer des jetons (ou des personnes) dans l'espace pour voir les distances, les alliances et les places de chacun.",
   avant:["Choisir la question de départ", "Préparer le plateau ou l'espace", "Annoncer que chacun peut s'arrêter"],
   pendant:["Laisser placer sans commenter", "Demander ce que chacun ressent à sa place", "Essayer un déplacement"],
   apres:["Photographier le plateau", "Noter ce qui a changé entre le début et la fin"]},
  {k:'o-role', ico:'🎬', nom:'Jeu de rôle et changement de place', z:'relations', x:790, y:110, r:5,
   desc:"Rejouer une situation, ou prendre la place d'un autre, pour vivre le point de vue de l'autre.",
   avant:["Choisir une scène courte et concrète", "Poser les règles : bienveillance, droit de dire stop"],
   pendant:["Jouer quelques minutes seulement", "Faire échanger les rôles", "Sortir du rôle explicitement à la fin"],
   apres:["Demander ce que chacun a découvert", "Revenir aux faits réels"]},
  {k:'o-ligne', ico:'📏', nom:'Ligne de positionnement', z:'relations', x:880, y:230, r:-5,
   desc:"Les participants se placent physiquement sur une ligne (d'accord / pas d'accord, proche / loin) : les écarts deviennent visibles.",
   avant:["Préparer une affirmation claire", "Marquer les deux bouts de la ligne"],
   pendant:["Laisser chacun se placer sans pression", "Demander à quelques personnes d'expliquer leur place", "Proposer de bouger après l'échange"],
   apres:["Noter la photo de départ et d'arrivée", "Ne pas classer les personnes"]},
  {k:'o-cnv', ico:'🕊️', nom:'CNV : du reproche à la demande', z:'relations', x:700, y:270, r:3, go:'cnv',
   desc:"Passer d'un reproche à une observation, un sentiment, un besoin et une demande (Marshall Rosenberg).",
   avant:["Choisir une situation réelle", "Rappeler les quatre étapes"],
   pendant:["Séparer l'observation du jugement", "Chercher le besoin derrière le reproche", "Formuler une demande concrète"],
   apres:["Essayer la demande dans la vraie situation", "Revenir sur ce qui s'est passé"]},
  {k:'o-sociogramme', ico:'🕸️', nom:'Carte des relations', z:'relations', x:560, y:300, r:-2, go:'skill-stakeholders',
   desc:"Dessiner qui travaille avec qui, qui évite qui, qui fait le lien : les relations qui tiennent ou bloquent le système.",
   avant:["Lister les personnes ou les groupes", "Choisir le type de lien à tracer"],
   pendant:["Tracer les liens forts, faibles et conflictuels", "Repérer les personnes isolées et les passeurs"],
   apres:["Garder la carte confidentielle", "Chercher une action sur un lien"]}
];
/* Noms courts sur le dessin (le nom complet reste dans la fiche et la liste). */
const PC_COURT = {'m-contrat':'Contrat', 'm-observation':'Observation', 'm-supervision':'Supervision', 'm-indicateurs':'Indicateurs', 'm-prescription':'Prescription'};
let pcSel = null, pcChecks = {}, pcChecksKey = null;

function pcCaseKey(){ return 'parcours:checks:' + (activeCaseId || 'aucun'); }
async function pcLoad(){ const k = pcCaseKey(); if(pcChecksKey === k) return; const v = await storeGet(k); pcChecks = (v && typeof v === 'object') ? v : {}; pcChecksKey = k; }
function pcSave(){ storeSet(pcChecksKey, pcChecks); }
function pcFind(k){ return PC_MODAL.find(m => m.k === k) || PC_OUTILS.find(o => o.k === k); }
function pcCount(it){ const n = it.avant.length + it.pendant.length + it.apres.length; const c = pcChecks[it.k] || {}; return [Object.values(c).filter(Boolean).length, n]; }

function pcPathSvg(){
  const d = 'M70,205 C150,150 220,255 330,200 S520,145 630,200 S830,255 975,185';
  const glades = PC_ETAPES.map(e => `<ellipse data-e="${e.id}" rx="130" ry="62" class="pc-glade" style="--ec:${e.col}"/>`).join('');
  return `<svg viewBox="0 0 1000 300" class="pc-svg" role="group" aria-label="Le parcours d'une intervention et ses modalités">
    <defs><filter id="pcBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="pcBlurS"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g filter="url(#pcBlur)" id="pcGlades">${glades}</g>
    <path d="${d}" class="pc-road" filter="url(#pcBlurS)"/><path d="${d}" class="pc-road-mid" id="pcRoad"/>
    <g id="pcStages"></g><g id="pcStones"></g></svg>`;
}
/* Les pierres sont placées sur le chemin une fois le SVG dans la page (longueur du tracé). */
function pcPlaceStones(){
  const road = document.getElementById('pcRoad'); if(!road) return;
  const L = road.getTotalLength(), at = t => road.getPointAtLength(L * t);
  document.querySelectorAll('#pcGlades ellipse').forEach(el => { const e = PC_ETAPES.find(x => x.id === el.dataset.e), p = at(e.t); el.setAttribute('cx', p.x); el.setAttribute('cy', p.y); });
  document.getElementById('pcStages').innerHTML = PC_ETAPES.map((e, i) => { const p = at(e.t), up = i % 2 === 0;
    return `<text x="${Math.min(Math.max(p.x, 110), 890)}" y="${up ? 30 : 60}" text-anchor="middle" class="pc-stage" style="--ec:${e.col}">${i + 1} · ${escapeHtml(e.nom)}</text>`; }).join('');
  document.getElementById('pcStones').innerHTML = PC_MODAL.map((m, i) => { const p = at(m.t), up = i % 2 === 1, [c, n] = pcCount(m), e = PC_ETAPES.find(x => x.id === m.e);
    return `<g class="pc-item${m.k === pcSel ? ' on' : ''}" role="button" tabindex="0" aria-label="${escapeHtml(m.nom)} : fiche et check-list" onclick="pcPick('${m.k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pcPick('${m.k}')}">`
      + `<title>${escapeHtml(m.nom)}</title><ellipse cx="${p.x}" cy="${p.y}" rx="20" ry="17" class="pc-stone" style="--ec:${e.col}"/>`
      + `<text x="${p.x}" y="${p.y + 6}" text-anchor="middle" class="pc-ico">${m.ico}</text>`
      + `<text x="${p.x}" y="${up ? p.y - 26 : p.y + 34}" text-anchor="middle" class="pc-lab">${escapeHtml(PC_COURT[m.k] || m.nom)}${c ? ` · ${c}/${n}` : ''}</text></g>`; }).join('');
}
function pcBenchSvg(){
  const grain = [60, 105, 150, 195, 240, 285, 325].map((y, i) => `<path d="M60,${y} C260,${y + (i % 2 ? 10 : -8)} 420,${y + (i % 2 ? -6 : 9)} 620,${y} S880,${y + (i % 2 ? 8 : -10)} 960,${y}" class="pc-grain"/>`).join('')
    + `<ellipse cx="330" cy="172" rx="16" ry="7" class="pc-knot"/><ellipse cx="760" cy="320" rx="12" ry="5" class="pc-knot"/>`;
  const tools = PC_OUTILS.map(o => { const [c, n] = pcCount(o);
    return `<g class="pc-item pc-tool${o.k === pcSel ? ' on' : ''}${o.bientot ? ' soon' : ''}" role="button" tabindex="0" aria-label="${escapeHtml(o.nom)} : fiche et check-list" onclick="pcPick('${o.k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pcPick('${o.k}')}">`
      + `<title>${escapeHtml(o.nom)}</title><g transform="rotate(${o.r} ${o.x} ${o.y})"><rect x="${o.x - 26}" y="${o.y - 22}" width="52" height="44" rx="18" class="pc-obj"/>`
      + `<text x="${o.x}" y="${o.y + 8}" text-anchor="middle" class="pc-ico pc-ico-b">${o.ico}</text></g>`
      + `<text x="${o.x}" y="${o.y + 40}" text-anchor="middle" class="pc-lab">${escapeHtml(o.nom)}${o.bientot ? ' (bientôt)' : ''}${c ? ` · ${c}/${n}` : ''}</text></g>`; }).join('');
  return `<svg viewBox="0 0 1000 400" class="pc-svg" role="group" aria-label="L'établi : outils de mise en mouvement, boucles à gauche, relations à droite">
    <defs><filter id="pcShadow" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="8"/></filter></defs>
    <rect x="70" y="360" width="60" height="34" rx="16" class="pc-leg"/><rect x="870" y="360" width="60" height="34" rx="16" class="pc-leg"/>
    <rect x="34" y="40" width="932" height="332" rx="42" class="pc-shadow" filter="url(#pcShadow)"/>
    <rect x="30" y="30" width="940" height="330" rx="42" class="pc-wood"/>${grain}
    <path d="M500,52 C486,140 514,230 500,338" class="pc-split"/>
    <text x="260" y="66" text-anchor="middle" class="pc-zone">🔁 Les boucles</text>
    <text x="740" y="66" text-anchor="middle" class="pc-zone">🤝 Les relations</text>
    ${tools}</svg>`;
}
function pcFiche(){
  const it = pcFind(pcSel);
  if(!it) return '<p class="hint">Touchez une pierre du parcours ou un outil de l’établi pour ouvrir sa fiche et sa check-list.</p>';
  const c = pcChecks[it.k] || {}, [nc, n] = pcCount(it);
  const where = it.e ? 'Parcours · ' + PC_ETAPES.find(e => e.id === it.e).nom : 'Établi · ' + (it.z === 'boucles' ? 'les boucles' : 'les relations');
  const col = (t, pre, list) => `<div class="pc-col"><h4>${t}</h4>${list.map((x, i) => { const id = pre + i, on = !!c[id];
    return `<label class="pc-check${on ? ' on' : ''}"><input type="checkbox"${on ? ' checked' : ''} onchange="pcTick('${it.k}','${id}',this.checked)"> <span>${escapeHtml(x)}</span></label>`; }).join('')}</div>`;
  return `<h3 class="tr-fh"><span aria-hidden="true">${it.ico}</span> ${escapeHtml(it.nom)} <small class="pc-where">${escapeHtml(where)}</small></h3>
    <p>${escapeHtml(it.desc)}</p>
    <p class="pc-prog"><strong>Check-list</strong> · ${nc} / ${n} · ${activeCaseId ? 'cochée pour le sujet actif' : 'aucun sujet actif : cochée sur cet appareil'}</p>
    <div class="pc-cols">${col('Avant', 'av', it.avant)}${col('Pendant', 'pe', it.pendant)}${col('Après', 'ap', it.apres)}</div>
    <div class="row-btns">${it.go ? `<button class="tr-link" style="--kc:var(--brand)" onclick="tabClick('${it.go}')">Ouvrir l'outil dans Boussole →</button>` : ''}
      <button class="btn ghost small" onclick="pcCopy()">📋 Copier la check-list</button>
      ${nc ? `<button class="btn ghost small" onclick="pcReset()">Décocher tout</button>` : ''}</div>
    <textarea id="pcOut" class="md-box" rows="6" readonly style="display:none;margin-top:10px"></textarea>`;
}
function pcTick(k, id, on){ pcChecks[k] = Object.assign({}, pcChecks[k]); if(on) pcChecks[k][id] = true; else delete pcChecks[k][id]; pcSave(); pcRender(); }
function pcReset(){ delete pcChecks[pcSel]; pcSave(); pcRender(); }
async function pcCopy(){
  const it = pcFind(pcSel); if(!it) return; const c = pcChecks[it.k] || {};
  const part = (t, pre, l) => [t].concat(l.map((x, i) => (c[pre + i] ? '[x] ' : '[ ] ') + x));
  await uCopy([it.nom + ' — check-list (Boussole)', ''].concat(part('Avant', 'av', it.avant), [''], part('Pendant', 'pe', it.pendant), [''], part('Après', 'ap', it.apres)).join('\n'), 'pcOut');
}
function pcPick(k){ pcSel = k; pcRender(); const f = document.getElementById('pcFiche'); if(f && innerWidth < 900) f.scrollIntoView({behavior:'smooth', block:'start'}); }
function pcRender(){
  const p = document.getElementById('pcPath'); if(!p) return;
  if(!p.innerHTML) p.innerHTML = pcPathSvg();
  pcPlaceStones();
  document.getElementById('pcBench').innerHTML = pcBenchSvg();
  document.getElementById('pcFiche').innerHTML = pcFiche();
  const btn = it => { const [c, n] = pcCount(it); return `<button class="tr-chip${it.k === pcSel ? ' on' : ''}" aria-pressed="${it.k === pcSel}" onclick="pcPick('${it.k}')"><span aria-hidden="true">${it.ico}</span> ${escapeHtml(it.nom)}${c ? ` · ${c}/${n}` : ''}</button>`; };
  document.getElementById('pcPathList').innerHTML = PC_ETAPES.map((e, i) => `<p class="pc-lh" style="--ec:${e.col}">${i + 1} · ${escapeHtml(e.nom)}</p><div class="tr-chips">${PC_MODAL.filter(m => m.e === e.id).map(btn).join('')}</div>`).join('');
  document.getElementById('pcBenchList').innerHTML = [['boucles', '🔁 Les boucles'], ['relations', '🤝 Les relations']].map(([z, t]) => `<p class="pc-lh">${t}</p><div class="tr-chips">${PC_OUTILS.filter(o => o.z === z).map(btn).join('')}</div>`).join('');
}
function pcHowtoInit(){
  const d = document.getElementById('pcHowto'); if(!d || d.dataset.init) return;
  d.dataset.init = '1';
  try{ if(localStorage.getItem('boussole:pc-howto') === 'ouvert') d.open = true; }catch(e){}
  d.addEventListener('toggle', () => { try{ localStorage.setItem('boussole:pc-howto', d.open ? 'ouvert' : 'ferme'); }catch(e){} });
}
async function renderParcours(){ pcHowtoInit(); await pcLoad(); pcRender(); pcArtsRender(); }

/* ===== Les artefacts du coach : ce qui est utilisé par les coachs pendant la mission (dessin, description, liens vers les outils) ===== */
const PC_ARTS = [
  {k:'boucles', nom:'La carte des boucles', sous:'Dessiner ce qui se renforce et ce qui se freine',
   desc:"Un dessin des variables de la situation reliées par des flèches + ou −. Les boucles R (renforcement) emballent la situation, les boucles B (équilibrage) la stabilisent. Dessinée avec le client, elle montre où l'on tourne en rond.",
   liens:[['cartographie','Cartographier le client'],['skill-boucles','Identification des boucles'],['toutes','Toutes les cartes'],['arch','Archétypes']],
   svg:`<circle cx="70" cy="68" r="34" class="pa-loop"/><circle cx="142" cy="68" r="28" class="pa-loop pa-loop2"/>
    <path d="M70 34 l7 -4 l-1 8z" class="pa-fill"/><path d="M142 96 l-7 4 l1 -8z" class="pa-fill"/>
    <text x="70" y="76" class="pa-big" text-anchor="middle">R</text><text x="142" y="76" class="pa-big" text-anchor="middle">B</text>
    <text x="38" y="30" class="pa-s">+</text><text x="102" y="110" class="pa-s">+</text><text x="168" y="36" class="pa-s">−</text>`},
  {k:'demande', nom:'La demande', sous:'Comme un cadeau : on ouvre l’emballage',
   desc:"La demande arrive emballée : un problème présenté, une solution déjà imaginée, parfois un symptôme. On la reçoit comme un cadeau, on l'ouvre avec soin pour trouver le besoin, qui demande et pour qui, puis on la reformule et on la fait valider.",
   liens:[['demande','Cadrage de la demande'],['formulation','Formulation'],['sera','Grille SERA']],
   svg:`<rect x="62" y="56" width="80" height="58" rx="10" class="pa-box"/><rect x="54" y="42" width="96" height="20" rx="8" class="pa-lid"/>
    <rect x="96" y="42" width="12" height="72" rx="3" class="pa-ribbon"/>
    <path d="M102 42 C84 18 64 30 80 40 Z M102 42 C120 18 140 30 124 40 Z" class="pa-ribbon"/>
    <path d="M150 74 l20 -8" class="pa-thin"/><rect x="164" y="56" width="30" height="18" rx="5" class="pa-tag"/><text x="179" y="69" class="pa-xs pa-dk" text-anchor="middle">?</text>`},
  {k:'pouvoir', nom:'La carte du pouvoir', sous:'Zones d’incertitude, enjeux et marges de liberté',
   desc:"Les acteurs comme des territoires : ce que chacun cherche à obtenir ou garder (enjeux), les zones d'incertitude qu'il maîtrise et dont d'autres dépendent (pouvoir, au sens de Crozier), et les marges de liberté où il peut jouer autrement.",
   liens:[['pouvoir','Pouvoir et capitaux'],['skill-stakeholders','Cartes des acteurs'],['skill-crozier-watzlawick','Crozier × Watzlawick']],
   svg:`<ellipse cx="62" cy="62" rx="44" ry="34" class="pa-zone" style="--c:#C08552"/><ellipse cx="140" cy="56" rx="40" ry="30" class="pa-zone" style="--c:#6F8C8A"/>
    <ellipse cx="104" cy="98" rx="38" ry="22" class="pa-zone" style="--c:#A3B18A"/>
    <ellipse cx="102" cy="68" rx="20" ry="14" class="pa-unc"/><text x="102" y="72" class="pa-xs pa-dk" text-anchor="middle">?</text>
    <path d="M52 36 v-18 l14 5 l-14 5" class="pa-flag"/><path d="M150 30 v-18 l14 5 l-14 5" class="pa-flag"/>
    <path d="M150 104 C168 100 176 112 192 106" class="pa-free"/><path d="M186 101 l7 5 l-8 3" class="pa-free"/>`},
  {k:'ombre', nom:'Le dit et le pas dit', sous:'Ombre et lumière : une carte en quatre espaces',
   desc:"Quatre espaces, de la lumière à l'ombre : ce qui est dit et vu de tous ; ce qui est su mais tu ; ce que d'autres voient et que l'on ne voit pas (angle mort) ; ce que personne ne dit ni ne voit encore. Inspiré de la fenêtre de Johari (Luft et Ingham, 1955).",
   liens:[['angles','Angles morts (dit / non-dit)'],['arch','Archétypes (part d’ombre)']],
   svg:`<rect x="40" y="14" width="62" height="48" rx="12" class="pa-q" style="--o:.12"/><rect x="106" y="14" width="62" height="48" rx="12" class="pa-q" style="--o:.35"/>
    <rect x="40" y="66" width="62" height="48" rx="12" class="pa-q" style="--o:.35"/><rect x="106" y="66" width="62" height="48" rx="12" class="pa-q" style="--o:.7"/>
    <circle cx="30" cy="12" r="9" class="pa-sun"/>
    <text x="71" y="42" class="pa-xs" text-anchor="middle">dit et vu</text><text x="137" y="42" class="pa-xs" text-anchor="middle">su mais tu</text>
    <text x="71" y="94" class="pa-xs" text-anchor="middle">angle mort</text><text x="137" y="94" class="pa-xs pa-light" text-anchor="middle">ombre</text>`},
  {k:'habitudes', nom:'Les habitudes', sous:'Les voir : à la loupe, ou en vidéo',
   desc:"Ce qui se répète sans être questionné : gestes, rituels, manières de parler. Pour les voir, il faut regarder de près (observation, verbatim) ou se revoir (une vidéo de réunion, avec l'accord de chacun), puis comparer ce qu'on fait et ce qu'on croit faire.",
   liens:[['habitus','Habitus'],['parcours','Observation sur le terrain']],
   svg:`<g class="pa-steps"><ellipse cx="34" cy="96" rx="7" ry="11"/><ellipse cx="52" cy="84" rx="7" ry="11"/><ellipse cx="70" cy="96" rx="7" ry="11"/><ellipse cx="88" cy="84" rx="7" ry="11"/><ellipse cx="106" cy="96" rx="7" ry="11"/></g>
    <circle cx="96" cy="58" r="26" class="pa-lens"/><path d="M114 76 L134 98" class="pa-handle"/>
    <rect x="146" y="30" width="38" height="28" rx="8" class="pa-cam"/><path d="M184 38 l14 -8 v28 l-14 -8z" class="pa-cam"/><circle cx="165" cy="44" r="7" class="pa-lensc"/>`},
  {k:'kpi-client', nom:'Le KPI du client', sous:'Ce qui change pour le client',
   desc:"Un indicateur choisi avec le client, observable dans son quotidien : il dit si la situation va mieux pour lui (délais, absences, conflits ouverts, temps gagné). Peu d'indicateurs, une valeur de départ, et qui les relève.",
   liens:[['kpi','Atelier indicateurs']],
   svg:`<path d="M30 112 H186" class="pa-thin"/><path d="M30 112 V20" class="pa-thin"/>
    <path d="M34 100 C60 96 70 84 92 80 S130 50 150 44 S176 30 184 26" class="pa-curve"/>
    <circle cx="34" cy="100" r="5" class="pa-fill"/><circle cx="184" cy="26" r="6" class="pa-dot2"/>
    <text x="110" y="108" class="pa-xs" text-anchor="middle">client</text>`},
  {k:'kpi-mission', nom:'Le KPI de la mission', sous:'Où en est l’intervention elle-même',
   desc:"Un indicateur pour la mission, distinct de celui du client : avancement des étapes du contrat, engagements tenus, participation, autonomie croissante de l'équipe. Il aide à décider de continuer, d'ajuster ou d'arrêter.",
   liens:[['kpi','Atelier indicateurs'],['parcours','Suivi et supervision']],
   svg:`<path d="M24 96 C60 70 90 110 124 84 S170 60 190 66" class="pa-road"/>
    <g class="pa-flag2"><path d="M40 86 v-26 l14 6 l-14 6"/><path d="M96 92 v-26 l14 6 l-14 6"/><path d="M150 72 v-26 l14 6 l-14 6"/></g>
    <circle cx="40" cy="88" r="5" class="pa-done"/><circle cx="96" cy="94" r="5" class="pa-done"/><circle cx="150" cy="74" r="5" class="pa-todo"/>
    <text x="110" y="120" class="pa-xs" text-anchor="middle">mission</text>`}
];
function pcArtGo(k){ if(k === 'parcours'){ pcPick('m-supervision'); document.getElementById('pcFiche').scrollIntoView({behavior:'smooth', block:'start'}); return; } tabClick(k); }
function pcArtsRender(){
  const el = document.getElementById('pcArts'); if(!el || el.innerHTML) return;
  el.innerHTML = PC_ARTS.map(a => `<article class="pa-card" id="pa-${a.k}">
    <svg viewBox="0 0 210 124" class="pa-svg" role="img" aria-label="Dessin : ${escapeHtml(a.nom)}">${a.svg}</svg>
    <h4>${escapeHtml(a.nom)}</h4><p class="pa-sous">${escapeHtml(a.sous)}</p><p>${escapeHtml(a.desc)}</p>
    <div class="tr-links">${a.liens.map(([k, l]) => `<button class="tr-link" style="--kc:#B08C62" onclick="pcArtGo('${k}')">${escapeHtml(l)} →</button>`).join('')}</div></article>`).join('');
}
