(function () {
  const { $, $$, I, RAIZ, mini, urlLocal, compartilhar, logo, narracao, trilha, avisar } = UI;
  const app = $('#app'), prontos = VV.locais.filter(l => l.pontos.length), lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const editar = new URLSearchParams(location.search).has('editar') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname); // editor de setas, só no computador de quem monta
  if (editar) VV.locais.forEach(l => l.tour3dvista = '');
  window.VV_VISTAS ||= {}; // ângulos de chegada escolhidos no editor
  window.VV_OCULTOS ||= []; // panorâmicas fora do menu: continuam abrindo pelas setas, pelo mapa e pelo link
  // menu mudado no editor: { local: [[grupo, [ids]], ...] }, com os grupos que a pessoa criou, renomeou ou excluiu. Panorâmica nova, que não está na lista, entra no grupo de mesmo nome ou no último
  window.VV_MENU ||= {};
  window.VV_INICIO ||= {}; // panorâmica que abre primeiro em cada local, escolhida no editor. Sem escolha, é a primeira do menu
  const inicial = l => l.pontos.find(p => p.id === VV_INICIO[l.slug]) || l.pontos[0];
  VV.locais.forEach(l => { l.original = l.grupos.map(g => [g.nome, [...g.pontos]]); });
  function arrumar(l) {
    const m = VV_MENU[l.slug]; let base = l.original;
    if (m && m.length) { const pos = new Set(m.flatMap(g => g[1])), por = Object.fromEntries(l.original.flatMap(g => g[1]).map(p => [p.id, p])); base = m.map(([n, ids]) => [n, ids.map(i => por[i]).filter(Boolean)]); l.original.forEach(([n, ps]) => (base.find(g => g[0] === n) || base.at(-1))[1].push(...ps.filter(p => !pos.has(p.id)))); }
    l.grupos = base.map(([nome, ps]) => ({ nome, pontos: ps.slice() })); l.grupos.forEach(g => g.pontos.forEach(p => p.grupo = g.nome)); l.pontos = l.grupos.flatMap(g => g.pontos);
  }
  VV.locais.forEach(arrumar);
  const visivel = p => editar || !VV_OCULTOS.includes(p.id);
  const abertos = new Set(); // grupos do menu abertos agora
  let local, ponto, naTela = null, girando = !lento && !editar, demo, ponte;
  const tela = matchMedia('(max-width: 760px), (max-height: 500px)'), cel = () => tela.matches && !editar; // celular em pé ou deitado: usa os estilos ".cel" de tour.css

  app.innerHTML = `
  <canvas id="v360" tabindex="0" aria-label="Imagem em 360 graus. Arraste ou use as setas para olhar ao redor."></canvas>
  <iframe id="v3d" title="Tour virtual 360" allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope; magnetometer; autoplay" hidden></iframe>
  <nav id="setas" aria-label="Caminhos a partir daqui"></nav>
  <div id="veu" hidden></div>
  <header class="barra"><a class="marca" href="${RAIZ}" title="Voltar ao portal">${logo(false)}<span>${VV.projeto}</span></a>
    <nav class="locais" aria-label="Trocar de local"><button class="locais-bt" aria-expanded="false">${I.mapa}<span></span></button><ul>${VV.locais.map(l => `<li>${l.pontos.length ? `<a href="${urlLocal(l)}" data-l="${l.slug}">${l.nome}<span class="previa" aria-hidden="true"><img src="${mini(l.capa)}" alt=""><span>${l.pontos.length} pontos em 360°</span></span></a>` : `<span class="indisponivel" title="Em breve">${l.nome}<small>Em breve</small></span>`}</li>`).join('')}</ul></nav>
    <button class="bt bt-azul" id="b-comp">${I.enviar}<span>Compartilhar</span></button></header>
  <aside class="painel" id="painel" aria-label="Pontos deste local"><div class="painel-topo"><h1></h1><button class="bt-ic" id="b-recolher" aria-label="Recolher lista de pontos" title="Recolher">${I.esq}</button>
    <div class="painel-acoes"><button id="b-info" aria-expanded="false">${I.info}<span>Sobre o local</span></button><button id="b-ouvir"></button></div></div><div class="pontos" id="pontos"></div></aside>
  <button class="abrir-painel bt" id="b-abrir" hidden>${I.lista}<span>Pontos deste local</span></button>
  <aside class="ficha" id="ficha" aria-label="Sobre o local" hidden></aside>
  <div class="doca"><button class="bt-doca" id="b-ant">${I.esq}</button><div class="agora" aria-live="polite"><b></b><span></span></div><button class="bt-doca" id="b-prox">${I.dir}</button></div>
  <div class="ferramentas" role="toolbar" aria-label="Controles da visualização">
    <button class="bt-doca so-cel" id="b-lista" aria-expanded="false">${I.lista}<span class="rot">Pontos</span></button><button class="bt-doca so-cel" id="b-mapa" aria-pressed="false">${I.mapa}<span class="rot">Mapa</span></button>
    <button class="bt-doca" id="b-mais" aria-label="Aproximar" data-dica="Aproximar">${I.mais}</button><button class="bt-doca" id="b-menos" aria-label="Afastar" data-dica="Afastar">${I.menos}</button>
    <button class="bt-doca" id="b-girar" aria-label="Giro automático" data-dica="Giro automático">${I.girar}<span class="rot">Girar</span></button><button class="bt-doca" id="b-vr" aria-label="Óculos de realidade virtual" data-dica="Óculos VR">${I.vr}<span class="rot">VR</span></button>
    <button class="bt-doca" id="b-limpar" aria-label="Esconder menus" data-dica="Esconder menus">${I.olho}<span class="rot">Esconder</span></button><button class="bt-doca" id="b-tela" aria-label="Tela cheia" data-dica="Tela cheia">${I.tela}<span class="rot">Tela cheia</span></button></div>
  <button class="mostrar bt" id="b-mostrar" hidden>Mostrar menus</button>
  <div class="carga" id="carga" hidden><span></span>Abrindo o ponto</div>`;

  /* ---------- Troca de ponto e de local ---------- */
  const achar = (slug, p) => { const l = prontos.find(x => x.slug === slug) || prontos[0]; return [l, l.pontos.find(x => x.slug === p) || inicial(l)]; };
  // para onde a pessoa olha ao chegar em q: [giro, altura, zoom]. "de" é o ponto de onde ela veio, quando clicou num ícone
  function chegada(q, de) {
    const dele = de && VV_VISTAS[de + '>' + q.id]; if (dele) return dele;
    return deFrente(q, de) || VV_VISTAS[q.id] || [q.yaw, q.pitch, 82];
  }
  const seta = (de, para) => (VV_SETAS[de] || []).find(s => s[0] === para), curva = (a, b) => ((a - b + 180) % 360 + 360) % 360 - 180, entre = (x, a, b) => Math.min(b, Math.max(a, x));
  // graus de subida entre dois pontos vizinhos (negativo = descida). Sem registro em VV.subidas, compara a altura das setas de ida e de volta
  function subida(de, para) {
    const s = VV.subidas || {}, k = s[de + '>' + para] ?? -s[para + '>' + de]; if (!isNaN(k)) return k;
    const ida = seta(de, para), volta = seta(para, de), g = ida && volta ? (ida[2] - volta[2]) / 2 : 0; return Math.abs(g) >= 8 ? g : 0;
  }
  // andando, a pessoa chega olhando para a frente; se o caminho seguinte sobe ou desce, olha para ele, para cima ou para baixo
  function deFrente(q, de) {
    const volta = de && natural(q.id, de) === 'andar' && seta(q.id, de); if (!volta) return null;
    const giro = volta[1] + 180, outros = (VV_SETAS[q.id] || []).filter(s => s[0] !== de && natural(s[0], q.id) === 'andar'), frente = outros.filter(s => Math.abs(curva(s[1], giro)) < (outros.length > 1 ? 60 : 120)).sort((a, b) => Math.abs(curva(a[1], giro)) - Math.abs(curva(b[1], giro)))[0], g = frente ? subida(q.id, frente[0]) : 0;
    return g ? [frente[1], entre(-4 + g * 1.6, -22, 14), 82] : [giro, -4, 82];
  }
  const mapa = MiniMapa(app, p => window.EDITOR && EDITOR.pegar(p) || mostrar(local, p), on => { $('#b-mapa').setAttribute('aria-pressed', on); if (on && naTela && demo && !local.tour3dvista) radar(); }), radar = () => { const c = $('#v360'); mapa.olhar(demo.yaw, demo.fov, c.clientWidth / c.clientHeight); };
  // a tela em pé mostra pouco dos lados, e a deitada mostra pouco em altura: ajusta o zoom de chegada ao formato
  const enquadrar = ([y, p, z = 82]) => { const c = $('#v360'), f = c.clientWidth / c.clientHeight; return [y, p, !cel() ? z : f < .85 ? Math.min(100, z + 14) : f > 1.7 ? z - 12 : z]; };
  let relCarga; const carga = on => { clearTimeout(relCarga); if (on) relCarga = setTimeout(() => $('#carga').hidden = false, 250); else $('#carga').hidden = true; };

  async function mostrar(l, p, { historico = 'push', do3dvista = false, vista = chegada(p) } = {}) {
    const mudouLocal = l !== local; local = l; ponto = p; naTela = null; limparSetas();
    if (mudouLocal) { narracao.parar(); montarLocal(); }
    trilha.chegou(l, p); abrirGrupo(p.grupo, true); marcarPonto(); mapa.ponto(l, p); document.title = `${p.nome} | ${l.nome} em 360°`;
    if (historico) history[historico + 'State']({ l: l.slug, p: p.slug }, '', urlLocal(l, p === inicial(l) && !editar ? null : p) + (editar ? '&editar=1' : ''));
    if (do3dvista) return montarSetas();
    if (l.tour3dvista) {
      $('#v360').hidden = true; $('#v3d').hidden = false; if (demo) demo.girar(false);
      if (!ponte) { ponte = new Ponte3DVista($('#v3d'), { aoTrocar: n => { const q = local.pontos.find(x => x.nome3dvista === n); if (q && q !== ponto && local.tour3dvista) mostrar(local, q, { do3dvista: true }); }, aoFalhar: () => { carga(false); avisar('O tour deste local não abriu. Recarregue a página.'); } }); ponte.aoPronto = () => { carga(false); UI.botaoDireito($('#v3d').contentWindow, onde, $('#v3d')); /* na janela, para vir antes do menu do 3DVista, que fica no documento */ setTimeout(montarSetas, 400); }; (function passo() { posicionar(); requestAnimationFrame(passo); })(); }
      if (mudouLocal) { carga(true); ponte.carregar(RAIZ + l.tour3dvista, p.nome3dvista); } else { ponte.ir(p.nome3dvista); setTimeout(() => ponto === p && montarSetas(), 700); }
    } else {
      if (ponte && mudouLocal) ponte.descarregar(); $('#v3d').hidden = true; $('#v360').hidden = false; carga(true);
      try { if (!demo) demo = new Visualizador360($('#v360'), { girar: girando, fov: 82, velocidade: 2.4, aoInteragir: () => definirGiro(false), aoDuplo: editar ? null : andarPara, aoDesenhar: () => { posicionar(); if (naTela && !local.tour3dvista) radar(); } }); demo.girar(girando);
        const ok = await demo.abrir(`${RAIZ}demo-panoramas/${p.id}.jpg${editar ? '?v=' + Date.now() : ''}`, ...enquadrar(vista)); if (ok) { carga(false); montarSetas(); if (window.EDITOR) { EDITOR.fechar(); EDITOR.desenhar(); } if (window.RETOQUES) RETOQUES.desenhar(); const i = l.pontos.indexOf(p), n = l.pontos[i + 1]; if (n) new Image().src = `${RAIZ}demo-panoramas/${n.id}.jpg`; }
      } catch (e) { carga(false); avisar('Esta imagem não abriu. Escolha outro ponto ou recarregue a página.'); }
    }
  }

  /* ---------- Ícones de navegação dentro da imagem ---------- */
  const aereo = id => id.startsWith('001_'), onde = () => `${ponto.nome}, ${local.nome}`;
  const TIPOS = { andar: ['seta-andar', 'Ir para'], drone: ['drone-subir', 'Ver do alto'], descer: ['descer-ao-chao', 'Descer até'] };
  const natural = (id, de = ponto.id) => aereo(id) ? 'drone' : aereo(de) ? 'descer' : 'andar';
  let setas = [];
  function limparSetas() { setas = []; $('#setas').replaceChildren(); }
  function montarSetas() {
    naTela = ponto.id; limparSetas(); if (local.tour3dvista && VV.iconesNo3DVista) return;
    (VV_SETAS[ponto.id] || []).forEach(s => { const q = local.pontos.find(x => x.id === s[0]); if (!q) return;
      const rota = natural(q.id), tipo = TIPOS[s[6]] ? s[6] : rota, arq = TIPOS[tipo][0], verbo = TIPOS[rota][1], a = // s[6]: desenho escolhido no editor; o texto segue sempre o caminho real
        document.createElement('a');
      a.className = 'seta ' + tipo; a.href = urlLocal(local, q); a.draggable = false; a.setAttribute('aria-label', `${verbo}: ${q.nome}`);
      a.innerHTML = `<img class="seta-ic" src="${RAIZ}assets/icones/${arq}${lento ? '-parado' : ''}.png" alt="" draggable="false"><span class="seta-dica"><img src="${mini(q.id)}" alt="" draggable="false"><span><small>${verbo}</small><b>${q.nome}</b></span></span>`;
      a.addEventListener('click', e => { if (!simples(e)) return; e.preventDefault(); if (a.movida) return a.movida = false; if (editar) return window.EDITOR && EDITOR.abrir(s, e); seguir(s, q); });
      estilo(a, s); if (editar) arrastarSeta(a, s);
      $('#setas').append(a); setas.push([a, s, tipo]); });
    posicionar();
  }
  /* ---------- Andar: clique na seta, ou dois cliques (dois toques) na direção desejada ---------- */
  let andando = false;
  async function seguir(s, q, alvo = [s[1], s[2]]) { // alvo: direção em que a imagem aproxima: a seta, ou o lugar dos dois cliques
    if (andando) return; andando = true; const de = ponto, vista = chegada(q, de.id);
    try { if (demo && !local.tour3dvista && !lento) { new Image().src = `${RAIZ}demo-panoramas/${q.id}.jpg`; await demo.avancar(...alvo); } if (ponto === de) await mostrar(local, q, { vista }); }
    finally { andando = false; }
  }
  function andarPara(x, y) {
    const d = demo.direcao(x, y), r = Math.PI / 180;
    const longe = s => { if (natural(s[0]) === 'andar') return Math.abs(curva(s[1], d.yaw)) / 40; // no chão só importa o lado; drone e pino precisam estar perto do lugar clicado
      return Math.acos(entre(Math.sin(s[2] * r) * Math.sin(d.pitch * r) + Math.cos(s[2] * r) * Math.cos(d.pitch * r) * Math.cos((s[1] - d.yaw) * r), -1, 1)) / r / 22; };
    const m = (VV_SETAS[ponto.id] || []).map(s => [longe(s), s, local.pontos.find(p => p.id === s[0])]).filter(c => c[2] && c[0] <= 1).sort((a, b) => a[0] - b[0])[0];
    m ? seguir(m[1], m[2], [d.yaw, d.pitch]) : avisar('Não há caminho nessa direção.');
  }
  // ajustes opcionais de cada seta, feitos no editor: tamanho (1 = normal), giro e inclinação em graus
  function estilo(a, s) { a.style.setProperty('--tam', s[3] ?? 1); a.style.setProperty('--giro', (s[4] || 0) + 'deg'); a.style.setProperty('--incl', (s[5] || 0) + 'deg'); a.style.setProperty('--lado', (s[7] || 0) + 'deg'); }
  function posicionar() {
    if (!setas.length) return; const v = local.tour3dvista ? ponte : demo, c = $('#setas'), W = c.clientWidth, H = c.clientHeight; if (!v) return; const reduz = cel() ? .78 : 1;
    for (const [a, s, tipo] of setas) { const p = v.projetar(s[1], s[2]), ok = p && p.x > -60 && p.x < W + 60 && p.y > -60 && p.y < H + 60; a.style.visibility = ok ? '' : 'hidden'; if (!ok) continue;
      const k = (tipo === 'andar' ? Math.min(1.1, Math.max(.8, .5 - s[2] / 40)) : 1) * reduz; a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${k})`; a.classList.toggle('dica-baixo', p.y < 190); }
  }
  function arrastarSeta(a, s) {
    a.addEventListener('pointerdown', e => { a.setPointerCapture(e.pointerId); definirGiro(false); a.pega = [e.clientX, e.clientY]; });
    a.addEventListener('pointermove', e => { if (!a.pega || Math.hypot(e.clientX - a.pega[0], e.clientY - a.pega[1]) < 4 && !a.movida) return; if (!a.movida && window.EDITOR) { EDITOR.guardar(); EDITOR.fechar(); } a.movida = true; const r = $('#v360').getBoundingClientRect(), d = demo.direcao(e.clientX - r.left, e.clientY - r.top); s[1] = Math.round(d.yaw * 10) / 10; s[2] = Math.round(d.pitch * 10) / 10; posicionar(); });
    a.addEventListener('pointerup', () => { a.pega = null; if (a.movida && window.EDITOR) EDITOR.desenhar(); });
  }
  if (editar) { window.TOUR = { inicial, abertura, arrumar, abertos, abrirGrupo, refazerMenu() { const c = $('#pontos'), y = c.scrollTop; montarMenu(); marcarPonto(); c.scrollTop = y; }, renomear(p, n) { p.nome = p.nome3dvista = n; const s = $(`#pontos a[data-p="${p.slug}"] > span`); if (s) s.textContent = n; if (p === ponto) { $('.agora b').textContent = n; document.title = `${n} | ${local.nome} em 360°`; } }, get local() { return local; }, get ponto() { return ponto; }, get demo() { return demo; }, mostrar, montarSetas, natural, chegada, deFrente, definirGiro: on => definirGiro(on), icone: s => (setas.find(x => x[1] === s) || [])[0], estilo: s => { const a = TOUR.icone(s); if (a) estilo(a, s); } }; }

  function montarMenu() {
    $('#pontos').innerHTML = local.grupos.map(g => ({ nome: g.nome, pontos: g.pontos.filter(visivel) })).filter(g => editar || g.pontos.length).map(g => `<section data-g="${g.nome}">${g.nome || editar ? `<h2><button class="grupo"><span>${g.nome || 'Grupo sem nome'}</span><small aria-label="${g.pontos.length} ${g.pontos.length === 1 ? 'ponto' : 'pontos'}">${g.pontos.length}</small>${I.dir}</button>${editar ? '<button class="lapis"></button>' : ''}</h2>` : ''}<ul>${g.pontos.map(p => `<li><a href="${urlLocal(local, p)}" data-p="${p.slug}"><img src="${mini(p.id)}" alt="" loading="lazy"><span>${p.nome}</span></a>${editar ? `<button class="olho" data-olho="${p.id}"></button>` : ''}</li>`).join('')}</ul></section>`).join('');
    pintarGrupos(); if (window.EDITOR) EDITOR.olhos();
  }
  /* Grupos que abrem e fecham. No tour fica um aberto por vez, o da panorâmica atual; local com poucas panorâmicas começa com todos abertos. No editor cada grupo abre e fecha sozinho, para dar para arrastar de um para outro */
  const curto = () => local.pontos.filter(visivel).length <= 8;
  function pintarGrupos() { $$('#pontos section').forEach(s => { const on = !s.dataset.g && !editar || abertos.has(s.dataset.g), b = s.querySelector('.grupo'); s.classList.toggle('fechado', !on); if (b) b.setAttribute('aria-expanded', on); }); }
  function abrirGrupo(n, on) { if (on && !editar && !curto()) abertos.clear(); on ? abertos.add(n) : abertos.delete(n); pintarGrupos(); }
  function montarLocal() {
    $('.painel h1').textContent = local.nome; app.classList.toggle('com-3dvista', !!local.tour3dvista); $('.locais-bt span').textContent = local.nome;
    $$('.locais a').forEach(a => a.dataset.l === local.slug ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    abertos.clear(); if (curto()) local.grupos.forEach(g => abertos.add(g.nome)); montarMenu(); $('#pontos').scrollTop = 0;
    $('#ficha').innerHTML = `<button class="bt-ic" id="f-fechar" aria-label="Fechar">${I.fechar}</button><img src="${mini(local.capa)}" alt=""><div><h2>${local.nome}</h2>${VV.textoProvisorio ? '<p class="provisorio">Texto provisório, a validar pela Secretaria de Comunicação.</p>' : ''}${local.texto.map(t => `<p>${t}</p>`).join('')}<a class="bt bt-azul" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local.nome + ', Vila Velha, ES')}">${I.mapa}<span>Como chegar</span></a><button class="bt so-cel cred-bt" id="f-cred">Tour virtual por VIX360</button></div>`;
    $('#f-cred').onclick = e => UI.creditos(innerWidth / 2 - 165, innerHeight / 2 - 130, onde());
    $('#f-fechar').onclick = () => { ficha(false); (cel() ? $('#b-lista') : $('#b-info')).focus(); };
  }
  function marcarPonto() {
    $$('#pontos a').forEach(a => { const s = a.dataset.p === ponto.slug; if (s) $$('#pontos section').forEach(x => x.classList.toggle('atual', x.contains(a))); s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (s) { const c = $('#pontos'), r = a.getBoundingClientRect(), k = c.getBoundingClientRect(); if (r.height && (r.top < k.top || r.bottom > k.bottom)) c.scrollTop += r.top - k.top - k.height / 2; } });
    const ps = local.pontos.filter(visivel), i = ps.indexOf(ponto); $('.agora b').textContent = ponto.nome; $('.agora span').textContent = i < 0 ? local.nome : `${i + 1} de ${ps.length}`;
    const [vl, vp] = vizinho(1), a = $('#b-prox'), b = $('#b-ant'), [bl, bp] = vizinho(-1);
    a.innerHTML = vl === local ? I.dir : `<span>${vl.nome}</span>${I.dir}`; a.classList.toggle('outro', vl !== local);
    a.setAttribute('aria-label', vl === local ? 'Próximo ponto: ' + vp.nome : 'Ir para ' + vl.nome); a.title = a.getAttribute('aria-label'); b.setAttribute('aria-label', bl === local ? 'Ponto anterior: ' + bp.nome : 'Voltar para ' + bl.nome); b.title = b.getAttribute('aria-label');
  }
  function vizinho(d) { const ps = local.pontos; for (let i = ps.indexOf(ponto) + d; ps[i]; i += d) if (visivel(ps[i])) return [local, ps[i]]; const l = prontos[(prontos.indexOf(local) + d + prontos.length) % prontos.length], v = l.pontos.filter(visivel); return [l, d > 0 ? inicial(l) : v.at(-1)]; }

  /* ---------- Controles ---------- */
  const definirGiro = on => { girando = on; if (local && local.tour3dvista) ponte && ponte.girar(on); else if (demo) demo.girar(on); $('#b-girar').setAttribute('aria-pressed', on); };
  const veu = () => { const on = cel() && (!$('#painel').hidden || !$('#ficha').hidden || $('.locais').classList.contains('aberto')); $('#veu').hidden = !on; const a = $('#aviso'); if (on && a && a.matches(':popover-open')) a.hidePopover(); };
  const ficha = on => { $('#ficha').hidden = !on; $('#b-info').setAttribute('aria-expanded', on); if (on && cel()) painel(false); veu(); };
  const painel = on => { $('#painel').hidden = !on; $('#b-abrir').hidden = on; $('#b-lista').setAttribute('aria-expanded', on); app.classList.toggle('sem-painel', !on); if (on && cel()) { ficha(false); locais(false); if (ponto) { abrirGrupo(ponto.grupo, true); marcarPonto(); } } veu(); };
  const locais = on => { $('.locais').classList.toggle('aberto', on); $('.locais-bt').setAttribute('aria-expanded', on); if (on && cel()) { painel(false); ficha(false); } veu(); };
  const recolher = () => { painel(false); ficha(false); locais(false); }; // fecha as gavetas do celular
  const formato = () => { app.classList.toggle('cel', cel()); app.classList.toggle('deitado', cel() && innerWidth > innerHeight); };
  formato(); addEventListener('resize', formato); tela.addEventListener('change', () => { formato(); ficha(false); painel(!cel()); });
  $('#veu').onclick = recolher; $('#b-lista').onclick = () => painel($('#painel').hidden); $('#b-mapa').onclick = () => mapa.alternar(); $('.agora').onclick = () => { if (cel()) painel($('#painel').hidden); };
  if (!document.fullscreenEnabled) app.classList.add('sem-tela-cheia'); // iPhone
  // puxar a gaveta para baixo fecha
  { const t = $('.painel-topo'); let y0 = null; t.addEventListener('pointerdown', e => y0 = cel() && !app.classList.contains('deitado') ? e.clientY : null); addEventListener('pointerup', e => { if (y0 !== null && e.clientY - y0 > 40) recolher(); y0 = null; }); t.addEventListener('pointercancel', () => y0 = null); }
  const menus = on => { app.classList.toggle('limpo', !on); $('#b-mostrar').hidden = on; (on ? $('#b-limpar') : $('#b-mostrar')).focus(); };
  narracao.aoMudar = trilha.aoMudar = () => { // botão "Ouvir" do painel e, onde há narração por setor, o botão de som na barra
    const setor = trilha.tem, on = (setor ? trilha : narracao).tocando, b = $('#b-ouvir'), s = $('#b-som');
    b.innerHTML = on ? (setor ? I.pausar + '<span>Pausar</span>' : I.parar + '<span>Parar</span>') : I.som + '<span>Ouvir</span>'; b.setAttribute('aria-pressed', on);
    if (s) { const n = trilha.ligado ? 'Desligar narração' : 'Ligar narração'; s.hidden = !setor; s.innerHTML = trilha.ligado ? I.som : I.mudo; s.setAttribute('aria-label', n); s.dataset.dica = n; }
  };
  function botaoSom() { let g = $('.contatos-tour'); if (!g) { g = document.createElement('div'); g.className = 'contatos-tour'; $('.ferramentas').prepend(g); } const b = document.createElement('button'); b.className = 'bt-doca'; b.id = 'b-som'; b.onclick = () => trilha.som(); const i = $('#b-inicio', g); i ? i.after(b) : g.prepend(b); narracao.aoMudar(); }
  narracao.aoMudar();

  const simples = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);
  $('.locais').addEventListener('click', e => { const a = e.target.closest('a'); if (a && simples(e)) { e.preventDefault(); locais(false); a.blur(); if (a.dataset.l !== local.slug) mostrar(...achar(a.dataset.l)); } });
  $('.locais-bt').onclick = () => locais(!$('.locais').classList.contains('aberto'));
  $('#pontos').addEventListener('click', e => { const g = e.target.closest('.grupo'), a = e.target.closest('a'); if (g) { const s = g.closest('section'), c = $('#pontos'); abrirGrupo(s.dataset.g, s.classList.contains('fechado')); const r = s.getBoundingClientRect(), k = c.getBoundingClientRect(); /* mostra o grupo aberto sem tirar o título da vista */ if (r.top < k.top || r.bottom > k.bottom) c.scrollTop += Math.min(r.top - k.top, Math.max(0, r.bottom - k.bottom) || r.top - k.top); return; } if (a && simples(e)) { e.preventDefault(); if (cel()) recolher(); mostrar(...achar(local.slug, a.dataset.p)); } });
  $('#b-ant').onclick = () => mostrar(...vizinho(-1)); $('#b-prox').onclick = () => mostrar(...vizinho(1));
  $('#b-recolher').onclick = () => { painel(false); (cel() ? $('#b-lista') : $('#b-abrir')).focus(); }; $('#b-abrir').onclick = () => { painel(true); $('#b-recolher').focus(); };
  $('#b-info').onclick = () => ficha($('#ficha').hidden); $('#b-ouvir').onclick = () => trilha.tem ? trilha.alternar() : narracao.alternar(local); $('#b-comp').onclick = () => compartilhar(local, ponto);
  $('#b-girar').onclick = () => definirGiro(!girando); const zoom = mais => local.tour3dvista ? ponte.zoom(mais) : demo && demo.zoom(mais ? -14 : 14); $('#b-mais').onclick = () => zoom(true); $('#b-menos').onclick = () => zoom(false);
  $('#b-vr').onclick = () => local.tour3dvista ? ponte.vr() : avisar('O modo VR funciona quando o tour do 3DVista estiver conectado.');
  $('#b-limpar').onclick = () => menus(false); $('#b-mostrar').onclick = () => menus(true);
  $('#b-tela').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => avisar('Este navegador não permite tela cheia.'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog[open]')) { if (app.classList.contains('limpo')) menus(true); else if (!$('#ficha').hidden) { ficha(false); (cel() ? $('#b-lista') : $('#b-info')).focus(); } else if (cel()) recolher(); } });
  addEventListener('popstate', () => { const [l, p] = daUrl(); mostrar(l, p, { historico: null }); });

  const daUrl = () => achar(location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop(), new URLSearchParams(location.search).get('ponto'));
  const dica = () => setTimeout(() => { try { if (local.tour3dvista || localStorage.vvDuplo) return; localStorage.vvDuplo = 1; avisar(`Dê dois ${matchMedia('(pointer: coarse)').matches ? 'toques' : 'cliques'} na direção para onde quer andar.${cel() ? ' Use dois dedos para aproximar.' : ''}`); } catch (e) {} }, 3500);
  // abertura em mini planeta: ao entrar no tour, a imagem se aproxima até a panorâmica. Os ícones aparecem na chegada
  async function abertura(suave) { if (!demo || local.tour3dvista) return; app.classList.add('no-planeta'); try { await demo.planeta(suave); } finally { app.classList.remove('no-planeta'); } }
  const direto = new URLSearchParams(location.search).has('direto'), entrou = async () => { const naVista = !!naTela; if (!direto) { await primeira; await abertura(naVista); } dica(); };
  if (!editar) { const entrada = window.Capa ? Capa.noTour(app) : Promise.resolve(); if (VV.locais.some(l => l.narracoes)) botaoSom(); entrada.then(() => { trilha.entrou(); entrou(); }); } // tela de entrada com as instruções
  Lampejo($('#v3d'), () => naTela && !app.classList.contains('no-planeta') && [naTela, local.tour3dvista ? ponte : demo]);
  if (cel()) painel(false); definirGiro(girando); const primeira = mostrar(...daUrl(), { historico: 'replace' }); primeira.then(() => { if (editar) { const s = document.createElement('script'); s.src = RAIZ + 'assets/js/editor.js'; document.body.append(s); app.classList.add('editando'); } }); UI.botaoDireito(document, onde); if (!editar) UI.vlibras();
})();
