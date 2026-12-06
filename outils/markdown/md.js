/* ============ MISE EN FORME DU MARKDOWN (ajouté par le site : outils/markdown/) ============ */
/* Affiche le résultat des agents IA mis en forme (titres, gras, listes, tableaux) sur la même page.
   Le texte est d'abord échappé : aucun HTML venu de l'agent n'est interprété. Liens : http(s) seulement. */
function mdInline(s){
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function mdRender(text){
  const lines = escapeHtml(String(text || '')).replace(/\r/g, '').split('\n');
  const out = []; let i = 0, para = [];
  const flush = () => { if(para.length){ out.push('<p>' + mdInline(para.join('<br>')) + '</p>'); para = []; } };
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  while(i < lines.length){
    const l = lines[i];
    if(!l.trim()){ flush(); i++; continue; }
    let m;
    if((m = l.match(/^\s*(#{1,6})\s+(.*)$/))){ flush(); const n = Math.min(6, m[1].length + 2); out.push(`<h${n} class="md-h">${mdInline(m[2].replace(/\s#+\s*$/, ''))}</h${n}>`); i++; continue; }
    if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)){ flush(); out.push('<hr>'); i++; continue; }
    if(/^\s*\|.*\|\s*$/.test(l) && i+1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i+1])){
      flush(); const head = cells(l); i += 2; const rows = [];
      while(i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])){ rows.push(cells(lines[i])); i++; }
      out.push('<div class="md-scroll"><table class="md-table"><thead><tr>' + head.map(c => `<th scope="col">${mdInline(c)}</th>`).join('') + '</tr></thead><tbody>'
        + rows.map(r => '<tr>' + r.map(c => `<td>${mdInline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if(/^\s*&gt;\s?/.test(l)){ flush(); const q = []; while(i < lines.length && /^\s*&gt;\s?/.test(lines[i])){ q.push(lines[i].replace(/^\s*&gt;\s?/, '')); i++; } out.push('<blockquote>' + mdInline(q.join('<br>')) + '</blockquote>'); continue; }
    if(/^\s*([-*+]|\d+[.)])\s+/.test(l)){
      flush(); const ordered = /^\s*\d+[.)]\s+/.test(l); const items = [];
      while(i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])){
        let it = lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, ''); i++;
        while(i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])){ it += '<br>' + lines[i].trim(); i++; }
        items.push('<li>' + mdInline(it) + '</li>');
      }
      out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>'));
      continue;
    }
    para.push(l.trim()); i++;
  }
  flush();
  return out.join('\n');
}
function mdShow(mode){
  const v = document.getElementById('skillMarkdownView'), t = document.getElementById('skillMarkdownText');
  if(!v || !t) return;
  const rendu = mode !== 'brut';
  v.style.display = rendu ? 'block' : 'none'; t.style.display = rendu ? 'none' : 'block';
  document.getElementById('mdBtnRendu').classList.toggle('on', rendu);
  document.getElementById('mdBtnBrut').classList.toggle('on', !rendu);
}
