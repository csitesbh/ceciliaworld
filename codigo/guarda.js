'use strict';
/* Guarda-roupa: ela mistura blusa, saia, sapato, cabelo, enfeites, olhos e maquiagem. Serve no começo do jogo, no armário e no celular. */
const ABA_ROUPA = [['pronta', '#ff7ec0'], ['c', '#ffd23f'], ['b', '#7cc9ff'], ['s', '#ff9d5c'], ['k', '#c9a0ff'], ['h', '#8fe08a'], ['x', '#ff9ec9'], ['o', '#ffd98a'], ['p', '#9fe4ea'], ['e', '#a8d4ff'], ['q', '#ffb3cf'], ['l', '#d6c4ff']];
const TIRAVEL = { h: 1, p: 1, o: 1, x: 1, l: 1, e: 1, q: 1 };
const Roupa = CENAS.roupa = {
  legendaTopo: 1, z: 1.8, legendaX() { return this.meio(); }, legendaMax() { return this.painelX() - 330; },
  entra(a) { this.a = a; if (a.nova) { ES.bonecas.push(copiaLook(sorte(PRONTAS.slice(0, 15)))); ES.qual = ES.bonecas.length - 1; } this.volta = JSON.stringify(ES.bonecas); this.L = lookAtual(); this.e = figura('cec'); this.m = { ents: [] }; this.poeC(); this.aba = a.aba || 0; this.pag = 0; this.mexeu = 0; this.sorteios = 0; this.anima = 0; Som.musica('casa'); },
  sai() { Boneca.olha(); Guarda.grava(); },
  pronta() { roteiro(async f => { if (this.a.inicio) await fala(f, 'guia_roupa'); else if (this.a.nova) await fala(f, 'cel_nova'); Guia.mostra(() => { if (this.mexeu) return null; const c = this.cartoes()[1]; return c && { x: c.x, y: c.y + 20 }; }, this.a.inicio ? 2 : 9); }); },
  poeC() { this.m.ents = ES.chapeu ? [{ t: ES.chapeu, pai: this.e, enc: 'cab' }] : []; },
  /* medidas da tela: abas à esquerda, boneca no meio, cartões à direita */
  col() { return W < 1330 ? 128 : 146; }, painelX() { return W - 26 - this.col() * 3 - 24; }, meio() { return (232 + this.painelX()) / 2; },
  abas() { return ABA_ROUPA.map(([k, cor], i) => ({ k, cor, i, x: 62 + (i % 2) * 104, y: 64 + (i >> 1) * 117, r: 43 })); },
  itens() { const k = ABA_ROUPA[this.aba][0]; if (k === 'pronta') return PRONTAS.map((l, i) => ({ k, id: i, L: l })); const l = CAT[k].map(i => ({ k, id: i[0], nome: i[1], cores: Array.isArray(i[2]) ? i[2] : null })); if (k === 'h') HATS.forEach(t => l.push({ k: 'hat', id: t })); if (TIRAVEL[k]) l.unshift({ k, id: null }); return l; },
  paginas() { return Math.max(1, Math.ceil(this.itens().length / 9)); },
  cartoes() { const c = this.col(), x0 = this.painelX(); return this.itens().slice(this.pag * 9, this.pag * 9 + 9).map((it, i) => ({ ...it, x: x0 + (i % 3) * (c + 12) + c / 2, y: 88 + (i / 3 | 0) * (c + 14) + (c - 128) * .1, w: c, h: c })); },
  marcado(it) { const L = this.L; if (it.k === 'pronta') return JSON.stringify(PRONTAS[it.id]) === JSON.stringify(L); if (it.k === 'hat') return ES.chapeu === it.id; if (it.id === null) return !L[it.k] && !(it.k === 'h' && ES.chapeu); return !!L[it.k] && L[it.k][0] === it.id && !(it.k === 'h' && ES.chapeu); },
  bolinhas() { // cores da peça escolhida (ou das pontas do cabelo)
    const k = ABA_ROUPA[this.aba][0], L = this.L; let cs = null; if (k === 'k') cs = PONTAS.map(c => c || { rabao: '#c4134c', coroa: '#6b21a0', franja: '#2d2b2f' }[L.k[0]] || '#7a4222'); else if (k !== 'pronta' && L[k] && !(k === 'h' && ES.chapeu)) { const i = itemDe(k, L[k][0]); cs = i && Array.isArray(i[2]) && i[2].length > 1 ? i[2] : null; } if (!cs) return []; const r = cs.length > 6 ? 21 : 25, d = Math.min(74, (this.col() * 3 + 24) / cs.length), xm = this.painelX() + (this.col() * 3 + 24) / 2; return cs.map((c, i) => ({ c, i, k, r, x: xm + (i - (cs.length - 1) / 2) * d, y: this.yBol() }));
  }, yBol() { return 88 + 3 * (this.col() + 14) - this.col() / 2 + 34; },
  mudaAba(i) { if (i === this.aba) return; this.aba = i; this.pag = 0; const k = ABA_ROUPA[i][0], sel = this.itens().findIndex(it => this.marcado(it)); if (sel > 8) this.pag = Math.floor(sel / 9); Som.toca('pop'); this.anima = T; fala(null, 'cat_' + k).catch(() => { }); },
  trocou(e = 1) { this.mexeu = T; Guia.limpa(); Boneca.olha(); this.e.bal = .55; this.e.feliz = T + 1.5; const x = this.meio(); if (e) FX.brilho(x, 380, 20); },
  escolhe(it) {
    const L = this.L; if (it.k === 'pronta') { Object.assign(L, copiaLook(PRONTAS[it.id])); ES.chapeu = null; this.poeC(); this.trocou(); Som.toca('plim'); this.e.volta = T + .7; if (rnd() < .5) fala(null, sorte(['roupa_linda', 'roupa_amei'])).catch(() => { }); return; }
    if (it.k === 'hat') { ES.chapeu = ES.chapeu === it.id ? null : it.id; L.h = null; this.poeC(); this.trocou(0); Som.toca(ES.chapeu ? 'plim' : 'solta'); return; }
    if (it.k === 'h' && ES.chapeu) { ES.chapeu = null; this.poeC(); }
    if (it.id === null || (TIRAVEL[it.k] && L[it.k] && L[it.k][0] === it.id)) { const tinha = L[it.k]; L[it.k] = null; this.trocou(0); Som.toca('solta'); if (tinha) fala(null, 'roupa_tira').catch(() => { }); return; }
    const era = L[it.k], cor = it.k === 'k' ? (era ? era[1] : 0) : era && era[0] === it.id ? era[1] : 0; L[it.k] = [it.id, cor]; this.trocou(); Som.toca('plim'); if (it.nome) fala(null, it.nome).catch(() => { });
  },
  surpresa() { const L = this.L, s = (c, q) => { const i = sorte(CAT[c]); return [i[0], q || Math.floor(rnd(i[2].length))]; }; L.c = s('c'); L.b = s('b'); L.s = s('s'); L.k = [sorte(CAT.k)[0], rnd() < .5 ? 0 : Math.floor(rnd(PONTAS.length))]; ES.chapeu = null; for (const [k, p] of [['h', .75], ['o', .22], ['x', .4], ['p', .3], ['l', .15]]) L[k] = rnd() < p ? s(k) : null; L.e = rnd() < .35 ? [sorte(CAT.e)[0], 0] : null; L.q = rnd() < .35 ? [sorte(CAT.q)[0], 0] : null; this.poeC(); this.trocou(); Som.toca('giro'); Som.toca('plim'); this.e.volta = T + .7; if (this.sorteios++ % 3 === 0) fala(null, 'roupa_sorte').catch(() => { }); },
  baixa(p) { p.rol = 0; }, arrasta(p) { if (p.x0 > this.painelX() - 10 && !p.rol && Math.abs(p.x - p.x0) > 70 && Math.abs(p.x - p.x0) > Math.abs(p.y - p.y0)) { p.rol = 1; this.vira(p.x < p.x0 ? 1 : -1); } },
  vira(s) { const n = this.paginas(); if (n < 2) return; this.pag = (this.pag + s + n) % n; this.anima = T; Som.toca('papel'); },
  solta(p) {
    if (p.rol || p.and > 40) return; for (const a of this.abas()) if (dist(p.x, p.y, a.x, a.y) < 54) return this.mudaAba(a.i); for (const b of this.bolinhas()) if (dist(p.x, p.y, b.x, b.y) < 36) { const L = this.L; if (b.k === 'k') L.k = [L.k[0], b.i]; else L[b.k] = [L[b.k][0], b.i]; this.trocou(); Som.toca('nota1'); return; }
    for (const k of this.cartoes()) if (Math.abs(p.x - k.x) < k.w / 2 + 5 && Math.abs(p.y - k.y) < k.h / 2 + 6) return this.escolhe(k);
    if (Math.abs(p.x - this.meio()) < 210) { this.e.bal = .5; this.e.feliz = T + 1.4; this.e.volta = T + .7; Som.toca('riso'); FX.coracao(this.meio(), 170, 3); }
  },
  anda(dt) { if (this.e.bal > 0) this.e.bal -= dt; },
  icone(c, k, x, y, r) { // desenho de cada aba, feito com as próprias peças
    const P = (n, l, dy = 0) => { const q = PECA['p_' + n]; if (!q) return; const f = l / Math.max(q[2], q[3]); c.drawImage(IMG['p_' + n], x - q[2] * f / 2, y - q[3] * f / 2 + dy, q[2] * f, q[3] * f); };
    if (k === 'pronta') { const f = Boneca.figura(PRONTAS[0], 160), h = r * 2.05; c.drawImage(f, x - h * f.width / f.height / 2, y - h * .53, h * f.width / f.height, h); } else if (k === 'k') { const f = Boneca.rosto({ k: ['maria', 0] }, 70, 0, 760, 760, 130); c.drawImage(f, x - r * .9, y - r * .92, r * 1.8, r * 1.8); } else if (k === 'e') { const f = Boneca.rosto({ e: ['azul', 0] }, 296, 480, 134, 134, 90); c.save(); c.beginPath(); c.arc(x, y, r - 5, 0, 7); c.clip(); c.drawImage(f, x - r, y - r, r * 2, r * 2); c.restore(); } else if (k === 'q') { const f = Boneca.rosto({ q: ['coracoes', 0], e: ['cilios', 0] }, 250, 430, 420, 280, 110); c.save(); c.beginPath(); c.arc(x, y, r - 5, 0, 7); c.clip(); c.drawImage(f, x - r * 1.5, y - r, r * 3, r * 2); c.restore(); }
    else if (k === 'l') this.luvas(c, 0, x, y, r * 1.62); else P({ c: 'i_gato_0', b: 'b_arco_0', s: 's_heroi_0', h: 'h_tiara_0', x: 'x_borb_0', o: 'o_cora_0', p: 'p_estrela_0' }[k], r * (k === 's' || k === 'c' ? 1.66 : 1.6));
  },
  luvas(c, cor, x, y, m) { const n = 'p_l_heroi_' + cor, q = PECA[n], im = IMG[n]; if (!q || !im) return; const w = Math.min(100, q[2] / 2), k = m * .5 / Math.max(w, q[3] * .8); c.drawImage(im, 0, 0, w, q[3], x - w * k - m * .01, y - q[3] * k / 2, w * k, q[3] * k); c.drawImage(im, q[2] - w, 0, w, q[3], x + m * .01, y - q[3] * k / 2, w * k, q[3] * k); },
  desenhaItem(c, it) { // figurinha do cartão
    const m = it.w - 26, L = this.L; if (it.id === null) { c.strokeStyle = '#ff7eb0'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, m * .3, 0, 7); c.moveTo(-m * .2, m * .2); c.lineTo(m * .2, -m * .2); c.stroke(); return; }
    if (it.k === 'pronta') { const f = Boneca.figura(PRONTAS[it.id], 230), h = it.h * 1.02; c.drawImage(f, -h * f.width / f.height / 2, -h * .545, h * f.width / f.height, h); return; }
    if (it.k === 'hat') { const s = SPR[it.id], f = Math.min(m / s[2], m / alt(it.id)); pinta(c, it.id, 0, 0, { esc: f, ay: .5 }); return; }
    const cor = L[it.k] && L[it.k][0] === it.id ? L[it.k][1] : 0; let f; const inteiro = it.k === 'k' && { trancas: [-78, 20, 1056], rabao: [-110, 130, 1100], coroa: [-60, 130, 1010], franja: [150, 130, 720] }[it.id]; if (inteiro) { const [X, Y, Z] = inteiro; f = Boneca.rosto({ k: [it.id, L.k[1]] }, X, Y, Z, Z, 240); const z = it.w - 12; c.drawImage(f, -z / 2, -z / 2 - (this.precoCartao(it) ? 19 : 4), z, z); return; } // os penteados grandes aparecem inteiros no cartão
    if (it.k === 'k') f = Boneca.rosto({ k: [it.id, L.k[1]] }, 70, 6, 760, 760, 200); else if (it.k === 'e') f = Boneca.rosto({ e: [it.id, 0], k: ['preso', 0] }, 262, 306, 390, 390, 190); else if (it.k === 'q') f = Boneca.rosto({ q: [it.id, 0], k: ['preso', 0] }, 252, 300, 410, 410, 190); if (f) { c.drawImage(f, -m / 2, -m / 2, m, m); return; }
    if (it.k === 'l') return this.luvas(c, cor, 0, 0, m);
    if (it.k === 'x' && it.id === 'fitas') { const q = PECA.p_x_fitas_e, k = m * .95 / q[3]; c.drawImage(IMG.p_x_fitas_e, -q[2] * k / 2, -q[3] * k / 2, q[2] * k, q[3] * k); return; }
    const pr = `p_i${it.k === 'c' ? '' : it.k}_${it.id}_${cor}`, n = PECA[pr] ? pr : `p_${it.k}_${it.id}_${cor}`, q = PECA[n]; if (!q || !IMG[n]) return; if (n === pr) { const k = m / 150; c.drawImage(IMG[n], -q[2] * k / 2, -q[3] * k / 2, q[2] * k, q[3] * k); return; } if (q[2] > q[3] * 3) { const w = q[3] * 1.5, k = m * .8 / w; c.drawImage(IMG[n], q[2] - w, 0, w, q[3], -w * k / 2, -q[3] * k / 2, w * k, q[3] * k); return; } const k = Math.min(m / q[2], m / q[3], .62); c.drawImage(IMG[n], -q[2] * k / 2, -q[3] * k / 2, q[2] * k, q[3] * k);
  },
  pinta(c) {
    const mx = this.meio(), px = this.painelX(), pw = this.col() * 3 + 24; fundoQuarto(c, 1, 520, W); luz(c, mx, 330, 420, '255,250,215', .6); pinta(c, 'tapete', mx, 706, { larg: Math.min(540, px - 250) }); c.fillStyle = 'rgba(46,22,16,.18)'; c.beginPath(); c.ellipse(mx, 652, 150, 22, 0, 0, 7); c.fill();
    const z = Math.min(1.82, (px - 236) / 268); boneco(c, this.e, mx, 660, z, this.m);
    for (const [x, y, w, h] of [[-60, -60, 288, H + 120], [px - 16, 8, pw + 32, this.yBol() + 32]]) { rr(c, x, y, w, h, 46); c.fillStyle = '#fff0f8'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 15; c.stroke(); c.strokeStyle = COR; c.lineWidth = 6; c.stroke(); }
    for (const a of this.abas()) { const on = a.i === this.aba; if (on) luz(c, a.x, a.y, 90, '255,225,90', .9); bala(c, a.x, a.y, on ? 49 : a.r, on ? '#fff3b0' : a.cor, on); this.icone(c, a.k, a.x, a.y, on ? 47 : a.r); if (on) { c.beginPath(); c.arc(a.x, a.y, 49, 0, 7); c.strokeStyle = '#ff3f9e'; c.lineWidth = 6; c.stroke(); } }
    const q = clamp((T - this.anima) * 6, 0, 1), s = this.anima ? .86 + .14 * EASE.volta(q) : 1; for (const k of this.cartoes()) { const on = this.marcado(k); c.save(); c.translate(k.x, k.y); c.scale(s * (on ? 1.04 : 1), s * (on ? 1.04 : 1)); caixa(c, -k.w / 2, -k.h / 2, k.w, k.h, 36, on ? '#ffe45c' : '#ffffff', on ? 7 : 4.5, false); if (on) { rr(c, -k.w / 2 + 7, -k.h / 2 + 7, k.w - 14, k.h - 14, 30); c.strokeStyle = '#ff5fb0'; c.lineWidth = 5; c.stroke(); } this.desenhaItem(c, k); c.restore(); }
    const bs = this.bolinhas(), atual = this.L[ABA_ROUPA[this.aba][0]]; for (const b of bs) { const on = atual && atual[1] === b.i; bala(c, b.x, b.y, on ? b.r + 5 : b.r, b.c === 'arco' ? '#ffffff' : b.c, on); if (b.c === 'arco') { c.save(); c.beginPath(); c.arc(b.x, b.y, b.r + (on ? 2 : -3), 0, 7); c.clip(); ARCO.forEach((k, i) => { c.fillStyle = k; c.fillRect(b.x - 30 + i * 10, b.y - 32, 10.5, 64); }); c.restore(); } }
    const n = this.paginas(); if (n > 1) for (let i = 0; i < n; i++) { c.beginPath(); c.arc(px + pw / 2 + (i - (n - 1) / 2) * 30, this.yPag(), i === this.pag ? 10 : 7, 0, 7); c.fillStyle = i === this.pag ? '#ff5fb0' : '#ffd0e6'; c.fill(); c.strokeStyle = COR; c.lineWidth = 3; c.stroke(); } pintaParts(c, true);
  }, yPag() { return Math.min(H - 54, this.yBol() + 88); },
  fecha() { this.mexeu = 0; Boneca.olha(); if (this.a.sobre) return fechaSobre(); if (this.a.inicio) { ES.historia = 'carta'; return vai('carta'); } vai(this.a.volta || 'casa', { de: 'roupa' }); },
  mudou() { fundoQuarto.k = 0; }
};
const HATS = ['coroa', 'chapeu_mago', 'chapeu_rosa', 'chapeu_marrom'];
Roupa.botoes = [
  b_({ x: () => Roupa.meio() + Math.min(210, (Roupa.painelX() - 236) * .38), y: 640, r: 58, ic: 'i_ok', cor: '#7bd13f', pulsa: () => !!Roupa.mexeu, acao: () => Roupa.fecha() }),
  b_({ x: () => Roupa.meio() - Math.min(210, (Roupa.painelX() - 236) * .38), y: 648, r: 46, cor: '#b98cff', acao: () => Roupa.surpresa(), desenho(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(-.16 + Math.sin(T * 2) * .05); const s = r * .54; rr(c, -s, -s, s * 2, s * 2, s * .42); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = COR; c.lineWidth = 4.5; c.stroke(); c.fillStyle = '#ff4f9e'; for (const [a, b] of [[-.45, -.45], [.45, .45], [0, 0], [.45, -.45], [-.45, .45]]) { c.beginPath(); c.arc(a * s * 1.1, b * s * 1.1, s * .17, 0, 7); c.fill(); } c.restore(); } }),
  ...[-1, 1].map(s => b_({ x: () => Roupa.painelX() + (Roupa.col() * 3 + 24) / 2 + s * 118, y: () => Roupa.yPag(), r: 36, ic: 'i_seta', cor: '#ff86b8', flip: s, vis: () => Roupa.paginas() > 1, acao: () => Roupa.vira(s) }))
];

/* ================= CELULAR: as bonecas dela ================= */
const Celular = CENAS.celular = {
  legendaTopo: 0,
  entra(a) { this.a = a; this.pag = 0; this.apaga = 0; this.e = figura('cec'); this.pag = Math.floor((ES.qual + 1) / 6); Som.musica('casa'); if (baixo && baixo.foto) this.foto = baixo.foto; }, sai() { this.apaga = 0; },
  pronta() { roteiro(async f => { await fala(f, 'cel_abre'); }); },
  L() { return Math.min(1230, W - 70); }, x0() { return (W - this.L()) / 2; }, larg() { return (this.L() - 90) * .60; },
  cartoes() { const l = [{ nova: 1 }, ...ES.bonecas.map((b, i) => ({ b, i }))], w = this.larg() / 3, x0 = this.x0() + 62; return l.slice(this.pag * 6, this.pag * 6 + 6).map((q, i) => ({ ...q, x: x0 + (i % 3 + .5) * w, y: 236 + (i / 3 | 0) * 232, w: Math.min(w - 14, 214), h: 218 })); }, paginas() { return Math.ceil((ES.bonecas.length + 1) / 6); },
  prX() { return this.x0() + 62 + this.larg() + (this.L() - 90 - this.larg()) / 2 - 8; },
  baixa() { }, arrasta(p) { if (!p.rol && Math.abs(p.x - p.x0) > 80) { p.rol = 1; this.vira(p.x < p.x0 ? 1 : -1); } }, vira(s) { const n = this.paginas(); if (n > 1) { this.pag = (this.pag + s + n) % n; Som.toca('papel'); } },
  solta(p) {
    if (p.rol || p.and > 40) return; if (this.apaga) return; for (const k of this.cartoes()) if (Math.abs(p.x - k.x) < k.w / 2 && Math.abs(p.y - k.y) < k.h / 2) { if (k.nova) { if (ES.bonecas.length >= 17) { Som.toca('opa'); return; } Som.toca('plim'); abreSobre('roupa', { nova: 1 }); return; } if (ES.qual !== k.i) { ES.qual = k.i; ES.chapeu = null; Boneca.olha(); Som.toca('certo'); FX.brilho(this.prX(), 330, 24); } else Som.toca('riso'); this.e.volta = T + .7; this.e.feliz = T + 1.6; this.e.bal = .5; return; }
    if (Math.abs(p.x - this.prX()) < 160 && p.y < 520) { this.e.volta = T + .7; this.e.bal = .5; Som.toca('riso'); FX.coracao(this.prX(), 200, 3); } else if (p.x < this.x0() - 6 || p.x > this.x0() + this.L() + 6) fechaSobre();
  },
  anda(dt) { if (this.e.bal > 0) this.e.bal -= dt; },
  jogaFora() { const i = ES.qual; ES.bonecas.splice(i, 1); ES.qual = clamp(i, 0, ES.bonecas.length - 1); this.apaga = 0; Boneca.olha(); Som.toca('zip'); fala(null, 'cel_apagou').catch(() => { }); this.pag = clamp(this.pag, 0, this.paginas() - 1); },
  pinta(c) {
    if (this.foto) { c.imageSmoothingEnabled = true; c.drawImage(this.foto, 0, 0, W, H); } c.fillStyle = 'rgba(255,120,190,.42)'; c.fillRect(0, 0, W, H); const q = EASE.volta(clamp((T - this.t0) * 3.2, 0, 1)); c.save(); c.translate(W / 2, H / 2 + (1 - q) * 500); c.rotate((1 - q) * -.12); c.translate(-W / 2, -H / 2); const x = this.x0(), L = this.L();
    rr(c, x - 9, 21, L + 18, H - 38, 86); c.fillStyle = '#fff'; c.fill(); caixa(c, x, 30, L, H - 56, 80, '#ff6fb5', 8); c.fillStyle = 'rgba(190,20,110,.35)'; for (const [a, b, s] of [[26, 120, 11], [26, 600, 14], [L - 27, 100, 13], [L - 27, 610, 11]]) { c.save(); c.translate(x + a, b); pinta(c, 'coracao', 0, 0, { larg: s * 2.2, ay: .5 }); c.restore(); }
    rr(c, x + 48, 62, L - 96, H - 120, 46); const g = c.createLinearGradient(0, 62, 0, H - 60); g.addColorStop(0, '#ffe9f6'); g.addColorStop(1, '#e6dcff'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 22; i++) { const u = x + 80 + (i * 173) % (L - 140), v = 100 + (i * 97) % 520; c.globalAlpha = .5; pinta(c, i % 2 ? 'estrelinha' : 'coracao', u, v + Math.sin(T + i) * 5, { larg: 16 + i % 3 * 6, ay: .5 }); } c.restore(); rr(c, x + 48, 62, L - 96, H - 120, 46); c.strokeStyle = COR; c.lineWidth = 6; c.stroke(); c.beginPath(); c.arc(x + 25, H / 2, 9, 0, 7); c.fillStyle = COR; c.fill(); bala(c, x + L - 25, H / 2, 15, '#ffd23f', false);
    letra(c, 'Minhas bonecas', x + 62 + this.larg() / 2, 97, 42, '#ff5fb8', COR, .2); const h = new Date(); c.font = `600 24px ${FONTE2}`; c.fillStyle = '#c04a8a'; c.textAlign = 'right'; c.fillText(h.getHours() + ':' + String(h.getMinutes()).padStart(2, '0'), x + L - 78, 94);
    for (const k of this.cartoes()) { const on = k.i === ES.qual; c.save(); c.translate(k.x, k.y); const s = on ? 1.03 : 1; c.scale(s, s); caixa(c, -k.w / 2, -k.h / 2, k.w, k.h, 40, on ? '#ffe45c' : '#fff', on ? 7 : 4.5, false); if (on) { rr(c, -k.w / 2 + 8, -k.h / 2 + 8, k.w - 16, k.h - 16, 34); c.strokeStyle = '#ff5fb0'; c.lineWidth = 5; c.stroke(); } if (k.nova) { bala(c, 0, 0, 50 + Math.sin(T * 3) * 2, '#7bd13f'); c.fillStyle = '#fff'; c.strokeStyle = COR; c.lineWidth = 4; for (const r of [0]) { c.beginPath(); const a = 9, b = 27; c.moveTo(-a, -b); c.lineTo(a, -b); c.lineTo(a, -a); c.lineTo(b, -a); c.lineTo(b, a); c.lineTo(a, a); c.lineTo(a, b); c.lineTo(-a, b); c.lineTo(-a, a); c.lineTo(-b, a); c.lineTo(-b, -a); c.lineTo(-a, -a); c.closePath(); c.fill(); c.stroke(); } } else { const f = Boneca.figura(k.b, 330), hh = k.h * 1.04; c.drawImage(f, -hh * f.width / f.height / 2, -hh * .55, hh * f.width / f.height, hh); } c.restore(); }
    const n = this.paginas(); if (n > 1) for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + 62 + this.larg() / 2 + (i - (n - 1) / 2) * 30, 612, i === this.pag ? 10 : 7, 0, 7); c.fillStyle = i === this.pag ? '#ff5fb0' : '#ffc4e2'; c.fill(); c.strokeStyle = COR; c.lineWidth = 3; c.stroke(); }
    const px = this.prX(); raios(c, px, 330, 250, '255,240,150', T * .2); c.fillStyle = 'rgba(46,22,16,.16)'; c.beginPath(); c.ellipse(px, 520, 110, 17, 0, 0, 7); c.fill(); if (!this.apaga) boneco(c, this.e, px, 526, 1.2, { ents: ES.chapeu ? [{ t: ES.chapeu, pai: this.e, enc: 'cab' }] : [] }); else { const f = Boneca.figura(lookAtual(), 330); c.save(); c.translate(px, 330); c.rotate(Math.sin(T * 9) * .04); c.drawImage(f, -105, -150, 210, 268); c.restore(); letra(c, 'Apagar?', px, 150, 50, '#ff5fb8', COR, .2); } pintaParts(c, true); c.restore();
  }
};
const lixo = (c, x, y, r) => { c.save(); c.translate(x, y); const s = r * .5; c.lineWidth = 4.5; c.strokeStyle = COR; c.lineJoin = 'round'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-s * .78, -s * .45); c.lineTo(s * .78, -s * .45); c.lineTo(s * .6, s * 1.05); c.lineTo(-s * .6, s * 1.05); c.closePath(); c.fill(); c.stroke(); rr(c, -s, -s * .82, s * 2, s * .38, 5); c.fill(); c.stroke(); rr(c, -s * .34, -s * 1.12, s * .68, s * .32, 5); c.fill(); c.stroke(); c.beginPath(); for (const a of [-.28, .28]) { c.moveTo(a * s, -s * .1); c.lineTo(a * s * .9, s * .72); } c.stroke(); c.restore(); };
Celular.botoes = [
  b_({ x: () => Celular.prX() - 96, y: 596, r: 40, ic: 'i_lapis', cor: '#ffd23f', vis: () => !Celular.apaga, acao: () => abreSobre('roupa', {}) }),
  b_({ x: () => Celular.prX() + 4, y: 590, r: 52, ic: 'i_ok', cor: '#7bd13f', pulsa: () => !Celular.apaga && T - Celular.t0 > 6, vis: () => !Celular.apaga, acao: () => fechaSobre() }),
  b_({ x: () => Celular.prX() + 102, y: 598, r: 36, cor: '#ff9db0', vis: () => !Celular.apaga && ES.bonecas.length > 1, acao: () => { Celular.apaga = 1; fala(null, 'cel_apaga').catch(() => { }); }, desenho: lixo }),
  b_({ x: () => Celular.prX() - 70, y: 590, r: 52, ic: 'i_fechar', cor: '#8fd6ff', vis: () => !!Celular.apaga, acao: () => { Celular.apaga = 0; } }),
  b_({ x: () => Celular.prX() + 70, y: 590, r: 52, cor: '#ff6f6f', vis: () => !!Celular.apaga, acao: () => Celular.jogaFora(), desenho: lixo }),
  ...[-1, 1].map(s => b_({ x: () => Celular.x0() + 62 + Celular.larg() / 2 + s * 130, y: 612, r: 32, ic: 'i_seta', cor: '#ff86b8', flip: s, vis: () => Celular.paginas() > 1, acao: () => Celular.vira(s) }))
];
/* o botão do celular, em qualquer lugar do jogo */
const LUGAR_CEL = { luz: [-62, 62], cuidacao: [-62, 62], dono: [-62, 62], escada: [-318, 74],  noite: [70, 70], menu: [74, -78], carta: [-66, 66] };
const lugarCel = () => cena === Mapa ? [ES.historia === 'livre' && !ES.noite ? -318 : -196, 74] : cena instanceof Mundo ? (cena.emFase ? [-74, 74] : [-318, 74]) : LUGAR_CEL[cena.nome] || [-62, 62];
const BotCel = b_({
  x: () => lugarCel()[0], y: () => lugarCel()[1], r: 52, cor: '#ff7ec0', vis: () => ES.historia !== 'inicio' && !['roupa', 'luz', 'cuidacao', 'dono'].includes(cena.nome) && !(cena === Mapa && Mapa.saindo) && !(cena.nome === 'mala' && Mala.fecha > 0), acao: () => abreSobre('celular'),
  px() { const v = this.x(); return v < 0 ? W + v : v; }, py() { const v = this.y(); return v < 0 ? H + v : v; },
  desenho(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(.13 + Math.sin(T * 1.8) * .05); const w = r * .86, h = r * 1.36; rr(c, -w / 2, -h / 2, w, h, r * .2); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = COR; c.lineWidth = 4.6; c.stroke(); rr(c, -w / 2 + 6, -h / 2 + 9, w - 12, h - 23, 6); c.fillStyle = '#ffd6ec'; c.fill(); const f = Boneca.figura(lookAtual(), 160); c.save(); c.clip(); const a = h * 1.18; c.drawImage(f, -a * f.width / f.height / 2, -h / 2 - a * .02, a * f.width / f.height, a); c.restore(); rr(c, -w / 2 + 6, -h / 2 + 9, w - 12, h - 23, 6); c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(0, h / 2 - 7, 3.4, 0, 7); c.fillStyle = '#ff5fb0'; c.fill(); c.restore(); }
});
