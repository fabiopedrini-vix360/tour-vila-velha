/* Liga a skin ao tour exportado pelo 3DVista (aberto em iframe na mesma hospedagem).
   Usa só funções que o próprio 3DVista exporta: setMediaByName, toggleVR, evento tourLoaded. */
(function () {
  class Ponte3DVista {
    constructor(iframe, { aoTrocar, aoFalhar }) { this.f = iframe; this.aoTrocar = aoTrocar; this.aoFalhar = aoFalhar; this.pronto = false;
      addEventListener('message', e => { if (e.source === this.f.contentWindow && e.data === 'tourLoaded') this._pronto(); });
      setInterval(() => this._observar(), 350); }
    get tour() { try { return this.f.contentWindow.tour; } catch (e) { return null; } }
    get raiz() { const t = this.tour; return t && t.player ? t.player.getById('rootPlayer') : null; }
    carregar(url, nome) { this.pronto = false; this.pendente = nome; this.ultimo = null; this._novo(url); clearTimeout(this.t); this.t = setTimeout(() => { if (!this.pronto) this.aoFalhar && this.aoFalhar(); }, 25000); }
    _pronto() { if (this.pronto) return; this.pronto = true; clearTimeout(this.t); if (this.pendente) this.ir(this.pendente); this.pendente = null; this.aoPronto && this.aoPronto(); }
    ir(nome) { if (!this.pronto) { this.pendente = nome; return true; } const ok = this.tour.setMediaByName(nome); if (!ok) console.warn('[skin] O 3DVista não tem um panorama chamado "' + nome + '".'); return !!ok; }
    atual() { const r = this.raiz; if (!r) return null; try { const m = r.getActiveMediaWithViewer(r.getMainViewer()); const d = m && m.get('data'); return d ? d.label : null; } catch (e) { return null; } }
    _observar() { if (!this.pronto) return; const n = this.atual(); if (n && n !== this.ultimo) { this.ultimo = n; this.aoTrocar(n); } } // clique em hotspot dentro do 3DVista também atualiza o menu
    vr() { const r = this.raiz; if (r) r.toggleVR(); }
    get player() { const r = this.raiz; try { return r && r.getActivePlayerWithViewer(r.getMainViewer()); } catch (e) { return null; } }
    zoom(mais) { const p = this.player; if (p && p.zoomIn) mais ? p.zoomIn() : p.zoomOut(); }
    girar(on) { const p = this.player; if (p && p.pauseCamera) on ? p.resumeCamera() : p.pauseCamera(); }
    // iframe novo a cada tour: assim o botão Voltar do navegador não fica preso no histórico do iframe
    _novo(url) { const n = this.f.cloneNode(false); url ? n.src = url : n.removeAttribute('src'); this.f.replaceWith(n); this.f = n; }
    projetar(yaw, pitch) { const p = this.player; try { return p && p.getScreenPosition ? p.getScreenPosition(yaw, pitch) : null; } catch (e) { return null; } }
    descarregar() { this._novo(''); this.pronto = false; clearTimeout(this.t); }
  }
  window.Ponte3DVista = Ponte3DVista;
})();
