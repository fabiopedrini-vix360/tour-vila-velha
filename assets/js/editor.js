/* Editor de setas. Só é carregado neste computador, com ?editar=1 no endereço. */
(function () {
  const { $, I, mini, avisar } = UI, T = window.TOUR, tela = $('#v360');
  const painel = document.createElement('aside'), escolha = document.createElement('div'), alvo = document.createElement('span');
  painel.id = 'editor'; painel.setAttribute('aria-label', 'Editor de setas'); escolha.id = 'escolha'; escolha.popover = 'manual'; escolha.setAttribute('role', 'dialog'); escolha.setAttribute('aria-label', 'Destino da seta'); alvo.id = 'alvo'; alvo.hidden = true;
  $('#app').append(painel, escolha, alvo);
  const todos = VV.locais.flatMap(l => l.pontos), nomesDeHoje = () => Object.fromEntries(todos.map(p => ['n' + p.id, p.nome])); // o "n" mantém a ordem dos pontos
  window.VV_BARRA ||= {}; const BARRA = ['info', 'mapa', 'whats', 'insta', 'extras'], daBarra = () => Object.fromEntries(BARRA.filter(k => k in VV_BARRA).map(k => [k, VV_BARRA[k]])); // ícones da barra: só o que foi mudado
  const foto = () => JSON.stringify({ ...VV_SETAS, vistas: VV_VISTAS, nomes: nomesDeHoje(), ocultos: VV_OCULTOS, menu: VV_MENU, barra: daBarra(), inicio: VV_INICIO }); // inclui a panorâmica inicial; tudo o que se salva: ícones, ângulos de chegada, nomes, o que fica fora do menu, a ordem dele e os ícones da barra
  let gravados = nomesDeHoje(); // nomes que estão no projeto; só os mudados são enviados
  const pacote = t => { const d = JSON.parse(t); d.nomes = Object.fromEntries(Object.entries(d.nomes).filter(([k, n]) => n !== gravados[k]).map(([k, n]) => [k.slice(1), n])); return JSON.stringify(d); };
  todos.forEach(p => { VV_SETAS[p.id] ||= []; }); // tour novo: sem isto, abrir uma panorâmica já parecia uma mudança
  let salvo = foto(), servidor = true, passos = [];
  const daqui = () => VV_SETAS[T.ponto.id] || (VV_SETAS[T.ponto.id] = []), nome = id => T.local.pontos.find(p => p.id === id), mudado = () => foto() !== salvo;
  fetch('/salvar-setas').then(r => r.json()).then(r => { if (!r.editor) throw 0; if (r.versao !== 15) avisar('O editor foi atualizado. Salve, feche a janela do Terminal e abra de novo o Editor de setas.'); }).catch(() => { servidor = false; desenhar(); });

  function desenhar() {
    if (mira && T.ponto.id !== mira.para) sairDaMira(); // trocou de ponto pelo botão Voltar do navegador
    const ss = daqui().filter(s => nome(s[0])), semVolta = T.local.pontos.filter(p => p !== T.ponto && (VV_SETAS[p.id] || []).some(s => s[0] === T.ponto.id) && !ss.some(s => s[0] === p.id));
    painel.innerHTML = `${window.RETOQUES ? RETOQUES.abas('setas') : ''}<label class="ed-nome"><span>Nome desta panorâmica</span><input type="text" data-nome maxlength="60" value="${T.ponto.nome}" autocomplete="off" spellcheck="true" lang="pt-BR"></label><label class="ed-menu"><input type="checkbox" data-no-menu ${oculto(T.ponto) ? '' : 'checked'}><span>Mostrar no menu</span></label>${oculto(T.ponto) ? `<p class="ed-oculta">${chegam(T.ponto) ? 'Fora do menu. Abre pelas setas e pelo mapa.' : 'Fora do menu, e nenhuma seta leva até aqui: só abre pelo mapa.'}</p>` : ''}${inicio()}<h2>Editor de setas</h2><p>Clique na imagem para criar uma seta, ou clique numa seta para mudar o destino, a posição inicial, o ícone, ou excluir. Arraste para mover. No menu à esquerda, arraste para mudar a ordem ou o grupo, use o olho para mostrar ou ocultar e o lápis para renomear ou excluir um grupo.</p>${window.Capa ? '<button class="bt ed-icones-bt" data-icones>Ícones e contatos</button>' : ''}
      <h3>Setas em <span data-eco>${T.ponto.nome}</span></h3>${ss.length ? `<ul>${ss.map(s => `<li><button data-ver="${daqui().indexOf(s)}" title="Mostrar na imagem"><img src="${mini(s[0])}" alt=""><span>${nome(s[0]).nome}</span></button><button class="ed-ir" data-ir="${s[0]}">Ir até lá</button></li>`).join('')}</ul>` : '<p>Nenhuma seta aqui ainda.</p>'}
      ${semVolta.length ? `<div class="ed-falta"><h3>Talvez falte a volta para</h3><p>${semVolta.map(p => p.nome).join(', ')}</p></div>` : ''}
      <h3>Posição inicial pelo menu</h3><p>${VV_VISTAS[T.ponto.id] ? 'Escolhido por você.' : 'Automático.'} Gire a imagem até a vista que a pessoa deve ver e clique em Usar esta posição.</p>
      <div class="par ed-vista"><button class="bt" data-vista>Usar esta posição</button><button class="bt" data-ver-vista>Ver como chega</button></div>${VV_VISTAS[T.ponto.id] ? '<button class="ed-auto" data-sem-vista>Voltar ao automático</button>' : ''}
      <div class="ed-pe">${servidor ? `<button class="bt bt-amarelo" data-salvar ${mudado() ? '' : 'disabled'}>${mudado() ? 'Salvar no projeto' : 'Tudo salvo'}</button>` : '<p>Aqui não dá para salvar direto. Abra pelo arquivo Editor de setas.command, ou copie e envie para o Claude.</p><button class="bt bt-amarelo" data-copiar>Copiar setas</button>'}<button class="bt" data-desfazer ${passos.length ? '' : 'disabled'}>Desfazer</button></div>`;
  }
  /* panorâmica que abre primeiro */
  const sujeito = VV.locais.filter(l => l.pontos.length).length > 1 ? 'Este local' : 'O tour';
  const inicio = () => { const p = T.inicial(T.local), aqui = p === T.ponto; return `<div class="ed-inicio"><h3>Panorâmica inicial</h3><p>${sujeito} começa ${aqui ? 'por esta panorâmica' : `em ${p.nome}`}.</p><div class="par ed-vista">${aqui ? '' : '<button class="bt" data-inicio>Começar por esta</button>'}<button class="bt" data-abertura>Ver a abertura</button></div></div>`; };
  /* panorâmicas fora do menu */
  const oculto = p => VV_OCULTOS.includes(p.id), chegam = p => Object.values(VV_SETAS).some(ss => ss.some(s => s[0] === p.id));
  const OLHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 12S6 5 12 5s9.500 7 9.500 7S18 19 12 19 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function olhos() { document.querySelectorAll('#pontos .olho').forEach(b => { const p = nome(b.dataset.olho); if (!p) return; const o = oculto(p), t = o ? 'Mostrar no menu' : 'Ocultar do menu'; b.innerHTML = o ? I.olho : OLHO; b.title = t; b.setAttribute('aria-label', `${t}: ${p.nome}`); b.parentNode.classList.toggle('oculto', o); }); lapis(); }
  function alternar(p) {
    const some = !oculto(p); if (some && T.local.pontos.filter(q => !oculto(q)).length === 1) { avisar('Deixe pelo menos uma panorâmica no menu deste local.'); return desenhar(); }
    guardar(); const ids = new Set(VV_OCULTOS); some ? ids.add(p.id) : ids.delete(p.id); VV_OCULTOS.splice(0, Infinity, ...todos.map(q => q.id).filter(i => ids.has(i))); olhos(); desenhar();
    avisar(some ? `${p.nome} saiu do menu. Clique em Salvar no projeto.` : `${p.nome} voltou ao menu. Clique em Salvar no projeto.`);
  }
  /* arrastar no menu: muda a ordem e o grupo. O item anda na própria lista; ao soltar, a lista vira a ordem nova */
  const menu = document.querySelector('#pontos'); let leva = null, soltou = false;
  const ordem = () => [...menu.querySelectorAll('section')].map(s => [s.dataset.g, [...s.querySelectorAll('.olho')].map(b => b.dataset.olho)]);
  const gravarOrdem = nova => { const l = T.local; if (JSON.stringify(nova) === JSON.stringify(l.original.map(([n, ps]) => [n, ps.map(p => p.id)]))) delete VV_MENU[l.slug]; else VV_MENU[l.slug] = nova; T.arrumar(l); };
  function encaixar() {
    if (leva.grupo) { const g = leva.li, antes = [...menu.querySelectorAll('section:not(.sec-vaga)')].find(s => { const r = s.getBoundingClientRect(); return leva.y < r.top + r.height / 2; }) || menu.querySelector('.novo-grupo'); if (g.nextElementSibling !== antes) menu.insertBefore(g, antes); return; }
    const ss = [...menu.querySelectorAll('section')], y = leva.y, s = ss.find(s => y < s.getBoundingClientRect().bottom) || ss.at(-1);
    const antes = [...s.querySelectorAll('li:not(.vaga)')].find(li => { const r = li.getBoundingClientRect(); return y < r.top + r.height / 2; }) || null, ul = s.querySelector('ul');
    if (leva.li.parentNode !== ul || leva.li.nextElementSibling !== antes) ul.insertBefore(leva.li, antes);
    if (!s.classList.contains('fechado')) leva.sobre = null; else if (leva.sobre !== s) { leva.sobre = s; setTimeout(() => { if (leva && leva.sobre === s) { const y0 = s.getBoundingClientRect().top; T.abrirGrupo(s.dataset.g, true); menu.scrollTop += s.getBoundingClientRect().top - y0; /* o título fica parado debaixo do mouse */ encaixar(); } }, 500); } // parou em cima de um grupo fechado: ele abre
  }
  function rolar() { if (!leva || !leva.copia) return; const r = menu.getBoundingClientRect(), v = leva.y < r.top + 50 ? leva.y - r.top - 50 : leva.y > r.bottom - 50 ? leva.y - r.bottom + 50 : 0; if (v) { menu.scrollTop += Math.max(-14, Math.min(14, v / 4)); encaixar(); } requestAnimationFrame(rolar); }
  function largar(valeu) {
    const l = leva; leva = null; if (!l || !l.copia) return; l.copia.remove(); $('#app').classList.remove('levando', 'levando-grupo'); const nova = ordem();
    if (valeu && JSON.stringify(nova) !== l.antes) {
      guardar(); gravarOrdem(nova); desenhar(); const p = l.grupo ? { nome: `O grupo ${l.id}` } : nome(l.id); avisar(`${p.nome} mudou de lugar${p.grupo ? `: grupo ${p.grupo}` : ''}. Clique em Salvar no projeto.`);
    }
    T.refazerMenu();
  }
  menu.addEventListener('dragstart', e => e.preventDefault());
  addEventListener('pointerdown', () => { soltou = false; }, true);
  menu.addEventListener('pointerdown', e => { const h = e.target.closest('h2'), li = e.target.closest('li') || h && h.parentNode; if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || pegando || !li || e.target.closest('.olho, .lapis') || $('#app').classList.contains('retocando')) return; const r = (h || li).getBoundingClientRect(); leva = { li, grupo: h, id: h ? li.dataset.g || 'sem nome' : li.querySelector('.olho').dataset.olho, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, y: e.clientY }; });
  addEventListener('pointermove', e => { if (!leva) return; if (!leva.copia) { if (Math.hypot(e.clientX - leva.x0, e.clientY - leva.y0) < 6) return;
      fechar(); leva.antes = JSON.stringify(ordem()); const c = leva.copia = (leva.grupo || leva.li).cloneNode(true); c.className = 'leva'; c.style.width = (leva.grupo || leva.li).offsetWidth + 'px'; $('#app').append(c); leva.li.classList.add(leva.grupo ? 'sec-vaga' : 'vaga'); $('#app').classList.add('levando'); if (leva.grupo) $('#app').classList.add('levando-grupo'); soltou = true; requestAnimationFrame(rolar); }
    leva.y = e.clientY; leva.copia.style.transform = `translate(${e.clientX - leva.dx}px,${e.clientY - leva.dy}px)`; encaixar(); });
  addEventListener('pointerup', () => largar(true)); addEventListener('pointercancel', () => largar(false)); addEventListener('blur', () => largar(false));
  addEventListener('click', e => { if (soltou) { soltou = false; e.preventDefault(); e.stopPropagation(); } }, true); // soltar não é clicar
  /* grupos do menu: criar, renomear e excluir */
  const LAPIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/></svg>';
  function lapis() {
    menu.querySelectorAll('.lapis').forEach(b => { b.innerHTML = LAPIS; b.title = 'Renomear ou excluir o grupo'; b.setAttribute('aria-label', `${b.title}: ${b.closest('section').dataset.g || 'sem nome'}`); });
    if (!menu.querySelector('.novo-grupo')) menu.insertAdjacentHTML('beforeend', `<button class="novo-grupo">${I.mais}<span>Novo grupo</span></button>`);
  }
  const mudarGrupos = f => { guardar(); const nova = ordem(); f(nova); gravarOrdem(nova); T.refazerMenu(); desenhar(); };
  function nomear(s) {
    if (menu.querySelector('.nomear')) T.refazerMenu(); const n = s.dataset.g; s = [...menu.querySelectorAll('section')].find(x => x.dataset.g === n); const i = T.local.grupos.findIndex(g => g.nome === n), g = T.local.grupos[i], vizinho = T.local.grupos[i ? i - 1 : 1], f = document.createElement('form'); f.className = 'nomear';
    f.innerHTML = `<label>Nome do grupo<input type="text" maxlength="40" value="${n}" autocomplete="off" spellcheck="true" lang="pt-BR"></label><button class="bt bt-amarelo">Pronto</button><button class="bt ed-apagar" type="button" ${vizinho ? '' : 'disabled'}>Excluir grupo</button>${!vizinho ? '<p>Este é o único grupo, por isso não dá para excluir.</p>' : g.pontos.length ? `<p>Ao excluir, as panorâmicas passam para ${vizinho.nome || 'o grupo sem nome'}.</p>` : ''}`;
    s.querySelector('h2').replaceWith(f); const campo = f.querySelector('input'); campo.focus(); campo.select(); f.scrollIntoView({ block: 'nearest' });
    f.addEventListener('submit', e => { e.preventDefault(); const v = limpo(campo.value), igual = T.local.grupos.find(o => o !== g && o.nome.toLowerCase() === v.toLowerCase());
      if (v === n) return T.refazerMenu(); if (!v || igual) { avisar(v ? `Já existe um grupo chamado ${igual.nome}. Escolha outro nome.` : 'O nome do grupo não pode ficar vazio.'); return campo.focus(); }
      if (T.abertos.delete(n)) T.abertos.add(v); mudarGrupos(o => { o[i][0] = v; }); avisar(`Grupo ${v}. Clique em Salvar no projeto.`); });
    f.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); T.refazerMenu(); } });
    f.querySelector('.ed-apagar').onclick = () => { mudarGrupos(o => { const [[, ids]] = o.splice(i, 1), v = o[i ? i - 1 : 0]; i ? v[1].push(...ids) : v[1].unshift(...ids); }); T.abertos.delete(n); avisar(`Grupo ${n || 'sem nome'} excluído${g.pontos.length ? `. As panorâmicas foram para ${vizinho.nome || 'o grupo sem nome'}` : ''}. Use Desfazer se foi engano.`); };
  }
  menu.addEventListener('click', e => { const l = e.target.closest('.lapis'); if (l) return nomear(l.closest('section')); if (!e.target.closest('.novo-grupo')) return;
    if (menu.querySelector('.nomear')) T.refazerMenu(); const tem = v => T.local.grupos.some(g => g.nome.toLowerCase() === v.toLowerCase()); let v = 'Novo grupo'; for (let k = 2; tem(v); k++) v = 'Novo grupo ' + k;
    T.abertos.add(v); mudarGrupos(o => o.push([v, []])); nomear([...menu.querySelectorAll('section')].at(-1)); });
  // antes do menu normal: o olho oculta, e com a escolha de destino aberta o clique numa foto escolhe
  document.querySelector('#pontos').addEventListener('click', e => { const b = e.target.closest('.olho'), a = e.target.closest('a'); if (b) { e.stopPropagation(); return alternar(nome(b.dataset.olho)); }
    if (a && pegando) { e.preventDefault(); e.stopPropagation(); pegar(T.local.pontos.find(p => p.slug === a.dataset.p)); } }, true);
  painel.addEventListener('change', e => { if ('noMenu' in e.target.dataset) alternar(T.ponto); });
  /* nome da panorâmica: muda na hora no menu, na barra e nas setas. O painel não é refeito enquanto se digita, para o clique em Salvar não se perder */
  const limpo = v => v.replace(/["\\<>&]/g, '').replace(/\s+/g, ' ').trim(); let nomeAntes = null;
  const eco = () => { painel.querySelector('[data-eco]').textContent = T.ponto.nome; const b = painel.querySelector('[data-salvar]'), m = mudado(); if (b) { b.disabled = !m; b.textContent = m ? 'Salvar no projeto' : 'Tudo salvo'; } painel.querySelector('[data-desfazer]').disabled = !passos.length; };
  painel.addEventListener('input', e => { if (!('nome' in e.target.dataset)) return; if (nomeAntes === null) { nomeAntes = T.ponto.nome; guardar(); } T.renomear(T.ponto, limpo(e.target.value) || nomeAntes); eco(); });
  painel.addEventListener('change', e => { if (!('nome' in e.target.dataset) || nomeAntes === null) return; const p = T.ponto, n = limpo(e.target.value), igual = T.local.pontos.find(q => q !== p && q.nome.toLowerCase() === n.toLowerCase());
    if (!n || igual) { T.renomear(p, nomeAntes); passos.pop(); avisar(n ? `Já existe um ponto chamado ${igual.nome} neste local. Escolha outro nome.` : 'O nome não pode ficar vazio.'); }
    else if (n === nomeAntes) passos.pop();
    e.target.value = p.nome; nomeAntes = null; T.montarSetas(); eco(); });
  painel.addEventListener('keydown', e => { if (e.key === 'Enter' && 'nome' in e.target.dataset) e.target.blur(); });
  const guardar = () => { passos.push(foto()); if (passos.length > 50) passos.shift(); };
  const mudou = () => { T.montarSetas(); desenhar(); };
  let pegando = null; // o que fazer com a panorâmica clicada no menu, no mapa ou na lista
  const pegar = p => { if (!pegando) return false; if (p === T.ponto) avisar('Você já está nesta panorâmica. Escolha outra.'); else pegando(p.id); return true; };
  const fechar = () => { pegando = null; $('#app').classList.remove('escolhendo'); if (escolha.matches(':popover-open')) escolha.hidePopover(); escolha.oninput = escolha.onchange = null; alvo.hidden = true; document.querySelectorAll('.escolhida').forEach(a => a.classList.remove('escolhida')); };

  /* lista de destinos: s = seta que troca de destino; sem s, cria uma nova na direção d */
  function escolher(x, y, s, d) {
    escolha.className = ''; escolha.innerHTML = `<header><h2>${s ? 'Trocar o destino da seta' : 'Para onde esta seta leva?'}</h2><button class="bt-ic" data-fechar aria-label="Fechar">${I.fechar}</button></header>
      <p class="esc-dica">Clique na panorâmica aqui, no menu à esquerda ou no mapa. Depois você escolhe a posição inicial.</p><div class="esc-lista">${T.local.grupos.map(g => { const ps = g.pontos.filter(p => p.id !== T.ponto.id); return ps.length ? `${g.nome ? `<h3>${g.nome}</h3>` : ''}${ps.map(p => `<button data-para="${p.id}" ${s && s[0] === p.id ? 'aria-current="true"' : ''}><img src="${mini(p.id)}" alt=""><span>${p.nome}</span></button>`).join('')}` : ''; }).join('')}</div>`;
    escolha.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { para } = b.dataset; if (!para) return fechar(); pegando(para); };
    pegando = para => { guardar(); const antes = s && s[0]; if (s) s[0] = para; else { s = [para, d.yaw, d.pitch]; daqui().push(s); }
      if (antes && !daqui().some(o => o[0] === antes)) delete VV_VISTAS[T.ponto.id + '>' + antes]; fechar(); mudou(); mirar(s, true); };
    $('#app').classList.add('escolhendo'); abrirEm(x, y, 24, $('#mapa').hidden ? 8 : 296);
  }

  /* ângulo de chegada de um ícone: abre o destino, a pessoa gira a imagem e confirma, e volta para onde estava */
  const agora = () => { const d = T.demo, um = v => Math.round(v * 10) / 10; return [um(((d.yaw + 180) % 360 + 360) % 360 - 180), um(d.pitch), um(d.fovAlvo)]; };
  const barra = document.createElement('div'); barra.id = 'mira'; barra.hidden = true; barra.setAttribute('role', 'dialog'); barra.setAttribute('aria-label', 'Ângulo de chegada'); $('#app').append(barra);
  let mira = null;
  function sairDaMira() { mira = null; barra.hidden = true; tela.style.cursor = ''; $('#app').classList.remove('mirando'); }
  async function mirar(s, novo, ida) { // novo: o destino acabou de ser escolhido. ida: esta é a seta de volta, e no fim retorna à seta que começou
    const de = T.ponto, q = nome(s[0]), d = T.demo; fechar(); T.definirGiro(false);
    tela.style.cursor = ''; mira = { de, s, novo, ida, para: q.id, chave: de.id + '>' + q.id, vista: [d.yaw, d.pitch, d.fov] };
    barra.innerHTML = `<div><b>Chegando em ${q.nome}</b><p>Vindo de ${de.nome}. Gire a imagem até a posição inicial que a pessoa deve ver. O zoom também conta. Vale para o clique na seta e para os dois cliques na imagem.</p></div>
      <div class="mira-bts"><button class="bt bt-amarelo" data-usar>Usar esta posição</button>${novo ? '<button class="bt" data-auto>Deixar no automático</button>' : `${VV_VISTAS[mira.chave] ? '<button class="bt" data-auto>Voltar ao automático</button>' : ''}<button class="bt" data-cancelar>Cancelar</button>`}</div>`;
    barra.hidden = false; $('#app').classList.add('mirando'); barra.querySelector('button').focus({ preventScroll: true });
    await T.mostrar(T.local, q, { historico: null, vista: T.chegada(q, de.id) });
  }
  /* depois da vista de chegada: oferece a seta de volta. O clique na imagem coloca, e abre a outra panorâmica para escolher a vista */
  function oferecerVolta() {
    const { de, para } = mira, q = nome(para); if (!mira.novo || mira.ida || (VV_SETAS[para] || []).some(o => o[0] === de.id)) return false;
    mira.volta = true; tela.style.cursor = 'crosshair'; barra.innerHTML = `<div><b>Quer colocar a seta de volta para ${de.nome}?</b><p>Você está em ${q.nome}. Gire a imagem, se precisar, e clique no lugar onde a seta deve ficar. Depois você escolhe a posição inicial da volta.</p></div>
      <div class="mira-bts"><button class="bt" data-sem-volta>Não colocar</button></div>`; barra.querySelector('button').focus({ preventScroll: true }); return true;
  }
  function colocarVolta(d) { const { de, s, vista } = mira, v = [de.id, d.yaw, d.pitch]; guardar(); daqui().push(v); mudou(); mirar(v, true, { de, s, vista }); }
  async function voltarDaMira() { const { de, s, vista } = mira.ida || mira; sairDaMira(); await T.mostrar(T.local, de, { historico: null, vista }); if (T.ponto === de && daqui().includes(s)) ajustar(s); }
  barra.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !mira) return;
    if ('semVolta' in b.dataset) return voltarDaMira();
    if ('usar' in b.dataset) { guardar(); VV_VISTAS[mira.chave] = agora(); avisar(mira.ida ? 'Ida e volta prontas. Clique em Salvar no projeto.' : mira.novo ? 'Posição inicial escolhida.' : 'Posição inicial escolhida. Clique em Salvar no projeto.'); }
    else if ('auto' in b.dataset && VV_VISTAS[mira.chave]) { guardar(); delete VV_VISTAS[mira.chave]; avisar('A posição inicial desta seta voltou ao automático.'); }
    if (!oferecerVolta()) voltarDaMira(); });

  /* tamanho, giro, inclinação e exclusão de uma seta */
  const CAMPOS = [[3, 'Tamanho', 40, 250, 5, 1, '%', 100], [4, 'Girar', -180, 180, 5, 0, '°', 1], [5, 'Inclinar para trás', 0, 75, 5, 0, '°', 1], [7, 'Inclinar para o lado', -75, 75, 5, 0, '°', 1]];
  const completar = s => { CAMPOS.forEach(x => { s[x[0]] ??= x[5]; }); s[6] ??= ''; };
  const DESENHOS = [['andar', 'Setas', 'seta-andar'], ['drone', 'Drone', 'drone-subir'], ['descer', 'Pino', 'descer-ao-chao']];
  const GRUPO = { andar: 'todas as setas de chão', drone: 'todos os drones', descer: 'todos os pinos' };
  const tipoDe = (s, de = T.ponto.id) => s[6] || T.natural(s[0], de);
  function aplicarATodos(s) {
    const t = tipoDe(s), antes = foto(); let n = 0; completar(s);
    for (const [de, ss] of Object.entries(VV_SETAS)) for (const o of ss) if (o !== s && tipoDe(o, de) === t) { completar(o); CAMPOS.forEach(([i]) => { o[i] = s[i]; }); n++; }
    passos.push(antes); if (passos.length > 50) passos.shift();
    mudou(); ajustar(s); avisar(`Aplicado a ${n + 1} ícones. Confira e clique em Salvar no projeto. Desfazer volta tudo.`);
  }
  /* para onde a pessoa olha ao chegar por esta seta */
  const OLHAR = [['auto', 'Automático'], ['cima', 'Para cima'], ['frente', 'Para a frente'], ['baixo', 'Para baixo']], ALTURA = { cima: 8, frente: -4, baixo: -16 };
  const olharDe = s => { const v = VV_VISTAS[T.ponto.id + '>' + s[0]]; return !v ? 'auto' : v[2] === 82 && Object.keys(ALTURA).find(k => ALTURA[k] === v[1]) || 'mao'; };
  function olhar(s, k) {
    const q = nome(s[0]), chave = T.ponto.id + '>' + q.id; if (k !== 'auto' && !VV_VISTAS[chave] && !T.deFrente(q, T.ponto.id)) return avisar(`${q.nome} ainda não tem seta de volta para cá, então não sei qual é a frente. Use Escolher posição.`);
    guardar(); if (k === 'auto') delete VV_VISTAS[chave]; else { const g = VV_VISTAS[chave] && olharDe(s) === 'mao' ? VV_VISTAS[chave][0] : (T.deFrente(q, T.ponto.id) || VV_VISTAS[chave])[0]; VV_VISTAS[chave] = [Math.round((((g + 180) % 360 + 360) % 360 - 180) * 10) / 10, ALTURA[k], 82]; }
    desenhar(); ajustar(s);
  }
  function ajustar(s) {
    fechar(); const a = T.icone(s), p = T.demo.projetar(s[1], s[2]), r = tela.getBoundingClientRect(); if (!a) return; a.classList.add('escolhida');
    escolha.className = 'ajuste'; escolha.innerHTML = `<header><h2>Seta para ${nome(s[0]).nome}</h2><button class="bt-ic" data-fechar aria-label="Fechar">${I.fechar}</button></header>
      <div class="ajustes"><div class="destino"><img src="${mini(s[0])}" alt=""><span><small>Abre a panorâmica</small><b>${nome(s[0]).nome}</b></span><button class="bt" data-trocar>Escolher outra</button></div><div class="olhar"><b>Posição inicial ao chegar</b><div role="group" aria-label="Direção do olhar ao chegar">${OLHAR.map(([k, n]) => `<button data-olhar="${k}" aria-pressed="${olharDe(s) === k}">${n}</button>`).join('')}</div>
        <div class="par"><button class="bt" data-mirar aria-pressed="${olharDe(s) === 'mao'}">Escolher posição</button><button class="bt" data-testar>Ver como chega</button></div><p>Vale para o clique nesta seta e para os dois cliques na direção dela. No automático, olha para a frente e acompanha subidas e descidas.</p></div><div class="desenhos" role="group" aria-label="Desenho do ícone">${DESENHOS.map(([t, n, arq]) => `<button data-desenho="${t}" aria-pressed="${(s[6] || T.natural(s[0])) === t}"><img src="${UI.RAIZ}assets/icones/${arq}-parado.png" alt=""><span>${n}</span></button>`).join('')}</div>${CAMPOS.map(([i, n, de, ate, passo, normal, u, k]) => `<label><span>${n}</span><output>${Math.round((s[i] ?? normal) * k)}${u}</output><input type="range" data-i="${i}" min="${de}" max="${ate}" step="${passo}" value="${Math.round((s[i] ?? normal) * k)}"></label>`).join('')}
      <button class="bt bt-amarelo" data-todos>Aplicar a todos</button><p class="aj-nota">Copia tamanho, giro e inclinações para ${GRUPO[tipoDe(s)]} do tour. A posição de cada ícone não muda.</p>
      <button class="bt" data-normal>Restaurar tamanho, ângulos e ícone</button></div><footer><button class="bt ed-apagar" data-apagar>Excluir esta seta</button></footer>`;
    let mexendo = false;
    escolha.oninput = e => { const c = CAMPOS.find(x => x[0] === +e.target.dataset.i); if (!c) return; if (!mexendo) { guardar(); mexendo = true; } completar(s); s[c[0]] = e.target.value / c[7]; e.target.previousElementSibling.textContent = e.target.value + c[6]; T.estilo(s); };
    escolha.onchange = () => { mexendo = false; desenhar(); };
    escolha.onclick = e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
      if (D.olhar) olhar(s, D.olhar);
      else if ('testar' in D) { const q = nome(s[0]), v = T.chegada(q, T.ponto.id); fechar(); T.mostrar(T.local, q, { vista: v }); }
      else if (D.desenho) { guardar(); completar(s); s[6] = D.desenho === T.natural(s[0]) ? '' : D.desenho; mudou(); ajustar(s); }
      else if ('normal' in D) { guardar(); s.length = 3; /* tamanho, ângulos e desenho voltam ao automático */ mudou(); ajustar(s); }
      else if ('mirar' in D) mirar(s);
      else if ('todos' in D) aplicarATodos(s);
      else if ('trocar' in D) { const q = escolha.getBoundingClientRect(); fechar(); escolher(q.left - 24, q.top + 90, s); }
      else if ('apagar' in D) { guardar(); daqui().splice(daqui().indexOf(s), 1); fechar(); mudou(); avisar('Seta excluída. Use Desfazer se foi engano.'); }
      else fechar(); };
    abrirEm(p ? p.x + r.left : innerWidth / 2, p ? p.y + r.top : innerHeight / 2, 70 + 60 * (s[3] ?? 1));
  }
  function abrirEm(x, y, folga, margem = 8) { // margem: espaço livre à direita, para não cobrir o mapa
    if (!escolha.matches(':popover-open')) escolha.showPopover(); const r = escolha.getBoundingClientRect();
    escolha.style.left = Math.max(8, Math.min(innerWidth - margem - r.width, x + folga + r.width > innerWidth - margem ? x - r.width - folga : x + folga)) + 'px'; escolha.style.top = Math.max(76, Math.min(y - 90, innerHeight - r.height - 8)) + 'px'; escolha.querySelector('button').focus({ preventScroll: true });
  }

  /* Ícones e contatos: liga, desliga e cria ícones da barra e da tela de entrada. Vale para o tour inteiro */
  function icones() {
    const d = document.createElement('dialog'), B = VV_BARRA, C = Capa.cadastro(), html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); let form = null, mexeu = false; // form: [posição ou -1, nome, link, desenho]
    d.id = 'ed-icones'; d.className = 'janela'; d.setAttribute('aria-labelledby', 'ei-t'); document.body.append(d);
    const antes = () => { if (!mexeu) { guardar(); mexeu = true; } }, mostra = () => { const c = Capa.contatos(); d.querySelector('.ei-mostra').innerHTML = Capa.botoes(c, true); };
    const campo = (k, n, ic, exemplo, doCadastro) => { const c = Capa.contatos()[k]; return `<li><label><input type="checkbox" data-liga="${k}" ${c ? 'checked' : ''}>${ic}<span>${n}</span></label><input type="text" data-valor="${k}" aria-label="${n}" value="${html(B[k] && B[k][1] || '')}" placeholder="${html(doCadastro || exemplo)}" maxlength="120" autocomplete="off" spellcheck="false"><small data-falta="${k}"></small></li>`; };
    function montar() {
      const xs = B.extras || [];
      d.innerHTML = `<div class="janela-topo"><h2 id="ei-t">Ícones e contatos</h2><button class="bt-ic" data-f aria-label="Fechar">${I.fechar}</button></div><p>Aparecem na barra do tour e na tela de início. Valem para o tour inteiro.</p><div class="ei-mostra" aria-hidden="true"></div>
        <ul><li><label><input type="checkbox" data-chave="info" ${B.info === false ? '' : 'checked'}>${I.info}<span>Informações (volta à tela de início)</span></label></li>${campo('whats', 'WhatsApp', I.whats, 'Exemplo: (27) 99999-9999', C.whatsapp)}${campo('insta', 'Instagram', I.insta, 'Exemplo: @nomedocliente', C.instagram)}
        <li><label><input type="checkbox" data-chave="mapa" ${B.mapa === false || !C.endereco ? '' : 'checked'} ${C.endereco ? '' : 'disabled'}>${I.mapa}<span>Localização${C.endereco ? '' : ' (preencha o endereço em Dados do cliente)'}</span></label></li>
        ${xs.map((x, i) => `<li><label><input type="checkbox" data-extra="${i}" ${x[3] ? 'checked' : ''}>${Capa.desenho(x[2])}<span>${html(x[0])}</span></label><button class="bt" data-editar="${i}">Editar</button><button class="bt ed-apagar" data-tirar="${i}">Excluir</button></li>`).join('')}</ul>
        ${form ? `<form class="ei-novo" novalidate><label>Nome<input type="text" name="nome" maxlength="30" value="${html(form[1])}" placeholder="Exemplo: Cardápio" autocomplete="off"></label><label>Link<input type="url" name="link" maxlength="500" value="${html(form[2])}" placeholder="Cole aqui o endereço da página" autocomplete="off"></label>
          <fieldset><legend>Desenho do ícone</legend>${[...Object.keys(Capa.ICONES), ...(Capa.ICONES[form[3]] ? [] : [form[3]])].map(k => { const n = Capa.ICONES[k] ? Capa.ICONES[k][0] : 'Desenhado pela IA'; return `<label title="${n}"><input type="radio" name="desenho" value="${k}" aria-label="${n}" ${k === form[3] ? 'checked' : ''}>${Capa.desenho(k)}</label>`; }).join('')}</fieldset><small role="alert"></small><div class="ei-pe"><button class="bt bt-azul">${form[0] < 0 ? 'Adicionar ícone' : 'Guardar'}</button><button type="button" class="bt" data-cancela>Cancelar</button></div></form>` : `<div class="ei-pe">${xs.length < 6 ? '<button class="bt" data-novo>Criar outro ícone</button>' : ''}<button class="bt bt-amarelo" data-f>Pronto</button></div>`}`;
      mostra(); if (form) d.querySelector('[name=nome]').focus();
    }
    const par = (k, liga, v) => { antes(); if (liga && !v) delete B[k]; else B[k] = [liga, v]; const c = Capa.contatos()[k]; d.querySelector(`[data-falta=${k}]`).textContent = liga && !c ? (k === 'whats' ? 'Digite o número com DDD para o ícone aparecer.' : 'Digite o perfil para o ícone aparecer.') : ''; mostra(); };
    d.addEventListener('input', e => { const k = e.target.dataset.valor; if (!k) return; const v = e.target.value.replace(/["\\<>]/g, '').trim(), c = d.querySelector(`[data-liga=${k}]`); if (v) c.checked = true; par(k, c.checked, v); });
    d.addEventListener('change', e => { const D = e.target.dataset, on = e.target.checked;
      if (D.liga) { const v = d.querySelector(`[data-valor=${D.liga}]`); par(D.liga, on, v.value.replace(/["\\<>]/g, '').trim()); if (on && !Capa.contatos()[D.liga]) v.focus(); }
      else if (D.chave) { antes(); if (on) delete B[D.chave]; else B[D.chave] = false; mostra(); }
      else if (D.extra) { antes(); B.extras[D.extra] = [...B.extras[D.extra].slice(0, 3), on]; mostra(); } });
    d.addEventListener('submit', e => { e.preventDefault(); const f = e.target, n = f.nome.value.replace(/["\\<>]/g, '').replace(/\s+/g, ' ').trim(), erro = f.querySelector('small'); let u = f.link.value.trim();
      if (!n) { erro.textContent = 'Escreva o nome do ícone.'; return f.nome.focus(); }
      if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(u)) u = 'mailto:' + u; else if (/^\+?[\d\s().-]{8,}$/.test(u)) u = 'tel:' + u.replace(/[^\d+]/g, ''); else if (u && !/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u;
      if (!/^(https?:\/\/[^\s"'<>\\/]+\.[^\s"'<>\\]+|mailto:[^\s"'<>\\]+@[^\s"'<>\\]+|tel:\+?\d{8,})$/i.test(u)) { erro.textContent = 'Confira o link. Exemplo: www.site.com.br/cardapio'; return f.link.focus(); }
      antes(); const xs = B.extras ||= []; form[0] < 0 ? xs.push([n, u, f.desenho.value, true]) : xs[form[0]] = [n, u, f.desenho.value, xs[form[0]][3]]; form = null; montar(); });
    d.addEventListener('click', e => { if (e.target === d) return d.close(); const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
      if ('f' in D) d.close(); else if ('novo' in D) { form = [-1, '', '', 'cardapio']; montar(); } else if ('cancela' in D) { form = null; montar(); }
      else if (D.editar) { form = [+D.editar, ...B.extras[D.editar].slice(0, 3)]; montar(); }
      else if (D.tirar) { antes(); B.extras.splice(D.tirar, 1); if (!B.extras.length) delete B.extras; form = null; montar(); } });
    d.addEventListener('close', () => { d.remove(); desenhar(); if (mudado() && mexeu) avisar('Clique em Salvar no projeto para guardar os ícones.'); });
    montar(); d.showModal();
  }

  let desce; tela.addEventListener('pointerdown', e => { desce = e.button || e.ctrlKey ? null : [e.clientX, e.clientY, escolha.matches(':popover-open')]; fechar(); });
  tela.addEventListener('pointerup', e => { if ($('#app').classList.contains('retocando') || mira && !mira.volta || !desce || desce[2] || Math.hypot(e.clientX - desce[0], e.clientY - desce[1]) > 4) return; const r = tela.getBoundingClientRect(), d = T.demo.direcao(e.clientX - r.left, e.clientY - r.top), um = v => Math.round(v * 10) / 10;
    if (mira) return colocarVolta({ yaw: um(d.yaw), pitch: um(d.pitch) });
    alvo.style.left = e.clientX + 'px'; alvo.style.top = e.clientY + 'px'; alvo.hidden = false; escolher(e.clientX, e.clientY, null, { yaw: um(d.yaw), pitch: um(d.pitch) }); });
  tela.addEventListener('wheel', fechar, { passive: true });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (leva) largar(false); else if (mira) voltarDaMira(); else fechar(); });

  painel.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset; fechar();
    if ('icones' in D) icones();
    else if ('inicio' in D) { guardar(); VV_INICIO[T.local.slug] = T.ponto.id; desenhar(); avisar(`${sujeito} vai começar em ${T.ponto.nome}. Clique em Salvar no projeto.`); }
    else if ('abertura' in D) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) avisar('Este computador está com a opção de reduzir movimento ligada, por isso a abertura não aparece.'); else { T.definirGiro(false); await T.mostrar(T.local, T.inicial(T.local), { historico: null }); T.abertura(false); } }
    else if (D.ver) { const s = daqui()[D.ver]; T.demo.yaw = s[1]; T.demo.pitch = Math.max(-50, Math.min(50, s[2])); T.demo.desenhar(); ajustar(s); }
    else if (D.ir) T.mostrar(T.local, nome(D.ir), { vista: T.chegada(nome(D.ir), T.ponto.id) }); // chega como quem clica no ícone
    else if ('vista' in D) { guardar(); VV_VISTAS[T.ponto.id] = agora(); desenhar(); avisar('É assim que a pessoa vai chegar pelo menu. Clique em Salvar no projeto.'); }
    else if ('verVista' in D) T.mostrar(T.local, T.ponto, { historico: null });
    else if ('semVista' in D) { guardar(); delete VV_VISTAS[T.ponto.id]; desenhar(); }
    else if ('desfazer' in D) { const { vistas, nomes, ocultos, menu: ordemAntes, barra: barraAntes, inicio: inicioAntes, ...v } = JSON.parse(passos.pop()); Object.keys(VV_INICIO).forEach(k => delete VV_INICIO[k]); Object.assign(VV_INICIO, inicioAntes); Object.keys(VV_BARRA).forEach(k => delete VV_BARRA[k]); Object.assign(VV_BARRA, barraAntes); VV_OCULTOS.splice(0, Infinity, ...ocultos); Object.keys(VV_MENU).forEach(k => delete VV_MENU[k]); Object.assign(VV_MENU, ordemAntes); VV.locais.forEach(T.arrumar); T.refazerMenu(); todos.forEach(p => { if (p.nome !== nomes['n' + p.id]) T.renomear(p, nomes['n' + p.id]); }); for (const [o, n] of [[VV_SETAS, v], [VV_VISTAS, vistas]]) { Object.keys(o).forEach(k => delete o[k]); Object.assign(o, n); } mudou(); }
    else if ('copiar' in D) { try { await navigator.clipboard.writeText(foto()); avisar('Setas copiadas. Cole na conversa com o Claude.'); } catch (x) { avisar('Não foi possível copiar.'); } }
    else if ('salvar' in D) { const t = foto(); b.disabled = true;
      try { const r = await fetch('/salvar-setas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: pacote(t) }), j = await r.json(); if (!r.ok) throw new Error(j.erro); salvo = t; gravados = JSON.parse(t).nomes; avisar('Salvo no projeto. O tour já está atualizado.'); }
      catch (x) { avisar(`Não salvou (${x.message}). Suas mudanças continuam nesta página. Confira se a janela do Terminal está aberta.`); }
      desenhar(); } });
  addEventListener('beforeunload', e => { if (mudado()) e.preventDefault(); });
  window.EDITOR = { olhos, pegar, desenhar, guardar, fechar, abrir: ajustar };
  olhos(); desenhar();
  const s = document.createElement('script'); s.src = UI.RAIZ + 'assets/js/retoques.js'; document.body.append(s);
})();
