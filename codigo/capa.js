'use strict';
/* A capa do jogo: a tela que aparece enquanto carrega, o começo com o celular em pé e o botão de instalar no celular. */
const Capa = {
  el: document.getElementById('carrega'), ok: 0, indo: 0, instalou: 0, toque: navigator.maxTouchPoints > 0,
  // já está aberto como aplicativo?
  app: () => navigator.standalone === true || (!document.fullscreenElement && matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches),
  site: () => !!document.querySelector('link[rel=manifest]') && (location.protocol === 'https:' || /^(localhost|127\.)/.test(location.hostname)),
  // pede ao celular para não apagar o progresso dela quando faltar espaço (no Chrome não aparece pergunta nenhuma)
  segura() { try { if (window.chrome && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { } },
  // a tela rosa com o logo sempre aparece: fica pelo menos MINIMO na tela, mesmo quando o celular carrega num instante, e só então mostra a setinha
  MINIMO: 2600,
  async abriu() {
    const a = document.getElementById('abre'), dorme = ms => new Promise(r => setTimeout(r, ms)); if (!a) return; const falta = Math.max(250, this.MINIMO - (performance.now() - (window.T0 || performance.now())));
    document.getElementById('prog').style.transition = `width ${falta}ms ease-in-out`; andaBarra(100); await dorme(falta + 180); a.classList.add('vai'); const cor = document.querySelector('meta[name=theme-color]'); if (cor) cor.content = '#2a1f63'; await dorme(520); a.remove();
  },
  emPe() { return this.toque && innerHeight > innerWidth * 1.02; },
  // desenha um botão do jogo dentro de um botão da página, para ficarem iguais
  bola(b, r, cor, ic) { const c = document.createElement('canvas'), m = r + 12, z = 2.6; c.width = c.height = Math.ceil(m * 2 * z); const g = c.getContext('2d'); g.scale(z, z); g.imageSmoothingQuality = 'high'; fazBala(g, m, m, r, cor, true); const s = SPR[ic], l = r * (ic === 'i_seta' ? 1.5 : 1.24); if (IMG[ic]) g.drawImage(IMG[ic], m - l / 2, m - l * s[1] / s[0] / 2, l, l * s[1] / s[0]); b.replaceChildren(c); },
  pronta() {
    const q = id => document.getElementById(id); this.bola(q('jogarpe'), 54, '#7bd13f', 'i_seta'); this.bola(q('papaipe'), 40, '#6f63d9', 'estrelinha'); q('jogarpe').onclick = () => this.joga();
    const lado = this.lado = document.createElement('button'); lado.id = 'instlado'; lado.className = 'inst'; document.body.append(lado); this.pe = q('instpe'); for (const b of this.site() ? [lado, this.pe] : []) { b.innerHTML = '<img src="icone192.png" alt=""><span>Instalar no celular</span>'; b.onclick = () => this.instala(); }
    let t = 0; const p = q('papaipe'); p.onpointerdown = () => { t = setTimeout(abrePapai, 2600); }; p.onpointerup = p.onpointerleave = p.onpointercancel = () => clearTimeout(t); p.oncontextmenu = e => e.preventDefault();
    this.el.classList.add('pronta'); this.ok = 1; this.atualiza(); if (this.site()) this.segura(); addEventListener('resize', () => this.atualiza()); setInterval(() => this.atualiza(), 350);
  },
  atualiza() {
    if (!this.ok) return; const ini = cena === CENAS.menu && !sobre && !trans && !this.indo && document.getElementById('papai').hidden, pe = ini && this.emPe(); this.el.classList.toggle('some', !pe);
    const da = ini && this.site() && !this.app() && !this.instalou && (this.toque || window.instalar); this.pe.classList.toggle('ve', !!(da && pe)); this.lado.classList.toggle('ve', !!(da && !pe));
  },
  // com o celular em pé: abre em tela cheia e vira o jogo sozinho; se o aparelho não deixar, o jogo aparece deitado do mesmo jeito
  async joga() { if (this.indo) return; this.indo = 1; Som.liga(); Som.toca('plim'); const espera_ = ms => new Promise(r => setTimeout(r, ms)); await Promise.race([telaCheia(), espera_(1400)]); for (let i = 0; i < 12 && this.emPe() && document.fullscreenElement; i++) await espera_(50); ajusta(); this.el.classList.add('some'); jogar(); setTimeout(() => { this.indo = 0; this.atualiza(); }, 1600); },
  async instala() {
    if (window.instalar) { const p = window.instalar; window.instalar = null; p.prompt(); const r = await p.userChoice.catch(() => 0); if (r && r.outcome === 'accepted') this.instalou = 1; this.atualiza(); return; }
    const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u), dentro = /; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(u), sam = /SamsungBrowser/.test(u);
    const L = dentro ? ['Toque nos três pontinhos no alto da tela.', 'Escolha <b>Abrir no Chrome</b>.', 'No Chrome, toque de novo em <b>Instalar no celular</b>.'] : ios ? ['Toque no botão <b>Compartilhar</b> do Safari.', 'Escolha <b>Adicionar à Tela de Início</b>.', 'Toque em <b>Adicionar</b>.'] : sam ? ['Toque nos três risquinhos do navegador.', 'Escolha <b>Adicionar página a</b> e depois <b>Tela inicial</b>.', 'Toque em <b>Adicionar</b>.'] : ['Toque nos três pontinhos <b>⋮</b> no alto do Chrome.', 'Escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.', 'Toque em <b>Instalar</b>.'];
    let d = document.getElementById('comoinst'); if (!d) { d = document.createElement('div'); d.id = 'comoinst'; document.body.append(d); d.onclick = e => { if (e.target === d) d.hidden = true; }; }
    d.innerHTML = `<div role="dialog" aria-label="Como instalar"><h2>Colocar o jogo no celular</h2><ol>${L.map(t => `<li>${t}</li>`).join('')}</ol><p>${ios ? 'No iPhone o aplicativo começa do zero. Antes, copie o progresso dela no Modo do papai.' : 'O que ela já jogou continua lá. Se já instalou, é só abrir pelo ícone do jogo.'}</p><div class="b"><button class="ja" hidden>Instalar agora</button><button class="ok">Entendi</button></div></div>`; d.querySelector('.ok').onclick = () => { d.hidden = true; }; d.querySelector('.ja').onclick = () => { d.hidden = true; this.instala(); }; d.hidden = false;
  }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.instalar = e; Capa.atualiza(); const j = document.querySelector('#comoinst .ja'); if (j) j.hidden = false; });
addEventListener('appinstalled', () => { Capa.instalou = 1; window.instalar = null; Capa.atualiza(); Capa.segura(); const d = document.getElementById('comoinst'); if (d) d.hidden = true; });
