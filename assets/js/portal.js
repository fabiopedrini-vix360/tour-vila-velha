(function () {
  const { $, $$, I, mini, urlLocal, compartilhar, logo, RAIZ } = UI, prontos = VV.locais.filter(l => l.pontos.length);
  $$('[data-logo]').forEach(e => e.innerHTML = logo(e.dataset.logo === 'branca'));
  $$('[data-i]').forEach(e => e.insertAdjacentHTML('afterbegin', I[e.dataset.i]));
  $('#total-pontos').textContent = prontos.reduce((s, l) => s + l.pontos.length, 0);

  const grade = $('#grade');
  grade.innerHTML = VV.locais.map(l => { const ok = l.pontos.length; return `<article class="cartao ${ok ? '' : 'em-breve'}" data-cat="${l.categoria}">
    <div class="cartao-foto">${ok ? `<img src="${mini(l.capa)}" alt="Vista de ${l.nome}" loading="lazy">` : ''}<span class="selo">${ok ? ok + ' pontos em 360°' : 'Em breve'}</span></div>
    <div class="cartao-corpo"><h3>${ok ? `<a href="${urlLocal(l)}">${l.nome}</a>` : l.nome}</h3><p>${l.chamada}</p>
    ${ok ? `<div class="cartao-pe"><span class="entrar" aria-hidden="true">Entrar no tour ${I.dir}</span><button class="bt-ic" data-comp="${l.slug}" aria-label="Compartilhar ${l.nome}" title="Compartilhar">${I.enviar}</button></div>` : ''}</div></article>`; }).join('');
  grade.addEventListener('click', e => { const b = e.target.closest('[data-comp]'); if (b) compartilhar(VV.locais.find(l => l.slug === b.dataset.comp)); });

  const filtros = $('#filtros');
  filtros.innerHTML = [['', 'Todos'], ...Object.entries(VV.categorias)].map(([k, n], i) => `<button aria-pressed="${!i}" data-k="${k}">${n}</button>`).join('');
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', filtros).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.cartao').forEach(c => c.hidden = b.dataset.k && c.dataset.cat !== b.dataset.k); });
  $$('[data-compartilhar]').forEach(b => b.onclick = () => compartilhar());

  /* Capa viva: panorama girando, que o visitante pode arrastar */
  const vista = [['orla-da-praia', '001_0033', -50, -9], ['convento-da-penha', '7835', -10, 2], ['ponte-da-madalena', '7579', 0, 3]];
  const lento = matchMedia('(prefers-reduced-motion: reduce)').matches; let v, k = 0, relogio;
  const rot = $('#hero-local');
  async function trocar(n) { k = (n + vista.length) % vista.length; const [s, id, y, p] = vista[k], l = VV.locais.find(x => x.slug === s);
    if (await v.abrir(RAIZ + 'demo-panoramas/' + id + '.jpg', y, p)) { rot.href = urlLocal(l); $('b', rot).textContent = l.nome; $$('#hero-pontos button').forEach((b, i) => b.setAttribute('aria-current', i === k)); }
    clearTimeout(relogio); if (!lento) relogio = setTimeout(() => trocar(k + 1), 14000); }
  $('#hero-pontos').innerHTML = vista.map(([s]) => `<button aria-label="Ver ${VV.locais.find(l => l.slug === s).nome}"></button>`).join('');
  $$('#hero-pontos button').forEach((b, i) => b.onclick = () => trocar(i));
  try { v = new Visualizador360($('#hero-360'), { fov: 75, girar: !lento, roda: false, aoInteragir: () => clearTimeout(relogio) }); trocar(0); } catch (e) { $('#hero-360').style.background = `url(${mini('001_0033')}) center/cover`; }
  UI.botaoDireito(); UI.vlibras();
})();
