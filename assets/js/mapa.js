/* Mini mapa com radar: mostra os pontos do local, onde a pessoa está e para onde ela olha.
   Desenho, posições e rumos ficam em mapas.js. Local sem mapa ali não mostra nada. */
window.MiniMapa = function (app, irPara, aoMudar = () => {}) { // aoMudar(aberto): avisa quando abre ou fecha
  const { I, RAIZ } = UI, el = document.createElement('section'), abrir = document.createElement('button');
  el.id = 'mapa'; el.hidden = true; el.setAttribute('aria-label', 'Mapa do local');
  el.innerHTML = `<div class="mapa-topo"><p aria-live="off"><small></small><b></b></p><button class="bt-ic" data-tam>${I.tela}</button><button class="bt-ic" data-sair aria-label="Fechar o mapa" title="Fechar o mapa">${I.fechar}</button></div>
    <div class="mapa-area"><img alt="" draggable="false"><svg class="mapa-trilhas" preserveAspectRatio="none" aria-hidden="true"><path/></svg><div class="mapa-pontos"></div>
    <div class="mapa-eu"><svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><radialGradient id="mapa-luz" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="58"><stop offset="0" stop-color="#fc0" stop-opacity=".95"/><stop offset="1" stop-color="#fc0" stop-opacity=".42"/></radialGradient></defs><path fill="url(#mapa-luz)" stroke="#08325e" stroke-opacity=".8" stroke-width="1.6" stroke-linejoin="round"/></svg><i></i></div><span class="mapa-norte" title="Norte">N</span></div>`;
  abrir.className = 'bt'; abrir.id = 'mapa-abrir'; abrir.hidden = true; abrir.innerHTML = `${I.mapa}<span>Mapa</span>`; app.append(el, abrir);
  const $ = s => el.querySelector(s), area = $('.mapa-area'), cone = $('.mapa-eu svg'), luz = $('.mapa-eu path');
  const guarda = v => { try { if (v === undefined) return localStorage.vvMapa; localStorage.vvMapa = v; } catch (e) {} };
  let m = null, local, atual, cel = () => app.classList.contains('cel'), aberto = guarda() ? guarda() !== 'fechado' : !matchMedia('(max-width: 760px), (max-height: 500px)').matches, grande = false, perto = null, ultimo = '';

  const lugar = ([x, y]) => [(x - m.quadro[0]) / m.quadro[2] * 100, (m.quadro[1] - y) / m.quadro[3] * 100];
  const por = (e, id) => { const [x, y] = lugar(m.pontos[id]); e.style.left = x + '%'; e.style.top = y + '%'; };
  function texto() { const p = local.pontos.find(p => p.id === (perto || atual)); $('small').textContent = perto && perto !== atual ? 'Ir para' : 'Você está em'; $('b').textContent = p ? p.nome : ''; }
  function mostrar() { el.hidden = !m || !aberto; abrir.hidden = !m || aberto; el.classList.toggle('grande', grande); const t = grande ? 'Diminuir o mapa' : 'Ampliar o mapa', b = $('[data-tam]'); b.title = t; b.setAttribute('aria-label', t); aoMudar(!el.hidden); }
  function marcar(id) { if (id === perto) return; perto = id; el.querySelectorAll('.mapa-pontos i').forEach(i => i.classList.toggle('perto', i.dataset.id === id)); area.style.cursor = id && id !== atual ? 'pointer' : ''; texto(); }
  // o ponto mais próximo do cursor ou do dedo, para não exigir mira nas bolinhas pequenas
  function achar(e, alcance) { const r = area.getBoundingClientRect(); let melhor = null, d = alcance;
    for (const p of local.pontos) { if (!m.pontos[p.id]) continue; const [x, y] = lugar(m.pontos[p.id]), k = Math.hypot(r.left + x * r.width / 100 - e.clientX, r.top + y * r.height / 100 - e.clientY); if (k < d) { d = k; melhor = p.id; } } return melhor; }
  area.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') marcar(achar(e, 18)); });
  area.addEventListener('pointerleave', () => marcar(null));
  area.addEventListener('click', e => { if (cel() && !grande) { grande = true; return mostrar(); } /* no celular, o mapa pequeno só abre o grande */ const id = achar(e, 24); marcar(null); if (id && id !== atual && cel()) { grande = false; mostrar(); } if (id && id !== atual) irPara(local.pontos.find(p => p.id === id)); });
  $('[data-tam]').onclick = () => { grande = !grande; mostrar(); };
  $('[data-sair]').onclick = () => { aberto = grande = false; guarda('fechado'); mostrar(); if (!cel()) abrir.focus(); };
  abrir.onclick = () => { aberto = true; guarda('aberto'); mostrar(); $('[data-sair]').focus(); };

  return {
    alternar() { aberto = !aberto; grande = false; guarda(aberto ? 'aberto' : 'fechado'); mostrar(); },
    ponto(l, p) {
      if (l !== local) {
        local = l; m = (window.VV_MAPAS || {})[l.slug] || null; mostrar(); if (!m) return;
        $('img').src = RAIZ + m.desenho; area.style.aspectRatio = m.quadro[2] + '/' + m.quadro[3]; el.style.setProperty('--prop', m.quadro[2] / m.quadro[3]); const n = $('.mapa-norte'); n.hidden = m.norte === false; n.style.rotate = (m.norte || 0) + 'deg'; $('.mapa-trilhas').setAttribute('viewBox', '0 0 100 100');
        const chao = id => m.pontos[id] && !id.startsWith('001_'), feito = new Set(m.semLinha); let d = '';
        for (const a of l.pontos) for (const s of chao(a.id) ? VV_SETAS[a.id] || [] : []) { const k = [a.id, s[0]].sort().join(); if (!chao(s[0]) || feito.has(k)) continue; feito.add(k); d += `M${lugar(m.pontos[a.id])}L${lugar(m.pontos[s[0]])}`; }
        $('.mapa-trilhas path').setAttribute('d', d);
        $('.mapa-pontos').replaceChildren(...l.pontos.filter(q => m.pontos[q.id]).map(q => { const i = document.createElement('i'); i.dataset.id = q.id; if (!chao(q.id)) i.className = 'ar'; por(i, q.id); return i; }));
      }
      if (!m) return; atual = p.id; perto = null; ultimo = ''; const eu = $('.mapa-eu'); eu.hidden = !m.pontos[atual]; if (!eu.hidden) por(eu, atual);
      el.querySelectorAll('.mapa-pontos i').forEach(i => i.classList.toggle('aqui', i.dataset.id === atual)); texto();
    },
    // giro da câmera na panorâmica, zoom vertical e proporção da tela -> cone no mapa
    olhar(giro, zoom, prop) {
      if (!m || !aberto || !m.pontos[atual]) return; const rumo = giro + m.pontos[atual][2], meio = Math.min(62, Math.max(12, Math.atan(Math.tan(zoom * Math.PI / 360) * prop) * 180 / Math.PI));
      const k = rumo.toFixed(1) + '|' + meio.toFixed(1); if (k === ultimo) return; ultimo = k;
      const a = meio * Math.PI / 180, x = 56 * Math.sin(a), y = -56 * Math.cos(a); luz.setAttribute('d', `M0 0L${-x} ${y}A56 56 0 0 1 ${x} ${y}Z`); cone.style.transform = `rotate(${rumo}deg)`;
    }
  };
};
