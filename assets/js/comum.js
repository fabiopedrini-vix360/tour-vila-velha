/* Peças usadas no portal e no tour: ícones, compartilhamento, avisos e narração */
(function () {
  const RAIZ = new URL(document.documentElement.dataset.raiz || './', location.href).href;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const t = (d, x = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
  const I = {
    esq: t('<path d="m15 5-7 7 7 7"/>'), dir: t('<path d="m9 5 7 7-7 7"/>'), fechar: t('<path d="M6 6l12 12M18 6 6 18"/>'),
    mais: t('<path d="M12 5v14M5 12h14"/>'), menos: t('<path d="M5 12h14"/>'),
    girar: t('<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>'),
    vr: t('<path d="M3 8.5A1.5 1.5 0 0 1 4.500 7h15A1.500 1.500 0 0 1 21 8.500v7a1.500 1.500 0 0 1-1.500 1.500H16l-2.300-2.700a2.200 2.200 0 0 0-3.400 0L8 17H4.500A1.500 1.500 0 0 1 3 15.500z"/><path d="M7.500 11.500h1M15.500 11.500h1"/>'),
    tela: t('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    olho: t('<path d="M3 3l18 18M10 5.300A9.600 9.600 0 0 1 12 5c6 0 9.500 7 9.500 7a16 16 0 0 1-3 3.800M6.500 7.200A16 16 0 0 0 2.500 12S6 19 12 19a9.300 9.300 0 0 0 4-.9"/>'),
    enviar: t('<circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="m8.300 10.800 7.400-4.500M8.300 13.200l7.400 4.500"/>'),
    info: t('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.1"/>'), som: t('<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
    mudo: t('<path d="M4 10v4h3.500L12 18V6L7.500 10zM16 9.500l5 5M21 9.500l-5 5"/>'), pausar: t('<path d="M9 6.500v11M15 6.500v11"/>'), parar: t('<rect x="7" y="7" width="10" height="10" rx="1.500"/>'), lista: t('<path d="M4 6h16M4 12h16M4 18h10"/>'),
    mapa: t('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
    link: t('<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'),
    email: t('<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="m4 7.500 8 6 8-6"/>'), check: t('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
    whats: t('<path d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.670.150-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.150-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 0 1-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 0 0-3.480-8.413z"/>', 'data-cheio'),
    face: t('<path d="M14.500 8H17V4h-2.500C11.700 4 9.500 6.200 9.500 9v2H7v4h2.500v7h4v-7h2.800l.7-4h-3.500V9c0-.6.4-1 1-1z"/>', 'data-cheio'),
    xis: t('<path d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z"/>', 'data-cheio'),
    tele: t('<path d="M21.500 3.500 2.500 11l5.700 2L18 6.500l-7.600 7.800.2 5.700 3-3.300 4.400 3.300z"/>', 'data-cheio')
  };

  const avisar = msg => { let a = $('#aviso'); if (!a) { a = document.createElement('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); document.body.append(a); } a.textContent = msg; (a.popover = 'manual'); try { a.showPopover(); } catch (e) {} clearTimeout(avisar.t); avisar.t = setTimeout(() => { try { a.hidePopover(); } catch (e) {} }, 3600); };

  const urlLocal = (l, p) => RAIZ + l.slug + '/' + (p ? '?ponto=' + p.slug : '');
  const mini = id => RAIZ + 'assets/thumbs/' + id + '.jpg';

  /* ---------- Compartilhar ---------- */
  function compartilhar(local, ponto) {
    const ops = [];
    if (ponto) ops.push({ r: 'Este ponto', n: ponto.nome, d: local.nome, img: mini(ponto.id), u: urlLocal(local, ponto), m: `Veja em 360°: ${ponto.nome}, ${local.nome}, Vila Velha (ES)` });
    if (local) ops.push({ r: 'Este local', n: local.nome, d: local.pontos.length + ' pontos em 360°', img: mini(local.capa), u: urlLocal(local), m: `Faça o tour 360° por ${local.nome}, em Vila Velha (ES)` });
    ops.push({ r: 'O portal completo', n: VV.projeto, d: 'Todos os locais', img: mini('001_0033'), u: RAIZ, m: 'Conheça Vila Velha (ES) em 360°' });
    let d = $('#compartilhar'); if (d) d.remove();
    d = document.createElement('dialog'); d.id = 'compartilhar'; d.className = 'janela'; d.setAttribute('aria-labelledby', 'comp-t');
    d.innerHTML = `<div class="janela-topo"><h2 id="comp-t">Compartilhar</h2><button class="bt-ic" data-f aria-label="Fechar">${I.fechar}</button></div>
      <fieldset class="comp-op"><legend>O que você quer enviar?</legend>${ops.map((o, i) => `<label><input type="radio" name="alvo" value="${i}" ${i ? '' : 'checked'}><img src="${o.img}" alt=""><span><small>${o.r}</small><b>${o.n}</b></span></label>`).join('')}</fieldset>
      <div class="comp-redes"><a class="rede whats" data-r="whats">${I.whats}<span>WhatsApp</span></a><a class="rede" data-r="face">${I.face}<span>Facebook</span></a><a class="rede" data-r="xis">${I.xis}<span>X</span></a><a class="rede" data-r="tele">${I.tele}<span>Telegram</span></a><a class="rede" data-r="email">${I.email}<span>E-mail</span></a></div>
      <div class="comp-link"><input readonly aria-label="Link para compartilhar"><button class="bt bt-azul" data-copiar>${I.link}<span>Copiar link</span></button></div>
      <p class="comp-dica">Para o Instagram, copie o link e cole no story ou na bio.</p>`;
    document.fullscreenElement ? document.fullscreenElement.append(d) : document.body.append(d);
    const e = encodeURIComponent, inp = $('.comp-link input', d);
    const montar = () => { const o = ops[+$('input[name=alvo]:checked', d).value]; inp.value = o.u;
      const L = { whats: `https://wa.me/?text=${e(o.m + '\n' + o.u)}`, face: `https://www.facebook.com/sharer/sharer.php?u=${e(o.u)}`, xis: `https://twitter.com/intent/tweet?text=${e(o.m)}&url=${e(o.u)}`, tele: `https://t.me/share/url?url=${e(o.u)}&text=${e(o.m)}`, email: `mailto:?subject=${e(o.m)}&body=${e(o.u)}` };
      $$('.rede', d).forEach(a => { a.href = L[a.dataset.r]; if (a.dataset.r !== 'email') { a.target = '_blank'; a.rel = 'noopener'; } }); };
    montar(); d.addEventListener('change', montar);
    $('[data-f]', d).onclick = () => d.close(); d.addEventListener('click', ev => { if (ev.target === d) d.close(); }); d.addEventListener('close', () => d.remove());
    $('[data-copiar]', d).onclick = async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(inp.value); } catch (x) { inp.select(); document.execCommand('copy'); } b.innerHTML = I.check + '<span>Link copiado</span>'; setTimeout(() => { b.innerHTML = I.link + '<span>Copiar link</span>'; }, 2200); };
    d.showModal();
  }

  /* ---------- Botão direito: créditos e contato da empresa ---------- */
  function creditos(x, y, onde) {
    fecharCreditos(); const E = VV.empresa, d = document.createElement('div'); d.id = 'creditos'; d.popover = 'manual'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Sobre este tour virtual');
    d.innerHTML = `<div class="cred-topo"><img src="${RAIZ}assets/img/vix360-branca.png" alt="VIX360"><p>Tour virtual 360° produzido por<b>${E.nome}</b></p></div>
      <dl>${onde ? `<div><dt>Você está em</dt><dd>${onde}</dd></div>` : ''}<div><dt>Imagens captadas em</dt><dd>${E.captacao}</dd></div></dl>
      <nav><a href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${I.whats}<span>${E.telefone}</span></a><a href="mailto:${E.email}">${I.email}<span>${E.email}</span></a><a href="https://${E.site}" target="_blank" rel="noopener">${I.link}<span>${E.site}</span></a></nav>`;
    document.body.append(d); d.showPopover(); const r = d.getBoundingClientRect(); d.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + 'px'; d.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + 'px'; creditos.antes = document.activeElement; d.focus({ preventScroll: true });
  }
  function fecharCreditos() { const d = $('#creditos'); if (d) { const f = d.contains(document.activeElement); d.remove(); if (f && creditos.antes && creditos.antes.focus) creditos.antes.focus({ preventScroll: true }); } }
  function botaoDireito(doc = document, onde = () => '', quadro = null) { // quadro: iframe do 3DVista
    doc.addEventListener('contextmenu', e => { if (!quadro && e.target.closest('input,textarea,dialog,#creditos')) return; e.preventDefault(); e.stopPropagation(); const r = quadro ? quadro.getBoundingClientRect() : { left: 0, top: 0 }; creditos(e.clientX + r.left, e.clientY + r.top, onde()); }, true);
    doc.addEventListener('pointerdown', e => { if (quadro || !e.target.closest('#creditos')) fecharCreditos(); }, true);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#creditos')) { e.stopPropagation(); fecharCreditos(); } }, true);
    doc.addEventListener('wheel', fecharCreditos, { passive: true, capture: true });
  }

  /* ---------- Narração: MP3 da Secretaria, se houver; senão, a voz do navegador ---------- */
  const narracao = { tocando: false, aoMudar: null,
    alternar(l) { this.tocando ? this.parar() : this.tocar(l); },
    tocar(l) { this.parar(); const fim = () => { this.tocando = false; this.aoMudar && this.aoMudar(); };
      if (l.audio) { this.a = new Audio(RAIZ + l.audio); this.a.onended = fim; this.a.play().catch(() => { avisar('Não foi possível tocar o áudio.'); fim(); }); }
      else if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance([l.nome, ...l.texto].join('. ')); u.lang = 'pt-BR'; u.rate = .98; const v = speechSynthesis.getVoices().find(x => /pt[-_]BR/i.test(x.lang)); if (v) u.voice = v; u.onend = u.onerror = () => { if (this.u === u) fim(); }; this.u = u; speechSynthesis.speak(u); }
      else return avisar('Este navegador não oferece narração em áudio.');
      this.tocando = true; this.aoMudar && this.aoMudar(); },
    parar() { if (this.a) { this.a.pause(); this.a = null; } this.u = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); this.tocando = false; this.aoMudar && this.aoMudar(); } };
  addEventListener('pagehide', () => narracao.parar());

  /* Narração por setor: local.narracoes = [[id da panorâmica, arquivo], ...], em dados.js.
     Ao mudar de panorâmica, a narração para. Se a nova tiver narração, ela toca, sempre do começo. O botão de som desliga e o navegador lembra a escolha */
  const trilha = (() => {
    const a = new Audio(), prontos = {}, MUDO = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA';
    let l = null, p = null, faixa = null, dentro = false, relogio, abaixa, voltar = false, ligado = true; try { ligado = localStorage.vvSom !== '0'; } catch (e) {}
    const lista = () => l && l.narracoes || [], daqui = () => lista().find(n => n[0] === p.id), url = n => `${RAIZ}assets/audio/${l.slug}/${n[1]}`;
    // guarda o arquivo antes da hora, para começar sem espera
    const buscar = n => { const u = url(n); if (!(u in prontos)) { prontos[u] = null; fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => prontos[u] = URL.createObjectURL(/m4a$/.test(u) ? new Blob([b], { type: 'audio/mp4' }) : b)).catch(() => delete prontos[u]); } };
    const mudou = () => T.aoMudar && T.aoMudar();
    function parar() { clearTimeout(relogio); clearInterval(abaixa); a.pause(); a.volume = 1; T.tocando = false; voltar = false; }
    async function tocar(n, avisa) {
      parar(); if (faixa !== n) { faixa = n; a.src = prontos[url(n)] || url(n); } T.tocando = true; mudou();
      try { await a.play(); } catch (e) { if (faixa !== n || e.name === 'AbortError') return; T.tocando = false; faixa = null; mudou(); if (avisa) avisar('Não foi possível tocar o áudio.'); }
    }
    // a pessoa saiu da panorâmica: o som some rápido e para
    function calar() { const toca = T.tocando; clearTimeout(relogio); clearInterval(abaixa); T.tocando = voltar = false; faixa = null; if (!toca) return parar(); let k = 5; abaixa = setInterval(() => { a.volume = Math.max(0, --k / 5); if (!k) { clearInterval(abaixa); a.pause(); a.volume = 1; } }, 50); }
    const pausar = () => { parar(); mudou(); };
    // o que o botão "Ouvir" toca: o ponto atual; senão, continua o que estava pausado; senão, a narração mais próxima antes deste ponto
    const escolher = () => { if (daqui()) return daqui(); if (faixa) return faixa; const i = l.pontos.indexOf(p); return lista().map(n => [l.pontos.findIndex(q => q.id === n[0]), n]).filter(x => x[0] <= i).sort((x, y) => y[0] - x[0]).map(x => x[1])[0] || lista()[0]; };
    a.addEventListener('ended', () => { if (!faixa) return; faixa = null; parar(); mudou(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (T.tocando) { pausar(); voltar = true; } } else if (voltar && faixa) tocar(faixa); });
    addEventListener('pagehide', () => parar());
    const T = { tocando: false, aoMudar: null, get tem() { return !!lista().length; }, get ligado() { return ligado; },
      chegou(local, ponto) {
        if (local !== l || ponto !== p) calar(); l = local; p = ponto; mudou(); const n = daqui(); if (n) buscar(n); else if (dentro) lista().forEach(buscar);
        if (dentro && ligado && n && !T.tocando) { clearTimeout(relogio); relogio = setTimeout(() => tocar(n), 600); }
      },
      // clique em "Entrar no tour": o navegador só libera som depois de um clique
      entrou() { dentro = true; const n = l && daqui(); if (n && ligado) tocar(n); else if (lista().length) { a.src = MUDO; a.play().catch(() => {}); } },
      alternar() { T.tocando ? pausar() : tocar(escolher(), true); },
      som() { ligado = !ligado; try { localStorage.vvSom = ligado ? 1 : 0; } catch (e) {} if (!ligado) pausar(); else if (daqui()) tocar(daqui(), true); } };
    return T;
  })();

  /* Se a logo oficial não carregar, mostra o nome em texto */
  const logo = (branca) => `<img class="logo-pmvv" src="${/^https?:/.test(branca ? VV.logoBranca : VV.logoAzul) ? '' : RAIZ}${branca ? VV.logoBranca : VV.logoAzul}" alt="Prefeitura de Vila Velha" onerror="this.outerHTML='<span class=&quot;logo-texto&quot;>Prefeitura de<b>Vila Velha</b></span>'">`;

  /* VLibras: o mesmo tradutor de Libras do site da prefeitura */
  function vlibras() { const d = document.createElement('div'); d.setAttribute('vw', ''); d.className = 'enabled'; d.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>'; document.body.append(d); const s = document.createElement('script'); s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'; s.onload = () => { new window.VLibras.Widget('https://vlibras.gov.br/app'); if (document.readyState === 'complete' && window.onload) window.onload(); }; document.body.append(s); }

  Object.assign(window, { UI: { RAIZ, $, $$, I, avisar, compartilhar, narracao, trilha, logo, urlLocal, mini, vlibras, botaoDireito, creditos } });
})();
