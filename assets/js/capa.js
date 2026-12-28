/* Tela de entrada: página inicial (index.html) e início do tour. O conteúdo é um só, o de index.html: no tour ele abre por cima da panorâmica. Projeto com vários locais (Vila Velha) usa a mesma tela no início de cada local. */
(function () {
  const { $, I, logo, compartilhar, mini, RAIZ, botaoDireito, vlibras } = UI, so = s => s.replace(/\D/g, '');
  const ICONE = 'seta-andar-parado.png'; // desenho do ícone de navegação mostrado na animação (pasta assets/icones)
  const lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.VV_BARRA ||= {}; // ícones ligados, desligados e criados no editor
  const aqui = () => VV.locais.find(x => x.pontos.length && x.slug === location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop()) || VV.locais[0], capaDe = l => l.pontos.find(x => x.id === (window.VV_INICIO || {})[l.slug]) || l.pontos.find(x => x.id === l.capa) || l.pontos[0], vistaDe = p => (window.VV_VISTAS || {})[p.id] || [p.yaw, p.pitch]; // a panorâmica inicial e a posição escolhidas no editor valem mais
  const cadastro = () => window.CLIENTE ? CLIENTE.contato : { endereco: `${aqui().nome}, Vila Velha, ES` };
  // computador: tem mouse e tela grande. O resto recebe as instruções de toque
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(max-width: 760px), (max-height: 500px)').matches;

  /* ---------- Instruções animadas: a imagem do cliente anda junto com o mouse ou com o dedo ---------- */
  function instrucoes(l, capa) {
    const outra = l.pontos.find(p => p !== capa), passos = (mouse
      ? [['Arraste para olhar ao redor', 'Segure o botão esquerdo do mouse'], ['Aproxime e afaste', 'Gire a rodinha do mouse'], ['Ande pelos ambientes', 'Clique no ícone']]
      : [['Deslize para olhar ao redor', 'Um dedo na tela'], ['Aproxime e afaste', 'Dois dedos na tela'], ['Ande pelos ambientes', 'Toque no ícone']]).slice(0, outra ? 3 : 2);
    const a = document.createElement('section'); a.className = `instr p1 ${mouse ? 'pc' : 'dedo'}`; a.setAttribute('aria-label', 'Como navegar no tour');
    const seta = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M4 2v20l5.200-4.600L12.600 26l4-1.700-3.400-7.900H20z"/></svg>', mao = '<svg viewBox="0 0 54 62" aria-hidden="true"><path d="M17 8.500a5 5 0 0 1 10 0V25c.5-4.500 8-4.500 8.500 0v2.500c.5-4 7.500-4 8 .5V30c.5-3.500 7-3.500 7 1v11c0 10-6 17-15.500 17h-4C25 59 21.500 56.500 18.500 52L7.600 37.500C5 33.500 10 29.500 13.500 33l3.500 4z"/></svg>';
    a.innerHTML = `<div class="cena-caixa"><div class="cena" aria-hidden="true"><div class="vista"></div><div class="vista outra"></div><img class="cena-icone" src="${RAIZ}assets/icones/${ICONE}" alt=""><i class="ponta"></i><i class="ponta dois"></i><div class="ponteiro"><i class="aperta"></i>${mouse ? seta : mao}</div></div>
      ${mouse ? '<div class="mesa" aria-hidden="true"><svg viewBox="0 0 60 84"><path class="corpo" d="M30 3c15 0 25 10 25 26v26c0 16-10 26-25 26S5 71 5 55V29C5 13 15 3 30 3z"/><path class="botao" d="M28 5.500v29H7.500V29C7.500 15 15.500 6 28 5.500z"/><path class="risco" d="M5 36h50M30 3v9M30 29v7"/><rect class="roda" x="26" y="12" width="8" height="17" rx="4"/></svg></div>' : ''}</div><ol>${passos.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
    const [v, o] = a.querySelectorAll('.vista'); v.style.backgroundImage = `url("${RAIZ}demo-panoramas/${capa.id}.jpg")`; v.style.setProperty('--meio', (((vistaDe(capa)[0] / 360 + .5) % 1) + 1) % 1); if (outra) o.style.backgroundImage = `url("${mini(outra.id)}")`;
    const li = a.querySelectorAll('li'), tempo = [5200, 4600, 4600]; let n = 0;
    (function passo() { if (n && !a.isConnected) return; const k = n++ % passos.length; if (!lento) { a.classList.remove('p1', 'p2', 'p3'); a.classList.add('p' + (k + 1)); li.forEach((x, i) => x.classList.toggle('vez', i === k)); setTimeout(passo, tempo[k]); } })();
    return a;
  }

  I.insta ||= '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.900 7.100v.1"/></svg>';
  /* Desenhos dos ícones criados no editor. A IA do Estúdio pode desenhar outros: assets/icones/barra-NOME.svg */
  const d = x => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`, ICONES = {
    cardapio: ['Cardápio', d('<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2-3-5.500S15.500 3 17 3z"/>')],
    agenda: ['Agenda ou reserva', d('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>')],
    loja: ['Loja', d('<path d="M5 8h14l1 12H4zM9 11V7a3 3 0 0 1 6 0v4"/>')],
    ingresso: ['Ingresso', d('<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3zM14 7v2M14 11v2M14 15v2"/>')],
    telefone: ['Telefone', d('<path d="M5 4h4l1.500 5L8 10.500a12 12 0 0 0 5.500 5.500l1.500-2.500 5 1.500v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>')],
    email: ['E-mail', I.email], video: ['Vídeo', d('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>')],
    documento: ['Documento', d('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>')],
    estrela: ['Avaliações', d('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>')],
    link: ['Outro site', I.link] };
  const seguro = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const desenho = k => ICONES[k] ? ICONES[k][1] : /^barra-[a-z0-9-]+\.svg$/.test(k) ? `<i class="ic ic-ia" style="--ic:url('${RAIZ}assets/icones/${k}')" aria-hidden="true"></i>` : I.link;
  // contatos e links: os mesmos na tela de entrada e na barra do tour. O que foi escolhido no editor vale mais que o cadastro
  function contatos() {
    const C = cadastro(), B = VV_BARRA, valor = (k, c) => !B[k] ? c || '' : B[k][0] ? B[k][1] || c || '' : '', fone = so(valor('whats', C.whatsapp)), insta = valor('insta', C.instagram).replace(/^.*instagram\.com\//, '').replace(/[?#].*$/, '').replace(/[@/\s]/g, ''), mapa = B.mapa !== false && C.endereco;
    return { whats: fone.length > 9 && ['https://wa.me/' + (fone.length <= 11 ? '55' : '') + fone, I.whats, 'WhatsApp'], insta: insta && ['https://www.instagram.com/' + encodeURIComponent(insta), I.insta, '@' + insta],
      extras: (B.extras || []).filter(e => e[3] && /^(https?:|mailto:|tel:)/i.test(e[1])).map(([n, u, k]) => [u, desenho(k), n]),
      site: C.site && [(/^https?:/.test(C.site) ? '' : 'https://') + C.site, I.link, 'Site'], mapa: mapa && ['https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ondeFica()), I.mapa, 'Como chegar'] };
  }
  const ondeFica = () => (window.CLIENTE ? [VV.projeto, cadastro().endereco] : [cadastro().endereco]).join(', ');

  function preencher(caixa) {
    const l = aqui(), capa = capaDe(l), c = contatos();
    $('#logo', caixa).innerHTML = logo(false); $('#titulo', caixa).textContent = window.CLIENTE ? VV.projeto : l.nome; $('#chamada', caixa).textContent = l.chamada;
    $('#contatos', caixa).append(...[c.whats, c.insta, ...c.extras, c.site, c.mapa].filter(Boolean).map(([u, ic, t]) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = ic; a.append(t); return a; }));
    const b = $('#compartilhar-capa', caixa); b.innerHTML = I.enviar + '<span>Compartilhar</span>'; b.onclick = () => compartilhar(capa ? l : null);
    if (capa) $('#entrar', caixa).before(instrucoes(l, capa)); else $('#entrar', caixa).hidden = true;
  }
  // clicar em qualquer lugar vazio da tela também entra. Arrastar a imagem não conta
  const clicarParaEntrar = (caixa, entrar) => { let de = null; caixa.addEventListener('pointerdown', e => { de = e.button ? null : [e.clientX, e.clientY]; }); caixa.addEventListener('click', e => { if (de && Math.hypot(e.clientX - de[0], e.clientY - de[1]) < 6 && !e.target.closest('a,button,dialog,#creditos,[vw]')) entrar(); }); };

  /* Barra do tour: informação (volta à tela de entrada), WhatsApp, Instagram, ícones extras e localização. Só aparece o que está preenchido e ligado */
  const botoes = (c, mapa) => { const link = (id, [u, ic], nome) => `<a class="bt-doca" ${id ? `id="${id}"` : ''} href="${seguro(u)}" target="_blank" rel="noopener" aria-label="${seguro(nome)}" data-dica="${seguro(nome)}">${ic}</a>`;
    return (VV_BARRA.info === false ? '' : `<button class="bt-doca" id="b-inicio" aria-label="Informações: como navegar e contatos" data-dica="Informações">${I.info}</button>`) + (c.whats ? link('b-whats', c.whats, 'WhatsApp') : '') + (c.insta ? link('b-insta', c.insta, 'Instagram') : '') + c.extras.map(e => link('', e, e[2])).join('') + (c.mapa && mapa ? link('b-local', c.mapa, 'Localização') : ''); };
  function naBarra(app) {
    const c = contatos(), g = document.createElement('div'); g.className = 'contatos-tour';
    const minis = Object.keys(window.VV_MAPAS || {}).length, bm = $('button#b-mapa', app), propria = $('a#b-mapa', app); // propria: o tour já tem o seu botão de localização
    if (propria && VV_BARRA.mapa === false) propria.hidden = true;
    if (bm && !minis) { bm.hidden = !c.mapa; bm.classList.remove('so-cel'); bm.removeAttribute('aria-pressed'); bm.setAttribute('aria-label', 'Mapa: ver a localização'); bm.dataset.dica = 'Localização'; bm.onclick = localizacao; } // sem mini mapa, o botão dele vira a localização
    g.innerHTML = botoes(c, !propria && !(bm && !minis)); g.classList.toggle('com-mini', !!(bm && minis)); if (!g.children.length) return;
    $('.ferramentas', app).prepend(g); app.classList.toggle('sem-doca', getComputedStyle($('.doca', app)).display === 'none');
    const i = $('#b-inicio', g), m = $('#b-local', g); if (i) i.onclick = async e => { await telaInicial(app, 'Voltar ao tour'); if (!e.detail) i.focus(); };
    if (m) m.onclick = e => { m.href = contatos().mapa[0]; if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); localizacao(); };
  }
  function localizacao() {
    const rota = contatos().mapa[0], d = document.createElement('dialog'); d.id = 'janela-mapa'; d.className = 'janela'; d.setAttribute('aria-labelledby', 'mapa-t');
    d.innerHTML = `<div class="janela-topo"><h2 id="mapa-t">Localização</h2><button class="bt-ic" data-f aria-label="Fechar">${I.fechar}</button></div><iframe title="Mapa com a localização" src="https://www.google.com/maps?q=${encodeURIComponent(ondeFica())}&hl=pt-BR&z=17&output=embed" allowfullscreen></iframe><div class="mapa-pe"><p></p><a class="bt bt-azul" target="_blank" rel="noopener" href="${rota}">${I.mapa}<span>Como chegar</span></a></div>`;
    $('p', d).textContent = cadastro().endereco; document.body.append(d); $('[data-f]', d).onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.remove()); d.showModal();
  }

  // projeto com vários locais: a página inicial é o portal, então a tela de cada local é esta
  const PADRAO = '<main><div class="capa-logo" id="logo"></div><h1 id="titulo"></h1><p id="chamada"></p><a class="bt bt-amarelo" id="entrar" href="#">Entrar no tour 360°</a><nav id="contatos" aria-label="Contatos"></nav></main><footer><button id="compartilhar-capa" class="bt"></button><a href="https://www.vix360.com.br" target="_blank" rel="noopener">Tour virtual por <img src="assets/img/vix360-branca.png" alt="VIX360"></a></footer>';

  /* abre a tela de entrada por cima do tour e resolve quando a pessoa entra. O tour continua no mesmo ambiente */
  async function telaInicial(app, botao) {
    if ($('#abertura')) return; let esc, teclado = false;
    const c = document.createElement('div'); c.id = 'abertura'; c.className = 'capa'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Início do tour'); document.body.append(c); app.classList.add('na-abertura'); app.inert = true;
    try {
      let texto = PADRAO; if (window.CLIENTE) { const r = await fetch(RAIZ + 'index.html'); if (!r.ok) throw 0; texto = await r.text(); } const doc = new DOMParser().parseFromString(texto, 'text/html');
      for (const e of doc.querySelectorAll('main [src],main [href],footer [src],footer [href]')) for (const k of ['src', 'href']) if (e.hasAttribute(k)) e.setAttribute(k, new URL(e.getAttribute(k), RAIZ).href);
      c.append(doc.querySelector('main'), doc.querySelector('footer')); preencher(c); if (botao) $('#entrar', c).textContent = botao;
      teclado = await new Promise(ok => { $('#entrar', c).addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); ok(!e.detail); }); clicarParaEntrar(c, () => ok(false)); if (botao) addEventListener('keydown', esc = e => { if (e.key === 'Escape' && !$('dialog[open]')) ok(true); }); });
    } catch (e) {} // sem a tela de entrada, o tour abre direto
    if (esc) removeEventListener('keydown', esc);
    app.inert = false; app.classList.remove('na-abertura'); c.id = 'abertura-saindo'; c.classList.add('saindo'); setTimeout(() => c.remove(), lento ? 0 : 450); if (teclado && !botao) $('#v360').focus({ preventScroll: true });
  }

  window.Capa = { ICONES, desenho, contatos, cadastro, botoes,
    /* no tour: resolve quando a pessoa entra. Não abre para quem acabou de passar pela página inicial, nem com ?direto=1 (prévia do Estúdio) */
    async noTour(app) {
      naBarra(app); let veio = false; try { veio = sessionStorage.vvEntrou; delete sessionStorage.vvEntrou; } catch (e) {}
      if (!veio && !new URLSearchParams(location.search).has('direto')) await telaInicial(app);
    }
  };

  if (!document.body.classList.contains('capa')) return; // daqui para baixo, só na página inicial
  const s = document.createElement('script'); s.src = RAIZ + 'assets/js/setas.js'; s.onload = s.onerror = inicio; document.body.append(s); // traz os ícones escolhidos no editor
  function inicio() {
  const capa = capaDe(aqui()); preencher(document); if (!capa) return botaoDireito();
  const marcar = () => { try { sessionStorage.vvEntrou = 1; } catch (e) {} };
  $('#entrar').addEventListener('click', e => { if (!(e.metaKey || e.ctrlKey || e.shiftKey)) marcar(); }); clicarParaEntrar(document.body, () => { marcar(); location.href = $('#entrar').href; });
  try { new Visualizador360($('#capa-360'), { fov: 80, girar: !lento, roda: false }).abrir(RAIZ + 'demo-panoramas/' + capa.id + '.jpg', ...vistaDe(capa).slice(0, 2)); } catch (e) { document.body.style.background = `url(${mini(capa.id)}) center/cover`; }
  botaoDireito(); vlibras();
  }
})();
