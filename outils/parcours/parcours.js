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
  {k:'o-cartographie', ico:'🗺️', nom:'Cartographier le client', z:'boucles', x:150, y:150, r:-6, bientot:true,
   desc:"Tracer les territoires du client et ses boucles avec des formes à placer. Outil en préparation.",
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
async function renderParcours(){ pcHowtoInit(); await pcLoad(); pcRender(); }

