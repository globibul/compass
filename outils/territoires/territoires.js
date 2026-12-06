/* ============ ÉCOUTER ET COMPRENDRE : CARTE DES TERRITOIRES (ajouté par le site : outils/territoires/) ============ */
titles.territoires = ['Écouter et comprendre', 'La carte des territoires : auteurs, outils, exercices'];

const TR = [
  {id:'demande', nom:'La demande', ico:'⚓', fill:'#D2B06A', c:[215,372], r:[112,92], lab:[215,292],
   qui:"Le port d'arrivée : pas d'auteur unique.",
   idee:"Avant d'analyser, savoir qui demande quoi, pour qui, et de quelle nature est la demande (commanditaire, prescripteur, bénéficiaire). La demande formulée n'est pas toujours le problème vécu.",
   question:"« Qui demande quoi, à qui, et qu'est-ce qui changera pour chacun si la demande est satisfaite ? »",
   prudence:"Noter les mots exacts du client. La liste de rôles de l'écran Cadrage est une proposition de travail."},
  {id:'watzlawick', nom:'Watzlawick', ico:'🔄', fill:'#C08552', c:[468,338], r:[185,120], lab:[470,290],
   qui:"Paul Watzlawick, avec John Weakland et Richard Fisch (école de Palo Alto) : Changements. Paradoxes et psychothérapie (1974).",
   idee:"Le problème est souvent entretenu par la solution tentée : « plus de la même chose ». Le changement 1 ajuste à l'intérieur du système ; le changement 2 touche ses règles. Le recadrage change le sens donné aux mêmes faits.",
   question:"« Qu'est-ce qui a déjà été essayé, et qui entretient peut-être le problème ? »",
   prudence:"Une hypothèse sur la boucle, à vérifier par un petit essai, pas une vérité sur les personnes."},
  {id:'schutz', nom:'Schütz', ico:'🌍', fill:'#A3B18A', c:[468,122], r:[165,108], lab:[480,70],
   qui:"Alfred Schütz (1899-1959), phénoménologie sociale.",
   idee:"Chacun agit depuis son monde vécu et des catégories de sens commun (« typifications ») tenues pour allant de soi. Comprendre, c'est d'abord retrouver le sens que les acteurs donnent à ce qu'ils font.",
   question:"« Qu'est-ce qui va de soi pour chacun ici, et qui ne va pas de soi pour les autres ? »",
   prudence:"Décrire avant d'interpréter : partir des mots et des gestes observés."},
  {id:'crozier', nom:'Crozier', ico:'🏛️', fill:'#9C5B46', c:[722,215], r:[152,150], lab:[722,70],
   qui:"Michel Crozier et Erhard Friedberg : L'Acteur et le système (1977), analyse stratégique des organisations.",
   idee:"Les acteurs gardent une marge de liberté et des stratégies. Le pouvoir vient de la maîtrise des zones d'incertitude dont les autres dépendent. La rationalité de chacun est limitée.",
   question:"« Qui maîtrise quelle incertitude, et qu'est-ce que chacun a à gagner ou à perdre au changement ? »",
   prudence:"Parler de rôles et de jeux, pas de défauts de personnes."},
  {id:'bourdieu', nom:'Bourdieu', ico:'🎓', fill:'#6F8C8A', c:[908,222], r:[96,152], lab:[905,70],
   qui:"Pierre Bourdieu (1930-2002), sociologue : champ, capital, habitus. Ouvrage repère : La Distinction (1979).",
   idee:"Chaque univers social (un « champ ») a ses enjeux et ses règles ; chacun y occupe une position selon les capitaux qu'il détient : économique, culturel, social, symbolique. L'habitus, ensemble de dispositions acquises, fait paraître naturelles certaines manières de faire et de juger.",
   question:"« Quelles ressources comptent vraiment ici, qui les détient, et qu'est-ce qui paraît naturel sans l'être ? »",
   prudence:"Pas de lecture fataliste : décrire des positions et des dispositions, sans réduire les personnes à leur origine. Bourdieu et Crozier lisent le pouvoir différemment : l'espace commun entre eux est vraiment contesté."},
  {id:'inconnu', nom:'Inconnu', ico:'❔', fill:'#BDB8AE', c:[930,548], r:[92,84], lab:[930,612], unknown:true,
   qui:"Pas d'auteur : la zone que la carte ne couvre pas encore (terra incognita).",
   idee:"Toute carte est incomplète : « la carte n'est pas le territoire » (Alfred Korzybski). Cette zone garde la place de ce que l'on ne sait pas : angles morts, voix non entendues, approches absentes de Boussole.",
   question:"« Qu'est-ce que nous ne voyons pas, qui pourrait le voir, et que faudrait-il pour le découvrir ? »",
   prudence:"Ne pas combler le vide trop vite avec une théorie connue : noter d'abord ce qui surprend ou ne rentre dans aucun territoire. L'exercice « Angles morts » aide à le faire."},
  {id:'systemique', nom:'Systémique', ico:'🔁', fill:'#7F8F5B', c:[560,522], r:[185,98], lab:[560,462],
   qui:"Boucles de renforcement et d'équilibrage ; archétypes systémiques popularisés par Peter Senge, La Cinquième Discipline (1990).",
   idee:"Les causes et les effets reviennent sur leur point de départ. Un archétype est un assemblage de boucles qu'on retrouve dans des situations différentes. Les retards trompent : la solution rapide aggrave souvent à moyen terme.",
   question:"« Qu'est-ce qui revient, et que produit la solution habituelle quelques mois plus tard ? »",
   prudence:"Une carte de boucles est un modèle de discussion, pas une mesure."},
  {id:'jung', nom:'Jung', ico:'🎴', fill:'#8A6F86', c:[800,458], r:[125,112], lab:[800,392],
   qui:"Carl Gustav Jung (1875-1961), psychologie analytique.",
   idee:"Des archétypes (grandes figures récurrentes), la persona (le masque social que l'on prend dans un rôle) et l'ombre (ce qu'on ne montre pas, ou qu'on ne voit pas de soi).",
   question:"« Quelle figure est-ce que je joue ici, et quelle part d'ombre laisse-t-elle ? »",
   prudence:"Chacun choisit sa figure ; on n'en attribue jamais une à quelqu'un d'autre. Support de discussion, pas un diagnostic."},
  {id:'ishikawa', nom:'Ishikawa', ico:'🔍', fill:'#B07D4F', c:[225,135], r:[120,100], lab:[225,70],
   qui:"Kaoru Ishikawa (1915-1989), qualité industrielle : diagramme causes-effet « en arêtes de poisson ». Souvent utilisé avec les « 5 pourquoi ».",
   idee:"Ranger les causes possibles par familles avant de conclure, puis distinguer les causes vérifiées des causes supposées.",
   question:"« Quelles familles de causes possibles, et lesquelles sont vérifiées par des faits ? »",
   prudence:"Les causes s'entretiennent souvent en boucle : voir le territoire Systémique."},
  {id:'rosenberg', nom:'Rosenberg', ico:'🕊️', fill:'#C49A9A', c:[278,528], r:[135,86], lab:[278,482],
   qui:"Marshall B. Rosenberg (1934-2015), Communication NonViolente, sous l'influence notable de Carl Rogers.",
   idee:"Séparer ce qui est observé, ressenti, nécessaire et demandé : passer du reproche à une demande concrète et négociable.",
   question:"« Qu'est-ce que j'ai observé, et qu'est-ce que je demande concrètement ? »",
   prudence:"Les études sur son efficacité restent limitées (voir la partie fiabilité de l'écran CNV). Ne remplace pas une réponse à la violence ou au harcèlement."},
  {id:'constellations', nom:'Constellations', ico:'🌫️', fill:'#A7A39B', c:[60,556], r:[50,46], lab:[78,494], small:true,
   qui:"Une île dans la brume, à l'écart : zone ésotérique. Les constellations familiales, puis systémiques, sont associées au psychothérapeute allemand Bert Hellinger.",
   idee:"Représenter une situation dans l'espace (places, distances, regards) pour faire apparaître ce qui ne se dit pas. Dans Boussole, on le fait avec des jetons, sans représentants humains.",
   question:"« Qu'est-ce que je remarque en voyant les places, les distances et les regards ? »",
   prudence:"Méthode controversée : ses fondements ne sont pas validés scientifiquement. À utiliser seulement comme support de discussion, avec l'accord de la personne et le droit d'arrêter."}
];
/* Repères : k = clé d'écran (comme le menu), kind = exercice | ia | savoir, t = territoire, b = second territoire (frontière) */
const TR_ITEMS = [
  {k:'demande', ico:'🎯', lab:'Cadrage de la demande', kind:'exercice', t:'demande', x:186, y:334},
  {k:'formulation', ico:'📋', lab:'Formulation', kind:'exercice', t:'demande', x:232, y:400},
  {k:'sera', ico:'👂', lab:'Grille SERA', kind:'exercice', t:'demande', x:128, y:428},
  {k:'angles', ico:'👁️', lab:'Angles morts', kind:'exercice', t:'inconnu', x:930, y:548},
  {k:'diag', ico:'🧭', lab:'Diagnostic type 1 / 2', kind:'exercice', t:'watzlawick', x:404, y:322},
  {k:'reframe', ico:'🔄', lab:'Recadrage', kind:'exercice', t:'watzlawick', x:544, y:322},
  {k:'interroger', ico:'❓', lab:'Interroger le système', kind:'exercice', t:'watzlawick', x:474, y:390},
  {k:'skill-schutz-watzlawick', ico:'🌍', lab:'Schütz × Watzlawick', kind:'ia', t:'schutz', b:'watzlawick', x:470, y:226, up:true},
  {k:'skill-crozier-watzlawick', ico:'🏛️', lab:'Crozier × Watzlawick', kind:'ia', t:'crozier', b:'watzlawick', x:600, y:262, up:true},
  {k:'skill-stakeholders', ico:'🗺️', lab:'Cartes des acteurs', kind:'ia', t:'crozier', x:728, y:160},
  {k:'habitus', ico:'🧳', lab:'Habitus', kind:'exercice', t:'bourdieu', x:930, y:165},
  {k:'pouvoir', ico:'⚖️', lab:'Pouvoir et capitaux', kind:'exercice', t:'crozier', b:'bourdieu', x:842, y:262, up:true},
  {k:'hec', ico:'🎓', lab:'Territoire HEC', kind:'savoir', t:'bourdieu', x:925, y:318},
  {k:'constel', ico:'✳️', lab:'Jetons', kind:'exercice', t:'constellations', x:62, y:560},
  {k:'cartographie', ico:'✏️', lab:'Cartographier le client', kind:'exercice', t:'systemique', x:385, y:580},
  {k:'skill-boucles', ico:'🔁', lab:'Identification des boucles', kind:'ia', t:'systemique', x:450, y:500},
  {k:'cartes', ico:'🃏', lab:'Cartes + explication', kind:'savoir', t:'systemique', x:620, y:500},
  {k:'skill-diag-ai', ico:'🧠', lab:'Diagnostic systémique', kind:'ia', t:'systemique', x:500, y:556},
  {k:'toutes', ico:'🗃️', lab:'Toutes les cartes', kind:'savoir', t:'systemique', x:668, y:556},
  {k:'arch', ico:'🎴', lab:'Archétypes & personas', kind:'savoir', t:'jung', x:790, y:440},
  {k:'skill-ishikawa', ico:'🔍', lab:'Analyse causale', kind:'ia', t:'ishikawa', x:212, y:156},
  {k:'cnv', ico:'🕊️', lab:'Exercice CNV', kind:'exercice', t:'rosenberg', x:196, y:528},
  {k:'skill-cnv', ico:'💬', lab:'Agent CNV', kind:'ia', t:'rosenberg', x:318, y:540}
];
const TR_KIND = {exercice:'Exercice', ia:'Agent IA', savoir:'Cartes et connaissances'};
let trSel = 'demande';

/* Territoires en formes douces : pas de frontière tracée. Les zones qui se chevauchent sont des espaces communs, hachurés comme des territoires contestés. */
function trBlob(t){
  const [cx, cy] = t.c, [rx, ry] = t.r, ph = t.id.length * 0.7; let pts = [];
  for(let a = 0; a < 48; a++){
    const th = a / 48 * Math.PI * 2, w = 1 + 0.08*Math.sin(3*th + ph) + 0.05*Math.sin(5*th - ph*1.3);
    pts.push([cx + rx*w*Math.cos(th), cy + ry*w*Math.sin(th)]);
  }
  /* courbe lissée (Catmull-Rom vers Bézier) */
  let d = 'M' + pts[0].map(v => v.toFixed(1)).join(',');
  for(let i = 0; i < pts.length; i++){
    const p0 = pts[(i-1+pts.length)%pts.length], p1 = pts[i], p2 = pts[(i+1)%pts.length], p3 = pts[(i+2)%pts.length];
    const c1 = [p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6], c2 = [p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6];
    d += 'C' + [c1, c2, p2].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  }
  return d + 'Z';
}
function trContours(t, n){
  const [cx, cy] = t.c; let out = '';
  for(let k = 1; k <= n; k++){
    const f = k / n, rx = t.r[0]*f*1.05, ry = t.r[1]*f*1.05, ph = (t.id.length + k) * 0.9;
    let d = '';
    for(let a = 0; a <= 64; a++){
      const th = a / 64 * Math.PI * 2, w = 1 + 0.12*Math.sin(3*th + ph) + 0.07*Math.sin(5*th - ph);
      d += (a ? 'L' : 'M') + (cx + rx*w*Math.cos(th)).toFixed(1) + ',' + (cy + ry*w*Math.sin(th)).toFixed(1);
    }
    out += `<path d="${d}Z" class="tr-contour"/>`;
  }
  return out;
}
function trSvg(){
  const sea = 'M0,0 L118,0 C96,90 132,170 112,260 C94,340 130,420 112,500 C100,560 118,600 112,620 L0,620 Z';
  const masks = TR.map(t => `<mask id="trm-${t.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="620"><path d="${trBlob(t)}" fill="#fff" filter="url(#trSoft)"/></mask>`).join('');
  const terr = TR.map(t => `<path d="${trBlob(t)}" class="tr-land${t.id===trSel?' on':''}${t.small?' isle':''}${t.unknown?' unk':''}" style="--tc:${t.fill}" filter="url(#trSoftBig)"/>`).join('');
  const contours = TR.filter(t => !t.unknown).map(t => `<g mask="url(#trm-${t.id})">${trContours(t, 5)}</g>`).join('');
  const unk = TR.filter(t => t.unknown).map(t => `<g mask="url(#trm-${t.id})"><rect width="1000" height="620" fill="url(#trDots)"/></g>`
    + [[-62,-28],[66,-26],[-58,36],[62,36]].map(([dx,dy]) => `<text x="${t.c[0]+dx}" y="${t.c[1]+dy}" class="tr-unk-q" text-anchor="middle">?</text>`).join('')).join('');
  let shared = '';
  for(let i = 0; i < TR.length; i++) for(let j = i+1; j < TR.length; j++)
    shared += `<g mask="url(#trm-${TR[i].id})"><g mask="url(#trm-${TR[j].id})"><rect width="1000" height="620" fill="url(#trHatch)"/></g></g>`;
  const labels = TR.map(t => `<g class="tr-name${t.id===trSel?' on':''}${t.small?' sm':''}" role="button" tabindex="0" data-t="${t.id}" aria-label="Mini-fiche : ${escapeHtml(t.nom)}" onclick="trPick('${t.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();trPick('${t.id}')}">`
    + `<text x="${t.lab[0]}" y="${t.lab[1]}" text-anchor="middle">📖 ${escapeHtml(t.nom)}</text></g>`).join('');
  const items = TR_ITEMS.map(it => {
    const lab = escapeHtml(it.lab), below = !it.up;
    return `<g class="tr-item tr-k-${it.kind}${it.b?' tr-border':''}" role="button" tabindex="0" aria-label="${lab} (${TR_KIND[it.kind]})" onclick="trGo('${it.k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();trGo('${it.k}')}">`
      + `<title>${lab} — ${TR_KIND[it.kind]}</title>`
      + `<circle cx="${it.x}" cy="${it.y}" r="16" class="tr-dot"/>`
      + `<text x="${it.x}" y="${it.y+6}" text-anchor="middle" class="tr-ico">${it.ico}</text>`
      + `<text x="${it.x}" y="${below ? it.y+32 : it.y-24}" text-anchor="middle" class="tr-lab">${lab}</text></g>`;
  }).join('');
  const mist = [[40,520,46,16],[92,548,40,13],[50,592,44,14],[86,500,30,10]].map(m => `<ellipse cx="${m[0]}" cy="${m[1]}" rx="${m[2]}" ry="${m[3]}" class="tr-mist"/>`).join('');
  return `<svg viewBox="0 0 1000 620" class="tr-svg" role="group" aria-label="Carte des territoires d'Écouter et comprendre">
  <defs>${masks}
  <filter id="trSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="trSoftBig" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="trBlur4"><feGaussianBlur stdDeviation="5"/></filter>
  <pattern id="trHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" class="tr-hatch"/></pattern>
  <pattern id="trDots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.3" class="tr-dot-p"/></pattern>
  <pattern id="trWaves" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0,7 q7,-5 14,0 t14,0" class="tr-wave"/></pattern></defs>
  <g filter="url(#trBlur4)"><path d="${sea}" class="tr-sea"/></g><path d="${sea}" fill="url(#trWaves)"/>
  ${terr}${contours}${unk}${shared}
  <g filter="url(#trBlur4)">${mist}</g>
  <path d="M560,0 C540,90 500,150 520,200 S560,300 520,360 S440,420 470,470 S560,560 540,620" class="tr-river"/>
  <text x="56" y="60" class="tr-port" text-anchor="middle">⚓</text>
  <text x="56" y="88" class="tr-sealab" text-anchor="middle">on accoste</text>
  <text x="56" y="102" class="tr-sealab" text-anchor="middle">par la demande</text>
  <g class="tr-compass" transform="translate(56,170)"><circle r="22"/><path d="M0,-18 L5,0 L0,18 L-5,0 Z"/><path d="M0,-18 L5,0 L-5,0 Z" class="n"/><text y="-26" text-anchor="middle">N</text></g>
  ${labels}${items}</svg>`;
}
function trFiche(){
  const t = TR.find(x => x.id === trSel) || TR[0];
  const its = TR_ITEMS.filter(i => i.t === t.id || i.b === t.id);
  return `<h3 class="tr-fh"><span aria-hidden="true">${t.ico}</span> ${escapeHtml(t.nom)} — mini-fiche</h3>
    <dl class="tr-dl"><dt>Qui</dt><dd>${escapeHtml(t.qui)}</dd><dt>Idée clé</dt><dd>${escapeHtml(t.idee)}</dd>
    <dt>Question à se poser</dt><dd>${escapeHtml(t.question)}</dd><dt>Prudence</dt><dd>${escapeHtml(t.prudence)}</dd></dl>
    <p class="tr-fsub"><strong>Sur ce territoire :</strong>${its.length ? '' : ' pas encore d\'outil dans Boussole ; la mini-fiche sert de repère de lecture.'}</p>
    <div class="tr-links">${its.map(i => `<button class="tr-link tr-k-${i.kind}" onclick="trGo('${i.k}')"><span aria-hidden="true">${i.ico}</span> ${escapeHtml(i.lab)} <small>· ${TR_KIND[i.kind]}${i.b ? ' · frontière ' + escapeHtml((TR.find(x => x.id === (i.t === t.id ? i.b : i.t)) || {}).nom || '') : ''}</small></button>`).join('')}</div>`;
}
function trRender(){
  const m = document.getElementById('trMap'); if(!m) return;
  m.innerHTML = trSvg();
  document.getElementById('trFiche').innerHTML = trFiche();
  document.getElementById('trChips').innerHTML = TR.map(t => `<button class="tr-chip${t.id===trSel?' on':''}" aria-pressed="${t.id===trSel}" onclick="trPick('${t.id}')" style="--tc:${t.fill}"><span aria-hidden="true">${t.ico}</span> ${escapeHtml(t.nom)}</button>`).join('');
}
function trPick(id){ trSel = id; trRender(); }
function trGo(k){ tabClick(k); }
function openTerritoires(focus){ if(focus) trSel = focus; tabClick('territoires'); }
/* Le bloc « Comment lire cette carte ? » se replie ; le choix est gardé sur cet appareil. */
function trHowtoInit(){
  const d = document.getElementById('trHowto'); if(!d || d.dataset.init) return;
  d.dataset.init = '1';
  try{ if(localStorage.getItem('boussole:tr-howto') === 'ouvert') d.open = true; }catch(e){}
  d.addEventListener('toggle', () => { try{ localStorage.setItem('boussole:tr-howto', d.open ? 'ouvert' : 'ferme'); }catch(e){} });
}
function renderTerritoires(){ trHowtoInit(); trRender(); }
