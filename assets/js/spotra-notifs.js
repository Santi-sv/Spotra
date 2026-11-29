/* SPOTRA · Notificaciones de la campana
   Avisos que crea el servidor: alguien te siguió, le dio me gusta o comentó tu publicación, se sumó a tu sesión.
   Punto rojo con la cantidad sin leer; al abrir la campana se marcan como leídas.
   29/11/2026 (v6): aviso del Market "X personas vieron tu publicación en los últimos 3 días"; al tocarlo se abre el producto.
   18/11/2026 (v5): avisos del Market (te vendieron algo: confirmalo / calificá la venta); al tocarlos se abre la hoja.
   16/11/2026 (v4): avisos de Batallas (aceptaron tu batalla / terminó tu batalla); al tocarlos se abre la batalla.
   24/10/2026 (v3): solicitudes para seguir a un menor (Aceptar / Rechazar en la misma campana)
   y aviso "aceptó tu solicitud". */
(function(){
  const B = () => window.SpotraBackend;
  let uid = null;
  let items = [];
  const $ = id => document.getElementById(id);
  const t = s => (window.SpotraI18n ? window.SpotraI18n.t(s) : s);
  const lang = () => (window.SpotraI18n ? window.SpotraI18n.lang() : 'es');
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  async function db(){ return B() && B().getClient ? await B().getClient() : null; }

  function ago(iso){
    const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000)), L = lang();
    if(m < 60) return ({ es: `hace ${m} min`, pt: `há ${m} min`, en: `${m} min ago` })[L];
    const h = Math.round(m / 60);
    if(h < 24) return ({ es: `hace ${h} h`, pt: `há ${h} h`, en: `${h} h ago` })[L];
    const d = Math.round(h / 24);
    return ({ es: `hace ${d} d`, pt: `há ${d} d`, en: `${d} d ago` })[L];
  }
  function text(n){
    const who = `<b>@${esc(n.actor_name || 'rider')}</b>`, L = lang();
    const snippet = n.ref_text ? ` <span class="nt-q">"${esc(String(n.ref_text).slice(0, 50))}"</span>` : '';
    if(n.kind === 'follow_request') return ({ es: `${who} quiere seguirte`, pt: `${who} quer te seguir`, en: `${who} wants to follow you` })[L];
    if(n.kind === 'follow_accept') return ({ es: `${who} aceptó tu solicitud para seguirlo`, pt: `${who} aceitou sua solicitação`, en: `${who} accepted your follow request` })[L];
    if(n.kind === 'follow') return ({ es: `${who} empezó a seguirte`, pt: `${who} começou a te seguir`, en: `${who} started following you` })[L];
    if(n.kind === 'like') return ({ es: `${who} le dio me gusta a tu publicación`, pt: `${who} curtiu seu post`, en: `${who} liked your post` })[L] + snippet;
    if(n.kind === 'comment') return ({ es: `${who} comentó:`, pt: `${who} comentou:`, en: `${who} commented:` })[L] + snippet;
    if(n.kind === 'spot_approved') return ({ es: `Tu spot <b>${esc(n.ref_text || '')}</b> fue aprobado y ya está en el mapa`, pt: `Seu spot <b>${esc(n.ref_text || '')}</b> foi aprovado e já está no mapa`, en: `Your spot <b>${esc(n.ref_text || '')}</b> was approved and is on the map` })[L];
    if(n.kind === 'session_join') return ({ es: `${who} se sumó a tu sesión en ${esc(n.ref_text || 'tu spot')}`, pt: `${who} entrou na sua sessão em ${esc(n.ref_text || 'seu spot')}`, en: `${who} joined your session at ${esc(n.ref_text || 'your spot')}` })[L];
    if(n.kind === 'battle_accept') return ({ es: `${who} aceptó tu batalla. Ya se puede votar`, pt: `${who} aceitou sua batalha. Já dá para votar`, en: `${who} accepted your battle. Voting is open` })[L] + snippet;
    if(n.kind === 'market_confirm') return ({ es: `${who} dice que te vendió algo. ¿Lo compraste?`, pt: `${who} diz que te vendeu algo. Você comprou?`, en: `${who} says they sold you something. Did you buy it?` })[L] + snippet;
    if(n.kind === 'market_rate') return ({ es: `${who} confirmó la compra. Calificalo`, pt: `${who} confirmou a compra. Avalie`, en: `${who} confirmed the purchase. Rate them` })[L] + snippet;
    if(n.kind === 'market_views'){
      const c = Math.max(1, Number(n.ref_count) || 1), q = `<b>${esc(String(n.ref_text || '').slice(0, 50))}</b>`;
      return (c === 1
        ? ({ es: `<b>1 persona</b> vio tu publicación ${q} en los últimos 3 días`, pt: `<b>1 pessoa</b> viu seu anúncio ${q} nos últimos 3 dias`, en: `<b>1 person</b> saw your listing ${q} in the last 3 days` })
        : ({ es: `<b>${c} personas</b> vieron tu publicación ${q} en los últimos 3 días`, pt: `<b>${c} pessoas</b> viram seu anúncio ${q} nos últimos 3 dias`, en: `<b>${c} people</b> saw your listing ${q} in the last 3 days` }))[L];
    }
    if(n.kind === 'battle_result') return ({ es: `Terminó tu batalla contra ${who}. Mirá el resultado`, pt: `Sua batalha contra ${who} terminou. Veja o resultado`, en: `Your battle against ${who} is over. See the result` })[L] + snippet;
    return who;
  }
  const ICON = {
    follow: '<path d="M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6"/>',
    follow_request: '<path d="M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6"/>',
    follow_accept: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    like: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    comment: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    spot_approved: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    session_join: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Z"/><circle cx="12" cy="9" r="2.4"/>',
    battle_accept: '<path d="M5 4l9 9M14 4l-3 3M4 14l6 6M19 4 8 15M16 14l4 4M14 20l6-6"/>',
    battle_result: '<path d="M5 4l9 9M14 4l-3 3M4 14l6 6M19 4 8 15M16 14l4 4M14 20l6-6"/>',
    market_confirm: '<path d="M5 8h14l-1 12H6Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    market_views: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    market_rate: '<path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8Z"/>'
  };

  function paintDot(){
    const btn = $('notifBtn');
    if(!btn) return;
    const unread = items.filter(n => !n.read_at).length;
    let dot = btn.querySelector('.nt-dot');
    if(unread){
      if(!dot){ dot = document.createElement('span'); dot.className = 'nt-dot'; btn.appendChild(dot); }
      dot.textContent = unread > 9 ? '9+' : unread;
    } else if(dot) dot.remove();
  }

  function render(){
    const box = $('notifList');
    if(!box) return;
    if(!items.length){ box.innerHTML = `<div class="nt-empty">${esc(t('Sin novedades por ahora.'))}</div>`; return; }
    box.innerHTML = items.map(n => {
      const av = n.actor_avatar ? `style="background-image:url('${esc(n.actor_avatar)}')"` : '';
      if(n.kind === 'spot_approved' || n.kind === 'market_views') n.actor_name = 'SPOTRA';
      const avHTML = `<span class="nt-av${n.actor_avatar ? ' has-img' : ''}" ${av}>${n.actor_avatar ? '' : esc(String(n.actor_name || 'R').charAt(0).toUpperCase())}<i class="nt-k nt-${esc(n.kind)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICON[n.kind] || ''}</svg></i></span>`;
      if(n.kind === 'follow_request' && n.actor_id){
        const L = lang();
        return `<div class="nt-item nt-reqrow${n.read_at ? '' : ' unread'}">
          <button type="button" class="nt-reqwho" data-nt="${esc(n.id)}">${avHTML}<span class="nt-tx">${text(n)}<small>${esc(ago(n.created_at))}</small></span></button>
          <span class="nt-reqbtns"><button type="button" class="fl-btn main" data-freq-accept="${esc(n.actor_id)}">${esc(({ es: 'Aceptar', pt: 'Aceitar', en: 'Accept' })[L])}</button><button type="button" class="fl-btn ghost" data-freq-reject="${esc(n.actor_id)}">${esc(({ es: 'Rechazar', pt: 'Recusar', en: 'Decline' })[L])}</button></span></div>`;
      }
      return `<button type="button" class="nt-item${n.read_at ? '' : ' unread'}" data-nt="${esc(n.id)}">
        ${avHTML}
        <span class="nt-tx">${text(n)}<small>${esc(ago(n.created_at))}</small></span></button>`;
    }).join('');
  }

  async function load(){
    const c = await db();
    if(!c) return;
    try { uid = await B().getUserId(); } catch(e){ uid = null; }
    if(!uid){ items = []; paintDot(); render(); return; }
    const { data, error } = await c.from('notifications').select('id, kind, actor_id, actor_name, actor_avatar, ref_id, ref_text, ref_count, created_at, read_at').order('created_at', { ascending: false }).limit(40);
    if(error) return;
    items = data || [];
    paintDot(); render();
  }

  async function markRead(){
    if(!items.some(n => !n.read_at)) return;
    const c = await db();
    if(!c || !uid) return;
    const now = new Date().toISOString();
    await c.from('notifications').update({ read_at: now }).eq('profile_id', uid).is('read_at', null);
    items.forEach(n => { if(!n.read_at) n.read_at = now; });
    paintDot();
    setTimeout(render, 1500);
  }

  function closePanel(){
    const p = $('notifPanel'), b = $('notifBtn');
    if(p) p.classList.remove('open');
    if(b) b.setAttribute('aria-expanded', 'false');
  }

  // el botón de la campana frena la propagación, por eso se escucha en captura
  document.addEventListener('click', e => {
    if(e.target.closest('#notifBtn')) setTimeout(() => { const p = $('notifPanel'); if(p && p.classList.contains('open')){ render(); markRead(); } }, 60);
  }, true);
  document.addEventListener('click', e => {
    const it = e.target.closest('[data-nt]');
    if(!it) return;
    const n = items.find(x => x.id === it.dataset.nt);
    if(!n) return;
    closePanel();
    if((n.kind === 'follow' || n.kind === 'follow_request' || n.kind === 'follow_accept') && n.actor_id && window.SpotraRiders){ window.SpotraRiders.open(n.actor_id); return; }
    if((n.kind === 'like' || n.kind === 'comment') && n.ref_id){
      if(window.setRoute) window.setRoute('community');
      setTimeout(() => { if(window.SpotraForum && window.SpotraForum.openPostById) window.SpotraForum.openPostById(n.ref_id); }, 900);
      return;
    }
    if((n.kind === 'market_confirm' || n.kind === 'market_rate') && n.ref_id && window.SpotraMarketRating){ window.SpotraMarketRating.openSale(n.ref_id); return; }
    if(n.kind === 'market_views' && n.ref_id && window.SpotraMarket){ window.SpotraMarket.openById(n.ref_id); return; }
    if((n.kind === 'battle_accept' || n.kind === 'battle_result') && n.ref_id && window.SpotraBattles){ window.SpotraBattles.openById(n.ref_id); return; }
    if((n.kind === 'session_join' || n.kind === 'spot_approved') && window.setRoute) window.setRoute('map');
  });

  // estilos de la fila de solicitud (van acá para no tocar index.html)
  (function css(){
    if(document.getElementById('spotraNotifsCss')) return;
    const st = document.createElement('style');
    st.id = 'spotraNotifsCss';
    st.textContent = '.nt-reqrow{flex-wrap:wrap}'
      + '.nt-reqwho{flex:1;min-width:0;display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;color:inherit;text-align:left;cursor:pointer}'
      + '.nt-reqbtns{display:flex;gap:6px;width:100%;padding-left:56px}'
      + '.nt-reqbtns .fl-btn{flex:1}'
      + '.nt-market_views{background:#2ee84d;color:#06130a}'
      + '.nt-follow_request{background:#5aa9ff}.nt-follow_accept{background:#2ee84d;color:#06130a}';
    document.head.appendChild(st);
  })();

  window.addEventListener('spotra-user', load);
  setTimeout(load, 2200);
  setInterval(() => { if(!document.hidden) load(); }, 60000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) load(); });
  window.SpotraNotifs = { load };
})();
