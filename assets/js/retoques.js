/* Retoques: pinta sobre a imagem o que precisa ser corrigido e chama ferramentas/retocar.py. Só existe dentro do editor. */
(function () {
  const { $, I, avisar } = UI, T = window.TOUR, E = window.EDITOR, tela = $('#v360'), app = $('#app');
  const TIPOS = {
    parede: ['Sujeira ou sombra', 'Mancha, encardido, sombra do tripé, em parede ou piso', '#ffcc00', ['Limpando', 'Limpo', 'Não foi limpo', 'Falta limpar']],
    costura: ['Marca de costura', 'Emenda no céu, no mar, na areia ou na parede', '#ff5cc8', ['Corrigindo a emenda', 'Corrigido', 'Não foi corrigido', 'Falta corrigir']],
    desfocar: ['Desfocar', 'Placa de carro ou rosto', '#38d6ff', ['Desfocando', 'Desfocado', 'Não foi desfocado', 'Falta desfocar']],
    remover: ['Remover objeto', 'Tira o objeto e refaz o fundo', '#ff7a1a', ['Removendo', 'Removido', 'Não foi removido', 'Falta remover']],
    piso: ['Refazer costura', 'Rejunte torto no piso de ladrilho', '#8b5cf6', ['Alinhando', 'Alinhado', 'Não foi alinhado', 'Falta alinhar']],
    proteger: ['Proteger', 'O que o Claude não pode mudar: quadro, placa, móvel', '#3ddc6a']
  };
  const tinta = document.createElement('canvas'), roda = document.createElement('span'), painel = document.createElement('aside'), caixa = document.createElement('section');
  tinta.id = 'tinta'; roda.id = 'pincel'; caixa.id = 'andamento'; roda.hidden = true; painel.id = 'retoques'; painel.setAttribute('aria-label', 'Retoques'); app.append(painel, roda, caixa); tela.after(tinta);
  let tudo = {}, tipo = 'parede', px = 45, pintando = true, espaco = false, traco = null, ligado = false, ocupado = false, vendoAntes = false, versao = Date.now(), remocoes = {}, relogio = 0, mirado = null;
  const daqui = () => tudo[T.ponto.id] || (tudo[T.ponto.id] = { marcas: [], feitas: '[]', antes: false }), mudado = p => JSON.stringify(p.marcas) !== p.feitas, um = v => Math.round(v * 100) / 100;
  // situação de uma marca já salva: fila, andando, pronto, erro ou falta
  const ia = (k, id = T.ponto.id) => { const p = tudo[id], i = p ? JSON.parse(p.feitas).map(x => JSON.stringify(x)).indexOf(JSON.stringify(k)) : -1; return i < 0 ? null : (remocoes[id] || [])[i]; };
  // tudo é feito pelo Claude, menos Proteger (que vale para os outros) e a emenda reta na borda da imagem (conta simples)
  const comClaude = k => k.tipo !== 'proteger' && !(k.tipo === 'costura' && k.pontos.every(p => Math.abs(p[0]) >= 179.985));
  const estado = k => { const r = ia(k) || {}, [vai, foi, nao, falta] = TIPOS[k.tipo][3]; return { fila: 'Na fila', andando: vai, pronto: foi + (r.objeto ? ': ' + html(r.objeto) : ''), erro: nao }[r.estado] || falta; };
  const indo = r => !!r && (r.estado === 'fila' || r.estado === 'andando'), html = s => String(s || '').replace(/[&"<]/g, x => `&#${x.charCodeAt(0)};`);

  /* ---------- Desenho das marcas sobre a imagem ---------- */
  function pintar() {
    const w = tela.clientWidth, h = tela.clientHeight; if (tinta.width !== w || tinta.height !== h) { tinta.width = w; tinta.height = h; }
    const c = tinta.getContext('2d'); c.clearRect(0, 0, w, h); if (!ligado || vendoAntes || !T.demo) return; c.lineCap = c.lineJoin = 'round';
    // as que já foram corrigidas ficam só no contorno, para dar para ver o resultado
    const feitas = new Set(JSON.parse(daqui().feitas).map(k => JSON.stringify(k)));
    if (mirado) { // contorno passageiro de quem veio da caixa de andamento
      const [y, q, g] = centro(mirado), a = T.demo.projetar(y, q), b = a && T.demo.projetar(y, q + (q > 0 ? -1 : 1) * Math.min(g * 1.15, 80)); if (b) for (const [l, cor] of [[7, '#000a'], [3, '#fff']]) { c.lineWidth = l; c.strokeStyle = cor; c.beginPath(); c.arc(a.x, a.y, Math.hypot(b.x - a.x, b.y - a.y), 0, 7); c.stroke(); }
    }
    for (const k of [...daqui().marcas, ...(traco ? [traco] : [])]) {
      const pronta = feitas.has(JSON.stringify(k)) && (!comClaude(k) || (ia(k) || {}).estado === 'pronto'); if (pronta && k !== destaque) continue;
      c.strokeStyle = c.fillStyle = TIPOS[k.tipo][2]; let ant = null;
      for (const [yaw, pitch] of k.pontos) {
        const p = T.demo.projetar(yaw, pitch), b = p && T.demo.projetar(yaw, pitch + (pitch > 0 ? -k.raio : k.raio)); if (!b) { ant = null; continue; }
        const r = Math.hypot(b.x - p.x, b.y - p.y); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
        if (ant) { c.lineWidth = r + ant.r; c.beginPath(); c.moveTo(ant.x, ant.y); c.lineTo(p.x, p.y); c.stroke(); } ant = { ...p, r };
      }
    }
  }
  let destaque = null;
  // meio e tamanho de uma marca, em graus
  function centro(k) { const R = Math.PI / 180, s = [0, 0, 0]; for (const [y, p] of k.pontos) { s[0] += Math.sin(y * R) * Math.cos(p * R); s[1] += Math.sin(p * R); s[2] += Math.cos(y * R) * Math.cos(p * R); } const c = [Math.atan2(s[0], s[2]) / R, Math.atan2(s[1], Math.hypot(s[0], s[2])) / R]; return [...c, Math.max(...k.pontos.map(a => entre(a, c))) + k.raio]; }

  /* ---------- Painel ---------- */
  function desenhar() {
    if (!ligado) return; const p = daqui(), ks = p.marcas, pede = ks.some(k => comClaude(k) && (ia(k) || {}).estado === 'falta'), andando = ks.some(k => indo(ia(k))), falta = mudado(p) || pede, feitas = new Set(JSON.parse(p.feitas).map(k => JSON.stringify(k)));
    painel.innerHTML = `${abas('retoques')}<h2>Retoques em ${T.ponto.nome}</h2><p>Escolha o tipo e pinte em cima do defeito. O Claude olha a foto, corrige e confere.</p>
      <div class="ret-tipos" role="group" aria-label="Tipo de retoque">${Object.entries(TIPOS).map(([t, [n, d, cor]]) => `<button data-tipo="${t}" aria-pressed="${t === tipo}"><i style="background:${cor}"></i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
      <label class="ret-pincel"><span>Tamanho do pincel</span><input type="range" min="6" max="140" value="${px}" data-px></label>
      <button class="bt ret-mover" data-mover aria-pressed="${!pintando}">${pintando ? 'Girar a imagem' : 'Voltar a pintar'}</button><p class="ret-dica">Ou segure a barra de espaço e arraste.</p>
      ${ks.length ? `<h3>Marcas</h3><ul>${ks.map((k, i) => `<li data-k="${i}"><button data-ver="${i}" title="Mostrar na imagem"><i style="background:${TIPOS[k.tipo][2]}"></i><span>${TIPOS[k.tipo][0]}<small>${comClaude(k) ? estado(k) : k.tipo === 'proteger' ? 'Não será alterado' : feitas.has(JSON.stringify(k)) ? 'Corrigido' : 'Falta corrigir'}</small></span></button><button class="ed-ir" data-tirar="${i}" aria-label="Excluir marca ${i + 1}">Excluir</button>${comClaude(k) ? recado(k, i) : ''}</li>`).join('')}</ul>` : ''}
      <div class="ed-pe"><button class="bt bt-amarelo" data-corrigir ${falta && !ocupado ? '' : 'disabled'}>${ocupado ? 'Corrigindo…' : andando && !falta ? 'Trabalhando…' : falta ? (ks.length ? 'Corrigir agora' : 'Voltar ao original') : ks.length ? 'Tudo corrigido' : 'Corrigir agora'}</button><button class="bt" data-desfazer ${ks.length && !ocupado ? '' : 'disabled'}>Desfazer</button>${p.antes ? `<button class="bt" data-antes aria-pressed="${vendoAntes}">${vendoAntes ? 'Ver depois' : 'Ver antes'}</button>` : ''}</div>`;
  }
  function recado(k, i) {
    const r = ia(k) || {}, vai = indo(r);
    return `<input data-nota="${i}" maxlength="200" placeholder="${k.tipo === 'remover' ? 'O que tirar?' : 'Observação'} (opcional)" aria-label="${k.tipo === 'remover' ? 'O que tirar' : 'Observação'} (opcional)" value="${html(k.nota)}" ${vai ? 'disabled' : ''}>${vai || r.estado === 'erro' || r.estado === 'pronto' ? `<p class="ret-ia ${r.estado === 'fila' ? 'andando' : r.estado}" role="status">${html(r.texto)}</p>` : ''}${r.estado === 'pronto' || r.estado === 'erro' ? `<button data-refazer="${i}">${r.estado === 'erro' ? 'Tentar de novo' : 'Refazer'}</button>${r.conferido ? '<em class="ret-ok">Conferido</em>' : `<button data-refazer data-ok="${i}">${r.estado === 'erro' ? 'OK, deixar assim' : 'OK, conferido'}</button>`}` : ''}`;
  }
  const abas = a => `<div class="ed-abas" role="group" aria-label="Modo do editor"><button data-modo="setas" aria-pressed="${a === 'setas'}">Setas</button><button data-modo="retoques" aria-pressed="${a === 'retoques'}">Retoques</button></div>`;
  const cursor = () => { app.classList.toggle('pintando', ligado && pintando && !espaco); roda.hidden = true; };
  const atualizar = () => { desenhar(); pintar(); andamento(); };

  async function trocarImagem() { const d = T.demo, id = T.ponto.id, o = [d.yaw, d.pitch, d.fov]; await d.abrir(vendoAntes ? `${UI.RAIZ}retoques/antes/${id}.jpg?v=${versao}` : `${UI.RAIZ}demo-panoramas/${id}.jpg?v=${versao}`, ...o); }
  async function corrigir() {
    const id = T.ponto.id, p = daqui(), marcas = JSON.parse(JSON.stringify(p.marcas)); ocupado = true; vendoAntes = false; desenhar(); $('#carga').lastChild.data = 'Corrigindo a imagem'; $('#carga').hidden = false;
    try {
      const r = await fetch('/retoques', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, marcas }) }), j = await r.json(); if (!r.ok) throw new Error(j.erro);
      p.feitas = JSON.stringify(marcas); p.antes = j.feitas > 0; remocoes = j.remocoes || {}; clearTimeout(relogio); if (Object.values(remocoes).flat().some(indo)) relogio = setTimeout(olhar, 1500); versao = Date.now(); destaque = null; if (T.ponto.id === id) await trocarImagem();
      avisar((remocoes[id] || []).some(indo) ? 'O Claude está trabalhando na foto. Você pode continuar e acompanhar em Retoques, embaixo.' : j.feitas ? 'Imagem corrigida. O original continua guardado.' : 'Imagem original de volta.');
    } catch (x) { avisar(`Não deu para corrigir (${x.message}). As marcas continuam nesta página.`); }
    ocupado = false; $('#carga').hidden = true; $('#carga').lastChild.data = 'Abrindo o ponto'; atualizar();
  }

  /* ---------- Trabalho do Claude: acompanha e troca a foto quando fica pronta ---------- */
  async function chegou(novas) {
    const antigas = remocoes; remocoes = novas; let trocar = false;
    for (const id in novas) novas[id].forEach((r, i) => { const a = (antigas[id] || [])[i]; if (!r || !a) return;
      if (r.estado === 'pronto' && (a.estado !== 'pronto' || a.vez !== r.vez)) { tudo[id].antes = true; if (id === T.ponto.id) trocar = true; const n = (onde(id) || [{ nome: 'Retoque' }])[0].nome; avisar(r.ok ? `${n}: pronto para conferir.` : `${n}: pronto, mas confira de perto. Pode precisar de Refazer.`); }
      else if (r.estado === 'erro' && a.estado !== 'erro') avisar(`${(onde(id) || [{ nome: 'Retoque' }])[0].nome}: ${r.texto}`); });
    if (trocar && !vendoAntes && !ocupado && !traco) { versao = Date.now(); await trocarImagem(); } else if (trocar) versao = Date.now();
    // não redesenha enquanto a pessoa escreve ou pinta
    if (JSON.stringify(antigas) !== JSON.stringify(novas) && !traco && !(document.activeElement && document.activeElement.dataset.nota)) atualizar();
    andamento(); clearTimeout(relogio); if (Object.values(novas).flat().some(indo)) relogio = setTimeout(olhar, 2000);
  }
  async function olhar() { try { const r = await fetch('/remover'); if (!r.ok) throw 0; await chegou((await r.json()).remocoes); } catch (x) { relogio = setTimeout(olhar, 5000); } }
  async function refazer(i) {
    const id = T.ponto.id, k = daqui().marcas[i], n = JSON.parse(daqui().feitas).map(x => JSON.stringify(x)).indexOf(JSON.stringify(k)); if (n < 0) return corrigir();
    pedir(id, n);
  }

  /* ---------- Caixa de andamento: todos os retoques do projeto, o que falta conferir e o que já teve o OK ---------- */
  let aberta = false, lista = '', atual = null;
  const onde = id => { for (const l of VV.locais) { const p = l.pontos.find(x => x.id === id); if (p) return [p, l]; } };
  function pedidos() {
    const g = { andando: [], conferir: [], enviar: [], ok: [] };
    for (const id in tudo) { const w = onde(id); if (!w) continue; const salvas = JSON.parse(tudo[id].feitas).map(x => JSON.stringify(x));
      tudo[id].marcas.forEach((k, i) => { if (!comClaude(k)) return; const n = salvas.indexOf(JSON.stringify(k)), r = n < 0 ? {} : (remocoes[id] || [])[n] || {}; g[indo(r) ? 'andando' : r.conferido ? 'ok' : r.estado === 'pronto' || r.estado === 'erro' ? 'conferir' : 'enviar'].push({ id, i, n, k, r, p: w[0], l: w[1] }); }); }
    g.andando.sort((a, b) => (a.r.estado === 'fila') - (b.r.estado === 'fila')); return g;
  }
  const GRUPOS = { andando: ['Em andamento', 'Nada em andamento agora.'], conferir: ['Para conferir', 'Nada para conferir agora.'], enviar: ['Não enviados', 'Nada esperando o envio.'], ok: ['Conferidos', 'Os que você der OK ficam guardados aqui.'] };
  let vistos = [];
  function andamento() {
    const g = pedidos(), este = aberta === 'foto' && Object.entries(g).flatMap(([q, vs]) => vs.map(v => [q, v])).find(([, v]) => v.k === atual && v.id === T.ponto.id); if (aberta === 'foto' && !este) aberta = false;
    const n = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.length])), total = n.andando + n.conferir + n.enviar + n.ok; caixa.hidden = !total; if (!total) return;
    const qual = GRUPOS[lista] && (n[lista] || lista !== 'enviar') ? lista : n.conferir ? 'conferir' : n.andando ? 'andando' : n.enviar ? 'enviar' : 'ok', partes = [n.andando && `${n.andando} em andamento`, n.conferir && `${n.conferir} para conferir`, n.enviar && !(n.andando && n.conferir) && `${n.enviar} ${n.enviar === 1 ? 'não enviado' : 'não enviados'}`].filter(Boolean);
    const rola = caixa.querySelector('ul'), y = rola && rola.dataset.q === qual ? rola.scrollTop : 0, foco = caixa.contains(document.activeElement) ? document.activeElement.dataset.f : ''; vistos = g[qual];
    caixa.innerHTML = `${este ? barra(...este, g.conferir.filter(v => v.k !== atual).length) : aberta ? `<div class="and-caixa"><header><h2>Andamento dos retoques</h2><button class="bt-ic" data-fechar data-f="x" aria-label="Fechar" title="Fechar">${I.fechar}</button></header>
      <div class="and-abas" role="group" aria-label="Mostrar">${Object.entries(GRUPOS).filter(([k]) => k !== 'enviar' || n.enviar).map(([k, [t]]) => `<button data-lista="${k}" data-f="${k}" aria-pressed="${k === qual}"><b>${n[k]}</b>${t}</button>`).join('')}</div>
      ${vistos.length ? `<ul data-q="${qual}">${vistos.map((v, j) => linha(v, j, qual)).join('')}</ul>` : `<p class="and-vazio">${GRUPOS[qual][1]}</p>`}</div>` : ''}
      <button class="and-bt" data-abrir data-f="a" aria-expanded="${aberta === 'lista'}">${n.andando ? '<i class="and-gira"></i>' : partes.length ? I.lista : I.check}<span>${partes.length ? partes.join(' · ') : 'Todos os retoques conferidos'}</span></button>`;
    const u = caixa.querySelector('ul'); if (u) u.scrollTop = y; if (foco) { const b = caixa.querySelector(`[data-f="${foco}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  // conferindo na foto: a lista encolhe para não tampar o retoque
  function barra(q, { k, r, p }, faltam) {
    vistos = [{ id: T.ponto.id, k, r, n: JSON.parse(daqui().feitas).map(x => JSON.stringify(x)).indexOf(JSON.stringify(k)) }];
    const t = r.estado === 'erro' ? TIPOS[k.tipo][3][2] : q === 'conferir' && !r.ok ? 'Confira de perto' : q === 'ok' ? 'Conferido' : '';
    return `<div class="and-caixa and-foto"><header><h2>${html(p.nome)}<small><i style="background:${TIPOS[k.tipo][2]}"></i>${TIPOS[k.tipo][0]}${r.objeto ? ': ' + html(r.objeto) : ''}</small></h2><button class="bt-ic" data-fechar data-f="x" aria-label="Fechar" title="Fechar">${I.fechar}</button></header>
      ${t ? `<strong class="${r.estado === 'erro' ? 'nao' : q === 'ok' ? 'sim' : ''}">${t}</strong>` : ''}<p>${q === 'enviar' ? (vistos[0].n < 0 ? 'Pintado, mas ainda não enviado. Clique em Corrigir agora.' : 'O Claude ainda não fez este.') : html(r.texto)}</p>
      <div>${q === 'enviar' && vistos[0].n >= 0 ? '<button class="bt bt-azul" data-de-novo="0" data-f="en">Enviar</button>' : ''}${q === 'conferir' ? `<button class="bt bt-azul" data-ok="0" data-f="ok">${r.estado === 'erro' ? 'OK, deixar assim' : 'OK, conferido'}</button>` : ''}${r.estado === 'pronto' && daqui().antes ? `<button class="bt" data-antes data-f="an" aria-pressed="${vendoAntes}">${vendoAntes ? 'Ver depois' : 'Ver antes'}</button>` : ''}${q === 'conferir' ? `<button class="bt" data-de-novo="0" data-f="re">${r.estado === 'erro' ? 'Tentar de novo' : 'Refazer'}</button>` : q === 'ok' ? '<button class="bt" data-volta="0" data-f="vo">Voltar para conferir</button>' : ''}<button class="bt" data-lista="" data-f="li">Lista${faltam ? ` (${faltam})` : ''}</button></div></div>`;
  }
  function linha({ id, i, n, k, r, p, l }, j, q) {
    const aqui = id === T.ponto.id && atual === k, t = r.estado === 'erro' ? TIPOS[k.tipo][3][2] : r.estado === 'pronto' && !r.ok ? 'Confira de perto' : '';
    return `<li class="${aqui ? 'aqui' : ''}"><button class="and-ir" data-ir="${j}" data-f="ir${j}"><img src="${UI.mini(id)}" alt=""><span><b>${html(p.nome)}</b><small><i style="background:${TIPOS[k.tipo][2]}"></i>${TIPOS[k.tipo][0]}${r.objeto ? ': ' + html(r.objeto) : ''}${VV.locais.length > 1 ? `, ${html(l.nome)}` : ''}</small></span></button>
      ${t ? `<strong class="${r.estado === 'erro' ? 'nao' : ''}">${t}</strong>` : ''}${q === 'enviar' ? n < 0 ? '<p>Pintado, mas ainda não enviado. Abra e clique em Corrigir agora.</p>' : `<div><button class="bt bt-azul" data-de-novo="${j}" data-f="en${j}">Enviar</button><button class="bt" data-ir="${j}" data-f="ver${j}">Ver na foto</button></div>` : r.texto ? `<p>${html(r.texto)}</p>` : ''}
      ${q === 'conferir' ? `<div><button class="bt bt-azul" data-ok="${j}" data-f="ok${j}">${r.estado === 'erro' ? 'OK, deixar assim' : 'OK, conferido'}</button><button class="bt" data-ir="${j}" data-f="ver${j}">Ver na foto</button><button class="bt" data-de-novo="${j}" data-f="re${j}">${r.estado === 'erro' ? 'Tentar de novo' : 'Refazer'}</button></div>` : q === 'ok' ? `<div><button class="bt" data-volta="${j}" data-f="vo${j}">Voltar para conferir</button></div>` : ''}</li>`;
  }
  async function mirar(id, k) {
    const [y, p, g] = centro(k), z = Math.max(34, Math.min(90, g * 4.4)), vista = [y, Math.max(-85, Math.min(85, p - z * .1)), z]; // um pouco acima do meio: embaixo fica a barrinha
    aberta = 'foto'; atual = k; vendoAntes = vendoAntes && id === T.ponto.id;
    if (id !== T.ponto.id) { const w = onde(id); if (w[1] !== T.local) { // outro local do projeto: abre a página dele e mira na chegada
        try { sessionStorage.mirar = JSON.stringify([id, k]); } catch (e) {} location.href = UI.urlLocal(w[1], w[0]) + '&editar=1'; return; }
      vendoAntes = false; await T.mostrar(w[1], w[0], { vista }); if (T.ponto.id !== id) return; }
    else { T.demo.vy = T.demo.vp = 0; T.demo.yaw = vista[0]; T.demo.pitch = vista[1]; T.demo.fov = T.demo.fovAlvo = vista[2]; }
    if (!ligado) modo('retoques'); mirado = k; T.demo.desenhar(); atualizar(); clearTimeout(mirar.t); mirar.t = setTimeout(() => { mirado = null; pintar(); }, 3500);
  }
  async function pedir(id, n, mais) {
    try { const r = await fetch('/remover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, marca: n, ...mais }) }), j = await r.json(); if (!r.ok) throw new Error(j.erro); await chegou(j.remocoes); return true; } catch (x) { avisar(`Não deu certo (${x.message}).`); }
  }
  // deu OK olhando a foto: segue para o próximo deste local; se acabou, volta para a lista
  async function okDado(v) {
    const naFoto = aberta === 'foto'; lista = naFoto ? '' : 'conferir'; if (!await pedir(v.id, v.n, { conferido: true }) || !naFoto) return;
    const p = pedidos().conferir, q = p.find(x => x.id === T.ponto.id) || p.find(x => x.l === T.local); if (q) mirar(q.id, q.k); else { aberta = 'lista'; andamento(); if (!p.length) avisar('Nenhum retoque esperando conferência.'); }
  }
  async function verAntes() { if (ocupado) return; vendoAntes = !vendoAntes; atualizar(); await trocarImagem(); pintar(); }
  caixa.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset, v = vistos[D.ir ?? D.ok ?? D.deNovo ?? D.volta];
    if ('abrir' in D) { aberta = aberta === 'lista' ? false : 'lista'; lista = ''; andamento(); } else if ('fechar' in D) { aberta = false; andamento(); caixa.querySelector('.and-bt').focus(); }
    else if ('lista' in D) { lista = D.lista; aberta = 'lista'; andamento(); } else if ('antes' in D) verAntes(); else if (!v) return;
    else if (D.ir) mirar(v.id, v.k); else if (D.ok) okDado(v); else if (D.volta) pedir(v.id, v.n, { conferido: false }); else if (D.deNovo) pedir(v.id, v.n); });
  caixa.addEventListener('keydown', e => { if (e.key === 'Escape' && aberta) { e.stopPropagation(); aberta = false; andamento(); caixa.querySelector('.and-bt').focus(); } });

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
  // pinceladas do Claude que se encostam viram uma marca só: cada marca é um trabalho. O caminho volta pela parte já pintada até o encontro
  const anterior = new WeakMap();
  function juntar(k) {
    const { marcas: ks, feitas } = daqui(), prontas = new Set(JSON.parse(feitas).map(x => JSON.stringify(x))), i = ks.length - 1, v = ks[i];
    if (!v || !comClaude(k) || v.tipo !== k.tipo || prontas.has(JSON.stringify(v)) || Math.max(v.raio, k.raio) > Math.min(v.raio, k.raio) * 1.6) return ks.push(k);
    let m = [1e9]; v.pontos.forEach((a, x) => k.pontos.forEach((b, y) => { const d = entre(a, b); if (d < m[0]) m = [d, x, y]; }));
    const ps = [...v.pontos, ...v.pontos.slice(m[1]).reverse(), ...k.pontos.slice(0, m[2] + 1).reverse(), ...k.pontos];
    if (m[0] > v.raio + k.raio || ps.length > 500) return ks.push(k);
    const n = { ...v, raio: Math.max(v.raio, k.raio), pontos: ps }; anterior.set(n, v); ks[i] = n;
  }
  const solta = e => { if (!traco) return; engole(e); juntar(traco); traco = null; atualizar(); };
  app.addEventListener('pointerup', solta, true); app.addEventListener('pointercancel', solta, true); tela.addEventListener('pointerleave', () => { roda.hidden = true; });
  const digitando = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range';
  document.addEventListener('keydown', e => { if (!ligado || digitando(e)) return; if (e.code === 'Space') { e.preventDefault(); if (!espaco && !traco) { espaco = true; cursor(); } } else if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); desfazer(); } });
  document.addEventListener('keyup', e => { if (e.code === 'Space' && espaco) { e.preventDefault(); espaco = false; cursor(); } }); addEventListener('blur', () => { espaco = false; cursor(); });
  const desfazer = () => { if (ocupado) return; const ks = daqui().marcas, k = ks.pop(); if (anterior.has(k)) ks.push(anterior.get(k)); destaque = null; atualizar(); };

  painel.addEventListener('input', e => { const D = e.target.dataset; if ('px' in D) px = +e.target.value; if (D.nota) daqui().marcas[D.nota].nota = e.target.value; });
  painel.addEventListener('change', e => { if (e.target.dataset.nota) atualizar(); });
  painel.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset, ks = daqui().marcas;
    if (D.tipo) { tipo = D.tipo; pintando = true; cursor(); desenhar(); }
    else if ('mover' in D) { pintando = !pintando; cursor(); desenhar(); }
    else if (D.ver) { const k = ks[D.ver], m = k.pontos[k.pontos.length >> 1]; destaque = destaque === k ? null : k; T.demo.yaw = m[0]; T.demo.pitch = Math.max(-80, Math.min(80, m[1])); T.demo.desenhar(); }
    else if (D.tirar && !ocupado) { ks.splice(D.tirar, 1); destaque = null; atualizar(); }
    else if (D.ok) pedir(T.ponto.id, JSON.parse(daqui().feitas).map(x => JSON.stringify(x)).indexOf(JSON.stringify(ks[D.ok])), { conferido: true });
    else if (D.refazer && !ocupado) refazer(+D.refazer);
    else if ('desfazer' in D) desfazer();
    else if ('corrigir' in D) corrigir();
    else if ('antes' in D) verAntes(); });

  /* ---------- Troca entre setas e retoques ---------- */
  function modo(m) { ligado = m === 'retoques'; E.fechar(); app.classList.toggle('retocando', ligado); if (vendoAntes) { vendoAntes = false; trocarImagem(); } cursor(); atualizar(); if (!ligado) E.desenhar(); }
  app.addEventListener('click', e => { const b = e.target.closest('[data-modo]'); if (b) modo(b.dataset.modo); });
  const op = T.demo.op, antes = op.aoDesenhar; op.aoDesenhar = () => { antes && antes(); if (ligado) pintar(); };
  addEventListener('beforeunload', e => { if (Object.values(tudo).some(mudado)) e.preventDefault(); });
  window.RETOQUES = { abas, desenhar: () => { vendoAntes = false; destaque = null; traco = null; mirado = null; atualizar(); } };
  fetch('/retoques').then(r => r.json()).then(j => { for (const id in j.marcas) tudo[id] = { marcas: j.marcas[id], feitas: JSON.stringify(j.marcas[id]), antes: j.marcas[id].some((k, i) => comClaude(k) ? (((j.remocoes || {})[id] || [])[i] || {}).estado === 'pronto' : k.tipo !== 'proteger') }; remocoes = j.remocoes || {}; if (Object.values(remocoes).flat().some(indo)) olhar(); }).catch(() => {}).finally(() => { E.desenhar(); andamento(); let m; try { m = JSON.parse(sessionStorage.mirar); delete sessionStorage.mirar; } catch (e) {} if (m && m[0] === T.ponto.id) { const k = daqui().marcas.find(x => JSON.stringify(x) === JSON.stringify(m[1])); if (k) mirar(m[0], k); } });
})();
