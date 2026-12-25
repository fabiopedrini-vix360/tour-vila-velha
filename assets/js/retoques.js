/* Retoques: pinta sobre a imagem o que precisa ser corrigido e chama ferramentas/retocar.py. Só existe dentro do editor. */
(function () {
  const { $, I, avisar } = UI, T = window.TOUR, E = window.EDITOR, tela = $('#v360'), app = $('#app');
  const TIPOS = {
    parede: ['Parede suja', 'Mancha, encardido, reboco caído', '#ffcc00'],
    costura: ['Marca de costura', 'Emenda no céu, no mar ou na areia', '#ff5cc8'],
    desfocar: ['Desfocar', 'Placa de carro ou rosto', '#38d6ff'],
    remover: ['Objeto ou outro', 'Fica marcado para o Claude fazer', '#ff7a1a'],
    proteger: ['Proteger', 'O que não pode mudar: quadro, placa, móvel', '#3ddc6a']
  };
  const tinta = document.createElement('canvas'), roda = document.createElement('span'), painel = document.createElement('aside');
  tinta.id = 'tinta'; roda.id = 'pincel'; roda.hidden = true; painel.id = 'retoques'; painel.setAttribute('aria-label', 'Retoques'); app.append(painel, roda); tela.after(tinta);
  let tudo = {}, tipo = 'parede', px = 45, pintando = true, espaco = false, traco = null, ligado = false, ocupado = false, vendoAntes = false, versao = Date.now();
  const daqui = () => tudo[T.ponto.id] || (tudo[T.ponto.id] = { marcas: [], feitas: '[]', antes: false }), mudado = p => JSON.stringify(p.marcas) !== p.feitas, um = v => Math.round(v * 100) / 100;

  /* ---------- Desenho das marcas sobre a imagem ---------- */
  function pintar() {
    const w = tela.clientWidth, h = tela.clientHeight; if (tinta.width !== w || tinta.height !== h) { tinta.width = w; tinta.height = h; }
    const c = tinta.getContext('2d'); c.clearRect(0, 0, w, h); if (!ligado || vendoAntes || !T.demo) return; c.lineCap = c.lineJoin = 'round';
    // as que já foram corrigidas ficam só no contorno, para dar para ver o resultado
    const feitas = new Set(JSON.parse(daqui().feitas).map(k => JSON.stringify(k)));
    for (const k of [...daqui().marcas, ...(traco ? [traco] : [])]) {
      const pronta = feitas.has(JSON.stringify(k)) && k.tipo !== 'remover'; if (pronta && k !== destaque) continue;
      c.strokeStyle = c.fillStyle = TIPOS[k.tipo][2]; let ant = null;
      for (const [yaw, pitch] of k.pontos) {
        const p = T.demo.projetar(yaw, pitch), b = p && T.demo.projetar(yaw, pitch + (pitch > 0 ? -k.raio : k.raio)); if (!b) { ant = null; continue; }
        const r = Math.hypot(b.x - p.x, b.y - p.y); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
        if (ant) { c.lineWidth = r + ant.r; c.beginPath(); c.moveTo(ant.x, ant.y); c.lineTo(p.x, p.y); c.stroke(); } ant = { ...p, r };
      }
    }
  }
  let destaque = null;

  /* ---------- Painel ---------- */
  function desenhar() {
    if (!ligado) return; const p = daqui(), ks = p.marcas, falta = mudado(p), feitas = new Set(JSON.parse(p.feitas).map(k => JSON.stringify(k)));
    painel.innerHTML = `${abas('retoques')}<h2>Retoques em ${T.ponto.nome}</h2><p>Escolha o tipo e pinte só em cima do defeito.</p>
      <div class="ret-tipos" role="group" aria-label="Tipo de retoque">${Object.entries(TIPOS).map(([t, [n, d, cor]]) => `<button data-tipo="${t}" aria-pressed="${t === tipo}"><i style="background:${cor}"></i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <label class="ret-pincel"><span>Tamanho do pincel</span><input type="range" min="6" max="140" value="${px}" data-px></label>
      <button class="bt ret-mover" data-mover aria-pressed="${!pintando}">${pintando ? 'Girar a imagem' : 'Voltar a pintar'}</button><p class="ret-dica">Ou segure a barra de espaço e arraste.</p>
      ${ks.length ? `<h3>Marcas</h3><ul>${ks.map((k, i) => `<li data-k="${i}"><button data-ver="${i}" title="Mostrar na imagem"><i style="background:${TIPOS[k.tipo][2]}"></i><span>${TIPOS[k.tipo][0]}<small>${k.tipo === 'remover' ? (feitas.has(JSON.stringify(k)) ? 'Marcado para o Claude' : 'Ainda não salvo') : k.tipo === 'proteger' ? 'Não será alterado' : feitas.has(JSON.stringify(k)) ? 'Corrigido' : 'Falta corrigir'}</small></span></button><button class="ed-ir" data-tirar="${i}" aria-label="Excluir marca ${i + 1}">Excluir</button>${k.tipo === 'remover' ? `<input data-nota="${i}" maxlength="200" placeholder="O que fazer aqui?" aria-label="O que fazer aqui?" value="${(k.nota || '').replace(/[&"<]/g, x => `&#${x.charCodeAt(0)};`)}">` : ''}</li>`).join('')}</ul>` : ''}
      <div class="ed-pe"><button class="bt bt-amarelo" data-corrigir ${falta && !ocupado ? '' : 'disabled'}>${ocupado ? 'Corrigindo…' : falta ? (ks.length ? 'Corrigir agora' : 'Voltar ao original') : ks.length ? 'Tudo corrigido' : 'Corrigir agora'}</button><button class="bt" data-desfazer ${ks.length && !ocupado ? '' : 'disabled'}>Desfazer</button>${p.antes ? `<button class="bt" data-antes aria-pressed="${vendoAntes}">${vendoAntes ? 'Ver depois' : 'Ver antes'}</button>` : ''}</div>`;
  }
  const abas = a => `<div class="ed-abas" role="group" aria-label="Modo do editor"><button data-modo="setas" aria-pressed="${a === 'setas'}">Setas</button><button data-modo="retoques" aria-pressed="${a === 'retoques'}">Retoques</button></div>`;
  const cursor = () => { app.classList.toggle('pintando', ligado && pintando && !espaco); roda.hidden = true; };
  const atualizar = () => { desenhar(); pintar(); };

  async function trocarImagem() { const d = T.demo, id = T.ponto.id, o = [d.yaw, d.pitch, d.fov]; await d.abrir(vendoAntes ? `${UI.RAIZ}retoques/antes/${id}.jpg?v=${versao}` : `${UI.RAIZ}demo-panoramas/${id}.jpg?v=${versao}`, ...o); }
  async function corrigir() {
    const id = T.ponto.id, p = daqui(), marcas = JSON.parse(JSON.stringify(p.marcas)); ocupado = true; vendoAntes = false; desenhar(); $('#carga').lastChild.data = 'Corrigindo a imagem'; $('#carga').hidden = false;
    try {
      const r = await fetch('/retoques', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, marcas }) }), j = await r.json(); if (!r.ok) throw new Error(j.erro);
      p.feitas = JSON.stringify(marcas); p.antes = j.feitas > 0; versao = Date.now(); destaque = null; if (T.ponto.id === id) await trocarImagem();
      avisar(j.feitas ? 'Imagem corrigida. O original continua guardado.' + (j.pendentes ? ' O que é para o Claude ficou marcado.' : '') : j.pendentes ? 'Marcado. Avise o Claude na conversa.' : 'Imagem original de volta.');
    } catch (x) { avisar(`Não deu para corrigir (${x.message}). As marcas continuam nesta página.`); }
    ocupado = false; $('#carga').hidden = true; $('#carga').lastChild.data = 'Abrindo o ponto'; atualizar();
  }

  /* ---------- Pincel ---------- */
  const pos = e => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, livre = () => ligado && pintando && !espaco && !ocupado;
  const engole = e => { e.stopImmediatePropagation(); e.preventDefault(); };
  const grau = (x, y) => { const d = T.demo.direcao(x, y); return [um(d.yaw), um(d.pitch)]; };
  const entre = (a, b) => { const R = Math.PI / 180, c = Math.sin(a[1] * R) * Math.sin(b[1] * R) + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.cos((a[0] - b[0]) * R); return Math.acos(Math.min(1, c)) / R; };
  app.addEventListener('pointerdown', e => { if (e.target !== tela || !ligado) return; if (!livre()) return ocupado && engole(e); if (e.button || e.ctrlKey) return; engole(e); if (vendoAntes) { avisar('Clique em Ver depois para voltar a pintar.'); return; }
    const [x, y] = pos(e), a = grau(x, y); tela.setPointerCapture(e.pointerId); T.demo.vy = T.demo.vp = 0; T.demo.fovAlvo = T.demo.fov; traco = { tipo, raio: um(Math.max(.15, Math.min(25, entre(a, T.demo.direcao(x, y + px) && grau(x, y + px))))), pontos: [a] }; pintar(); }, true);
  app.addEventListener('pointermove', e => { if (e.target !== tela || !livre()) { roda.hidden = true; return; }
    roda.hidden = false; roda.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${px * 2}px;height:${px * 2}px;border-color:${TIPOS[tipo][2]}`;
    if (!traco) return; engole(e); const a = grau(...pos(e)); if (traco.pontos.length < 500 && entre(a, traco.pontos.at(-1)) > traco.raio * .35) { traco.pontos.push(a); pintar(); } }, true);
  const solta = e => { if (!traco) return; engole(e); daqui().marcas.push(traco); traco = null; atualizar(); };
  app.addEventListener('pointerup', solta, true); app.addEventListener('pointercancel', solta, true); tela.addEventListener('pointerleave', () => { roda.hidden = true; });
  const digitando = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range';
  document.addEventListener('keydown', e => { if (!ligado || digitando(e)) return; if (e.code === 'Space') { e.preventDefault(); if (!espaco && !traco) { espaco = true; cursor(); } } else if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); desfazer(); } });
  document.addEventListener('keyup', e => { if (e.code === 'Space' && espaco) { e.preventDefault(); espaco = false; cursor(); } }); addEventListener('blur', () => { espaco = false; cursor(); });
  const desfazer = () => { if (ocupado) return; daqui().marcas.pop(); destaque = null; atualizar(); };

  painel.addEventListener('input', e => { const D = e.target.dataset; if ('px' in D) px = +e.target.value; if (D.nota) daqui().marcas[D.nota].nota = e.target.value; });
  painel.addEventListener('change', e => { if (e.target.dataset.nota) atualizar(); });
  painel.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset, ks = daqui().marcas;
    if (D.tipo) { tipo = D.tipo; pintando = true; cursor(); desenhar(); }
    else if ('mover' in D) { pintando = !pintando; cursor(); desenhar(); }
    else if (D.ver) { const k = ks[D.ver], m = k.pontos[k.pontos.length >> 1]; destaque = destaque === k ? null : k; T.demo.yaw = m[0]; T.demo.pitch = Math.max(-80, Math.min(80, m[1])); T.demo.desenhar(); }
    else if (D.tirar && !ocupado) { ks.splice(D.tirar, 1); destaque = null; atualizar(); }
    else if ('desfazer' in D) desfazer();
    else if ('corrigir' in D) corrigir();
    else if ('antes' in D && !ocupado) { vendoAntes = !vendoAntes; desenhar(); await trocarImagem(); pintar(); } });

  /* ---------- Troca entre setas e retoques ---------- */
  function modo(m) { ligado = m === 'retoques'; E.fechar(); app.classList.toggle('retocando', ligado); if (vendoAntes) { vendoAntes = false; trocarImagem(); } cursor(); atualizar(); if (!ligado) E.desenhar(); }
  app.addEventListener('click', e => { const b = e.target.closest('[data-modo]'); if (b) modo(b.dataset.modo); });
  const op = T.demo.op, antes = op.aoDesenhar; op.aoDesenhar = () => { antes && antes(); if (ligado) pintar(); };
  addEventListener('beforeunload', e => { if (Object.values(tudo).some(mudado)) e.preventDefault(); });
  window.RETOQUES = { abas, desenhar: () => { vendoAntes = false; destaque = null; traco = null; atualizar(); } };
  fetch('/retoques').then(r => r.json()).then(j => { for (const id in j.marcas) tudo[id] = { marcas: j.marcas[id], feitas: JSON.stringify(j.marcas[id]), antes: j.marcas[id].some(k => k.tipo !== 'remover' && k.tipo !== 'proteger') }; }).catch(() => {}).finally(() => { E.desenhar(); });
})();
