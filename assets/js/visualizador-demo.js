/* Visualizador 360 de DEMONSTRAÇÃO (WebGL puro, sem bibliotecas).
   Ele ocupa o lugar do tour do 3DVista enquanto o tour exportado não é conectado. */
(function () {
  const VS = `attribute vec2 p; varying vec2 v; void main(){ v=p; gl_Position=vec4(p,0.,1.); }`;
  const FS = `precision highp float; varying vec2 v;
    uniform sampler2D a,b; uniform float mixv,yaw,pitch,fov,yawA,pitchA,fovA,asp;
    vec4 pega(sampler2D t,float y,float pi,float fv){
      vec3 d=normalize(vec3(v.x*asp*tan(fv*.5),v.y*tan(fv*.5),-1.));
      float c=cos(pi),s=sin(pi); d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);
      float lon=atan(d.x,-d.z)+y; float lat=asin(clamp(d.y,-1.,1.));
      return texture2D(t,vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927)); }
    void main(){ vec4 n=pega(b,yaw,pitch,fov); if(mixv<1.) n=mix(pega(a,yawA,pitchA,fovA),n,mixv); gl_FragColor=vec4(n.rgb,1.); }`;
  const RAD = Math.PI / 180, lim = (x, a, b) => Math.min(b, Math.max(a, x));

  class Visualizador360 {
    constructor(canvas, op = {}) {
      this.c = canvas; this.op = op;
      const gl = this.gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: !!op.captura });
      if (!gl) throw new Error('WebGL indisponível');
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = n => gl.getUniformLocation(pr, n);
      this.loc = Object.fromEntries(['a', 'b', 'mixv', 'yaw', 'pitch', 'fov', 'yawA', 'pitchA', 'fovA', 'asp'].map(n => [n, this.u(n)]));
      gl.uniform1i(this.loc.a, 0); gl.uniform1i(this.loc.b, 1);
      this.yaw = 0; this.pitch = 0; this.fov = this.fovAlvo = op.fov || 80; this.vy = this.vp = 0; this.mix = 1; this.girando = !!op.girar; this.pedido = 0;
      this.velocidade = op.velocidade || 3.2;
      if (op.interativo !== false) this._eventos();
      this._sujo = true; this._t = performance.now();
      new ResizeObserver(() => { this._sujo = true; }).observe(canvas);
      const passo = t => { this._quadro(t); this._raf = requestAnimationFrame(passo); }; this._raf = requestAnimationFrame(passo);
    }
    async abrir(url, yaw = 0, pitch = 0, fov) {
      const meu = ++this.pedido;
      const baixar = async () => { const i = new Image(); i.src = url; await i.decode(); return i; };
      const img = await baixar().catch(() => new Promise(r => setTimeout(r, 900)).then(baixar)); // conexão de celular falha: tenta mais uma vez
      if (meu !== this.pedido) return false;            // o visitante já pediu outro ponto
      const gl = this.gl, tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      if (this.tb) { if (this.ta) gl.deleteTexture(this.ta); this.ta = this.tb; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ta); this.yawA = this.yaw; this.pitchA = this.pitch; this.fovA = this.fov; this.mix = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0; }
      this.passo = null; this.tb = tex; this.yaw = yaw; this.pitch = pitch; this.vy = this.vp = 0; if (fov) this.fov = this.fovAlvo = fov; this._sujo = true; return true;
    }
    /* direção (giro, altura) -> posição na tela, e o contrário */
    projetar(yaw, pitch) {
      const c = this.c, L = (yaw - this.yaw) * RAD, P = pitch * RAD, a = this.pitch * RAD, T = Math.tan(this.fov * RAD / 2), wy = Math.sin(P), wz = -Math.cos(P) * Math.cos(L);
      const y = wy * Math.cos(a) + wz * Math.sin(a), z = wz * Math.cos(a) - wy * Math.sin(a); if (z > -.05) return null;
      return { x: (Math.cos(P) * Math.sin(L) / -z / (c.clientWidth / c.clientHeight) / T + 1) / 2 * c.clientWidth, y: (1 - y / -z / T) / 2 * c.clientHeight };
    }
    direcao(px, py) {
      const c = this.c, T = Math.tan(this.fov * RAD / 2), x = (px / c.clientWidth * 2 - 1) * T * c.clientWidth / c.clientHeight, y = (1 - py / c.clientHeight * 2) * T, a = this.pitch * RAD, wy = y * Math.cos(a) + Math.sin(a), wz = y * Math.sin(a) - Math.cos(a);
      return { yaw: ((Math.atan2(x, -wz) / RAD + this.yaw + 180) % 360 + 360) % 360 - 180, pitch: Math.atan2(wy, Math.hypot(x, wz)) / RAD };
    }
    zoom(d) { this.fovAlvo = lim(this.fovAlvo + d, 35, 100); }
    girar(on) { this.girando = on; }
    /* um passo à frente: aproxima em volta do ponto escolhido, que fica parado na tela, antes de trocar de imagem */
    avancar(yaw, pitch = this.pitch, dur = .5) { this.vy = this.vp = 0; const p = this.projetar(yaw, pitch), c = this.c, preso = p && [p.x / c.clientWidth * 2 - 1, 1 - p.y / c.clientHeight * 2]; return new Promise(ok => { this.passo = { t: 0, dur, yaw, pitch, preso, fov: this.fov, ok }; setTimeout(ok, dur * 1000 + 400); /* aba escondida não desenha */ }); }
    /* giro e altura da câmera que deixam a direção (yaw, pitch) no lugar "preso" da tela, com o zoom atual */
    _prender({ yaw, pitch, preso: [nx, ny] }) {
      const c = this.c, T = Math.tan(this.fov * RAD / 2), x = nx * T * c.clientWidth / c.clientHeight, y = ny * T, f = Math.atan(y), s = Math.asin(lim(Math.sin(pitch * RAD) * Math.hypot(x, y, 1) / Math.hypot(y, 1), -1, 1));
      const a = [s, Math.sign(s || 1) * Math.PI - s].map(v => v - f).sort((m, n) => Math.abs(m - this.pitch * RAD) - Math.abs(n - this.pitch * RAD))[0]; // perto do chão ou do teto há duas soluções: fica com a mais próxima da vista atual
      this.pitch = a / RAD; this.yaw = yaw - Math.atan2(x, Math.cos(a) - y * Math.sin(a)) / RAD;
    }
    _quadro(t) {
      const dt = Math.min(.05, (t - this._t) / 1000); this._t = t; if (!this.tb) return;
      if (this.girando && !this.arrasta && !this.passo) this.yaw += this.velocidade * dt;
      if (!this.arrasta) { this.yaw += this.vy * dt; this.pitch += this.vp * dt; const k = Math.exp(-4 * dt); this.vy = Math.abs(this.vy) < .05 ? 0 : this.vy * k; this.vp = Math.abs(this.vp) < .05 ? 0 : this.vp * k; }
      this.pitch = lim(this.pitch, -85, 85); this.fov += (this.fovAlvo - this.fov) * Math.min(1, dt * 9); if (Math.abs(this.fovAlvo - this.fov) < .02) this.fov = this.fovAlvo;
      if (this.passo) { const p = this.passo; p.t = Math.min(1, p.t + dt / p.dur); const k = p.t * p.t * (3 - 2 * p.t); this.fov = this.fovAlvo = p.fov * (1 - .4 * k); if (p.preso) this._prender(p); if (p.t === 1) { this.passo = null; p.ok(); } }
      if (this.mix < 1) this.mix = Math.min(1, this.mix + dt / .6);
      const vista = [this.yaw, this.pitch, this.fov, this.mix].join(); // compara com o último desenho: o arraste muda o giro entre um quadro e outro
      if (this._sujo || vista !== this._vista) { this._vista = vista; this.desenhar(); }
    }
    desenhar() {
      const gl = this.gl, c = this.c, r = this.op.captura ? 1 : Math.min(2, devicePixelRatio || 1);
      if (!this.op.captura) { const w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
      gl.viewport(0, 0, c.width, c.height); const L = this.loc, f = (n, v) => gl.uniform1f(L[n], v);
      f('mixv', this.mix); f('yaw', this.yaw * RAD); f('pitch', this.pitch * RAD); f('yawA', (this.yawA || 0) * RAD); f('pitchA', (this.pitchA || 0) * RAD); f('fov', this.fov * RAD); f('fovA', (this.fovA || this.fov) * RAD); f('asp', c.width / c.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3); this._sujo = false; this.op.aoDesenhar && this.op.aoDesenhar();
    }
    _eventos() {
      const c = this.c, dedos = new Map(); let x, y, tt, ini, pinca = null, toque = null; // toque: [hora, x, y] do último clique sem arrastar
      const vao = () => { const [a, b] = [...dedos.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); };
      // dois dedos: aproxima e afasta, sem girar a imagem
      if (this.op.roda !== false) {
        c.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { pinca = [vao(), this.fovAlvo]; toque = null; } });
        c.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (pinca && dedos.size === 2) this.fovAlvo = lim(pinca[1] * pinca[0] / vao(), 35, 100); });
        const solta = e => { if (!dedos.delete(e.pointerId) || !pinca) return; if (!dedos.size) pinca = null; e.stopImmediatePropagation(); this.arrasta = false; this.vy = this.vp = 0; toque = null; c.classList.remove('arrastando'); };
        c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
      }
      c.addEventListener('pointerdown', e => { if (e.button || e.ctrlKey) return; c.setPointerCapture(e.pointerId); this.arrasta = true; ini = [e.clientX, e.clientY, e.timeStamp]; x = e.clientX; y = e.clientY; tt = e.timeStamp; this.vy = this.vp = 0; c.classList.add('arrastando'); this.op.aoInteragir && this.op.aoInteragir(); });
      c.addEventListener('pointermove', e => { if (!this.arrasta || pinca) return; const k = this.fov / c.clientHeight, dx = (x - e.clientX) * k, dy = (e.clientY - y) * k, dt = Math.max(8, e.timeStamp - tt) / 1000; this.yaw += dx; this.pitch += dy; this.vy = dx / dt * .5; this.vp = dy / dt * .5; x = e.clientX; y = e.clientY; tt = e.timeStamp; });
      const fim = e => { if (!this.arrasta) return; this.arrasta = false; if (e.timeStamp - tt > 80) this.vy = this.vp = 0; c.classList.remove('arrastando'); };
      const clique = e => { if (!this.arrasta || !this.op.aoDuplo) return; if (Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 10 || e.timeStamp - ini[2] > 350) return toque = null;
        if (toque && e.timeStamp - toque[0] < 450 && Math.hypot(e.clientX - toque[1], e.clientY - toque[2]) < 40) { toque = null; const r = c.getBoundingClientRect(); this.op.aoDuplo(e.clientX - r.left, e.clientY - r.top); } else toque = [e.timeStamp, e.clientX, e.clientY]; };
      c.addEventListener('pointerup', clique); c.addEventListener('pointerup', fim); c.addEventListener('pointercancel', fim);
      if (this.op.roda !== false) c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY * .04); }, { passive: false });
      c.addEventListener('keydown', e => { const m = { ArrowLeft: ['vy', -45], ArrowRight: ['vy', 45], ArrowUp: ['vp', 35], ArrowDown: ['vp', -35] }[e.key]; if (m) { e.preventDefault(); this[m[0]] = m[1]; this.op.aoInteragir && this.op.aoInteragir(); } else if (e.key === '+' || e.key === '=') this.zoom(-10); else if (e.key === '-') this.zoom(10); });
    }
  }
  window.Visualizador360 = Visualizador360;
})();
