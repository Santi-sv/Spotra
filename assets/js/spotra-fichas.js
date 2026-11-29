/* SPOTRA · Fichas (v2, 29/11/2026) — Fase 1 · v2: primera publicación en el Foro (30)
   - Saldo de fichas en Mi perfil (fila debajo de "Editar perfil / Compartir perfil").
   - Hoja "Tus fichas": saldo, insignias, cómo se ganan y últimos movimientos.
   - Cartel de bienvenida con SPOTRI, una sola vez por cuenta (user_metadata.fichas_welcome + teléfono).
   Las fichas las da SOLO el servidor; la app solo lee con la RPC fichas_me().
   Con el programa apagado, el servidor responde visible=false a todos menos al rol admin (vista previa).
   Textos propios en es / pt / en. */
(function(){
  'use strict';

  const B = () => window.SpotraBackend;
  const L = () => (window.SpotraI18n ? window.SpotraI18n.lang() : 'es');
  const pick = o => o[L()] || o.es;
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function locale(){ return L() === 'pt' ? 'pt-BR' : L() === 'en' ? 'en-US' : 'es-UY'; }
  const num = n => Number(n || 0).toLocaleString(locale());

  const IMG = 'assets/Spotri/';
  const SEEN_KEY = 'spotra_fichas_welcome_';
  const META_KEY = 'fichas_welcome';

  const COIN = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5.5" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 2"/><path d="M12 9.2v5.6M9.8 12h4.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const X_I = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const CHEV = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  const STAR = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z"/></svg>';

  /* ---------- textos ---------- */
  const TX = {
    fichas:   { es: 'Fichas', pt: 'Fichas', en: 'Tokens' },
    yours:    { es: 'Tus fichas', pt: 'Suas fichas', en: 'Your tokens' },
    founder:  { es: 'Fundador', pt: 'Fundador', en: 'Founder' },
    preview:  { es: 'Vista previa', pt: 'Pré-visualização', en: 'Preview' },
    previewNote: { es: 'Solo vos ves esto (admin). Los riders lo verán cuando se lance el programa.', pt: 'Só você vê isto (admin). Os riders vão ver quando o programa for lançado.', en: 'Only you see this (admin). Riders will see it when the program launches.' },
    redeem:   { es: 'Podés canjear desde el', pt: 'Você pode trocar a partir de', en: 'You can redeem from' },
    shopSoon: { es: 'La tienda para canjear llega pronto: stickers, remeras, buzos y descuentos en tiendas aliadas.', pt: 'A loja para trocar chega em breve: adesivos, camisetas, moletons e descontos em lojas parceiras.', en: 'The rewards shop is coming soon: stickers, tees, hoodies and discounts at partner shops.' },
    how:      { es: 'Cómo se ganan', pt: 'Como ganhar', en: 'How to earn' },
    last:     { es: 'Últimos movimientos', pt: 'Últimos movimentos', en: 'Recent activity' },
    none:     { es: 'Todavía no hay movimientos.', pt: 'Ainda não há movimentos.', en: 'No activity yet.' },
    close:    { es: 'Cerrar', pt: 'Fechar', en: 'Close' },
    later:    { es: 'Ahora no', pt: 'Agora não', en: 'Not now' },
    see:      { es: 'Ver mis fichas', pt: 'Ver minhas fichas', en: 'See my tokens' },
    wPill:    { es: 'Programa de fichas', pt: 'Programa de fichas', en: 'Token program' },
    wTitle:   { es: 'Tenés 100 fichas', pt: 'Você tem 100 fichas', en: 'You have 100 tokens' },
    wSub:     { es: 'Te las regalamos por estar en SPOTRA. Sumá más con spots, fotos y batallas, y canjealas por merch y descuentos.', pt: 'É um presente por estar no SPOTRA. Ganhe mais com spots, fotos e batalhas e troque por merch e descontos.', en: 'A gift for being on SPOTRA. Earn more with spots, photos and battles, and redeem them for merch and discounts.' },
    wFounder: { es: 'Además sos Fundador: estabas en SPOTRA desde antes del lanzamiento.', pt: 'Além disso, você é Fundador: estava no SPOTRA desde antes do lançamento.', en: 'You are also a Founder: you were on SPOTRA before the launch.' },
    wKeep:    { es: 'Para que no se venzan, usá la app al menos 4 días por semana.', pt: 'Para não vencerem, use o app pelo menos 4 dias por semana.', en: 'To keep them, use the app at least 4 days a week.' }
  };
  const t = k => pick(TX[k]);

  const HOW = [
    [150, { es: 'Spot nuevo aprobado', pt: 'Spot novo aprovado', en: 'New spot approved' }],
    [60,  { es: 'Primera foto de un spot sin fotos', pt: 'Primeira foto de um spot sem fotos', en: 'First photo of a spot without photos' }],
    [100, { es: 'Tu primera batalla (+18)', pt: 'Sua primeira batalha (+18)', en: 'Your first battle (18+)' }],
    [300, { es: 'Tu primera batalla ganada', pt: 'Sua primeira batalha vencida', en: 'Your first battle won' }],
    [40,  { es: 'Cada batalla ganada', pt: 'Cada batalha vencida', en: 'Each battle won' }],
    [50,  { es: 'Perfil completo', pt: 'Perfil completo', en: 'Complete profile' }],
    [30,  { es: 'Tu primera publicación en el Foro', pt: 'Sua primeira publicação no Fórum', en: 'Your first Forum post' }],
    [200, { es: '100 seguidores (y hasta 10.000 con 30.000)', pt: '100 seguidores (e até 10.000 com 30.000)', en: '100 followers (up to 10,000 at 30,000)' }]
  ];

  function reasonText(m){
    const n = m.name ? ': ' + m.name : '';
    switch(m.reason){
      case 'welcome': return pick({ es: 'Bienvenida', pt: 'Boas-vindas', en: 'Welcome' });
      case 'profile': return pick({ es: 'Perfil completo', pt: 'Perfil completo', en: 'Complete profile' });
      case 'spot': return pick({ es: 'Spot aprobado', pt: 'Spot aprovado', en: 'Spot approved' }) + n;
      case 'photo': return pick({ es: 'Primera foto', pt: 'Primeira foto', en: 'First photo' }) + n;
      case 'post_first': return pick({ es: 'Primera publicación', pt: 'Primeira publicação', en: 'First post' });
      case 'battle_first': return pick({ es: 'Primera batalla creada', pt: 'Primeira batalha criada', en: 'First battle created' });
      case 'battle_first_win': return pick({ es: 'Primera batalla ganada', pt: 'Primeira batalha vencida', en: 'First battle won' });
      case 'battle_win': return pick({ es: 'Batalla ganada', pt: 'Batalha vencida', en: 'Battle won' }) + n;
      case 'followers': return num(m.followers) + ' ' + pick({ es: 'seguidores', pt: 'seguidores', en: 'followers' });
      case 'admin': return pick({ es: 'Ajuste de SPOTRA', pt: 'Ajuste do SPOTRA', en: 'SPOTRA adjustment' }) + n;
      default: return 'SPOTRA';
    }
  }
  function dateText(v, withYear){
    const d = new Date(v);
    if(isNaN(d)) return '';
    return d.toLocaleDateString(locale(), withYear ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' });
  }

  /* ---------- datos ---------- */
  let data = null, uid = null, loading = null, lastLoad = 0;
  async function client(){ try { return B() && B().getClient ? await B().getClient() : null; } catch(e){ return null; } }
  async function load(force){
    if(loading) return loading;
    if(!force && data && Date.now() - lastLoad < 15000) return data;
    loading = (async () => {
      try {
        const c = await client();
        if(!c){ data = null; return null; }
        const { data: s } = await c.auth.getSession();
        const user = s && s.session && s.session.user;
        uid = user ? user.id : null;
        if(!uid){ data = null; return null; }
        const { data: r, error } = await c.rpc('fichas_me');
        if(error){ console.warn('[SPOTRA] fichas:', error.message); data = null; return null; }
        data = r && r.visible ? r : null;
        if(data) data._meta = (user.user_metadata || {})[META_KEY] === 1;
        lastLoad = Date.now();
        return data;
      } catch(e){ data = null; return null; }
      finally { loading = null; }
    })();
    return loading;
  }

  /* ---------- estilos ---------- */
  function css(){
    if(document.getElementById('fcCss')) return;
    const s = document.createElement('style');
    s.id = 'fcCss';
    s.textContent = `
.fc-row{margin-top:10px;width:100%;min-height:56px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:8px 12px 8px 10px;border-radius:14px;border:1px solid #252b25;background:#101410;color:#f5f7f4;font:inherit;text-align:left;cursor:pointer}
.fc-row .fc-coin{width:36px;height:36px;flex-shrink:0;border-radius:50%;background:rgba(116,255,58,.1);color:#74ff3a;display:flex;align-items:center;justify-content:center}
.fc-row .fc-coin svg{width:22px;height:22px}
.fc-row .fc-txt{display:flex;flex-direction:column;min-width:0;flex:1}
.fc-row .fc-lbl{font-size:12.5px;color:#8d968e}
.fc-row .fc-num{font:600 22px/1.05 var(--display);color:#74ff3a}
.fc-row .fc-chev{width:20px;height:20px;color:#8d968e;flex-shrink:0}
.fc-chip{display:inline-flex;align-items:center;gap:4px;flex-shrink:0;font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;color:#ffb878;border:1px solid rgba(255,154,61,.4);background:rgba(255,154,61,.06);white-space:nowrap}
.fc-chip svg{width:12px;height:12px}
.fc-chip.gr{color:#c9cfca;border-color:#2f372f;background:transparent}
#fcOv{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center}
#fcOv .fc-bg{position:absolute;inset:0;border:0;padding:0;background:rgba(0,0,0,.68);cursor:pointer}
.fc-sheet{position:relative;width:100%;max-width:520px;box-sizing:border-box;background:#0f130f;color:#f5f7f4;border-top:1px solid #252b25;border-radius:26px 26px 0 0;padding:26px 20px max(18px,calc(env(safe-area-inset-bottom) + 10px));display:flex;flex-direction:column;font-family:var(--body);animation:fcUp .28s ease-out;max-height:calc(100% - 60px)}
.fc-sheet.wel{max-height:calc(100% - 150px)}
.fc-sheet:focus{outline:none}
.fc-handle{position:absolute;top:9px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#2f372f}
.fc-x{position:absolute;top:14px;right:12px;width:44px;height:44px;border-radius:22px;border:0;background:#1a1f1a;color:#c9cfca;display:flex;align-items:center;justify-content:center;z-index:2;cursor:pointer}
.fc-x svg{width:20px;height:20px}
.fc-scroll{overflow-y:auto;min-height:0;display:flex;flex-direction:column;padding-right:4px;overscroll-behavior:contain}
.fc-img{position:absolute;right:64px;height:170px;width:auto;top:-140px;pointer-events:none}
.fc-pill{align-self:flex-start;font-size:13px;font-weight:800;color:#74ff3a;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid rgba(116,255,58,.35);max-width:calc(100% - 70px)}
.fc-h{margin:14px 0 0;max-width:80%;font-family:var(--display);font-size:30px;line-height:.95;text-transform:uppercase;overflow-wrap:anywhere}
.fc-h em{font-style:normal;color:#74ff3a}
.fc-sub{margin:8px 0 0;font-size:15px;line-height:1.45;color:#c9cfca}
.fc-note{margin:12px 0 0;font-size:13.5px;line-height:1.4;color:#aab2ab}
.fc-big{margin-top:16px;display:flex;align-items:center;gap:12px}
.fc-big .fc-coin{width:56px;height:56px;border-radius:50%;background:rgba(116,255,58,.1);color:#74ff3a;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.fc-big .fc-coin svg{width:34px;height:34px}
.fc-big b{font:600 46px/1 var(--display);color:#74ff3a;overflow-wrap:anywhere}
.fc-big span{display:block;font-size:13px;color:#8d968e;margin-top:2px}
.fc-chips{margin-top:12px;display:flex;flex-wrap:wrap;gap:6px}
.fc-box{margin-top:14px;border-radius:14px;border:1px solid #252b25;background:#121712;padding:12px 14px;font-size:13.5px;line-height:1.4;color:#c9cfca}
.fc-box.pv{border-color:rgba(255,154,61,.35);color:#ffd2a8}
.fc-sec{margin:20px 0 6px;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#8d968e}
.fc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.fc-list li{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #1c221c;font-size:14.5px;line-height:1.3}
.fc-list li:last-child{border-bottom:0}
.fc-list .fc-l{flex:1;min-width:0;overflow-wrap:anywhere}
.fc-list .fc-l small{display:block;font-size:12.5px;color:#8d968e;margin-top:2px}
.fc-list .fc-a{font-weight:800;color:#74ff3a;white-space:nowrap}
.fc-list .fc-a.neg{color:#ff8a7a}
.fc-acts{margin-top:18px;display:flex;flex-direction:column;gap:6px;flex-shrink:0}
.fc-go{height:52px;border-radius:14px;border:0;background:#74ff3a;color:#071006;font:800 16px var(--body);cursor:pointer}
.fc-later{height:44px;border:0;background:transparent;color:#aab2ab;font:700 14px var(--body);cursor:pointer}
@keyframes fcUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@media (min-width:700px){#fcOv{align-items:center}.fc-sheet{border-radius:26px;border:1px solid #252b25}.fc-sheet.wel{margin-top:150px}}
@media (max-width:360px){.fc-h{font-size:26px}.fc-img{height:146px;top:-118px;right:58px}.fc-sheet{padding-left:16px;padding-right:16px}.fc-big b{font-size:40px}}
@media (prefers-reduced-motion:reduce){.fc-sheet{animation:none}}
`;
    document.head.appendChild(s);
  }

  /* ---------- fila en Mi perfil ---------- */
  function paintRow(){
    const host = document.querySelector('#pfMine .pf-actions');
    let row = document.getElementById('fcRow');
    if(!data || !host){ if(row) row.remove(); return; }
    css();
    if(!row){
      row = document.createElement('button');
      row.type = 'button';
      row.id = 'fcRow';
      row.className = 'fc-row';
      row.dataset.fichasOpen = '1';
      host.insertAdjacentElement('afterend', row);
    }
    const founder = (data.badges || []).indexOf('fundador') !== -1;
    row.setAttribute('aria-label', t('fichas') + ': ' + num(data.balance));
    row.innerHTML = `<span class="fc-coin">${COIN}</span>
      <span class="fc-txt"><span class="fc-lbl">${esc(t('fichas'))}</span><span class="fc-num">${esc(num(data.balance))}</span></span>
      ${founder ? `<span class="fc-chip">${STAR}${esc(t('founder'))}</span>` : ''}
      ${data.preview ? `<span class="fc-chip gr">${esc(t('preview'))}</span>` : ''}
      <span class="fc-chev">${CHEV}</span>`;
  }

  /* ---------- hojas ---------- */
  let lastFocus = null, kind = null;
  function close(){
    const ov = document.getElementById('fcOv');
    if(!ov) return;
    ov.remove();
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey, true);
    kind = null;
    if(lastFocus && lastFocus.focus && document.contains(lastFocus)) try { lastFocus.focus(); } catch(e){}
  }
  function onKey(e){
    if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
    if(e.key === 'Tab'){
      const ov = document.getElementById('fcOv');
      const f = ov ? [...ov.querySelectorAll('.fc-sheet button')] : [];
      if(!f.length) return;
      const i = f.indexOf(document.activeElement);
      if(e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); }
      else if(!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
    }
  }
  function mount(cls, inner, labelId){
    css();
    close();
    const ov = document.createElement('div');
    ov.id = 'fcOv';
    ov.innerHTML = `<button type="button" class="fc-bg" data-fc="close" tabindex="-1" aria-label="${esc(t('close'))}"></button>
      <section class="fc-sheet ${cls}" role="dialog" aria-modal="true" aria-labelledby="${labelId}" tabindex="-1">${inner}</section>`;
    lastFocus = document.activeElement;
    document.body.appendChild(ov);
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
    const sheet = ov.querySelector('.fc-sheet');
    try { sheet.focus({ preventScroll: true }); } catch(e){ sheet.focus(); }
  }

  function openDetail(){
    if(!data) return;
    const founder = (data.badges || []).indexOf('fundador') !== -1;
    const moves = data.moves || [];
    const box = data.preview
      ? `<div class="fc-box pv">${esc(t('previewNote'))}</div>`
      : `<div class="fc-box">${data.redeem_from ? esc(t('redeem')) + ' <b>' + esc(dateText(data.redeem_from, true)) + '</b>. ' : ''}${esc(t('shopSoon'))}</div>`;
    mount('det', `<span class="fc-handle" aria-hidden="true"></span>
      <button type="button" class="fc-x" data-fc="close" aria-label="${esc(t('close'))}">${X_I}</button>
      <div class="fc-scroll">
        <h2 id="fcTitle" class="fc-h">${esc(t('yours'))}</h2>
        <div class="fc-big"><span class="fc-coin">${COIN}</span><div><b>${esc(num(data.balance))}</b><span>${esc(t('fichas'))}</span></div></div>
        ${founder || data.preview ? `<div class="fc-chips">${founder ? `<span class="fc-chip">${STAR}${esc(t('founder'))}</span>` : ''}${data.preview ? `<span class="fc-chip gr">${esc(t('preview'))}</span>` : ''}</div>` : ''}
        ${box}
        <h3 class="fc-sec">${esc(t('last'))}</h3>
        ${moves.length ? `<ul class="fc-list">${moves.map(m => `<li><span class="fc-l">${esc(reasonText(m))}<small>${esc(dateText(m.at))}</small></span><span class="fc-a${m.amount < 0 ? ' neg' : ''}">${m.amount > 0 ? '+' : ''}${esc(num(m.amount))}</span></li>`).join('')}</ul>` : `<p class="fc-note">${esc(t('none'))}</p>`}
        <h3 class="fc-sec">${esc(t('how'))}</h3>
        <ul class="fc-list">${HOW.map(h => `<li><span class="fc-l">${esc(pick(h[1]))}</span><span class="fc-a">+${esc(num(h[0]))}</span></li>`).join('')}</ul>
      </div>`, 'fcTitle');
    kind = 'detail';
  }

  function openWelcome(){
    if(!data) return;
    const founder = (data.badges || []).indexOf('fundador') !== -1;
    mount('wel', `<img class="fc-img" src="${IMG}spotri-hola.webp" alt="">
      <span class="fc-handle" aria-hidden="true"></span>
      <button type="button" class="fc-x" data-fc="close" aria-label="${esc(t('close'))}">${X_I}</button>
      <div class="fc-scroll">
        <span class="fc-pill">${esc(t('wPill'))}</span>
        <h2 id="fcWTitle" class="fc-h">${esc(t('wTitle')).replace('100', '<em>100</em>')}</h2>
        <p class="fc-sub">${esc(t('wSub'))}</p>
        ${founder ? `<div class="fc-chips"><span class="fc-chip">${STAR}${esc(t('founder'))}</span></div><p class="fc-note">${esc(t('wFounder'))}</p>` : ''}
        <p class="fc-note">${esc(t('wKeep'))}</p>
      </div>
      <div class="fc-acts"><button type="button" class="fc-go" data-fc="detail">${esc(t('see'))}</button>
        <button type="button" class="fc-later" data-fc="close">${esc(t('later'))}</button></div>`, 'fcWTitle');
    kind = 'welcome';
  }

  document.addEventListener('click', e => {
    if(e.target.closest('[data-fichas-open]')){ e.preventDefault(); load(true).then(() => { paintRow(); openDetail(); }); return; }
    const el = e.target.closest('#fcOv [data-fc]');
    if(!el) return;
    if(el.dataset.fc === 'detail'){ openDetail(); return; }
    close();
  });

  /* ---------- cartel de bienvenida: una sola vez ---------- */
  function seen(){
    if(!uid) return true;
    if(data && data._meta) return true;
    try { return localStorage.getItem(SEEN_KEY + uid) === '1'; } catch(e){ return false; }
  }
  async function markSeen(){
    try { localStorage.setItem(SEEN_KEY + uid, '1'); } catch(e){}
    try { const c = await client(); if(c) await c.auth.updateUser({ data: { [META_KEY]: 1 } }); } catch(e){}
  }
  function shown(el){
    if(!el.getClientRects().length) return false;
    if(getComputedStyle(el).visibility === 'hidden') return false;
    for(let n = el; n && n !== document.body; n = n.parentElement){ if(parseFloat(getComputedStyle(n).opacity) < 0.05) return false; }
    return true;
  }
  function blocked(){
    if(document.visibilityState === 'hidden') return true;
    if(document.body.classList.contains('spotri-open')) return true;
    if(document.body.classList.contains('auth-mode')) return true;
    if(document.querySelector('#modalBg.open, .bt-ov.open, #spotSheet.open, #cxOv, #fcOv')) return true;
    if([...document.querySelectorAll('[aria-modal="true"]')].some(shown)) return true;
    return /^admin/.test((location.hash || '').slice(1));
  }
  let welcomeRunning = false;
  async function maybeWelcome(){
    if(welcomeRunning || !data || !data.has_welcome || seen()) return;
    welcomeRunning = true;
    try {
      for(let i = 0; i < 12 && blocked(); i++) await new Promise(r => setTimeout(r, 5000));
      if(blocked() || !data || seen()) return;
      await markSeen();
      openWelcome();
    } finally { welcomeRunning = false; }
  }

  /* ---------- arranque ---------- */
  async function refresh(force){
    await load(force);
    paintRow();
    maybeWelcome();
  }
  function boot(){
    let n = 0;
    const wait = () => {
      if(document.body && document.body.dataset.authReady === '1'){ setTimeout(() => refresh(true), 2500); return; }
      if(++n < 40) setTimeout(wait, 500);
    };
    wait();
    /* al entrar a Mi perfil se actualiza el saldo */
    const view = document.querySelector('[data-view="profile"]');
    if(view && window.MutationObserver){
      new MutationObserver(() => { if(view.classList.contains('active')) refresh(false); }).observe(view, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('spotra-lang', () => { paintRow(); if(kind === 'detail') openDetail(); });
  }
  let viaLink = false;
  try { viaLink = new URLSearchParams(location.search).has('battle'); } catch(e){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  if(viaLink) welcomeRunning = true;   /* entró por un link a una batalla: no interrumpimos con el cartel en esta visita */

  window.SpotraFichas = {
    refresh: () => refresh(true),
    open: () => load(true).then(() => { paintRow(); openDetail(); }),
    previewWelcome: () => load(true).then(() => { if(data) openWelcome(); }),
    close,
    data: () => data
  };
})();
