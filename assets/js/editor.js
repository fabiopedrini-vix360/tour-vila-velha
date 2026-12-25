/* Editor de setas. Só é carregado neste computador, com ?editar=1 no endereço. */
(function () {
  const { $, I, mini, avisar } = UI, T = window.TOUR, tela = $('#v360');
  const painel = document.createElement('aside'), escolha = document.createElement('div'), alvo = document.createElement('span');
  painel.id = 'editor'; painel.setAttribute('aria-label', 'Editor de setas'); escolha.id = 'escolha'; escolha.popover = 'manual'; escolha.setAttribute('role', 'dialog'); escolha.setAttribute('aria-label', 'Destino da seta'); alvo.id = 'alvo'; alvo.hidden = true;
  $('#app').append(painel, escolha, alvo);
  const todos = VV.locais.flatMap(l => l.pontos), nomesDeHoje = () => Object.fromEntries(todos.map(p => ['n' + p.id, p.nome])); // o "n" mantém a ordem dos pontos
  const foto = () => JSON.stringify({ ...VV_SETAS, vistas: VV_VISTAS, nomes: nomesDeHoje() }); // tudo o que se salva: ícones, ângulos de chegada e nomes
  let gravados = nomesDeHoje(); // nomes que estão no projeto; só os mudados são enviados
  const pacote = t => { const d = JSON.parse(t); d.nomes = Object.fromEntries(Object.entries(d.nomes).filter(([k, n]) => n !== gravados[k]).map(([k, n]) => [k.slice(1), n])); return JSON.stringify(d); };
  let salvo = foto(), servidor = true, passos = [];
  const daqui = () => VV_SETAS[T.ponto.id] || (VV_SETAS[T.ponto.id] = []), nome = id => T.local.pontos.find(p => p.id === id), mudado = () => foto() !== salvo;
  fetch('/salvar-setas').then(r => r.json()).then(r => { if (!r.editor) throw 0; if (r.versao !== 7) avisar('O editor foi atualizado. Salve, feche a janela do Terminal e abra de novo o Editor de setas.'); }).catch(() => { servidor = false; desenhar(); });

  function desenhar() {
    if (mira && T.ponto.id !== mira.para) sairDaMira(); // trocou de ponto pelo botão Voltar do navegador
    const ss = daqui().filter(s => nome(s[0])), semVolta = T.local.pontos.filter(p => p !== T.ponto && (VV_SETAS[p.id] || []).some(s => s[0] === T.ponto.id) && !ss.some(s => s[0] === p.id));
    painel.innerHTML = `${window.RETOQUES ? RETOQUES.abas('setas') : ''}<label class="ed-nome"><span>Nome desta panorâmica</span><input type="text" data-nome maxlength="60" value="${T.ponto.nome}" autocomplete="off" spellcheck="true" lang="pt-BR"></label><h2>Editor de setas</h2><p>Clique na imagem onde a seta deve ficar e escolha o destino. Arraste uma seta para mover. Clique nela para mudar o ícone, o tamanho, o ângulo, o destino, para onde a pessoa olha ao chegar, ou excluir.</p>
      <h3>Setas em <span data-eco>${T.ponto.nome}</span></h3>${ss.length ? `<ul>${ss.map(s => `<li><button data-ver="${daqui().indexOf(s)}" title="Mostrar na imagem"><img src="${mini(s[0])}" alt=""><span>${nome(s[0]).nome}</span></button><button class="ed-ir" data-ir="${s[0]}">Ir até lá</button></li>`).join('')}</ul>` : '<p>Nenhuma seta aqui ainda.</p>'}
      ${semVolta.length ? `<div class="ed-falta"><h3>Talvez falte a volta para</h3><p>${semVolta.map(p => p.nome).join(', ')}</p></div>` : ''}
      <h3>Ângulo de chegada pelo menu</h3><p>${VV_VISTAS[T.ponto.id] ? 'Escolhido por você.' : 'Automático.'} Gire a imagem até a vista que a pessoa deve ver e clique em Usar esta vista.</p>
      <div class="par ed-vista"><button class="bt" data-vista>Usar esta vista</button><button class="bt" data-ver-vista>Ver como chega</button></div>${VV_VISTAS[T.ponto.id] ? '<button class="ed-auto" data-sem-vista>Voltar ao automático</button>' : ''}
      <div class="ed-pe">${servidor ? `<button class="bt bt-amarelo" data-salvar ${mudado() ? '' : 'disabled'}>${mudado() ? 'Salvar no projeto' : 'Tudo salvo'}</button>` : '<p>Aqui não dá para salvar direto. Abra pelo arquivo Editor de setas.command, ou copie e envie para o Claude.</p><button class="bt bt-amarelo" data-copiar>Copiar setas</button>'}<button class="bt" data-desfazer ${passos.length ? '' : 'disabled'}>Desfazer</button></div>`;
  }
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
  const fechar = () => { if (escolha.matches(':popover-open')) escolha.hidePopover(); escolha.oninput = escolha.onchange = null; alvo.hidden = true; document.querySelectorAll('.escolhida').forEach(a => a.classList.remove('escolhida')); };

  /* lista de destinos: s = seta que troca de destino; sem s, cria uma nova na direção d */
  function escolher(x, y, s, d) {
    escolha.className = ''; escolha.innerHTML = `<header><h2>${s ? 'Trocar o destino da seta' : 'Para onde esta seta leva?'}</h2><button class="bt-ic" data-fechar aria-label="Fechar">${I.fechar}</button></header>
      <div class="esc-lista">${T.local.grupos.map(g => { const ps = g.pontos.filter(p => p.id !== T.ponto.id); return ps.length ? `${g.nome ? `<h3>${g.nome}</h3>` : ''}${ps.map(p => `<button data-para="${p.id}" ${s && s[0] === p.id ? 'aria-current="true"' : ''}><img src="${mini(p.id)}" alt=""><span>${p.nome}</span></button>`).join('')}` : ''; }).join('')}</div>`;
    escolha.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { para } = b.dataset; if (!para) return fechar();
      guardar(); if (s) s[0] = para; else { s = [para, d.yaw, d.pitch]; daqui().push(s); } fechar(); mudou(); ajustar(s); };
    abrirEm(x, y, 24);
  }

  /* ângulo de chegada de um ícone: abre o destino, a pessoa gira a imagem e confirma, e volta para onde estava */
  const agora = () => { const d = T.demo, um = v => Math.round(v * 10) / 10; return [um(((d.yaw + 180) % 360 + 360) % 360 - 180), um(d.pitch), um(d.fovAlvo)]; };
  const barra = document.createElement('div'); barra.id = 'mira'; barra.hidden = true; barra.setAttribute('role', 'dialog'); barra.setAttribute('aria-label', 'Ângulo de chegada'); $('#app').append(barra);
  let mira = null;
  function sairDaMira() { mira = null; barra.hidden = true; $('#app').classList.remove('mirando'); }
  async function mirar(s) {
    const de = T.ponto, q = nome(s[0]), d = T.demo; fechar(); T.definirGiro(false);
    mira = { de, s, para: q.id, chave: de.id + '>' + q.id, vista: [d.yaw, d.pitch, d.fov] };
    barra.innerHTML = `<div><b>Chegando em ${q.nome}</b><p>Vindo de ${de.nome}. Gire a imagem até o ângulo que a pessoa deve ver. O zoom também conta.</p></div>
      <div class="mira-bts"><button class="bt bt-amarelo" data-usar>Usar este ângulo</button>${VV_VISTAS[mira.chave] ? '<button class="bt" data-auto>Voltar ao automático</button>' : ''}<button class="bt" data-cancelar>Cancelar</button></div>`;
    barra.hidden = false; $('#app').classList.add('mirando'); barra.querySelector('button').focus({ preventScroll: true });
    await T.mostrar(T.local, q, { historico: null, vista: T.chegada(q, de.id) });
  }
  async function voltarDaMira() { const { de, s, vista } = mira; sairDaMira(); await T.mostrar(T.local, de, { historico: null, vista }); if (T.ponto === de && daqui().includes(s)) ajustar(s); }
  barra.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !mira) return;
    if ('usar' in b.dataset) { guardar(); VV_VISTAS[mira.chave] = agora(); avisar('Ângulo escolhido. Clique em Salvar no projeto.'); }
    else if ('auto' in b.dataset) { guardar(); delete VV_VISTAS[mira.chave]; avisar('O ângulo deste ícone voltou ao automático.'); }
    voltarDaMira(); });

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
    const q = nome(s[0]), chave = T.ponto.id + '>' + q.id; if (k !== 'auto' && !VV_VISTAS[chave] && !T.deFrente(q, T.ponto.id)) return avisar(`${q.nome} ainda não tem seta de volta para cá, então não sei qual é a frente. Use Escolher vista.`);
    guardar(); if (k === 'auto') delete VV_VISTAS[chave]; else { const g = VV_VISTAS[chave] && olharDe(s) === 'mao' ? VV_VISTAS[chave][0] : (T.deFrente(q, T.ponto.id) || VV_VISTAS[chave])[0]; VV_VISTAS[chave] = [Math.round((((g + 180) % 360 + 360) % 360 - 180) * 10) / 10, ALTURA[k], 82]; }
    desenhar(); ajustar(s);
  }
  function ajustar(s) {
    fechar(); const a = T.icone(s), p = T.demo.projetar(s[1], s[2]), r = tela.getBoundingClientRect(); if (!a) return; a.classList.add('escolhida');
    escolha.className = 'ajuste'; escolha.innerHTML = `<header><h2>Seta para ${nome(s[0]).nome}</h2><button class="bt-ic" data-fechar aria-label="Fechar">${I.fechar}</button></header>
      <div class="ajustes"><div class="olhar"><b>Ao chegar, a pessoa olha</b><div role="group" aria-label="Direção do olhar ao chegar">${OLHAR.map(([k, n]) => `<button data-olhar="${k}" aria-pressed="${olharDe(s) === k}">${n}</button>`).join('')}</div>
        <div class="par"><button class="bt" data-mirar aria-pressed="${olharDe(s) === 'mao'}">Escolher vista</button><button class="bt" data-testar>Ver como chega</button></div><p>Vale só para quem clica nesta seta. No automático, olha para a frente e acompanha subidas e descidas.</p></div><div class="desenhos" role="group" aria-label="Desenho do ícone">${DESENHOS.map(([t, n, arq]) => `<button data-desenho="${t}" aria-pressed="${(s[6] || T.natural(s[0])) === t}"><img src="${UI.RAIZ}assets/icones/${arq}-parado.png" alt=""><span>${n}</span></button>`).join('')}</div>${CAMPOS.map(([i, n, de, ate, passo, normal, u, k]) => `<label><span>${n}</span><output>${Math.round((s[i] ?? normal) * k)}${u}</output><input type="range" data-i="${i}" min="${de}" max="${ate}" step="${passo}" value="${Math.round((s[i] ?? normal) * k)}"></label>`).join('')}
      <button class="bt bt-amarelo" data-todos>Aplicar a todos</button><p class="aj-nota">Copia tamanho, giro e inclinações para ${GRUPO[tipoDe(s)]} do tour. A posição de cada ícone não muda.</p>
      <div class="par"><button class="bt" data-trocar>Trocar destino</button><button class="bt" data-normal>Restaurar</button></div></div><footer><button class="bt ed-apagar" data-apagar>Excluir esta seta</button></footer>`;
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
  function abrirEm(x, y, folga) {
    if (!escolha.matches(':popover-open')) escolha.showPopover(); const r = escolha.getBoundingClientRect();
    escolha.style.left = Math.max(8, x + folga + r.width > innerWidth - 8 ? x - r.width - folga : x + folga) + 'px'; escolha.style.top = Math.max(76, Math.min(y - 90, innerHeight - r.height - 8)) + 'px'; escolha.querySelector('button').focus({ preventScroll: true });
  }

  let desce; tela.addEventListener('pointerdown', e => { desce = e.button || e.ctrlKey ? null : [e.clientX, e.clientY, escolha.matches(':popover-open')]; fechar(); });
  tela.addEventListener('pointerup', e => { if ($('#app').classList.contains('retocando') || mira || !desce || desce[2] || Math.hypot(e.clientX - desce[0], e.clientY - desce[1]) > 4) return; const r = tela.getBoundingClientRect(), d = T.demo.direcao(e.clientX - r.left, e.clientY - r.top), um = v => Math.round(v * 10) / 10;
    alvo.style.left = e.clientX + 'px'; alvo.style.top = e.clientY + 'px'; alvo.hidden = false; escolher(e.clientX, e.clientY, null, { yaw: um(d.yaw), pitch: um(d.pitch) }); });
  tela.addEventListener('wheel', fechar, { passive: true });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (mira) voltarDaMira(); else fechar(); });

  painel.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset; fechar();
    if (D.ver) { const s = daqui()[D.ver]; T.demo.yaw = s[1]; T.demo.pitch = Math.max(-50, Math.min(50, s[2])); T.demo.desenhar(); ajustar(s); }
    else if (D.ir) T.mostrar(T.local, nome(D.ir), { vista: T.chegada(nome(D.ir), T.ponto.id) }); // chega como quem clica no ícone
    else if ('vista' in D) { guardar(); VV_VISTAS[T.ponto.id] = agora(); desenhar(); avisar('É assim que a pessoa vai chegar pelo menu. Clique em Salvar no projeto.'); }
    else if ('verVista' in D) T.mostrar(T.local, T.ponto, { historico: null });
    else if ('semVista' in D) { guardar(); delete VV_VISTAS[T.ponto.id]; desenhar(); }
    else if ('desfazer' in D) { const { vistas, nomes, ...v } = JSON.parse(passos.pop()); todos.forEach(p => { if (p.nome !== nomes['n' + p.id]) T.renomear(p, nomes['n' + p.id]); }); for (const [o, n] of [[VV_SETAS, v], [VV_VISTAS, vistas]]) { Object.keys(o).forEach(k => delete o[k]); Object.assign(o, n); } mudou(); }
    else if ('copiar' in D) { try { await navigator.clipboard.writeText(foto()); avisar('Setas copiadas. Cole na conversa com o Claude.'); } catch (x) { avisar('Não foi possível copiar.'); } }
    else if ('salvar' in D) { const t = foto(); b.disabled = true;
      try { const r = await fetch('/salvar-setas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: pacote(t) }), j = await r.json(); if (!r.ok) throw new Error(j.erro); salvo = t; gravados = JSON.parse(t).nomes; avisar('Salvo no projeto. O tour já está atualizado.'); }
      catch (x) { avisar(`Não salvou (${x.message}). Suas mudanças continuam nesta página. Confira se a janela do Terminal está aberta.`); }
      desenhar(); } });
  addEventListener('beforeunload', e => { if (mudado()) e.preventDefault(); });
  window.EDITOR = { desenhar, guardar, fechar, abrir: ajustar };
  desenhar();
  const s = document.createElement('script'); s.src = UI.RAIZ + 'assets/js/retoques.js'; document.body.append(s);
})();
