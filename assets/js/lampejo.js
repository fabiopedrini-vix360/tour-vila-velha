/* Lampejo da lente do farol: um clarão a cada poucos segundos, preso a um lugar da imagem.
   Lugares, ritmo e força ficam em VV.lampejos (dados.js). Funciona sobre o visualizador e sobre o 3DVista: só precisa de projetar(giro, altura).
   agora() devolve [id do ponto na tela, visualizador] ou null. */
window.Lampejo = function (depoisDe, agora) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.id = 'lampejo'; c.setAttribute('aria-hidden', 'true'); depoisDe.after(c);
  let id = null, inicio = 0, limpo = true;
  const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // 0 a 1: acende rápido, segura um instante e apaga devagar
  const forca = (t, op) => { const s = t % op.intervalo - .8; return s < 0 ? 0 : s < .14 ? suave(s / .14) : s < .3 ? 1 : (1 - suave((s - .3) / .85)) ** 1.5; };

  function mancha(x, y, rx, ry, cor, a) { // elipse de luz com borda macia
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const d = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    d.addColorStop(0, `rgba(${cor},${a})`); d.addColorStop(.25, `rgba(${cor},${a * .55})`); d.addColorStop(.55, `rgba(${cor},${a * .16})`); d.addColorStop(1, `rgba(${cor},0)`);
    g.fillStyle = d; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
  }
  function feixe(x, y, ang, comp, abre, a) { // cone feito de camadas, para a borda ficar macia
    g.save(); g.translate(x, y); g.rotate(ang); const d = g.createLinearGradient(0, 0, comp, 0);
    d.addColorStop(0, `rgba(255,248,220,${a})`); d.addColorStop(.35, `rgba(255,240,195,${a * .5})`); d.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = d;
    for (let i = 1; i <= 24; i++) { const h = comp * abre * (i / 24) ** 1.3, b = comp * .012 * i / 24; g.beginPath(); g.moveTo(0, -b); g.lineTo(comp, -h); g.lineTo(comp, h); g.lineTo(0, b); g.fill(); }
    g.restore();
  }
  function area(v, pontos) { const q = pontos.map(p => v.projetar(...p)); if (q.some(p => !p)) return null; const k = new Path2D(); q.forEach((p, i) => i ? k.lineTo(p.x, p.y) : k.moveTo(p.x, p.y)); k.closePath(); return k; }

  function desenhar(op, v, f) {
    const W = c.clientWidth, H = c.clientHeight, r = Math.min(1.5, devicePixelRatio || 1), w = Math.round(W * r), h = Math.round(H * r);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.setTransform(r, 0, 0, r, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); limpo = !f; if (!f) return;
    const [yaw, alt] = op.luz, p = v.projetar(yaw, alt); f *= op.forca ?? 1;
    if (!p) { g.fillStyle = `rgba(255,240,200,${.1 * f})`; g.fillRect(0, 0, W, H); return; } // lâmpada atrás de quem olha: só o reflexo na sala
    const e = v.projetar(yaw - 1, alt), d = v.projetar(yaw + 1, alt), grau = e && d ? Math.hypot(d.x - e.x, d.y - e.y) / 2 : H / 80, ang = e && d ? Math.atan2(d.y - e.y, d.x - e.x) : 0, R = op.raio * grau;
    // a sala escurece longe da lâmpada, como a câmera faz diante de uma luz forte
    const s = g.createRadialGradient(p.x, p.y, R, p.x, p.y, Math.max(W, H) * .9); s.addColorStop(0, 'rgba(4,14,44,0)'); s.addColorStop(.3, `rgba(4,14,44,${.3 * f})`); s.addColorStop(1, `rgba(4,14,44,${.52 * f})`); g.fillStyle = s; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    mancha(p.x, p.y, R * 7, R * 6, '255,226,160', .5 * f);
    feixe(p.x, p.y, ang, R * 20, .2, .05 * f); feixe(p.x, p.y, ang + Math.PI, R * 20, .2, .05 * f);
    // vidro aceso, recortado no contorno da lente e atrás do que está na frente dela
    const vidro = area(v, op.vidro);
    if (vidro) { g.save(); g.clip(vidro); for (const q of op.frente || []) { const k = area(v, q); if (k) { const fora = new Path2D(); fora.rect(-9999, -9999, 29999, 29999); fora.addPath(k); g.clip(fora, 'evenodd'); } }
      g.fillStyle = `rgba(255,214,120,${.5 * f})`; g.fillRect(p.x - R * 3, p.y - R * 3, R * 6, R * 6); mancha(p.x, p.y, R * 1.7, R * 1.3, '255,250,225', f); g.restore(); }
    mancha(p.x, p.y, R * 1.5, R * 1.5, '255,250,230', .95 * f); mancha(p.x, p.y, R * 6, R * .16, '255,248,225', .8 * f); mancha(p.x, p.y, R * .14, R * 2.6, '255,248,225', .5 * f);
  }
  (function passo(t) {
    const a = agora(), op = a && a[1] && (VV.lampejos || {})[a[0]], novo = op ? a[0] : null;
    if (novo !== id) { id = novo; inicio = t; }
    const f = op ? parado ? .35 : forca((t - inicio) / 1000, op) : 0; // quem pediu menos movimento no aparelho vê a lente acesa, sem piscar
    if (f || !limpo) desenhar(op, op && a[1], f);
    requestAnimationFrame(passo);
  })(performance.now());
};
