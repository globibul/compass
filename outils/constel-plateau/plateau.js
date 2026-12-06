/* ============ CONSTELLATIONS : plateau conservé et affiché à côté de l'analyse (ajouté par le site : outils/constel-plateau/) ============ */
/* Le plateau (jetons et observations) est enregistré sur l'appareil. Quand on l'envoie à l'analyse,
   une copie figée accompagne l'écran « Cartes des acteurs » : on lit l'analyse en gardant la carte sous les yeux. */
let coLoaded = false, coSent = null, coSaveTimer = null;
async function coEnsureLoaded(){
  if(!coLoaded){
    coLoaded = true;
    const v = await storeGet('constel:state');
    if(v && typeof v === 'object'){
      if(Array.isArray(v.tokens) && !coTokens.length) coTokens = v.tokens.filter(t => t && typeof t.n === 'string').slice(0, 12);
      const o = document.getElementById('coObs');
      if(o && !o.value && typeof v.obs === 'string') o.value = v.obs;
      if(v.sent && Array.isArray(v.sent.tokens)) coSent = v.sent;
    }
  }
}
function coPersist(){
  if(!coLoaded) return;
  clearTimeout(coSaveTimer);
  coSaveTimer = setTimeout(() => {
    const o = document.getElementById('coObs');
    storeSet('constel:state', {tokens: coTokens, obs: o ? o.value : '', sent: coSent});
  }, 400);
}
function coSnapshot(){
  const o = document.getElementById('coObs');
  coSent = {tokens: JSON.parse(JSON.stringify(coTokens)), obs: o ? o.value.trim() : '', at: new Date().toISOString()};
  coPersist();
}
function coMarkup(tokens){
  return '<rect x="2" y="2" width="396" height="396" rx="14" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/>' +
    tokens.map((t,i) => `<g transform="translate(${t.x} ${t.y})"><g transform="rotate(${t.a})"><path d="M0 -37L10 -21H-10Z" fill="var(--accent2)"/></g><circle r="22" fill="var(--panel)" stroke="var(--brand)" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${i+1}</text><text y="${t.a>=135&&t.a<=225?-30:38}" text-anchor="middle" font-size="12" fill="var(--ink)">${escapeHtml(t.n)}</text></g>`).join('');
}
async function coPinRender(){
  await coEnsureLoaded();
  const pin = document.getElementById('coPin'), split = document.getElementById('coSplit');
  if(!pin || !split) return;
  const show = !!(activeSkill && activeSkill.id === 'skill-stakeholders' && coSent && coSent.tokens.length);
  pin.hidden = !show; split.classList.toggle('on', show);
  if(!show){ pin.innerHTML = ''; return; }
  let quand = '';
  try{ quand = new Date(coSent.at).toLocaleString('fr-FR', {dateStyle:'short', timeStyle:'short'}); }catch(e){}
  pin.innerHTML = `<details class="card co-pin" open><summary><strong>✳️ Plateau envoyé à l'analyse</strong>${quand ? ` <span class="co-pin-date">(${escapeHtml(quand)})</span>` : ''}</summary>
    <svg viewBox="0 0 400 400" role="img" aria-label="Plateau de constellation envoyé à l'analyse : ${coSent.tokens.map((t,i) => (i+1) + ' ' + escapeHtml(t.n)).join(', ')}" class="co-pin-svg">${coMarkup(coSent.tokens)}</svg>
    <ol class="co-pin-list">${coSent.tokens.map(t => `<li>${escapeHtml(t.n)}</li>`).join('')}</ol>
    ${coSent.obs ? `<p class="co-pin-obs"><strong>Observations :</strong> ${escapeHtml(coSent.obs)}</p>` : ''}
    <div class="row-btns"><button class="btn ghost small" onclick="goTo('constel')">↩ Revenir au plateau</button><button class="btn ghost small" onclick="coUnpin()">Ne plus l'afficher ici</button></div>
  </details>`;
}
function coUnpin(){ coSent = null; coPersist(); coPinRender(); showToast('Le plateau reste disponible dans Constellations'); }
