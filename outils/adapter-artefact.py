#!/usr/bin/env python3
"""Transforme l'artefact Boussole (index.html téléchargé depuis claude.ai) en page du site.

Usage : python3 outils/adapter-artefact.py ARTEFACT.html compass/index.html

Ajouts propres au site, réappliqués à chaque nouvelle version de l'artefact :
  1. IA via api/claude.php (clé Anthropic gardée sur le serveur, mot de passe facultatif) ;
  2. photo de la boussole : icônes d'onglet, logo, image du bandeau d'accueil ;
  3. ambiance carte de randonnée (courbes de niveau, quadrillage, barre d'échelle) ;
  4. navigation : bouton ←, bouton Retour du navigateur, une adresse par écran.
Le script s'arrête avec une erreur si un repère n'est plus trouvé dans l'artefact.
"""
import os, re, sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n:
        sys.exit(f"Repère introuvable ou ambigu ({c} fois, {n} attendu) : {a[:90]!r}")
    s = s.replace(a, b)

# 0. Enveloppe ajoutée par claude.ai à l'export (si présente)
m = re.match(r'<!doctype html><html><head><meta charset=utf8>.*?</head><body>\n', s, re.S)
if m and '<!DOCTYPE html>' in s[m.end():m.end() + 40]:
    s = s[m.end():]
    s = re.sub(r'\n</body></html>\s*$', '\n', s.rstrip('\n') + '\n')

art_version = re.search(r'id="versionTag">([^<]*)<', s).group(1)

# 1. IA via le serveur du site -------------------------------------------------
rep("  if(p === 'key') return aiSettings.apiKey ? 'key' : null;",
    "  if(p === 'key') return (aiSettings.apiKey || SITE_PROXY) ? 'key' : null;")
rep("  return aiSettings.apiKey ? 'key' : null;\n}",
    "  return (aiSettings.apiKey || SITE_PROXY) ? 'key' : null;\n}")
rep("  return provider === 'key' ? ('API Anthropic (clé personnelle) — ' + aiSettings.model) : 'lien Claude';",
    "  if(provider === 'key' && !aiSettings.apiKey) return 'API Anthropic (clé du site) — ' + aiSettings.model;\n"
    "  return provider === 'key' ? ('API Anthropic (clé personnelle) — ' + aiSettings.model) : 'lien Claude';")
rep("let aiSettings = {provider:'auto', apiKey:'', model:'claude-sonnet-5-5'};",
"""let aiSettings = {provider:'auto', apiKey:'', model:'claude-sonnet-5-5'};
/* Site hébergé (hors claude.ai) : sans clé personnelle, les appels passent par api/claude.php,
   qui ajoute la clé Anthropic gardée sur le serveur. La clé n'est jamais envoyée au navigateur. */
const SITE_PROXY = !(window.claude && typeof window.claude.use === 'function') && /^https?:$/.test(location.protocol) ? 'api/claude.php' : null;
function sitePassword(){ try{ return localStorage.getItem('boussole:sitePassword') || ''; }catch(e){ return ''; } }""")
rep("""  let resp;
  try{
    resp = await fetch('https://api.anthropic.com/v1/messages', {
      method:'POST',
      headers:{
        'content-type':'application/json',
        'x-api-key': aiSettings.apiKey,
        'anthropic-version':'2023-06-01',
        'anthropic-dangerous-direct-browser-access':'true'
      },
      body: JSON.stringify({model: aiSettings.model, max_tokens: opts.maxTokens || 2000, messages:[{role:'user', content}]})
    });
  }catch(e){
    throw {code:'network'};
  }""", """  let resp;
  const body = JSON.stringify({model: aiSettings.model, max_tokens: opts.maxTokens || 2000, messages:[{role:'user', content}]});
  const viaSite = !aiSettings.apiKey && SITE_PROXY;
  try{
    if(viaSite){
      resp = await fetch(SITE_PROXY, {method:'POST', headers:{'content-type':'application/json', 'x-boussole-password': sitePassword()}, body});
      if(resp.status === 401){
        const pw = window.prompt('Mot de passe d\\'accès à l\\'IA de ce site :');
        if(pw){
          try{ localStorage.setItem('boussole:sitePassword', pw); }catch(e){}
          resp = await fetch(SITE_PROXY, {method:'POST', headers:{'content-type':'application/json', 'x-boussole-password': pw}, body});
        }
      }
    } else {
      resp = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{
          'content-type':'application/json',
          'x-api-key': aiSettings.apiKey,
          'anthropic-version':'2023-06-01',
          'anthropic-dangerous-direct-browser-access':'true'
        },
        body
      });
    }
  }catch(e){
    throw {code:'network'};
  }""")

# 2. Photo de la boussole --------------------------------------------------------
rep('<title>Boussole</title>', '<title>Boussole</title>\n'
    '<link rel="icon" type="image/png" sizes="32x32" href="images/icone-32.png">\n'
    '<link rel="icon" type="image/png" sizes="192x192" href="images/icone-192.png">\n'
    '<link rel="apple-touch-icon" href="images/icone-180.png">\n'
    '<meta name="theme-color" content="#24282C">')
rep('<span class="logo-badge">◈</span>',
    '<span class="logo-badge"><img src="images/icone-192.png" alt="" width="38" height="38"></span>')
a = s.index('<svg class="hero-compass"'); b = s.index('</svg>', a) + len('</svg>')
s = s[:a] + ('<img class="hero-compass hero-photo" src="images/boussole-photo.jpg" width="530" height="628" '
             'alt="Boussole de randonnée transparente, aiguille rouge, cordon jaune">') + s[b:]

# 3 + 4. Styles du site (logo, photo, carte de randonnée, bouton retour) ---------
rep('</style>\n<style id="themes">', '''/* ===== Ajouts du site (outils/adapter-artefact.py) ===== */
.logo-badge{overflow:hidden; padding:0; background:#fff!important}
.logo-badge img{width:100%; height:100%; display:block; border-radius:50%}
.hero-photo{width:280px!important; height:auto!important; background:#fff; border-radius:18px; padding:10px; box-shadow:0 0 0 4px #F2C200}
.back-btn{flex-shrink:0; height:30px; min-width:30px; padding:0 10px; border-radius:15px; border:1.5px solid var(--ink); background:var(--panel); color:var(--ink); font-size:1rem; font-weight:700; line-height:1; cursor:pointer}
.back-btn:hover{background:var(--ink); color:var(--paper)}
.back-btn:focus-visible{outline:3px solid var(--focus); outline-offset:2px}
.back-btn[hidden]{display:none}
.rail-sub{display:none; font-size:.74rem; font-style:italic; font-weight:600; opacity:.85; padding:8px 18px 2px; color:var(--muted)}
.rail.open .rail-sub{display:block}
@media (min-width:1000px){ .rail-sub{display:block} }
/* Ambiance carte de randonnée (style Compas) */
html[data-palette="compas"] body{background-image:url(images/topo-clair.svg); background-size:800px; background-attachment:fixed}
html[data-palette="compas"][data-mode="dark"] body{background-image:url(images/topo-sombre.svg)}
html[data-palette="compas"] .navbar{background:color-mix(in srgb, var(--paper) 92%, transparent); backdrop-filter:blur(3px)}
html[data-palette="compas"] .topbar{box-shadow:inset 0 6px 0 #C71F26}
html[data-palette="compas"][data-style] .hero{background:var(--deep) url(images/topo-sombre.svg) 0 0/640px}
@media (min-width:1000px){
html[data-palette="compas"][data-style] h2.section-title::after{width:96px; height:6px; border:1px solid var(--ink); box-sizing:content-box;
  background:repeating-linear-gradient(90deg, var(--ink) 0 24px, var(--panel) 24px 48px)}
}
@media print{ html[data-palette="compas"] body{background-image:none} }
/* Bleu des couvertures IGN TOP RANDO 25 (#009DE0, relevé sur les visuels de boutique.ign.fr) :
   menu de gauche et bandeau du haut. Texte foncé, comme sur les couvertures (le blanc serait peu lisible). */
html[data-palette="compas"]{--ign-bleu:#009DE0; --ign-encre:#0B1F33}
html[data-palette="compas"][data-style][data-style] .topbar{background:var(--ign-bleu)}
html[data-palette="compas"][data-style][data-style] .topbar :is(h1,.sub,.version-tag,.credit-tag){color:var(--ign-encre); opacity:1}
@media (min-width:1000px){
html[data-palette="compas"][data-style][data-style] .rail{background:var(--ign-bleu)}
html[data-palette="compas"][data-style][data-style] .rail-item{color:var(--ign-encre)}
html[data-palette="compas"][data-style][data-style] .rail-item .ri-num{color:var(--ign-encre)}
html[data-palette="compas"][data-style][data-style] .rail-item:hover{background:rgba(255,255,255,.18)}
html[data-palette="compas"][data-style][data-style] .rail-item.active{background:rgba(255,255,255,.32); border-left-color:var(--ign-encre); color:var(--ign-encre)}
html[data-palette="compas"][data-style][data-style] .rail-head{color:var(--ign-encre); font-weight:800}
html[data-palette="compas"][data-style][data-style] .rail-sep{background:rgba(11,31,51,.25)}
html[data-palette="compas"][data-style][data-style] .rail-sub{color:var(--ign-encre)}
}
</style>
<style id="themes">''')

# 3 bis. Menu de gauche : « Écouter et comprendre » puis « Activer » ----------------------
# Une chaîne commençant par « / » est un sous-titre ; les autres sont des écrans de l'artefact
# (ou du site, voir SITE_ITEMS).
PHASES = [
  (None,                    ['home']),
  ('Écouter et comprendre', ['/La demande', 'demande', 'formulation',
                             '/Diagnostics', 'skill-ishikawa', 'diag', 'skill-diag-ai',
                             'skill-schutz-watzlawick', 'skill-crozier-watzlawick',
                             '/Acteurs', 'skill-stakeholders', 'constel',
                             '/Boucles et figures', 'toutes', 'cartes', 'skill-boucles', 'arch',
                             '/Relire', 'interroger', 'reframe']),
  ('Activer',               ['ateliers', 'kpi', 'skill-boucles-actions', 'skill-paradox-design', 'u', 'cases']),
  (None,                    ['settings', 'help']),
]
# Écrans propres au site (absents de l'artefact)
SITE_ITEMS = {'kpi': "{key:'kpi', icon:'📈', num:'', label:'Atelier indicateurs'}"}
import re as _re
m = _re.search(r"const RAIL_ITEMS = \[\n(.*?)\n\];\n", s, _re.S)
if not m: sys.exit("RAIL_ITEMS introuvable dans l'artefact")
items = {}
for line in m.group(1).split('\n'):
    k = _re.match(r"\s*\{key:'([^']+)'", line)
    if k: items[k.group(1)] = line.strip().rstrip(',')
items.update(SITE_ITEMS)
# Les sous-titres situent déjà ces écrans : libellés courts, sans les numéros 1, 2, 3 de série
RELABEL = {'skill-stakeholders': 'Cartes des acteurs', 'constel': 'Constellations',
           'cartes': 'Cartes + explication', 'skill-boucles': 'Identification des boucles',
           'skill-boucles-actions': 'Actions à tester'}
for k, lab in RELABEL.items():
    if k in items:
        items[k] = _re.sub(r"num:'[^']*', label:'[^']*'", "num:'', label:'%s'" % lab, items[k])
placed = [k for _, ks in PHASES for k in ks if not k.startswith('/')]
missing = [k for k in placed if k not in items]
if missing: sys.exit("Menu : écrans absents de l'artefact : " + ', '.join(missing))
extra = [k for k in items if k not in placed]
out = []
for i, (head, ks) in enumerate(PHASES):
    if i: out.append("{sep:true}")
    if head: out.append("{head:'%s'}" % head)
    if head == 'Activer' and extra:   # écrans nouveaux de l'artefact, pas encore rangés
        ks = ks + extra
    out += ["{sub:'%s'}" % k[1:] if k.startswith('/') else items[k] for k in ks]
s = s[:m.start(1)] + ',\n'.join('  ' + o for o in out) + s[m.end(1):]
if extra: print("Attention : écrans non rangés, mis dans Activer :", ', '.join(extra))
rep("t.head ? `<div class=\"rail-head\">${t.head}</div>` :",
    "t.head ? `<div class=\"rail-head\">${t.head}</div>` : t.sub ? `<div class=\"rail-sub\">${t.sub}</div>` :")

# 3 ter. Boutons de l'accueil : les trois phases Écouter, Comprendre, Activer --------
rep('''          <button class="hero-btn" onclick="goTo('demande')">Cadrer une demande</button>
          <button class="hero-btn alt" onclick="goTo('cartes')">Boucles systémiques</button>
          <button class="hero-btn alt" onclick="goTo('crozier-q')">Jeux d'acteurs</button>''',
'''          <button class="hero-btn" onclick="tabClick('demande')" title="Écouter : cadrer la demande">1 · Écouter</button>
          <button class="hero-btn alt" onclick="tabClick('skill-boucles')" title="Comprendre : identifier les boucles du système">2 · Comprendre</button>
          <button class="hero-btn alt" onclick="tabClick('ateliers')" title="Activer : choisir et animer une série d'ateliers">3 · Activer</button>''')

# 3 quater. Atelier indicateurs (KPI) : écran propre au site, relié aux boucles et aux acteurs ----
_kdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atelier-kpi')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_kdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_kdir, 'kpi.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='ateliers') renderAteliers();\n",
    "  if(name==='ateliers') renderAteliers();\n  if(name==='kpi') renderKpi();\n")
rep("  if(key==='ateliers') return wsHasContent();\n",
    "  if(key==='ateliers') return wsHasContent();\n  if(key==='kpi') return kpiHasContent();\n")
_m = _re.search(r"( \{id:'a5',[^\n]*?)(,?)\n\];\nlet wsState", s)
if not _m: sys.exit("WS_LIST (atelier a5) introuvable dans l'artefact")
s = s[:_m.end(1)] + ',\n' + (" {id:'a6', name:'A6 · Nos indicateurs', q:'Que nous font faire nos indicateurs ? Qui les fait bouger, qui en subit les effets ?', "
     "mod:'Carte des indicateurs reliée aux acteurs et aux boucles (écran Atelier indicateurs)', out:'Indicateurs relus comme messages sur le système ; un indicateur à observer autrement', "
     "intent:'Relier chaque indicateur aux acteurs (contributeurs, impactés) et aux boucles systémiques, pour faire des indicateurs un espace de compréhension du système.'},\n") + s[_m.end(2):]

# 4. Navigation -------------------------------------------------------------------
rep('    <label for="activeCaseSelect">Sujet actif</label>',
    '    <button class="back-btn" id="backBtn" onclick="navBack()" title="Revenir à l\'écran précédent" '
    'aria-label="Revenir à l\'écran précédent" hidden>←</button>\n    <label for="activeCaseSelect">Sujet actif</label>')
rep("  const k = tabKeyFor(name);\n  window.scrollTo(0, (k && scrollPos[k]) || 0);\n}\n",
    "  const k = tabKeyFor(name);\n  window.scrollTo(0, (k && scrollPos[k]) || 0);\n  navRecord(name);\n}\n")
rep("\n/* ============ CADRAGE DE LA DEMANDE ============ */", r'''
/* ============ NAVIGATION : bouton retour et historique du navigateur (ajout du site) ============ */
/* Chaque écran ouvert est ajouté à l'historique : le bouton ← de la barre, le bouton
   Retour du navigateur, le geste retour du téléphone et Alt+← ramènent à l'écran précédent. */
let navRestoring = false, navDepth = 0;
function navKey(name){ return (name === 'skill-run' && activeSkill) ? activeSkill.id : name; }
function navRecord(name){
  const key = navKey(name);
  if(navRestoring){ navRestoring = false; }
  else {
    const cur = history.state && history.state.boussole;
    if(cur !== key){
      try{
        if(cur === undefined || cur === null) history.replaceState({boussole:key, depth:0}, '', '#' + key);
        else history.pushState({boussole:key, depth:(history.state.depth || 0) + 1}, '', '#' + key);
      }catch(e){}
    }
  }
  navDepth = (history.state && history.state.depth) || 0;
  const b = document.getElementById('backBtn');
  if(b) b.hidden = navDepth === 0;
}
function navOpen(key){
  // Écrans qui dépendent d'un état non conservé : on revient à la liste des sujets.
  if(key === 'case-detail' || key === 'new-case') key = 'cases';
  if(key.indexOf('skill-') === 0){
    if(!skills.some(x => x.id === key)) key = 'home';
    else { openSkill(key); return; }
  }
  if(!document.getElementById('screen-' + key) && key !== 'diag' && key !== 'crozier-q') key = 'home';
  goTo(key);
}
function navBack(){
  if(navDepth > 0) history.back(); else goTo('home');
}
window.addEventListener('popstate', e => {
  const key = e.state && e.state.boussole;
  if(!key) return;
  if(typeof skillRunning !== 'undefined' && skillRunning){
    // Un agent travaille : on reste, pour ne pas perdre sa réponse.
    showToast('Un agent est en cours d’analyse — attends la fin avant de revenir en arrière');
    try{ history.pushState({boussole:navKey(currentScreen), depth:navDepth}, '', '#' + navKey(currentScreen)); }catch(_){}
    return;
  }
  navRestoring = true;
  navOpen(key);
});

/* ============ CADRAGE DE LA DEMANDE ============ */''')
rep("\ngoTo('home');\n</script>",
    "\n(function(){ const h = decodeURIComponent(location.hash.slice(1)); if(h && h !== 'home'){ "
    "try{ history.replaceState({boussole:'home', depth:0}, '', '#home'); }catch(e){} navOpen(h); } else goTo('home'); })();\n</script>")

# 5. Mention de la version en ligne dans « Nouveautés » ---------------------------
rep('<h2 class="section-title">Nouveautés de cette version (' + art_version + ')</h2>',
    '<h2 class="section-title">Nouveautés de cette version (' + art_version + ')</h2>\n'
    '    <div class="card"><p><strong>Version en ligne (site) :</strong> sur le site, les agents IA passent par le serveur, '
    'qui garde la clé Anthropic (mot de passe demandé si le site est protégé). La photo de la boussole sert d\'icône, '
    'de logo et d\'image d\'accueil ; le fond reprend l\'ambiance d\'une carte de randonnée (courbes de niveau, quadrillage, '
    'barre d\'échelle, menu et bandeau du haut en bleu des couvertures de cartes IGN TOP RANDO 25). Le menu de gauche est rangé '
    'en deux temps : « Écouter et comprendre » (avec des sous-titres) puis « Activer ». Le bouton ← en haut, le bouton Retour du navigateur et le geste retour du téléphone ramènent à '
    'l\'écran précédent ; chaque écran a sa propre adresse (par exemple <code>#formulation</code>).</p></div>')

open(dst, 'w', encoding='utf-8').write(s)
print('Version de l\'artefact :', art_version)
