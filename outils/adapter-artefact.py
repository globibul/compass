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
/* CNV */
.cnv-loops{display:grid; grid-template-columns:1fr; gap:14px}
@media (min-width:1300px){ .cnv-loops{grid-template-columns:1fr 1fr} }
.cnv-h3{font-size:1.05rem; margin:0 0 8px}
.cnv-fig{margin:4px 0 10px}
.cnv-step{margin-bottom:10px}
.cnv-help{font-size:.86rem; color:var(--muted); margin:2px 0 6px}
.cnv-alert{font-size:.86rem; margin:6px 0 0; padding:4px 8px; border-left:3px solid #E0A100; background:color-mix(in srgb, #F2C200 14%, transparent); border-radius:4px}
/* Constellations : plateau à côté de l'analyse */
.co-split.on{display:grid; grid-template-columns:minmax(0,1fr) minmax(260px,36%); gap:16px; align-items:start}
.co-split.on > #skillOutput{grid-column:1; grid-row:1; min-width:0}
.co-split.on > #coPin{grid-column:2; grid-row:1; position:sticky; top:calc(var(--navbar-h) + 12px); max-height:calc(100vh - var(--navbar-h) - 24px); overflow:auto}
@media (max-width:900px){ .co-split.on{display:flex; flex-direction:column-reverse} .co-split.on > #coPin{position:static; max-height:none} }
.co-pin{margin:0; padding:10px 12px}
.co-pin summary{cursor:pointer}
.co-pin-date{font-size:.8rem; color:var(--muted); font-weight:400}
.co-pin-svg{width:100%; max-width:380px; display:block; margin:8px auto 4px}
.co-pin-list{font-size:.85rem; margin:4px 0 4px 1.2em; padding:0; columns:2}
.co-pin-obs{font-size:.85rem; margin:6px 0}
/* Markdown mis en forme */
.agent-output.md-out{white-space:normal}
.md-out > :first-child{margin-top:0}
.md-out .md-h{margin:16px 0 6px; line-height:1.3}
.md-out h3.md-h{font-size:1.15rem} .md-out h4.md-h{font-size:1.04rem} .md-out h5.md-h, .md-out h6.md-h{font-size:.96rem}
.md-out p{margin:6px 0}
.md-out ul, .md-out ol{margin:6px 0 6px 1.3em; padding:0}
.md-out li{margin:3px 0}
.md-out blockquote{margin:8px 0; padding:4px 12px; border-left:3px solid var(--line); color:var(--muted)}
.md-out code{font-size:.88em; background:color-mix(in srgb, var(--ink) 8%, transparent); padding:1px 4px; border-radius:4px}
.md-out hr{border:none; border-top:1px solid var(--line); margin:12px 0}
.md-scroll{overflow-x:auto; margin:8px 0}
.md-table{border-collapse:collapse; font-size:.88rem; min-width:60%}
.md-table th, .md-table td{border:1px solid var(--line); padding:5px 8px; text-align:left; vertical-align:top}
.md-table th{background:color-mix(in srgb, var(--ink) 6%, transparent)}
#skillMarkdownView{margin-top:8px}
/* Grille SERA */
.pc-card{padding:10px 12px}
.pc-h{margin:4px 6px 0; font-size:1.05rem} .pc-h small{font-weight:400; color:var(--muted); font-size:.85rem; margin-left:6px}
.pc-svg{width:100%; height:auto; display:block; font-family:inherit}
.pc-glade{fill:var(--ec); opacity:.30}
.pc-road{fill:none; stroke:#E6D8BD; stroke-width:34; stroke-linecap:round}
.pc-road-mid{fill:none; stroke:#B9A27E; stroke-width:2; stroke-dasharray:2 10; stroke-linecap:round}
html[data-mode="dark"] .pc-road{stroke:#5E5444} html[data-mode="dark"] .pc-road-mid{stroke:#9C8A6C}
.pc-stage{font-size:17px; font-weight:800; fill:var(--ink); paint-order:stroke; stroke:var(--panel); stroke-width:5px; stroke-linejoin:round}
.pc-stone{fill:var(--panel); stroke:var(--ec); stroke-width:3}
.pc-ico{font-size:17px} .pc-ico-b{font-size:21px}
.pc-lab{font-size:12.5px; font-weight:600; fill:var(--ink); paint-order:stroke; stroke:var(--panel); stroke-width:4px; stroke-linejoin:round}
.pc-item{cursor:pointer} .pc-item:focus{outline:none}
.pc-item:hover .pc-stone, .pc-item:focus-visible .pc-stone, .pc-item.on .pc-stone{stroke-width:5; fill:color-mix(in srgb, var(--ec) 22%, var(--panel))}
.pc-item:hover .pc-obj, .pc-item:focus-visible .pc-obj, .pc-item.on .pc-obj{stroke:var(--ink); stroke-width:3}
.pc-wood{fill:#D9BE98} .pc-shadow{fill:#6B5137; opacity:.35} .pc-leg{fill:#A88560}
.pc-grain{fill:none; stroke:#C3A27A; stroke-width:1.6; opacity:.7} .pc-knot{fill:none; stroke:#B08C62; stroke-width:1.5}
.pc-split{fill:none; stroke:#B08C62; stroke-width:2; stroke-dasharray:1 9; stroke-linecap:round}
.pc-zone{font-size:18px; font-weight:800; fill:#5A4330}
.pc-obj{fill:#F6EFE3; stroke:#A88560; stroke-width:1.8}
.pc-tool .pc-lab{fill:#3E2E20; stroke:#E9D6B8}
.pc-tool.soon .pc-obj{stroke-dasharray:4 4}
html[data-mode="dark"] .pc-wood{fill:#6E5940} html[data-mode="dark"] .pc-grain{stroke:#86704F} html[data-mode="dark"] .pc-zone{fill:#F1E4CF}
html[data-mode="dark"] .pc-obj{fill:#3A332A} html[data-mode="dark"] .pc-tool .pc-lab{fill:#F6EFE3; stroke:#6E5940} html[data-mode="dark"] .pc-leg{fill:#57452F}
.pc-list{display:none} @media (max-width:700px){ .pc-list{display:block; margin-top:6px} }
.pc-lh{margin:10px 0 4px; font-weight:800; font-size:.9rem; border-left:5px solid var(--ec, #B08C62); padding-left:8px}
.cm-card{padding:12px}
.cm-tools{display:flex; flex-wrap:wrap; gap:8px; align-items:center} .cm-sep{flex:1}
#cmLinkBtn.on{background:#7F8F5B; color:#fff; border-color:#7F8F5B}
.cm-status{margin:8px 2px; color:var(--muted); font-size:.9rem; min-height:1.2em}
.cm-wrap{border-radius:18px; overflow:hidden; border:1px solid var(--line)}
.cm-svg{width:100%; height:auto; display:block; touch-action:none; user-select:none; -webkit-user-select:none; font-family:inherit}
.cm-bg{fill:color-mix(in srgb, #E6D8BD 30%, var(--panel))}
.cm-zfill{opacity:.5} .cm-zone .cm-zhit{fill:transparent; cursor:grab} .cm-zone.on .cm-zhit{stroke:var(--ink); stroke-width:1.5; stroke-dasharray:4 6}
.cm-zname{font-size:17px; font-weight:800; fill:var(--ink); pointer-events:none; paint-order:stroke; stroke:var(--panel); stroke-width:4px; stroke-linejoin:round}
.cm-handle{fill:var(--panel); stroke:var(--ink); stroke-width:1.5; cursor:nwse-resize} .cm-htxt{font-size:11px; pointer-events:none; fill:var(--ink)}
.cm-el{cursor:grab} .cm-pill{fill:var(--panel); stroke:#8C6A4A; stroke-width:1.6}
.cm-el.on .cm-pill{stroke:var(--ink); stroke-width:3} .cm-el.from .cm-pill{stroke:#7F8F5B; stroke-width:4; fill:color-mix(in srgb, #7F8F5B 18%, var(--panel))}
.cm-etxt{font-size:14px; font-weight:600; fill:var(--ink); pointer-events:none}
.cm-lpath{fill:none; stroke-width:2.4} .cm-lpath.pos{stroke:#5E7A4A} .cm-lpath.neg{stroke:#9C5B46; stroke-dasharray:7 5}
.cm-link.hi .cm-lpath{stroke:#C08552; stroke-width:4.5} .cm-link.on .cm-lpath{stroke-width:4}
.cm-sign{cursor:pointer} .cm-sign:focus{outline:none} .cm-sign:focus-visible circle{stroke-width:3}
.cm-sbg{stroke-width:1.5} .cm-sbg.pos{fill:#E3EAD8; stroke:#5E7A4A} .cm-sbg.neg{fill:#F3DFD7; stroke:#9C5B46}
.cm-stxt{font-size:16px; font-weight:800; fill:#2B2118; pointer-events:none}
html[data-mode="dark"] .cm-bg{fill:#3A332A}
.cm-edit{display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:10px}
.cm-edit:empty{display:none} .cm-edit-top{margin:0 0 10px; height:124px; overflow-y:auto; align-content:flex-start; padding:8px 10px; border:1px dashed var(--line); border-radius:12px}
.cm-edit-hint{margin:0; color:var(--muted); font-size:.9rem} .cm-edit input{flex:1; min-width:180px} .cm-edit .field-label{width:100%; margin:0}
.cm-cols{display:flex; gap:6px} .cm-col{width:26px; height:26px; border-radius:50%; border:2px solid var(--panel); box-shadow:0 0 0 1px var(--line); cursor:pointer} .cm-col.on{box-shadow:0 0 0 3px var(--ink)}
.cm-lk{display:flex; flex-wrap:wrap; gap:6px; width:100%}
.cm-loops{display:flex; flex-wrap:wrap; gap:8px}
.cm-loop{border:1.5px solid var(--line); border-radius:14px; padding:7px 12px; background:var(--panel); color:var(--ink); font:inherit; font-size:.92rem; cursor:pointer; text-align:left}
.cm-loop b{display:inline-block; min-width:22px; text-align:center; border-radius:8px; color:#fff; margin-right:4px} .cm-loop.R b{background:#C08552} .cm-loop.B b{background:#6F8C8A}
.cm-loop.on{border-color:#C08552; box-shadow:0 0 0 2px #C08552}
.ca-card{padding:12px}
.ca-c{fill:var(--panel); stroke:var(--brand); stroke-width:2.5} .ca-c2{fill:none; stroke:var(--brand); stroke-width:1.5}
.ca-actor{cursor:grab} .ca-actor.on .ca-c{stroke-width:5} .ca-actor.from .ca-c{stroke:#7F8F5B; stroke-width:6}
.ca-name{font-size:13px; font-weight:700; fill:var(--ink); pointer-events:none}
.ca-link{cursor:pointer} .ca-hit{fill:none; stroke:transparent; stroke-width:16}
.ca-l{fill:none; stroke:var(--ink); stroke-width:1.8} .ca-l.on{stroke:var(--brand)}
.ca-fort{stroke-width:6} .ca-faible{stroke-dasharray:6 6} .ca-conflit{stroke:var(--accent2); stroke-width:2.5} .ca-bar{stroke:var(--accent2); stroke-width:2.5}
.ca-arrhead{fill:var(--ink)} .ca-star{fill:var(--accent2)} .ca-diam{fill:var(--panel); stroke:var(--accent2); stroke-width:2} .ca-q{font-size:12px; font-weight:700; fill:var(--accent2)}
.ca-note{font-size:12px; fill:var(--ink); paint-order:stroke; stroke:var(--panel); stroke-width:3px} .ca-pos{font-size:20px; font-weight:800; fill:var(--ink)}
.ca-posp{fill:#3F7A3A} .ca-posm{fill:#A6452F} .ca-empty{font-size:16px; fill:var(--muted)}
.ca-edit{display:block} .ca-et{margin:0 0 6px} .ca-edit .chips{margin:4px 0 8px}
.ca-grid{display:grid; grid-template-columns:1fr 1fr; gap:8px 14px; margin-bottom:8px} .ca-grid input{width:100%}
@media (max-width:700px){ .ca-grid{grid-template-columns:1fr} }
#caLinkBtn.on{background:#7F8F5B; color:#fff; border-color:#7F8F5B}
.pc-arts{display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:14px; margin-top:10px}
.pa-card{border:1px solid var(--line); border-radius:18px; padding:12px 14px; background:var(--panel); display:flex; flex-direction:column; gap:4px}
.pa-card h4{margin:4px 0 0; font-size:1rem} .pa-card p{margin:0 0 6px; font-size:.92rem} .pa-sous{color:var(--muted); font-style:italic}
.pa-card .tr-links{margin-top:auto}
.pa-svg{width:100%; height:auto; background:color-mix(in srgb, #E6D8BD 45%, var(--panel)); border-radius:14px}
.pa-loop{fill:none; stroke:#C08552; stroke-width:3} .pa-loop2{stroke:#6F8C8A} .pa-fill{fill:#8C6A4A}
.pa-big{font-size:22px; font-weight:900; fill:#5A4330} .pa-s{font-size:18px; font-weight:800; fill:#5A4330} .pa-xs{font-size:11px; font-weight:700; fill:#3E2E20} .pa-light{fill:#F6EFE3}
.pa-box{fill:#D2B06A; stroke:#A8874A; stroke-width:2} .pa-lid{fill:#C9A45E; stroke:#A8874A; stroke-width:2} .pa-ribbon{fill:#9C5B46}
.pa-thin{fill:none; stroke:#8C6A4A; stroke-width:1.6; stroke-linecap:round} .pa-tag{fill:#F6EFE3; stroke:#8C6A4A; stroke-width:1.5}
.pa-zone{fill:var(--c); fill-opacity:.35; stroke:var(--c); stroke-width:1.5} .pa-unc{fill:#F6EFE3; stroke:#5A4330; stroke-width:1.5; stroke-dasharray:3 3}
.pa-flag{fill:#9C5B46; stroke:#5A4330; stroke-width:1.5} .pa-free{fill:none; stroke:#7F8F5B; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round}
.pa-q{fill:#3E3A4A; fill-opacity:var(--o); stroke:#8A6F86; stroke-width:1.2} .pa-sun{fill:#E7C66B}
.pa-steps ellipse{fill:#B08C62; opacity:.55} .pa-lens{fill:#F6EFE3; fill-opacity:.6; stroke:#5A4330; stroke-width:4} .pa-handle{stroke:#5A4330; stroke-width:8; stroke-linecap:round}
.pa-cam{fill:#8A6F86; stroke:#5A4330; stroke-width:1.5; stroke-linejoin:round} .pa-lensc{fill:#F6EFE3}
.pa-curve{fill:none; stroke:#7F8F5B; stroke-width:3.5; stroke-linecap:round} .pa-dot2{fill:#7F8F5B}
.pa-road{fill:none; stroke:#E0CFAF; stroke-width:16; stroke-linecap:round} .pa-flag2 path{fill:#C08552; stroke:#5A4330; stroke-width:1.5}
.pa-done{fill:#7F8F5B} .pa-todo{fill:#F6EFE3; stroke:#7F8F5B; stroke-width:2}
html[data-mode="dark"] .pa-svg{background:#4A3F33}
.pa-svg text.pa-dk{fill:#3E2E20}
html[data-mode="dark"] .pa-lens{stroke:#E9D6B8} html[data-mode="dark"] .pa-handle{stroke:#E9D6B8} html[data-mode="dark"] .pa-big, html[data-mode="dark"] .pa-s{fill:#F1E4CF} html[data-mode="dark"] .pa-thin{stroke:#E0CFAF} html[data-mode="dark"] .pa-fill{fill:#E0CFAF} html[data-mode="dark"] .pa-flag, html[data-mode="dark"] .pa-flag2 path, html[data-mode="dark"] .pa-cam{stroke:#E9D6B8}
html[data-mode="dark"] svg > .pa-xs, html[data-mode="dark"] .pa-svg > text.pa-xs{fill:#F1E4CF}
.pc-where{font-weight:400; color:var(--muted); font-size:.85rem; margin-left:6px}
.pc-prog{color:var(--muted); font-size:.9rem} .pc-prog strong{color:var(--ink)}
.pc-cols{display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; margin:8px 0 12px}
@media (max-width:760px){ .pc-cols{grid-template-columns:1fr} }
.pc-col{border:1px solid var(--line); border-radius:14px; padding:10px 12px; background:var(--panel)}
.pc-col h4{margin:0 0 6px; font-size:.95rem}
.pc-check{display:flex; gap:8px; align-items:flex-start; padding:5px 0; cursor:pointer; font-size:.93rem}
.pc-check input{margin-top:3px; width:18px; height:18px; flex-shrink:0; accent-color:#7F8F5B}
.pc-check.on span{color:var(--muted); text-decoration:line-through}
.am-fig{margin:12px auto 0; max-width:560px}
.hb-link{fill:none; stroke:var(--muted); stroke-width:2.2} .hb-arrow{fill:var(--muted)}
.hb-r{font-size:26px; font-weight:900; fill:#6F8C8A}
.hb-synth{grid-template-columns:repeat(3, 1fr)}
.am-svg{width:100%; height:auto; display:block}
.am-wave{fill:none; stroke:#6F8C8A; stroke-width:2}
.am-ice-top{fill:#F3EEE4; stroke:#A7A39B; stroke-width:1.5}
.am-ice-low{fill:#DCE3E0; fill-opacity:.55; stroke:#A7A39B; stroke-width:1.5; stroke-dasharray:6 4}
.am-t{font-size:17px; font-weight:800; fill:var(--ink)} .am-tl{fill:#2F4544}
.am-s{font-size:12.5px; fill:var(--ink)}
.am-eye{fill:var(--panel); stroke:#8A6F86; stroke-width:2} .am-pupil{fill:#8A6F86}
.am-cone{stroke:#8A6F86; stroke-width:1.5; stroke-dasharray:3 4; fill:none}
html[data-mode="dark"] .am-tl{fill:#E6ECEA} html[data-mode="dark"] .am-ice-top{fill:#5B574F} html[data-mode="dark"] .am-ice-low{fill:#3F4A48}
.am-bloc summary{cursor:pointer; display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; list-style:revert}
.am-sub{font-size:.85rem; color:var(--muted); font-style:italic}
.am-grid{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px}
.am-grid input[type=text]{width:100%}
@media (max-width:700px){ .am-grid{grid-template-columns:1fr} }
.am-synth{display:grid; grid-template-columns:repeat(4, 1fr); gap:10px}
@media (max-width:700px){ .am-synth{grid-template-columns:1fr 1fr} }
.am-cell{display:flex; flex-direction:column; gap:4px; padding:10px; border:1px solid var(--line); border-radius:8px; background:var(--panel); font-size:.9rem}
.sera-fig{margin:12px auto 0; max-width:520px}
.sera-svg{width:100%; height:auto; display:block}
.sera-link{stroke:var(--muted); stroke-width:2; stroke-dasharray:5 4}
.sera-arrow{fill:var(--muted)}
.sera-core{fill:var(--panel); stroke:var(--ink); stroke-width:1.5}
.sera-core-t{font-size:20px; font-weight:800; letter-spacing:.12em; fill:var(--ink)}
.sera-node{cursor:pointer} .sera-node:focus{outline:none} .sera-node:focus-visible circle, .sera-node:hover circle{stroke:var(--focus); stroke-width:4}
.sera-nom{font-size:18px; font-weight:700; fill:var(--ink)} .sera-l{font-size:22px; font-weight:900}
.sera-who{display:grid; grid-template-columns:2fr 1fr 1fr; gap:12px}
@media (max-width:700px){ .sera-who{grid-template-columns:1fr} }
.sera-dim summary{cursor:pointer; display:flex; align-items:center; gap:10px; flex-wrap:wrap; list-style:revert}
.sera-badge{display:inline-flex; width:34px; height:34px; border-radius:50%; align-items:center; justify-content:center; flex-shrink:0}
.sera-badge img{width:20px; height:20px}
.sera-sub{font-size:.85rem; color:var(--muted); font-style:italic}
.sera-q{margin:12px 0 4px; padding-top:8px; border-top:1px solid var(--line)}
.sera-qt{margin:0 0 6px} .sera-qt b{color:#1F7A70; margin-right:4px}
html[data-mode="dark"] .sera-qt b{color:#5CC2B5}
.sera-tag{display:inline-block; font-size:.75rem; padding:1px 8px; border-radius:10px; border:1px solid var(--line); color:var(--muted); margin-left:4px; vertical-align:middle}
.sera-2col{display:grid; grid-template-columns:1fr 1fr; gap:10px}
@media (max-width:700px){ .sera-2col{grid-template-columns:1fr} }
.sera-synth{display:grid; grid-template-columns:repeat(4, 1fr); gap:10px}
@media (max-width:700px){ .sera-synth{grid-template-columns:1fr 1fr} }
.sera-cell{display:flex; flex-direction:column; gap:4px; padding:10px; border:1px solid var(--line); border-radius:8px; background:var(--panel); font-size:.9rem}
.sera-lect{font-size:.82rem; color:var(--muted)} .sera-lect.ressource{color:#3F7A3A; font-weight:700} .sera-lect.tension{color:#A6452F; font-weight:700} .sera-lect.explorer{color:#8A6A1F; font-weight:700}
/* Carte des territoires */
.tr-howto summary{cursor:pointer; list-style:revert}
.tr-howto summary:focus-visible{outline:3px solid var(--focus); outline-offset:2px}
.tr-howto[open] summary{margin-bottom:6px}
.tr-howto-hint{font-size:.82rem; color:var(--muted); font-weight:400}
.tr-legend{list-style:none; display:flex; flex-wrap:wrap; gap:6px 16px; margin:10px 0 0; padding:0; font-size:.88rem}
.tr-legend li{display:flex; align-items:center; gap:6px}
.tr-key{display:inline-block; width:16px; height:16px; border-radius:50%; background:var(--panel); border:3px solid var(--kc)}
.tr-k-exercice{--kc:#5E7F4F} .tr-k-ia{--kc:#7A6290} .tr-k-savoir{--kc:#B07A3A} .tr-k-frontiere{--kc:var(--ink); border-style:dashed}
.tr-chips{display:flex; flex-wrap:wrap; gap:6px; margin:12px 0}
.tr-chip{border:1.5px solid var(--line); background:var(--panel); color:var(--ink); border-radius:16px; padding:4px 12px; font-size:.88rem; cursor:pointer; box-shadow:inset 4px 0 0 var(--tc)}
.tr-chip.on{border-color:var(--ink); font-weight:700}
.tr-chip:focus-visible{outline:3px solid var(--focus); outline-offset:2px}
.tr-mapcard{padding:8px}
.tr-svg{width:100%; height:auto; display:block; border-radius:10px; background:var(--paper); font-family:var(--f-body, sans-serif)}
.tr-sea{fill:#DDE4DF} html[data-mode="dark"] .tr-sea{fill:#22302E}
.tr-wave{fill:none; stroke:#7E978F; stroke-opacity:.45; stroke-width:1.2}
.tr-land{fill:var(--tc); fill-opacity:.34}
.tr-land.on{fill-opacity:.55}
.tr-hatch{stroke:var(--ink); stroke-opacity:.30; stroke-width:1.4}
.tr-land.unk{fill-opacity:.22} .tr-land.unk.on{fill-opacity:.4}
.tr-dot-p{fill:var(--ink); fill-opacity:.28}
.tr-unk-q{font-size:26px; font-weight:700; font-style:italic; fill:var(--ink); fill-opacity:.22}
.tr-land.isle{fill-opacity:.85} html[data-mode="dark"] .tr-land.isle{fill-opacity:.55}
.tr-mist{fill:#fff; fill-opacity:.75} html[data-mode="dark"] .tr-mist{fill:#cfd8e3; fill-opacity:.28}
.tr-name.sm text{font-size:14px}
.tr-contour{fill:none; stroke:#B07A4A; stroke-opacity:.35; stroke-width:1}
html[data-mode="dark"] .tr-contour{stroke:#E0B48A; stroke-opacity:.25}
.tr-river{fill:none; stroke:#8CA3A8; stroke-opacity:.7; stroke-width:4; stroke-linecap:round}
.tr-port{font-size:30px} .tr-sealab{font-size:12px; font-style:italic; fill:#55706A} html[data-mode="dark"] .tr-sealab{fill:#A9C2BB}
.tr-compass circle{fill:var(--panel); stroke:var(--ink); stroke-width:1.2} .tr-compass path{fill:var(--ink)} .tr-compass path.n{fill:#A6452F} .tr-compass text{font-size:12px; font-weight:700; fill:var(--ink)}
.tr-name{cursor:pointer} .tr-name text{font-size:21px; font-weight:800; font-style:italic; letter-spacing:.06em; fill:var(--ink); paint-order:stroke; stroke:var(--paper); stroke-width:5px}
.tr-name.on text{text-decoration:underline} .tr-name:hover text{fill:#8A5A2B}
.tr-name:focus{outline:none} .tr-name:focus-visible text{fill:#8A5A2B; text-decoration:underline}
.tr-item{cursor:pointer}
.tr-dot{fill:var(--panel); stroke:var(--kc); stroke-width:3.5}
.tr-border .tr-dot{stroke-dasharray:5 3}
.tr-ico{font-size:17px}
.tr-lab{font-size:12.5px; font-weight:600; fill:var(--ink); paint-order:stroke; stroke:var(--paper); stroke-width:4px}
.tr-item:hover .tr-dot, .tr-item:focus-visible .tr-dot{stroke-width:5; fill:color-mix(in srgb, var(--kc) 18%, var(--panel))}
.tr-item:focus{outline:none}
.tr-fh{margin:0 0 8px; font-size:1.1rem}
.tr-dl{display:grid; grid-template-columns:max-content 1fr; gap:6px 14px; margin:0}
.tr-dl dt{font-weight:700} .tr-dl dd{margin:0}
@media (max-width:640px){ .tr-dl{grid-template-columns:1fr} .tr-dl dd{margin-bottom:6px} }
.tr-fsub{margin:14px 0 6px}
.tr-links{display:flex; flex-wrap:wrap; gap:6px}
.tr-link{border:1.5px solid var(--line); border-left:5px solid var(--kc); background:var(--panel); color:var(--ink); border-radius:8px; padding:7px 12px; font:inherit; font-size:.92rem; font-weight:600; cursor:pointer; text-align:left}
.tr-link:hover{border-color:var(--ink); border-left-color:var(--kc)}
.tr-link:focus-visible{outline:3px solid var(--focus); outline-offset:2px}
.tr-link small{color:var(--muted); font-weight:400}
.mode-toggle{flex-shrink:0; width:30px; height:30px; border-radius:50%; border:1.5px solid var(--line); background:var(--panel); font-size:.95rem; line-height:1; cursor:pointer; padding:0}
.mode-toggle:hover{border-color:var(--ink)}
.mode-toggle:focus-visible{outline:3px solid var(--focus); outline-offset:2px}
.mode-toggle[hidden]{display:none}
/* Écran 16 : introduction, exemples d'atelier, yin-yang */
.ar-intro-list{list-style:none; margin:8px 0 0; padding:0}
.ar-intro-list li{margin:4px 0; padding-left:2px}
.ar-intro-list li > span[aria-hidden]{display:inline-block; min-width:2.2em}
.ar-ex{border:1px solid var(--line); border-radius:10px; padding:12px 14px; margin:12px 0; background:var(--panel)}
.ar-ex h4{font-size:1.02rem; margin:0 0 4px}
.ar-ex-ic{font-size:1.3rem; margin-right:4px}
.ar-ex ol{margin:8px 0 6px 20px}
.ar-ex li{margin:4px 0}
.yy-box{display:flex; gap:18px; align-items:center; flex-wrap:wrap; margin:10px 0 12px}
.yy-box > svg{flex:none}
.yy-box > div{flex:1 1 280px}
.yy-list{list-style:none; margin:6px 0 0; padding:0}
.yy-list li{display:flex; gap:8px; align-items:flex-start; margin:6px 0}
.yy-list li svg{flex:none; margin-top:2px}
.ar-table th svg.yy{vertical-align:-6px; margin-right:2px}
.rail-sub{display:none; font-size:.74rem; font-style:italic; font-weight:600; opacity:.85; padding:8px 18px 2px; color:var(--muted)}
.rail.open .rail-sub{display:block}
@media (min-width:1000px){ .rail-sub{display:block} }
/* Ambiance carte de randonnée (style Compas) */
html[data-palette="compas"] body{background-image:url(images/topo-clair.svg); background-size:800px; background-attachment:fixed}
html[data-palette="compas"][data-mode="dark"] body{background-image:url(images/topo-sombre.svg)}
/* Fond de carte blanc, comme une carte IGN (mode clair) */
html[data-palette="compas"]:not([data-mode="dark"]) body{background-color:#fff}
html[data-palette="compas"]:not([data-mode="dark"]) .navbar{background:rgba(255,255,255,.92)}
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
  ('Écouter et comprendre', ['territoires', 'parcours', '/La demande', 'demande', 'formulation', 'sera', 'hec',
                             '/Diagnostics', 'skill-ishikawa', 'diag', 'skill-diag-ai',
                             'skill-schutz-watzlawick', 'skill-crozier-watzlawick',
                             '/Acteurs', 'skill-stakeholders', 'habitus', 'pouvoir', 'constel',
                             '/Boucles et figures', 'cartographie', 'toutes', 'cartes', 'skill-boucles', 'arch',
                             '/Relire', 'interroger', 'reframe', 'angles',
                             '/Dialoguer', 'cnv']),
  ('Activer',               ['parcours', '/Animer et suivre', 'ateliers', 'kpi',
                             '/Mettre en mouvement', 'skill-boucles-actions', 'skill-paradox-design', 'u', 'cases']),
  (None,                    ['settings', 'help']),
]
# Écrans propres au site (absents de l'artefact)
SITE_ITEMS = {'kpi': "{key:'kpi', icon:'📈', num:'', label:'Atelier indicateurs'}",
              'cnv': "{key:'cnv', icon:'🕊️', num:'', label:'CNV : du reproche à la demande'}",
              'territoires': "{key:'territoires', icon:'🏞️', num:'', label:'Carte des territoires'}",
              'sera': "{key:'sera', icon:'👂', num:'', label:'Grille SERA (entretien)', ia:true}",
              'habitus': "{key:'habitus', icon:'🧳', num:'', label:'Habitus (Bourdieu)', ia:true}",
              'cartographie': "{key:'cartographie', icon:'✏️', num:'', label:'Cartographier le client'}",
              'parcours': "{key:'parcours', icon:'🛤️', num:'', label:'Parcours et établi'}",
              'angles': "{key:'angles', icon:'👁️', num:'', label:'Angles morts (dit / non-dit)', ia:true}"}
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
'''          <button class="hero-btn" onclick="openTerritoires('demande')" title="Écouter : la carte des territoires, en accostant par la demande">1 · Écouter</button>
          <button class="hero-btn alt" onclick="openTerritoires('watzlawick')" title="Comprendre : la carte des territoires (Watzlawick, Crozier, Schütz, systémique…)">2 · Comprendre</button>
          <button class="hero-btn alt" onclick="tabClick('parcours')" title="Activer : le parcours (modalités d'intervention) et l'établi (mise en mouvement)">3 · Activer</button>''')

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

# 3 quinquies. Écran 16 (archétypes) : introduction, ordre des blocs, exemples, yin-yang ----
_e16 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ecran-16')
_a = s.index('<section class="screen" id="screen-arch">'); _b = s.index('</section>', _a)
sec = s[_a:_b]
_m = _re.search(r'(<h2 class="section-title">16 — [^<]*</h2>\s*)<div class="card" style="border-left:5px solid var\(--brand\);">.*?</div>\s*(?=<details)', sec, _re.S)
if not _m: sys.exit("Écran 16 : carte « Mode d'emploi » introuvable")
sec = sec[:_m.start()] + _m.group(1) + open(os.path.join(_e16, 'intro.html'), encoding='utf-8').read() + '    ' + sec[_m.end():]
_blocks = list(_re.finditer(r'<details class="card ar-bloc"><summary>.*?</details>', sec, _re.S))
if len(_blocks) < 10: sys.exit("Écran 16 : blocs introuvables")
for _x, _y in zip(_blocks, _blocks[1:]):
    if sec[_x.end():_y.start()].strip(): sys.exit("Écran 16 : texte inattendu entre deux blocs")
_bl = [x.group(0) for x in _blocks]
_sum = lambda b: _re.sub('<[^>]+>', '', b[:b.index('</summary>')])
ORDRE_16 = ['Série Enfant', 'Cartes archétypes', 'grande entreprise', '@exemples', 'La persona (Jung)', 'MBTI',
            'films d', 'Star Wars', 'Grille 4 colonnes', 'mécanisation', 'Psychanalyse des organisations',
            'animaux', 'dessin animé']
_out = []
for key in ORDRE_16:
    if key == '@exemples':
        _out.append(open(os.path.join(_e16, 'exemples.html'), encoding='utf-8').read().strip()); continue
    _f = [b for b in _bl if key in _sum(b)]
    if len(_f) != 1: sys.exit("Écran 16 : bloc « %s » introuvable ou en double" % key)
    _out.append(_f[0]); _bl.remove(_f[0])
if _bl: print("Attention : blocs de l'écran 16 non rangés, mis à la fin :", [_sum(b)[:40] for b in _bl]); _out += _bl
_out = [_re.sub(r'<summary>(?:N|\d+)\. ', '<summary>%d. ' % (i+1), b, count=1) for i, b in enumerate(_out)]

def _yy(size, ring=None):
    # Yin-yang (viewBox 100) ; ring = partie entourée de rouge : blanc, noir, point-noir, point-blanc
    R = {'blanc': (24, 38, 13), 'noir': (76, 62, 13), 'point-noir': (50, 25, 11), 'point-blanc': (50, 75, 11)}
    r = R.get(ring)
    return ('<svg class="yy" width="%d" height="%d" viewBox="-3 -3 106 106" aria-hidden="true" focusable="false">'
            '<circle cx="50" cy="50" r="50" fill="#fff" stroke="#1C1F22" stroke-width="2.5"/>'
            '<path d="M50 0A50 50 0 0 1 50 100A25 25 0 0 1 50 50A25 25 0 0 0 50 0Z" fill="#1C1F22"/>'
            '<circle cx="50" cy="25" r="7" fill="#1C1F22"/><circle cx="50" cy="75" r="7" fill="#fff"/>'
            % (size, size)) + ('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#C71F26" stroke-width="5"/>' % r if r else '') + '</svg>'
_g = [i for i, b in enumerate(_out) if 'Grille 4 colonnes' in _sum(b)][0]
gb = _out[_g]
_p = gb.index('</p>', gb.index('</summary>')) + 4
gb = gb[:_p] + (
  '<div class="yy-box">' + _yy(150) + '<div><p><strong>Lire la grille avec le yin et le yang</strong> (lecture proposée, pas une règle) :</p><ul class="yy-list">'
  '<li>' + _yy(32, 'noir') + '<span><strong>Moitié noire — 1. Ce qui me déplaît</strong> chez l\'autre : souvent une part de moi que je ne veux pas voir.</span></li>'
  '<li>' + _yy(32, 'blanc') + '<span><strong>Moitié blanche — 2. La lumière</strong> : le contraire de ce qui me déplaît.</span></li>'
  '<li>' + _yy(32, 'point-noir') + '<span><strong>Point noir dans le blanc — 3. L\'ombre de la lumière</strong> : la qualité poussée à l\'excès.</span></li>'
  '<li>' + _yy(32, 'point-blanc') + '<span><strong>Point blanc dans le noir — 4. Ce que l\'autre pense de la lumière</strong> : la valeur qu\'il protège en agissant ainsi.</span></li>'
  '</ul><p style="margin-top:6px">Comme dans le yin et le yang, chaque moitié porte le germe de l\'autre, et une moitié poussée à l\'extrême bascule dans l\'autre. '
  'Voir le point blanc dans le noir, c\'est déjà un recadrage (Watzlawick).</p></div></div>') + gb[_p:]
for txt, part in [('4. Ce que la personne pense de la colonne 2', 'point-blanc'), ('2. Contraire de 1 : sa lumière', 'blanc'),
                  ('1. Ce qui me déplaît chez une personne', 'noir'), ('3. Ombre de la lumière (2 en excès)', 'point-noir')]:
    if '<th scope="col">' + txt not in gb: sys.exit("Grille 4 colonnes : en-tête « %s » introuvable" % txt)
    gb = gb.replace('<th scope="col">' + txt, '<th scope="col">' + _yy(22, part) + ' ' + txt, 1)
_out[_g] = gb
sec = sec[:_blocks[0].start()] + '\n    '.join(_out) + sec[_blocks[-1].end():]
s = s[:_a] + sec + s[_b:]

rep("Ouvrir l'écran 16 et un seul des dix blocs.", "Ouvrir l'écran 16 (lire d'abord l'introduction) et un seul bloc.")

# 3 sexies. Mode clair par défaut, et bouton 🌙 / ☀️ dans la barre du haut ----------------
rep("let themeSettings = {mode:'auto',", "let themeSettings = {mode:'light',")
rep('    <button class="demo-toggle" id="demoToggle"',
    '    <button class="mode-toggle" id="modeToggle" onclick="toggleLightDark()" title="Passer en mode sombre" '
    'aria-label="Passer en mode sombre">🌙</button>\n    <button class="demo-toggle" id="demoToggle"')
rep("  if(typeof syncNavbarHeight === 'function') syncNavbarHeight();\n  if(typeof fitLoopFigs === 'function') fitLoopFigs();\n}",
    "  if(typeof syncNavbarHeight === 'function') syncNavbarHeight();\n  if(typeof fitLoopFigs === 'function') fitLoopFigs();\n"
    "  const mt = document.getElementById('modeToggle');\n"
    "  if(mt){ const d = resolved === 'dark', l = d ? 'Passer en mode clair' : 'Passer en mode sombre'; "
    "mt.textContent = d ? '☀️' : '🌙'; mt.title = l; mt.setAttribute('aria-label', l); mt.hidden = !!fixedMode; }\n}\n"
    "function toggleLightDark(){ setTheme('mode', document.documentElement.getAttribute('data-mode') === 'dark' ? 'light' : 'dark'); }")

# 3 septies. CNV : du reproche à la demande (écran, agent IA, carte, aide) -------------------
_cdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cnv')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_cdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_cdir, 'cnv.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='kpi') renderKpi();\n", "  if(name==='kpi') renderKpi();\n  if(name==='cnv') renderCnv();\n")
rep("  if(key==='kpi') return kpiHasContent();\n", "  if(key==='kpi') return kpiHasContent();\n  if(key==='cnv') return cnvHasContent();\n")
_skill = ("  },\n  {\n    id:'skill-cnv',\n    name:'CNV — du reproche à la demande',\n"
  "    desc:\"Relit l'exercice CNV (observation, sentiment, besoin, demande) puis la boucle d'interaction avec Watzlawick, et propose un seul petit essai.\",\n"
  "    systemPrompt:\"Tu es un coach formé à la Communication NonViolente (Marshall Rosenberg) et à l'école de Palo Alto (Watzlawick, Weakland, Fisch — Changements ; "
  "Watzlawick — Comment réussir à échouer, ouvrage ironique lu à l'envers ; Watzlawick, Beavin, Jackson — Une logique de la communication). "
  "On te donne les champs 1 à 10 de l'exercice « Du reproche à la demande ». Réponds en trois couches séparées : "
  "1) COUCHE CNV : vérifie l'observation, le sentiment, le besoin et la demande ; propose au plus deux reformulations. "
  "2) COUCHE WATZLAWICK : tentative de solution qui entretient le problème, changement 1 ou 2, recadrage, plus de la même chose, prescription du symptôme, logique paradoxale, utopie (Comment réussir à échouer lu à l'envers) ; seulement ce qui s'applique. "
  "3) ARTICULATION : un seul petit essai concret et son indice observable. "
  "Règles : ne pas inventer d'intention à la personne absente ; présenter son besoin comme une hypothèse ; ne pas inventer de filiation entre Rosenberg, Watzlawick et Jung ; "
  "poser une question si le contexte manque ; signaler tout cas de harcèlement, de violence ou de danger, qui sort de l'exercice et demande d'orienter vers les relais compétents. "
  "Réponds en français, structuré, 350 mots maximum, ton mesuré.\"\n  }\n];\nlet activeSkill")
rep("  }\n];\nlet activeSkill", _skill)
rep("const skillIcons = {", "const skillIcons = {'skill-cnv':'🕊️',")
rep("  WORKED.cases.forEach((c,i) => TS_ITEMS.push({fam:fe, label:tsClean(c.title), sub:'Corrigé animateur · 3 boucles dessinées', kind:'worked', i}));\n",
    "  WORKED.cases.forEach((c,i) => TS_ITEMS.push({fam:fe, label:tsClean(c.title), sub:'Corrigé animateur · 3 boucles dessinées', kind:'worked', i}));\n"
    "  // CNV (ajouté par le site)\n"
    "  const fcnv = fam('cnv', 'CNV : du reproche à la demande', 'Observation, sentiment, besoin, demande ; deux boucles dessinées (Camille et Sam) et un exercice en 10 étapes avec alertes. Écran CNV.');\n"
    "  TS_ITEMS.push({fam:fcnv, label:'Exercice « Du reproche à la demande »', sub:'10 étapes, alertes non bloquantes, synthèse, agent IA', kind:'cnv'});\n"
    "  TS_ITEMS.push({fam:fcnv, label:'Deux personnages, deux boucles', sub:'Boucle dysfonctionnelle et boucle conforme CNV', kind:'cnv'});\n")
rep("  if(x.kind === 'carte'){ goTo('cartes');", "  if(x.kind === 'cnv'){ goTo('cnv'); return; }\n  if(x.kind === 'carte'){ goTo('cartes');")
rep("  if(x.kind === 'carte') return TS_ICON_BOUCLES[x.i] || '';", "  if(x.kind === 'cnv') return '🕊️';\n  if(x.kind === 'carte') return TS_ICON_BOUCLES[x.i] || '';")
rep('    <h2 class="section-title">Nouveautés de cette version (' + art_version + ')</h2>',
    '    <h2 class="section-title">CNV — du reproche à la demande : mode d\'emploi</h2>\n'
    '    <div class="card"><p><strong>1.</strong> Menu « Écouter et comprendre », rubrique <em>Dialoguer</em>, ou « Toutes les cartes ». '
    '<strong>2.</strong> Lire les deux boucles de Camille et Sam, et les jouer en binôme. <strong>3.</strong> Remplir les 10 étapes de l\'exercice : '
    'les alertes signalent un piège possible sans rien bloquer. <strong>4.</strong> Copier la synthèse, l\'enregistrer dans le sujet actif ou l\'envoyer à l\'agent CNV (IA). '
    '<strong>5.</strong> Après l\'échange, noter la réaction et décider : poursuivre, ajuster ou arrêter.</p></div>\n\n'
    '    <h2 class="section-title">Nouveautés de cette version (' + art_version + ')</h2>')

# 3 octies. Écouter et comprendre : carte des territoires (page d'arrivée des boutons 1 et 2) ----
_tdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'territoires')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_tdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_tdir, 'territoires.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='territoires') renderTerritoires();\n")

# 3 nonies. Constellations : plateau conservé et affiché à côté de l'analyse « Cartes des acteurs » ----
_pdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'constel-plateau')
rep('/* ============ INIT ============ */',
    open(os.path.join(_pdir, 'plateau.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='constel') coRender();", "  if(name==='constel') coEnsureLoaded().then(coRender);\n  if(name==='skill-run') coPinRender();")
rep("  updateTabs();\n}\nfunction coAdd(){", "  updateTabs(); coPersist();\n}\nfunction coAdd(){")
rep('id="coObs" rows="4" oninput="updateTabs()"', 'id="coObs" rows="4" oninput="updateTabs();coPersist()"')
rep("  const t = coText();\n  await openSkill('skill-stakeholders');", "  const t = coText();\n  coSnapshot();\n  await openSkill('skill-stakeholders');")
rep('    <div id="skillOutput"></div>', '    <div class="co-split" id="coSplit"><div id="skillOutput"></div><aside id="coPin" hidden></aside></div>')
rep("<p><strong>Données :</strong> le plateau reste en mémoire tant que la page est ouverte ; il n'est ni enregistré ni inclus dans l'export. Copiez-le pour le garder.</p>",
    "<p><strong>Données :</strong> le plateau et les observations sont gardés sur cet appareil, même après fermeture de la page ; ils ne sont pas inclus dans l'export JSON. Copiez-les pour les partager. Quand vous l'envoyez à l'analyse, une copie du plateau reste affichée à côté de l'analyse.</p>")

# 3 decies. Résultat des agents IA mis en forme (Markdown rendu) sur la même page ----
_mdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'markdown')
rep('/* ============ INIT ============ */',
    open(os.path.join(_mdir, 'md.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
_n = s.count('<div class="agent-output">${escapeHtml(text)}</div>')
if _n < 2: sys.exit("Sorties d'agent introuvables (attendu au moins 2, trouvé %d)" % _n)
s = s.replace('<div class="agent-output">${escapeHtml(text)}</div>', '<div class="agent-output md-out">${mdRender(text)}</div>')
rep('''      <textarea id="skillMarkdownText" class="md-box" rows="12" readonly></textarea>''',
    '''      <div class="chips" role="group" aria-label="Affichage du Markdown"><button class="chip on" id="mdBtnRendu" onclick="mdShow('rendu')">Mis en forme</button><button class="chip" id="mdBtnBrut" onclick="mdShow('brut')">Texte Markdown</button></div>
      <div id="skillMarkdownView" class="agent-output md-out"></div>
      <textarea id="skillMarkdownText" class="md-box" rows="12" readonly style="display:none"></textarea>''')
rep("    document.getElementById('skillMarkdownText').value = skillMarkdown(lastSkillResult);",
    "    document.getElementById('skillMarkdownText').value = skillMarkdown(lastSkillResult);\n    document.getElementById('skillMarkdownView').innerHTML = mdRender(skillMarkdown(lastSkillResult));")

# 3 undecies. Grille SERA (Sens, Énergie, Relations, Apprentissages) : entretien, image, agent IA ----
_sdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sera')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_sdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_sdir, 'sera.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='sera') renderSera();\n")
rep("  if(key==='cnv') return cnvHasContent();\n", "  if(key==='cnv') return cnvHasContent();\n  if(key==='sera') return seraHasContent();\n")
rep("  }\n];\nlet activeSkill", ("  },\n  {\n    id:'skill-sera',\n    name:'SERA — relecture d\\'un entretien',\n"
  "    desc:\"Relit un entretien selon Sens, Énergie, Relations, Apprentissages : faits et hypothèses, liens entre dimensions, lecture Watzlawick, questions de relance.\",\n"
  "    systemPrompt:\"Tu es un coach d'organisation. On te donne un entretien noté avec la grille SERA (Sens, Énergie, Relations, Apprentissages), modèle de coaching d'organisation présenté comme une carte qui oriente l'écoute, pas comme une théorie. "
  "Pour chaque question, l'intervieweur a séparé les faits (mots exacts) de ses hypothèses. Réponds en quatre parties : "
  "1) PAR DIMENSION : ce que disent les faits, ce qui reste hypothèse, et si la dimension paraît ressource, tension ou à explorer. "
  "2) LIENS : comment les dimensions s'influencent ici (par exemple une tension de relations qui explique une fuite d'énergie) ; au plus trois liens, formulés comme hypothèses. "
  "3) LECTURE WATZLAWICK : Q2 est un recadrage, Q5 peut révéler une ultrasolution (Comment réussir à échouer, lu à l'envers), Q9 la tentative de solution qui entretient le problème (plus de la même chose) ; seulement ce qui s'applique. "
  "4) SUITE : trois questions de relance et une hypothèse à vérifier auprès d'un autre niveau (CODIR, encadrement ou terrain). "
  "Règles : un entretien est un point de vue ; ne rien conclure sur l'organisation entière ; ne pas attribuer d'intention aux absents ; ne jamais nommer de personne ; poser une question si le contexte manque ; "
  "signaler toute souffrance, violence ou harcèlement, qui sort de l'exercice et demande d'orienter vers les relais compétents. Réponds en français, en Markdown structuré, 400 mots maximum, ton mesuré.\"\n  }\n];\nlet activeSkill"))
rep("const skillIcons = {", "const skillIcons = {'skill-sera':'👂',")

# 3 duodecies. Angles morts : ce qui est dit, ce qui n'est pas dit (territoire Inconnu) ----
_adir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'angles')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_adir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_adir, 'angles.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='angles') renderAngles();\n")
rep("  if(key==='cnv') return cnvHasContent();\n", "  if(key==='cnv') return cnvHasContent();\n  if(key==='angles') return amHasContent();\n")
rep("  }\n];\nlet activeSkill", ("  },\n  {\n    id:'skill-angles-morts',\n    name:'Angles morts — dit et non-dit',\n"
  "    desc:\"Relit ce qui est dit et ce qui ne l'est pas : hypothèses de non-dit, angle mort de l'observateur, questions ouvertes pour vérifier sans accuser.\",\n"
  "    systemPrompt:\"Tu es un coach d'organisation attentif au non-verbal et aux silences. On te donne un exercice en quatre blocs : ce qui est dit, ce qui n'est pas dit (hypothèses), l'angle mort de l'observateur, et une question pour vérifier. "
  "Appuis : l'axiome de Watzlawick « on ne peut pas ne pas communiquer » (un silence est aussi un message, mais son sens reste à vérifier) et la fenêtre de Johari (zone aveugle : ce que d'autres voient et que l'on ne voit pas). Réponds en quatre parties : "
  "1) ÉCARTS : ce qui frappe entre le dit et le non-dit ; distingue faits observés et hypothèses. "
  "2) HYPOTHÈSES : au plus trois lectures possibles d'un silence ou d'un évitement, chacune avec une lecture alternative bienveillante (protection, loyauté, fatigue, manque de lieu pour le dire). "
  "3) L'OBSERVATEUR : ce que sa position ou sa méthode préférée peut lui cacher ; qui d'autre consulter. "
  "4) VÉRIFIER : trois questions ouvertes, non accusatrices, et un indice observable à suivre. "
  "Règles : le non-dit est une hypothèse, jamais une preuve ; un silence n'est ni un accord ni une opposition ; ne jamais attribuer d'intention ni désigner de coupable ; ne jamais nommer de personne ; ne pas pousser à forcer la parole ; poser une question si le contexte manque ; "
  "si apparaissent souffrance, violence ou harcèlement, arrêter l'analyse et orienter vers les relais compétents. Réponds en français, en Markdown structuré, 400 mots maximum, ton mesuré.\"\n  }\n];\nlet activeSkill"))
rep("const skillIcons = {", "const skillIcons = {'skill-angles-morts':'👁️',")

# 3 terdecies. Activer : le parcours (modalités d'intervention) et l'établi (mise en mouvement), avec check-lists ----
_cdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parcours')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_cdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_cdir, 'parcours.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='parcours') renderParcours();\n")

# 3 quaterdecies. Habitus (territoire Bourdieu) : exercice, image de la boucle, agent IA ----
_hdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'habitus')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_hdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_hdir, 'habitus.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='habitus') renderHabitus();\n")
rep("  if(key==='cnv') return cnvHasContent();\n", "  if(key==='cnv') return cnvHasContent();\n  if(key==='habitus') return hbHasContent();\n")
rep("  }\n];\nlet activeSkill", ("  },\n  {\n    id:'skill-habitus',\n    name:'Habitus — lecture Bourdieu',\n"
  "    desc:\"Relit une situation avec les notions de Bourdieu : habitus, capitaux, champ, décalages ; propose des questions pour rendre visible ce qui va de soi.\",\n"
  "    systemPrompt:\"Tu es un coach d'organisation qui connaît la sociologie de Pierre Bourdieu. On te donne une lecture d'une situation : ce qui va de soi, les trajectoires et capitaux, le champ et ses décalages, l'habitus de l'intervenant, une hypothèse et une question. "
  "Notions : l'habitus est un système de dispositions durables et transposables, acquises au fil d'une trajectoire, qui fait paraître naturelles certaines pratiques ; les capitaux sont économique, culturel, social et symbolique ; un champ est un univers avec ses enjeux et ses règles du jeu ; l'hystérésis désigne le décalage entre des dispositions et une situation qui a changé. Réponds en quatre parties : "
  "1) CE QUI VA DE SOI : les dispositions repérées, en distinguant faits observés et hypothèses. "
  "2) POSITIONS ET CAPITAUX : quels capitaux comptent ici et comment ils organisent les places ; au plus trois points. "
  "3) LA BOUCLE : comment les pratiques reconduisent les conditions qui les produisent, et où un décalage ouvre une marge de jeu ; signaler si une lecture stratégique (Crozier) donnerait une autre explication. "
  "4) PISTES : trois questions ouvertes pour rendre visible l'évidence sans humilier, et une petite action qui change une règle du jeu. "
  "Règles : décrire des dispositions et des positions, jamais la valeur des personnes ; pas de fatalisme ; ne pas réduire une personne à son origine sociale ; ne jamais nommer de personne ; poser une question si le contexte manque ; "
  "signaler toute souffrance, violence ou discrimination, qui sort de l'exercice et demande d'orienter vers les relais compétents. Réponds en français, en Markdown structuré, 400 mots maximum, ton mesuré.\"\n  }\n];\nlet activeSkill"))
rep("const skillIcons = {", "const skillIcons = {'skill-habitus':'🧳',")

# 3 quindecies. Cartographier le client : territoires et boucles, formes à placer ----
_mdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cartographie')
rep('  <section class="screen" id="screen-interroger">',
    open(os.path.join(_mdir, 'section.html'), encoding='utf-8').read() + '  <section class="screen" id="screen-interroger">')
rep('/* ============ INIT ============ */',
    open(os.path.join(_mdir, 'cartographie.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  if(name==='cnv') renderCnv();\n", "  if(name==='cnv') renderCnv();\n  if(name==='cartographie') renderCartographie();\n")
rep("  if(key==='cnv') return cnvHasContent();\n", "  if(key==='cnv') return cnvHasContent();\n  if(key==='cartographie') return cmHasContent();\n")

# 3 sexdecies. Mise en page plus compacte (moins d'espace vide), ajoutée après les styles de l'artefact ----
COMPACT = """
/* ===== Mise en page compacte (ajoutée par le site) ===== */
html[data-style][data-style] main{max-width:1400px; padding:16px 22px 14px}
@media (max-width:999px){ html[data-style][data-style] main{max-width:none; margin:0; padding:12px 14px 10px} }
html[data-style][data-style] .screen > .item-art{float:left; margin:2px 14px 0 0}
html[data-style][data-style] .screen > .item-art svg{width:46px; height:46px; padding:7px}
html[data-style][data-style] .screen > .item-art + h2.section-title{margin-top:4px; min-height:46px; display:flow-root}
html[data-style][data-style] #screen-home > .item-art{display:none}
html[data-style][data-style] .screen > .item-art + h2.section-title + *{clear:both}
html[data-style][data-style] h2.section-title{font-size:1.35rem; margin:18px 0 10px}
html[data-style][data-style] h2.section-title::after{margin-top:6px}
html[data-style][data-style] .card{padding:14px 18px; margin-bottom:10px}
html[data-style][data-style] .card p, html[data-style][data-style] .book-box li{line-height:1.55; max-width:110ch}
html[data-style][data-style] .tool-details{margin:4px 0 8px}
html[data-style][data-style] .book-box{margin:6px 0}
html[data-style][data-style] .row-btns{margin-top:10px}
html[data-style][data-style] .hero{padding:30px 34px; gap:24px}
html[data-style][data-style] .hero-title{font-size:3rem}
html[data-style][data-style] .hero-lead{margin-top:10px}
html[data-style][data-style] .hero-actions{margin-top:18px}
html[data-style][data-style] .hero-compass{width:200px; height:200px}
html[data-style][data-style] #screen-home > h2.section-title{margin:16px 0 0}
html[data-style][data-style] #screen-home.active{gap:12px 14px}
html[data-style][data-style] .case-item{padding:12px 16px}
"""
rep("</style>\n</head>\n<body>", COMPACT + "</style>\n</head>\n<body>")

# 3 septdecies. Cartes des acteurs : éditeur (renommer, tailles, liens, enjeux, Ctrl+Z / Ctrl+Y) ----
_adir2 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'carte-acteurs')
rep('      <details class="book-box"><summary>🔣 Description des symboles</summary>',
    open(os.path.join(_adir2, 'section.html'), encoding='utf-8').read() + '      <details class="book-box"><summary>🔣 Description des symboles</summary>')
rep('/* ============ INIT ============ */',
    open(os.path.join(_adir2, 'carte-acteurs.js'), encoding='utf-8').read() + '/* ============ INIT ============ */')
rep("  el.style.display = on ? 'block' : 'none';\n  if(!on) return;\n", "  el.style.display = on ? 'block' : 'none';\n  if(!on) return;\n  caRenderPage();\n")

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
    'en deux temps : « Écouter et comprendre » (avec des sous-titres) puis « Activer ». L\'écran 16 commence par une introduction illustrée, puis la série Enfant, les cartes archétypes et les personas en entreprise, suivis de trois exemples d\'atelier pour 25 personnes (grande entreprise, Star Wars, hôpital) ; la grille 4 colonnes se lit avec le yin et le yang. Nouvel atelier indicateurs (KPI) relié aux acteurs et aux boucles. Nouvel écran <strong>CNV : du reproche à la demande</strong> (Écouter et comprendre, rubrique Dialoguer) : l\'essentiel de la CNV, deux boucles dessinées (Camille et Sam), lecture Watzlawick et Jung, exercice en 10 étapes avec alertes, synthèse, enregistrement dans le sujet actif et agent IA. Le site s\'ouvre en mode clair, sur un fond de carte blanc ; le bouton 🌙 / ☀️ en haut passe du clair au sombre. Le bouton ← en haut, le bouton Retour du navigateur et le geste retour du téléphone ramènent à '
    'l\'écran précédent ; chaque écran a sa propre adresse (par exemple <code>#formulation</code>).</p></div>')

open(dst, 'w', encoding='utf-8').write(s)
print('Version de l\'artefact :', art_version)
