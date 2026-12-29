'use strict';
/* A casa dela (sala, quarto, quartinho), a rua, a padaria e o mapa da vila. */
const b_ = o => new Botao(o);
const botMapa = m => b_({ x: 74, y: 74, ic: 'i_mapa', cor: '#8fd64f', acao: () => m.parte('mapa'), vis: () => !m.emFase && !m.estreia, pulsa: () => ES.historia === 'fases' && T % 9 > 6 });
const botCaixa = m => b_({ x: -74, y: 74, ic: 'i_caixa', cor: '#ffb84d', acao: () => m.gavAbre(), vis: () => !m.emFase, pulsa: () => false });
const botRoupa = m => b_({ x: -196, y: 74, ic: 'i_cabide', cor: '#d9b8ff', acao: () => m.abreRoupa(), vis: () => !m.emFase });
const botSai = m => b_({ x: 74, y: 74, r: 40, ic: 'i_fechar', cor: '#ff9db0', vis: () => !!m.emFase, acao: () => { Voz.cala(); m.semGuardar = true; vai('mapa', {}); } }); // sair no meio: o cenário fica como estava antes
const setas = m => [-1, 1].map(s => b_({ x: s < 0 ? 62 : -62, y: 366, r: 46, ic: 'i_seta', cor: '#ff86b8', flip: s, vis: () => !m.semSetas && m.larg > W + 8 && (s < 0 ? m.cam > 24 : m.cam < m.larg - W - 24), acao: () => { m.camV = 0; m.camAlvo = clamp((m.camAlvo === null ? m.cam : m.camAlvo) + s * W * .66, 0, m.larg - W); } }));
Mundo.prototype.abreRoupa = function () { if (!this.emFase) abreSobre('roupa'); };

/* ================= CASA ================= */
const TOM_CASA = { rosa: [['#ffd3e0', '#ffe8ef'], ['#dfd3ff', '#efe8ff'], ['#c9ecf1', '#e4f7f9']], azul: [['#c8e6f7', '#e3f4fd'], ['#ffdce8', '#ffeef4'], ['#d3f1d8', '#eaf9ec']], amarela: [['#ffe2a2', '#fff1cc'], ['#d3e8ff', '#e9f4ff'], ['#ffdbe7', '#ffeef4']] };
const COMODOS = [[0, 1080], [1080, 2420], [2420, 3600]];
const POS_CASA = { sofa: [800, 440], sofa2: [800, 440], estante: [2140, 424], estante2: [2140, 424], casinha: [3424, 440], casinha2: [3424, 440], luminaria: [1004, 418], luminaria2: [1004, 418], tapete: [800, 672], tapete2: [800, 672], berco: [3090, 440], cama: [1290, 440], guarda_roupa: [1700, 414], banheira: [2602, 438], mesa: [430, 560], banco_rosa: [288, 604], banco_azul: [572, 604] };
const Casa = CENAS.casa = new Mundo({
  larg: 3600, chao: [448, 704], chaoM: 398, musica: 'casa', telas: {},
  monta() {
    const c = (t, x, y, ex) => this.cria(t, x, y, ex), sobre = (t, p, dx, dy) => { const e = c(t, 0, 0); e.pai = p; e.enc = 'sobre'; e.dx = dx; e.dy = dy; return e; };
    c('porta', 190, 353); c('janela', 770, 306); c('quadro', 446, 262); const mesa = c('mesa', ...POS_CASA.mesa), ty = DEF.mesa.tampos[0]; c('banco_rosa', ...POS_CASA.banco_rosa); c('banco_azul', ...POS_CASA.banco_azul); const pr = sobre('prato', mesa, 0, ty.y0 + 26); sobre('maca', pr, -34, -26); sobre('bolinho', pr, 32, -22); c('radio', 1036, 560); c('vaso', 590, 452);
    c('cama', ...POS_CASA.cama); const pt = c('prat', 1290, 164), pd = DEF.prat.tampos[0]; sobre('coroa', pt, -110, pd.y0); sobre('chapeu_rosa', pt, 70, pd.y0); c('guarda_roupa', ...POS_CASA.guarda_roupa); c('janela', 2140, 306); c('mala', 1490, 640); ES.mala.forEach((t, i) => c(t, 1600 + i * 130, 630 + (i % 2) * 34));
    const ba = c('banheira', ...POS_CASA.banheira), da = DEF.banheira.dentro; const pa = c('pato', 0, 0); pa.pai = ba; pa.enc = 'dentro'; pa.dx = 74; pa.dy = da.y0; c('prateleira', 2540, 128); c('xampu', 2850, 530); c('janela', 3090, 306); c('planta', 3530, 694);
  },
  arrumado() { // presentes que ela ganhou e ainda não estão na casa
    this.ents.forEach(e => { if (e.t === 'prat' && e.y === 150) e.y = 164; }); const tem = {}; const v = l => l.forEach(e => tem[e.t] = 1); v(this.ents); const longe = todosPostos(); const sobre = (t, p, dx, dy) => { if (tem[t] || longe[t]) return; const e = this.cria(t, 0, 0); e.pai = p; e.enc = 'sobre'; e.dx = dx; e.dy = dy; tem[t] = 1; };
    (ES.novos || []).forEach(t => { if (tem[t]) return; const q = POS_CASA[t] || [900, 600]; const e = this.cria(t, q[0], q[1]); tem[t] = 1; if (t.startsWith('estante')) { const D = DEF[t].tampos; sobre('urso', e, D[0].x0 + 60, D[0].y1); sobre('globo', e, 0, D[0].y1); sobre('argolas', e, D[0].x1 - 50, D[0].y1); sobre('coelho', e, D[1].x1 - 46, D[1].y1); sobre('carro', e, D[2].x1 - 150, D[2].y1); sobre('estrela', e, D[2].x1 - 40, D[2].y1); } }); ES.novos = [];
    if (ES.fase >= 3 && !tem.cao && !longe.cao && !VIAJA.some(d => d.t === 'cao')) { this.cria('cao', 640, 560); if (!tem.tigela) this.cria('tigela', 770, 604); } if (ES.fase >= 5 && !tem.bebe && !longe.bebe && !VIAJA.some(d => d.t === 'bebe')) this.cria('bebe', 3000, 640);
  },
  chega(de) { return de === 'roupa' && this.um('ela') ? [this.um('ela').x, clamp(this.um('ela').y, ...this.chao)] : de === 'noite' ? [1480, 560] : [250, 470]; },
  comeca(a) { ES.aqui = 'casa'; this.escuro = ES.noite ? 1 : 0; if (a.cam !== undefined) this.cam = clamp(a.cam, 0, this.larg - W); this.semSetas = false; const p = this.um('porta'); if (p) { p.abre = 0; } if (!a.fase) roteiro(async f => { if (ES.noite) { await pausa(f, 900); fala(f, 'prefeito_noite').catch(() => { }); this.camAlvo = clamp(1290 - W / 2, 0, this.larg - W); Guia.vai(W / 2, 200); Guia.mostra(() => { const b = this.um('cama'), l = this.ela; if (!b || l.pai) return null; const q = this.base(b); return { x: l.x - this.cam, y: l.y - 150, ate: { x: q.x - this.cam, y: q.y - 180 } }; }, 5); } else if (a.novo) { const q = POS_CASA[a.novo] || [800, 500]; this.camAlvo = clamp(q[0] - W / 2, 0, this.larg - W); this.ela.x = clamp(q[0] - 60, 80, this.larg - 80); this.ela.y = 690; await pausa(f, 500); const e = this.um(a.novo); if (e) { const b = this.base(e); e.bal = .6; FX.brilho(b.x, b.y - 120, 20); Som.toca('certo'); } } }); },
  mudou() { this.telas = {}; },
  fundo(c) {
    const cor = TOM_CASA[ES.casa] || TOM_CASA.rosa, ch = (ES.casa || 'rosa') + E; if (this.telasK !== ch) { this.telas = {}; this.telasK = ch; }
    COMODOS.forEach(([a, b], i) => { if (b < this.cam - 4 || a > this.cam + W + 4) return; let t = this.telas[i]; if (!t) { t = this.telas[i] = document.createElement('canvas'); t.width = Math.ceil((b - a) * E); t.height = Math.ceil(H * E); const g = t.getContext('2d'); g.setTransform(E, 0, 0, E, 0, 0); this.pintaComodo(g, i, b - a, cor[i]); } c.drawImage(t, a, 0, t.width / E, H); });
    if (2420 > this.cam - 60 && 2420 < this.cam + W + 60) { c.fillStyle = '#c9803a'; c.fillRect(2411, 350, 18, 372); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(2414, 350, 5, 372); c.fillStyle = COR; c.fillRect(2408.5, 350, 4, 372); c.fillRect(2427.5, 350, 4, 372); }
    for (const x of [1080, 2420]) if (x > this.cam - 60 && x < this.cam + W + 60) { caixa(c, x - 19, -30, 38, 384, 6, '#e8a055', 5, false); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 11, 0, 7, 330); c.fillStyle = 'rgba(120,60,20,.25)'; c.fillRect(x + 7, 0, 9, 346); caixa(c, x - 30, 332, 60, 32, 8, '#f0b06a', 5, false); caixa(c, x - 30, -14, 60, 32, 8, '#f0b06a', 5, false); }
  },
  pintaComodo(g, i, w, cor) {
    g.fillStyle = cor[1]; g.fillRect(0, 0, w, 330); const R = mulberry(i + 7); if (i === 0) { g.fillStyle = cor[0]; for (let x = 0; x < w; x += 92) g.fillRect(x, 0, 46, 330); } else if (i === 1) { for (let y = 22; y < 320; y += 62) for (let x = (y / 62 | 0) % 2 ? 40 : 82; x < w; x += 88) { g.save(); g.translate(x, y); g.fillStyle = cor[0]; g.beginPath(); if ((x + y) % 3 < 1.4) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.57, r = k % 2 ? 6 : 14; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } else { g.arc(0, 0, 12, .6, 5.2); g.arc(7, 0, 9, 4.6, 1.2, true); } g.fill(); g.restore(); } }
    else { g.fillStyle = cor[0]; for (let k = 0; k < 46; k++) { g.globalAlpha = .7; g.beginPath(); g.arc(R() * w, R() * 180, 5 + R() * 13, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#fbfeff'; g.fillRect(0, 196, w, 130); g.strokeStyle = cor[0]; g.lineWidth = 3; for (let y = 196; y < 330; y += 43) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 43) { g.beginPath(); g.moveTo(x, 196); g.lineTo(x, 330); g.stroke(); } g.fillStyle = cor[0]; g.fillRect(0, 186, w, 14); g.strokeStyle = 'rgba(70,40,30,.45)'; g.lineWidth = 3; g.strokeRect(-5, 186, w + 10, 14); }
    let q = g.createLinearGradient(0, 0, 0, 110); q.addColorStop(0, 'rgba(190,100,60,.24)'); q.addColorStop(1, 'rgba(190,100,60,0)'); g.fillStyle = q; g.fillRect(0, 0, w, 110);
    const ph = 368; if (i < 2) { g.imageSmoothingQuality = 'high'; const X0 = COMODOS[i][0]; for (let k = Math.floor(X0 / 1192), x = k * 1192 - X0; x < w; x += 1192, k++) { g.save(); if (k % 2) { g.translate(x + 1193, 352); g.scale(-1, 1); } else g.translate(x, 352); g.drawImage(IMG.piso, 0, 0, 1193, ph); g.restore(); } } else { g.fillStyle = '#f4fbfc'; g.fillRect(0, 352, w, ph); let y = 352, a = 24, l = 0; while (y < 730) { for (let x = -1; x < w / 100 + 1; x++) if ((x + l) % 2 === 0) { g.fillStyle = cor[0]; const s = v => w / 2 + (x * 100 + v - w / 2) * (1 + (y - 352) / 2600), s2 = v => w / 2 + (x * 100 + v - w / 2) * (1 + (y + a - 352) / 2600); g.beginPath(); g.moveTo(s(0), y); g.lineTo(s(100), y); g.lineTo(s2(100), y + a); g.lineTo(s2(0), y + a); g.fill(); } y += a; a *= 1.2; l++; } q = g.createLinearGradient(0, 352, 0, 420); q.addColorStop(0, 'rgba(60,40,80,.18)'); q.addColorStop(1, 'rgba(60,40,80,0)'); g.fillStyle = q; g.fillRect(0, 352, w, 80); }
    g.drawImage(IMG.rodape, 0, 318.7, w, 34.7);
  },
  async pelaPorta(e) { if (this.emFase || this.saindo) return; const l = this.ela; if (!l) return; this.vaiAte(l, e.x + 6, 448, () => { Som.toca('porta'); move(380, k => e.abre = k); this.parte('terreno'); }); this.camAlvo = clamp(e.x - W * .4, 0, this.larg - W); },
  dormiu(e) { if (e.t === 'ela') { this.lua = true; Guia.limpa(); if (ES.noite) roteiro(async f => { await pausa(f, 1500); vai('noite'); }); } },
  passo() { if (this.lua && !this.ela.dorme) this.lua = false; },
  largou(e, fx, fy) { return false; }
});
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
Casa.botoes = [...setas(Casa), botMapa(Casa), botCaixa(Casa), botRoupa(Casa), botSai(Casa), b_({ x: -74, y: 194, ic: 'i_lua', cor: '#6f63d9', vis: () => Casa.lua && !Casa.emFase, pulsa: () => true, acao: () => vai('noite') })];

/* ================= PADARIA ================= */
const Padaria = CENAS.padaria = new Mundo({
  larg: 2880, chao: [548, 704], musica: 'padaria', dono: 'fuba', meioY: 500, fogo: 0, lamp: [1, 1, 1, 1], precisa: ['f_padaria_1'],
  // durante a lição os adultos ficam nas mesinhas e as crianças passeiam na frente, sem tampar a cesta
  povo: { y: [628, 700], senta: 1, max: m => m.emFase ? 0 : 4, so: (m, t) => !m.emFase || CRIANCA[t] || m.moradores().filter(e => !CRIANCA[e.t]).length < 2, ponto: (m, t) => m.emFase ? (CRIANCA[t] ? [rnd(90, 1040), rnd(690, 703)] : [rnd(80, 400), rnd(580, 700)]) : m.cam > 900 || rnd() < .4 ? [rnd(1690, 2790), rnd(585, 700)] : CRIANCA[t] ? [rnd(90, 1500), rnd(640, 703)] : rnd() < .6 ? [rnd(90, 440), rnd(575, 700)] : [rnd(1170, 1480), rnd(575, 700)] },
  solto: { min: 6, x: [160, 2760], y: [612, 700], tipos: ['bolsa', 'mochila', 'varinha', 'flor', 'suco', 'sorvete', 'maca', 'balao_y', 'balao_r'] },
  monta() { this.cria('fuba', 1052, 450); const b = (t, x, y) => { const e = this.cria(t, x, y); e.frente = 130; return e; }; b('cesta2', 850, 392); b('massa', 540, 386); b('bolinho', 664, 388); this.cria('mesa', 250, 676); this.cria('banco_rosa', 110, 690); this.cria('banco_azul', 396, 690); },
  arrumado() { if (!this.um('fuba')) this.cria('fuba', 1052, 450); const f = this.um('fuba'); f.x = 1052; f.y = 450; f.pai = null; if (!this.um('massa')) { const e = this.cria('massa', 540, 386); e.frente = 130; } const p = this.ents.filter(e => DEF[e.t].cat === 'comida' && !e.pai); p.slice(14).forEach(e => this.tira(e)); if (!this.um('cesta2')) { const e = this.cria('cesta2', 850, 392); e.frente = 130; } this.espalha(); }, passo(dt) { this.cuidaPovo(dt); },
  chega() { return [560, 640]; }, podePegar(e) { return e.t !== 'fuba'; },
  comeca(a) { ES.aqui = 'padaria'; this.escuro = 0; this.balT = 0; this.emFase = !!a.fase; this.comecaPovo(); this.emFase = false; this.zonas = [{ x: 492, y: 88, w: 326, h: 260, da: 'pao', toque: (x, y) => { const e = this.cria('pao', x, 560 + rnd(20, 60)); e.z = e.y - y; Som.toca('pop'); } }, { x: 1345, y: 300, w: 168, h: 184, da: 'pao2', toque: () => { const e = this.cria('pao2', 1350 + rnd(-40, 60), 610); e.z = 150; e.vz = 300; Som.toca('pop'); } }, { x: 1160, y: 165, w: 190, h: 140, toque: () => this.fogueira() }, { x: 604, y: 28, w: 122, h: 82, toque: () => { this.lamp[0] ^= 1; Som.toca('clique'); } }, { x: 1010, y: 28, w: 122, h: 82, toque: () => { this.lamp[1] ^= 1; Som.toca('clique'); } }, { x: 0, y: 10, w: 175, h: 180, toque: () => { Som.toca('folha'); FX.folha(90, 90, 7); } }, { x: 30, y: 205, w: 138, h: 162, da: 'flor', toque: () => { Som.toca('folha'); FX.folha(100, 270, 5); } }, { x: 1462, y: 40, w: 138, h: 296, toque: () => { Som.toca('riso'); FX.coracao(1540, 200, 3); } }]; if (!a.fase) roteiro(async f => { const q = this.um('fuba'); await pausa(f, 700); await fala(f, 'fuba_oi', q); }); },
  fogueira() { Som.toca('fogo'); this.fogo = T + 1.4; FX.brilho(1255, 250, 8); },
  largou(e, fx, fy) {
    if (e.t === 'massa' && dist(fx, fy - 40, 1255, 245) < 150) { this.tira(e); this.fogueira(); const t0 = T; espera(null, () => T > t0 + 2.4).then(() => { if (cena !== this) return; Som.toca('ding'); FX.brilho(1255, 240, 12); const n = this.cria('pao', 1180, 610); n.z = 350; n.vz = 200; n.vx = -120; const d = this.cria('massa', 540, 386); d.frente = 130; d.bal = .5; }); return true; }
    if (e.t === 'moeda' && this.um('fuba') && dist(fx, fy, 1052, 300) < 170) { this.tira(e); Som.toca('moeda'); fala(null, 'fuba_obrigada', this.um('fuba')).catch(() => { }); return true; }
    if (!DEF[e.t].gente && DEF[e.t].cat !== 'movel' && !DEF[e.t].voa && fx > 474 && fx < 1124 && fy > 215 && fy < 430) { const c = this.um('cesta2'); if (e.t !== 'cesta2' && c && !c.pego && this.dentroDe(e, fx, fy)) return true; const f = this.um('fuba'), b = f && this.base(f); if (f && DEF[e.t].cat === 'comida' && dist(fx, fy - 30, b.x, b.y - 165) < 70) return false; e.x = fx; e.y = clamp(fy, 366, 394); e.z = Math.max(0, e.y - fy); e.frente = 130; Som.toca('solta'); return true; } return false;
  },
  fundo(c) { if (this.cam < 1604) c.drawImage(IMG.padaria, 0, 0, 1600.5, 720); if (this.cam + W > 1596 && IMG.f_padaria_1) c.drawImage(IMG.f_padaria_1, 1600, 0, 1280, 720); this.fundo2(c); if (this.fogo > T || rnd() < .02) { const k = this.fogo > T ? 1 : .3; luz(c, 1255, 262, 150 + Math.sin(T * 30) * 14, '255,150,40', .7 * k); } this.lamp.forEach((l, i) => { const x = [665, 1070, 2100, 2700][i]; if (l) luz(c, x, 92, 170, '255,220,110', .4 + Math.sin(T * 3 + i) * .03); else { c.fillStyle = 'rgba(40,20,50,.4)'; c.beginPath(); c.ellipse(x, 86, 46, 20, 0, 0, 7); c.fill(); } }); },
  meio(c) { c.drawImage(IMG.padaria, 459 * 1.5, 351 * 1.5, 680 * 1.5, 171 * 1.5, 459, 351, 680, 171); }
});
Padaria.botoes = [...setas(Padaria), botMapa(Padaria), botCaixa(Padaria), botRoupa(Padaria), botSai(Padaria)];

/* ---------- a segunda sala: o cantinho do bolo ----------
   ovo + leite + massa no prato grande viram um bolo. Tocou na prateleira, o ingrediente que falta pula sozinho para o prato. */
{
  const P = Padaria, X0 = 1600, PX = X0 + 806, PY = 374, ING = { leite: -72, ovo: -10, massa: 70 }, TAM = { leite: 50, ovo: 48, massa: 96 };
  Object.assign(P, {
    bate: 0,
    noPrato(t) { return this.ents.find(e => e.t === t && !e.pai && !e.pego && Math.abs(e.x - PX) < 132 && Math.abs(e.y - PY) < 14); },
    monta2() { ES.padaria2 = 1; this.cria('mesa', X0 + 236, 668); this.cria('banco_azul', X0 + 96, 684); this.cria('banco_rosa', X0 + 384, 684); this.cria('planta', X0 + 1216, 580); },
    fundo2(c) { if (this.cam + W < X0 + 600 || this.noPrato('bolo')) return; for (const t in ING) if (!this.noPrato(t)) pinta(c, t, PX + ING[t], PY + 2, { larg: TAM[t], alfa: .24 + .07 * Math.sin(T * 3) }); },
    doce2() {
      if (!this.emFase && !this.viuBolo && this.cam > X0 - W * .45 && this.camAlvo === null) { this.viuBolo = 1; if (!this.noPrato('bolo')) { fala(null, 'fuba_bolo', this.um('fuba')).catch(() => { }); dica(() => { const t = ['ovo', 'leite', 'massa'].find(t => !this.noPrato(t)); return this.noPrato('bolo') || this.bate || !t || this.cam < 900 ? null : { x: X0 + { leite: 692, ovo: 842, massa: 980 }[t] - this.cam, y: 168 }; }, null, 5); } }
      for (const e of this.ents) if (e.pulo) { const q = e.pulo, k = e.pego || e.pai ? 2 : (T - q.t) / .46; if (k >= 1) { e.pulo = null; if (k < 2) { e.x = q.x1; e.z = 0; e.vz = 0; e.bal = .3; Som.toca('solta'); } } else { e.x = lerp(q.x0, q.x1, k); e.z = lerp(q.z0, 0, k) + Math.sin(k * 3.14) * 46; e.vz = 0; } } // pulinho da prateleira até o prato
      const tem = Object.keys(ING).map(t => this.noPrato(t)); if (!this.bate) { if (tem.every(e => e && e.z < 2 && !e.pulo)) { this.bate = T + 1.5; Som.toca('giro'); } return; }
      if (!tem.every(Boolean)) { this.bate = 0; return; } tem.forEach(e => { if (!(e.bal > .05)) e.bal = .3; }); if (rnd() < .4) FX.brilho(PX + rnd(-110, 110), PY - rnd(10, 90), 1);
      if (T > this.bate) { this.bate = 0; tem.forEach(e => this.tira(e)); const l = this.ents.filter(e => e.t === 'bolo'); if (l.length > 2) this.tira(l[0]); const b = this.cria('bolo', PX, PY); b.z = 20; b.vz = 260; b.bal = .5; FX.confete(46); FX.brilho(PX, PY - 130, 26); Som.toca('vitoria'); this.moradores().forEach(e => { if (!e.pai) e.feliz = T + 3; }); fala(null, 'fuba_bolo_ok', this.um('fuba')).catch(() => { }); }
    }
  });
  const antes = (k, fn) => { const f0 = P[k]; P[k] = function (...a) { return fn.call(this, f0, a); }; };
  antes('monta', function (f, a) { f.apply(this, a); this.monta2(); });
  antes('arrumado', function (f, a) { if (!ES.padaria2) this.monta2(); f.apply(this, a); });
  antes('passo', function (f, a) { f.apply(this, a); this.doce2(); });
  antes('largou', function (f, a) { const [e, fx, fy] = a, D = DEF[e.t]; if (!D.gente && !D.voa && (D.cat !== 'movel' || e.t === 'bolo') && fx > X0 + 470 && fx < X0 + 1146 && fy > 180 && fy < 440) { const prato = Math.abs(fx - PX) < 140; e.x = prato && e.t === 'bolo' ? PX : prato && ING[e.t] !== undefined && !this.noPrato(e.t) ? PX + ING[e.t] : clamp(fx, X0 + 500, X0 + 1116); e.y = prato ? PY : PY + 2; e.z = Math.max(0, e.y - fy); e.vz = 0; Som.toca('solta'); return true; } return f.apply(this, a); });
  antes('comeca', function (f, a) {
    this.bate = 0; this.viuBolo = 0; f.apply(this, a); const pega = t => (x, y) => { Som.toca('pop'); if (this.ents.filter(e => e.t === t && !e.pai).length > 3) return; const vai_ = !this.noPrato(t) && !this.noPrato('bolo') && !this.bate, e = this.cria(t, x, vai_ ? PY : rnd(590, 650)); e.z = e.y - y; if (vai_) e.pulo = { x0: x, x1: PX + ING[t], z0: e.z, t: T }; };
    const z = (x, y, x1, y1, toque, da) => this.zonas.push({ x: X0 + x, y, w: x1 - x, h: y1 - y, toque, ...(da ? { da } : {}) });
    z(626, 84, 758, 206, pega('leite'), 'leite'); z(768, 116, 918, 206, pega('ovo'), 'ovo'); z(922, 112, 1040, 206, pega('massa'), 'massa'); z(948, 270, 1146, 402, (x, y) => { const e = this.cria('bolinho', x, rnd(570, 630)); e.z = e.y - y; Som.toca('pop'); }, 'bolinho');
    z(478, 246, 616, 388, (x, y) => { Som.toca('caixa'); FX.brilho(x, y - 40, 10); }); z(30, 24, 436, 320, () => { Som.toca('riso'); FX.coracao(X0 + 232, 190, 3); }); z(1134, 100, 1276, 250, () => { Som.toca('plim'); FX.brilho(X0 + 1206, 180, 10); });
    z(450, 24, 552, 110, () => { this.lamp[2] ^= 1; Som.toca('clique'); }); z(1050, 24, 1150, 110, () => { this.lamp[3] ^= 1; Som.toca('clique'); });
  });
}
