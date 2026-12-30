'use strict';
/* O mapa da Cidade Vagalume: um terreno com relevo, ruas que viram para a rua de trás, casas umas na frente das outras
   e carros passando devagar. Aqui ninguém anda a pé: ela toca no lugar e aparece lá (ou vai de carro, quando tiver um). */
const CIDADE_NOME = () => aj('cidade') || 'Cidade Vagalume';
// n: nome escrito e falado; p: desenhos que valem como toque; area: retângulos que também valem; luz: janelas acesas à noite
const LUG = {
  casa: { n: 'Minha casa', p: ['casa_v', 'piscina_m'], x: 908, y: 535, cena: 'terreno' },
  estacao: { n: 'Estação de Luz', p: ['estacao_m'], x: 812, y: 297, cena: 'estacao' },
  fazenda: { n: 'Fazenda', p: ['celeiro', 'silo', 'moinho', 'v_trator', 'vaca', 'cavalo', 'porco'], area: [[-60, 230, 620, 315]], x: 170, y: 372, cena: 'fazenda' },
  escola: { n: 'Escola', p: ['escola'], x: 1130, y: 320, cena: 'escola' },
  ciencia: { n: 'Museu de Ciências', p: ['ciencia', 'foguete_m'], x: 1540, y: 303, cena: 'ciencia' },
  hospital: { n: 'Hospital', p: ['hospital'], x: 2010, y: 318, cena: 'hospital' },
  prefeitura: { n: 'Prefeitura', p: ['prefeitura', 'estatua'], x: 2560, y: 318, cena: 'prefeitura' },
  diversoes: { n: 'Parque de Diversões', p: ['roda', 'carrossel'], area: [[2800, 90, 480, 232]], x: 3030, y: 316, cena: 'diversoes' },
  floresta: { n: 'Floresta', p: ['cachoeira', 'arvorecasa', 'acampa'], area: [[3600, 90, 900, 236]], x: 4120, y: 324, cena: 'floresta' },
  padaria: { n: 'Padaria', p: ['padaria_m'], x: 1330, y: 536, cena: 'padaria' },
  shopping: { n: 'Shopping', p: ['shopping'], x: 1700, y: 537, cena: 'shopping' },
  parque: { n: 'Parque Central', p: ['ponte', 'coreto', 'escorrega', 'balanco'], area: [[2190, 420, 640, 130]], x: 2520, y: 520, cena: 'parque' },
  policia: { n: 'Polícia', p: ['policia'], x: 3130, y: 536, cena: 'policia', arg: { sala: 0 } },
  bombeiros: { n: 'Bombeiros', p: ['bombeiros'], x: 3480, y: 536, cena: 'policia', arg: { sala: 1 } },
  carros: { n: 'Loja de Carros', p: ['carros_m'], x: 4010, y: 537, cena: 'carros' },
  palco: { n: 'Teatro', p: ['palco_m'], x: 4352, y: 539, cena: 'palco' },
  vovo: { n: 'Casa da Vovó', p: ['casa_lilas'], x: 300, y: 706, cena: 'vovo' },
  amigos: { n: 'Casa do Léo e da Nina', p: ['casa_amigos'], x: 760, y: 706, cena: 'amigos' },
  vet: { n: 'Veterinária', p: ['vet_m'], x: 2020, y: 706, cena: 'vet' },
  vizinha: { n: 'Casa da Bia e do Caio', p: ['casa_azulm'], x: 2660, y: 706, cena: 'vizinha' },
  praia: { n: 'Praia', p: ['farol', 'pier', 'quiosque2', 'sol_v2', 'sol_a2', 'torre_s', 'veleiro_m', 'palma1', 'palma2', 'palma3'], area: [[4700, 300, 800, 420]], x: 5080, y: 560, cena: 'praia' }
};
const DONO_PECA = {}; for (const k in LUG) for (const n of LUG[k].p) DONO_PECA[n] = k;
const PECAS_M = CIDADE.pecas.map(([n, x, y, w, f]) => ({ n, x, y, w, f, h: n === 'roda' ? w * .98 : SPR[n] ? w * SPR[n][1] / SPR[n][0] : 60, lug: DONO_PECA[n] || null, bal: 0 }));
for (const k in LUG) { const q = PECAS_M.filter(p => p.lug === k).sort((a, b) => b.w - a.w)[0]; LUG[k].alto = Math.max(70, (q ? q.y - q.h : LUG[k].y - 160)); LUG[k].px = q && !LUG[k].area ? q.x : LUG[k].x; }
const casaDoMapa = () => 'casa_v' + (ES.casa && ES.casa !== 'rosa' ? '_' + ES.casa : '');

/* ---------- ruas ---------- */
const Ruas = {
  R: CIDADE.ruas.map(([a, b, P]) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + dist(P[i][0], P[i][1], P[i - 1][0], P[i - 1][1])); return { a, b, P, S, L: S[S.length - 1] }; }),
  em(r, s) { const R = this.R[r]; s = clamp(s, 0, R.L); let i = Math.min(R.P.length - 2, Math.floor(s / R.L * (R.P.length - 1))); while (i > 0 && R.S[i] > s) i--; while (i < R.P.length - 2 && R.S[i + 1] < s) i++; const a = R.P[i], b = R.P[i + 1], d = R.S[i + 1] - R.S[i] || 1, k = (s - R.S[i]) / d; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), (b[0] - a[0]) / d, (b[1] - a[1]) / d]; },
  saidas(no, menos) { const l = []; this.R.forEach((R, i) => { if (i === menos) return; if (R.a === no) l.push([i, 1]); if (R.b === no) l.push([i, -1]); }); return l; },
  perto(x, y) { let m = null, md = 1e9; this.R.forEach((R, r) => R.P.forEach((p, i) => { const d = dist(p[0], (p[1] - y) * 1.5 + y, x, y); if (d < md) { md = d; m = [r, R.S[i]]; } })); return m; },
  // caminho mais curto entre dois pontos das ruas, já na mão certa
  rota(A, B) {
    const pt = (r, s0, s1) => { const l = [], n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 16)), d = s1 > s0 ? 1 : -1; for (let i = 0; i <= n; i++) { const q = this.em(r, lerp(s0, s1, i / n)); l.push([q[0] - q[3] * d * 11, q[1] + q[2] * d * 11]); } return l; };
    if (A[0] === B[0]) return pt(A[0], A[1], B[1]); const D = {}, de = {}, RA = this.R[A[0]], RB = this.R[B[0]]; D[RA.a] = A[1]; D[RA.b] = RA.L - A[1]; de[RA.a] = de[RA.b] = null; const feito = {};
    for (; ;) { let n = null; for (const k in D) if (!feito[k] && (n === null || D[k] < D[n])) n = k; if (n === null) break; feito[n] = 1; for (const [r, d] of this.saidas(n)) { const R = this.R[r], z = d > 0 ? R.b : R.a, c = D[n] + R.L; if (D[z] === undefined || c < D[z]) { D[z] = c; de[z] = [n, r, d]; } } }
    const fim = D[RB.a] + B[1] <= D[RB.b] + RB.L - B[1] ? RB.a : RB.b, T_ = []; for (let n = fim; de[n]; n = de[n][0]) T_.unshift(de[n]); const ini = T_.length ? T_[0][0] : fim; let l = pt(A[0], A[1], ini === RA.a ? 0 : RA.L); for (const [, r, d] of T_) l = l.concat(pt(r, d > 0 ? 0 : this.R[r].L, d > 0 ? this.R[r].L : 0)); l = l.concat(pt(B[0], fim === RB.a ? 0 : RB.L, B[1]));
    for (let v = 0; v < 2; v++) l = l.map((p, i) => i && i < l.length - 1 ? [(l[i - 1][0] + 2 * p[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * p[1] + l[i + 1][1]) / 4] : p); return l;
  }
};
const larguraV = { v_moto: 62, v_bici: 56, v_onibus: 132, v_escolar: 128, v_bombeiro: 126, v_ambulancia: 106, v_frutas: 108, v_reciclagem: 114, v_trator: 104 }, escalaV = y => lerp(.78, 1, clamp((y - 385) / 210, 0, 1));
const FROTA = ['v_taxi', 'v_bici', 'v_azul', 'v_onibus', 'v_moto', 'v_amarelo', 'v_escolar', 'v_verde', 'v_policia', 'v_bici', 'v_frutas', 'v_lilas', 'v_ambulancia', 'v_moto', 'v_reciclagem', 'v_bombeiro'];
function pintaVeiculo(c, n, x, y, dx, dy, o = {}) { const e = escalaV(y) * (o.esc || 1), w = (larguraV[n] || 96) * e, f = o.flip || (dx < 0 ? -1 : 1), t = clamp(Math.atan2(dy, Math.abs(dx) + .25), -.6, .6) * .32 * f; c.fillStyle = 'rgba(30,20,40,.2)'; c.beginPath(); c.ellipse(x, y + 3, w * .47, 6 * e, 0, 0, 7); c.fill(); pinta(c, n, x, y + 6 * e - (o.pulo || 0) - Math.abs(Math.sin(T * 11 + x * .02)) * .7, { larg: w, flip: f, rot: t || .0001 }); if (o.farol) { const hx = x + f * w * .52, hy = y - w * .2; luz(c, hx, hy, 34 * e, '255,246,190', .8); luz(c, hx + f * 40, hy + 6, 70 * e, '255,240,160', .3); } }

/* ================= A CENA DO MAPA ================= */
const FASES = [null,
  { onde: 'casa', ic: 'chave2', cena: 'casanova' }, { onde: 'casa', ic: 'i_lapis', cena: 'nome' }, { onde: 'casa', ic: 'osso', cena: 'casa' },
  { onde: 'padaria', ic: 'pao', cena: 'padaria' }, { onde: 'casa', ic: 'mamadeira', cena: 'casa' }, { onde: 'parque', ic: 'lanterna', cena: 'festa' }];
const Mapa = CENAS.mapa = {
  larg: CIDADE.larg, cam: 0, camV: 0, camAlvo: null, carros: [], botoes: [],
  entra(a) {
    this.saindo = 0; this.nome_ = null; this.camV = 0; this.camAlvo = null; this.meu = null; this.onda = null; this.chega_ = 0; const q = LUG[ES.aqui] || LUG.casa; this.aqui = LUG[ES.aqui] ? ES.aqui : 'casa'; this.cam = this.lim(q.x - W / 2); Som.musica(ES.noite || !ES.luz ? 'noite' : 'vila'); this.legendaTopo = 1; this.parada = T; this.kd = 0; this.agrupa(); this.pinos = typeof Missoes !== 'undefined' ? Missoes.pinos() : [];
    if (a.acendeu) this.onda = 0;
  },
  lim(x) { return W >= this.larg ? (this.larg - W) / 2 : clamp(x, 0, this.larg - W); },
  agrupa() { // carros espalhados pelas ruas (menos quando está tudo escuro)
    const n = ES.luz ? (ES.noite ? 5 : 15) : 0; if (this.carros.length === n) return; this.carros = []; for (let i = 0; i < n; i++) { const r = i % Ruas.R.length, R = Ruas.R[r]; this.carros.push({ t: FROTA[i % FROTA.length], r, s: rnd(R.L * .15, R.L * .85), d: rnd() < .5 ? 1 : -1, v: 0, vel: /bici/.test(FROTA[i % 16]) ? rnd(38, 46) : /moto/.test(FROTA[i % 16]) ? rnd(66, 78) : rnd(48, 64), f: 1, x: 0, y: 0, dx: 1, dy: 0, pulo: 0, pac: 0 }); } this.carros.forEach(v => this.poeCarro(v));
  },
  poeCarro(v) { const q = Ruas.em(v.r, v.s); v.dx = q[2] * v.d; v.dy = q[3] * v.d; v.x = q[0] - q[3] * v.d * 11; v.y = q[1] + q[2] * v.d * 11; if (Math.abs(v.dx) > .3) v.f = v.dx < 0 ? -1 : 1; },
  andaCarro(v, dt) {
    let alvo = v.vel, freia = 0; if (v.pac > 0) v.pac -= dt; else for (const o of this.carros.concat(this.meu && !this.meu.fim ? [this.meu] : [])) { if (o === v) continue; const ex = o.x - v.x, ey = o.y - v.y; if (ex > 130 || ex < -130 || ey > 90 || ey < -90) continue; const fr = ex * v.dx + ey * v.dy, la = Math.abs(ex * v.dy - ey * v.dx); if (fr > 0 && fr < 104 && la < 17) { alvo = Math.min(alvo, fr < 84 ? 0 : (o.v || 0)); freia = 1; } }
    if (freia && v.v < 4) { v.par = (v.par || 0) + dt; if (v.par > 2.4) { v.pac = 2; v.par = 0; } } else v.par = 0; v.v = lerp(v.v, alvo, 1 - Math.exp(-dt * 2.6)); v.s += v.d * v.v * dt; const R = Ruas.R[v.r];
    if (v.s < 0 || v.s > R.L) { const no = v.s < 0 ? R.a : R.b, l = Ruas.saidas(no, v.r); if (!l.length) { v.d *= -1; v.s = clamp(v.s, 0, R.L); } else { const z = sorte(l); v.r = z[0]; v.d = z[1]; v.s = z[1] > 0 ? 0 : Ruas.R[z[0]].L; } } this.poeCarro(v);
  },
  pino() { if (!ES.luz) return ES.historia === 'fases' ? 'estacao' : null; if (ES.historia !== 'fases' || ES.noite || ES.fase >= 6) return null; return FASES[ES.fase + 1].onde; },
  pinoIc() { return !ES.luz ? 'i_sol' : FASES[ES.fase + 1].ic; },
  pronta(a) {
    roteiro(async f => {
      if (a.viagem) return this.chegada(f);
      if (a.acendeu) { this.legendaTopo = 1; await this.acende(f); }
      if (ES.acender) { const n = ES.acender; ES.acender = 0; Guarda.grava(); if (n === 6) { await fala(f, 'guia_livre'); this.pinos = Missoes.pinos(); } }
      this.pinos = Missoes.pinos(); chamaGente(this.pinos.map(m => m.quem)); if (a.direto) { await this.olha(f, LUG[a.direto].x, 900); await pausa(f, 900); return this.vaiPara(a.direto); } const p = this.pino(); if (p) { await this.olha(f, LUG[p].x); fala(f, ES.luz ? 'guia_mapa' : 'guia_estacao').catch(() => { }); dica(() => this.pino() && !this.saindo ? { x: LUG[p].px - this.cam, y: LUG[p].alto - 46 } : null, null, 3); return; }
      if (ES.historia === 'livre' && !ES.noite && !ES.convite && typeof Convite !== 'undefined') { await pausa(f, 500); abreSobre('convite', {}); if (baixo) await new Promise(r => baixo.fecha.push(r)); if (cena !== this) return; await pausa(f, 200); this.pinos = Missoes.pinos(); }
      if (this.pinos.length && !ES.noite) { const m = this.pinos[0]; await this.olha(f, LUG[m.lugar].x); fala(f, 'vem_' + m.lugar).catch(() => { }); dica(() => this.saindo ? null : { x: LUG[m.lugar].px - this.cam, y: LUG[m.lugar].alto - 60 }, null, 3); }
    });
  },
  async olha(f, x, ms) { const a = this.cam, b = this.lim(x - W / 2); if (Math.abs(a - b) > 20) await move(ms || clamp(Math.abs(a - b) * .8, 500, 1900), k => this.cam = lerp(a, b, k)); if (f && f.morta) throw new Cancelado(); },
  // a primeira vez: ela chega de ônibus na cidade apagada
  async chegada(f) {
    this.cam = 0; this.saindo = 1; const P = Ruas.rota([0, 10], Ruas.perto(1790, 640)); this.meu = { bus: 1, P, i: 0, x: P[0][0], y: P[0][1], dx: 1, dy: 0, v: 0, f: 1 }; this.titulo = T + 5; fala(f, 'guia_viagem').catch(() => { }); let bz = T + 3; Som.toca('motor'); await espera(f, () => { if (T > bz) { bz = T + 6; Som.toca('buzina'); } return this.meu.fim; }); await pausa(f, 300); await fala(f, 'guia_chegou'); await pausa(f, 200); this.saindo = 0; await this.olha(f, LUG.estacao.x, 1500); this.meu = null; fala(f, 'guia_estacao').catch(() => { }); dica(() => this.saindo ? null : { x: LUG.estacao.px - this.cam, y: LUG.estacao.alto - 46 }, null, 2.5);
  },
  // a luz se espalha a partir da estação
  async acende(f) { this.saindo = 1; this.cam = this.lim(LUG.estacao.x - W / 2); this.onda = 0; await pausa(f, 500); Som.toca('voa'); Som.toca('certo'); FX.brilho(LUG.estacao.px, LUG.estacao.alto + 20, 30); this.agrupa(); move(6200, k => this.onda = k * 5400, EASE.io).then(() => this.onda = null); await pausa(f, 900); const a = this.cam; await move(4600, k => this.cam = this.lim(lerp(a, 3000, k))); Som.toca('vitoria'); FX.confete(70); await fala(f, 'guia_luz_ok'); Som.musica('vila'); this.saindo = 0; },
  sai() { if (this.meu && this.meu.ok) { const r = this.meu.ok; this.meu.ok = null; r(false); } this.meu = null; this.titulo = 0; },
  voltou() { this.pinos = Missoes.pinos(); },
  baixa(p) { p.m = 1; this.parada = T; if (dedos.size === 1) { this.camAlvo = null; this.camV = 0; } }, arrasta(p) { if (p.and > 12 && !this.saindo) this.cam = this.lim(this.cam - p.dx); }, 
  acha(x, y) {
    const q = this.pinosNaTela().find(q => dist(x, y, q.x, q.y) < 84); if (q) return { lug: q.lugar }; for (let i = PECAS_M.length - 1; i >= 0; i--) { const p = PECAS_M[i], n = p.n === 'casa_v' ? casaDoMapa() : p.n; if (Math.abs(x - p.x) > p.w * .56 || y > p.y + 10 || y < p.y - p.h - 8) continue; if (p.n === 'roda' ? dist(x, y, p.x, p.y - p.h * .56) < p.w * .5 : toca(n, (x - p.x) * (p.f || 1), y - p.y, 5, p.w / SPR[n][2])) return { lug: p.lug, p }; } return null;
  },
  solta(p) {
    if (p.and > 20) { if (!this.saindo) this.camV = -p.vx; return; } this.parada = T; const bd = this.beira(); if (bd && !this.saindo && dist(p.x, p.y, bd.x, bd.y) < 92) { Som.toca('pop'); this.camV = 0; this.camAlvo = this.lim(bd.px - W / 2); return; } if (this.saindo) { if (this.meu && !this.meu.bus) this.meu.turbo = 1; return; } const x = p.x + this.cam, y = p.y;
    const v = this.carros.find(v => Math.abs(x - v.x) < 52 && y < v.y + 16 && y > v.y - 56); const a = this.acha(x, y); if (v && !(a && a.lug && (!a.p || a.p.y > v.y))) { v.pulo = T + .5; Som.toca(/bici/.test(v.t) ? 'ding' : 'buzina'); FX.poeira(v.x, v.y, 4); return; }
    if (a && a.lug) return this.vaiPara(a.lug, a.p); if (a && a.p) { a.p.bal = T + .5; if (/arv|moita|pinh/.test(a.p.n)) { Som.toca('folha'); FX.folha(a.p.x, a.p.y - a.p.h * .6, 6); } else if (a.p.n === 'chafariz') { Som.toca('agua'); FX.gota(a.p.x, a.p.y - a.p.h, 14); } else if (/^b_/.test(a.p.n)) { Som.toca('ding'); FX.coracao(a.p.x, a.p.y - a.p.h, 2); } else Som.toca('pop'); return; }
    for (const k in LUG) for (const r of LUG[k].area || []) if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return this.vaiPara(k); Som.toca('pop'); FX.brilho(x, y, 3);
  },
  pinosNaTela() { if (this.meu && this.meu.bus || this.onda !== null) return []; const l = [], p = this.pino(); if (p) l.push({ lugar: p, fase: 1, x: LUG[p].px, y: LUG[p].alto - 46 }); else if (!ES.noite && ES.luz) for (const m of this.pinos) l.push({ ...m, x: LUG[m.lugar].px, y: LUG[m.lugar].alto - 40 }); return l; },
  async vaiPara(k, peca) {
    const L = LUG[k]; Guia.limpa(); PECAS_M.forEach(p => { if (p.lug === k) p.bal = T + .55; }); this.nome_ = { k, t: T }; Som.toca('pop');
    if (!ES.luz && k !== 'estacao') { Som.toca('opa'); fala(null, 'guia_escuro').catch(() => { }); return; } if (k === 'casa' && !ES.casa && this.pino() !== 'casa') return;
    this.saindo = 1; const fase = this.pino() === k && ES.luz ? ES.fase + 1 : 0; roteiro(async f => {
      const vz = Promise.race([fala(f, L.n), pausa(f, 1900)]).catch(() => { }); if (ES.carro && this.aqui !== k) await this.dirige(f, this.aqui, k); else { this.olha(f, L.x, 600).catch(() => { }); } await vz; if (f.morta || trans) return; ES.aqui = k; Som.toca('porta'); if (fase) return comecaFase(fase); const l = Missoes.pinos().find(m => m.lugar === k); vai(l && LIC[l.id] && LIC[l.id].lugar === 'shopping2' ? 'shopping2' : L.cena, { de: 'mapa', ...(L.arg || {}), missao: l && l.id });
    });
  },
  // o carro dela anda pelas ruas até o lugar
  async dirige(f, de, para) { const A = LUG[de], B = LUG[para], P = Ruas.rota(Ruas.perto(A.x, A.y), Ruas.perto(B.x, B.y)); await this.olha(f, P[0][0], 400); Som.toca('motor'); this.meu = { P, i: 0, x: P[0][0], y: P[0][1], dx: P[1] && P[1][0] < P[0][0] ? -1 : 1, dy: 0, v: 0, f: P[1] && P[1][0] < P[0][0] ? -1 : 1 }; await espera(f, () => !this.meu || this.meu.fim); Som.toca('buzina'); await pausa(f, 250); },
  andaMeu(dt) {
    const m = this.meu; if (!m || m.fim) return; const max = m.bus ? 250 : m.turbo ? 1500 : 430; m.v = lerp(m.v, max, 1 - Math.exp(-dt * 1.6)); let resta = 0; for (let i = m.i + 1; i < m.P.length && resta < 260; i++) resta += dist(m.P[i][0], m.P[i][1], m.P[i - 1][0], m.P[i - 1][1]); if (resta < 200) m.v = Math.min(m.v, Math.max(50, resta * 2.2)); let r = m.v * dt; while (r > 0 && m.i < m.P.length - 1) { const b = m.P[m.i + 1], d = dist(m.x, m.y, b[0], b[1]); if (d > .01) { const ux = (b[0] - m.x) / d, uy = (b[1] - m.y) / d; m.dx = lerp(m.dx, ux, .2); m.dy = lerp(m.dy, uy, .2); if (Math.abs(ux) > .3) m.f = ux < 0 ? -1 : 1; if (d > r) { m.x += ux * r; m.y += uy * r; r = 0; break; } } m.x = b[0]; m.y = b[1]; r -= d; m.i++; } if (m.i >= m.P.length - 1) m.fim = 1;
    if (!dedos.size) this.cam = this.lim(lerp(this.cam, m.x - W / 2 + m.f * W * .1, 1 - Math.exp(-dt * 3.2))); if (!m.bus && rnd() < dt * 5) part({ spr: null, cor: 'rgba(255,255,255,.6)', x: m.x - m.f * 48, y: m.y - 6, vx: -m.f * 30, vy: -24, v: .6, tam: rnd(6, 12) });
  },
  anda(dt) {
    const arr = [...dedos.values()].some(p => p.and > 12); if (this.camAlvo !== null) { this.cam = lerp(this.cam, this.camAlvo, 1 - Math.exp(-dt * 5)); if (Math.abs(this.cam - this.camAlvo) < 2) this.camAlvo = null; } else if (!arr && Math.abs(this.camV) > 5) { this.cam = this.lim(this.cam + this.camV * dt); this.camV *= Math.pow(.04, dt); }
    for (const v of this.carros) this.andaCarro(v, dt); this.andaMeu(dt);
    { const b = this.beira(); if (b && T - (this.parada || 0) > 7 && !dedos.size) { this.parada = T; this.camV = 0; this.camAlvo = this.lim(b.px - W / 2); } } // ficou parada longe: a câmera volta para quem está chamando
  },
  roda(c, p, larg = p.w, giro = T * .22) { // roda-gigante girando
    const k = larg / 260, X = p.x, Y = p.y - larg * .56; pinta(c, 'roda_p', X, p.y, { larg: 200 * k * 1.02 }); pinta(c, 'roda_g', X, Y, { larg: 236 * k, ay: .5, rot: giro || .001 }); for (let i = 0; i < 8; i++) { const a = giro + i * .7854, r = 236 * k * 112 / 260; pinta(c, 'cab_' + (1 + i % 4), X + Math.cos(a) * r, Y + Math.sin(a) * r - 6 * k, { larg: 48 * k, ay: .1 }); }
  },
  cenario(c, x0, x1, movel = []) { // terreno, casas e carros na ordem certa
    for (let i = 0; i < CIDADE.lad; i++) { const a = i * CIDADE.tw; if (a < x1 && a + CIDADE.tw > x0) c.drawImage(IMG['terra_' + i], a, 0, CIDADE.tw + .6, 720); }
    const F = PECAS_M.filter(p => p.x + p.w * .6 > x0 && p.x - p.w * .6 < x1).map(p => [p.y, () => { const b = p.bal > T ? Math.sin((p.bal - T) * 24) * .05 * (p.bal - T) * 2 : 0; if (p.n === 'roda') return this.roda(c, p); pinta(c, p.n === 'casa_v' ? casaDoMapa() : p.n, p.x, p.y, { larg: p.w, flip: p.f === -1 ? -1 : undefined, sx: b ? 1 + b : undefined, sy: b ? 1 - b : undefined }); }]).concat(movel); F.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  },
  pinta(c) {
    const x0 = this.cam - 20, x1 = this.cam + W + 20, escuro = !ES.luz || this.onda !== null; c.save(); c.translate(-Math.round(this.cam * E) / E, 0); const mov = this.carros.filter(v => v.x > x0 - 90 && v.x < x1 + 90).map(v => [v.y + 4, () => pintaVeiculo(c, v.t, v.x, v.y, v.dx, v.dy, { flip: v.f, pulo: v.pulo > T ? Math.sin((v.pulo - T) / .5 * 3.14) * 16 : 0, farol: ES.noite })]); const m = this.meu;
    if (m) mov.push([m.y + 4, () => pintaVeiculo(c, m.bus ? 'v_onibus' : ES.carro, m.x, m.y, m.dx, m.dy, { flip: m.f, esc: m.bus ? 1.15 : 1.12, farol: escuro || ES.noite })]); this.cenario(c, x0, x1, mov);
    pinta(c, 'balao_ar', (T * 14 + 900) % (this.larg + 400) - 200, 150 + Math.sin(T * .7) * 12, { larg: 78 }); for (let i = 0; i < 7; i++) { const x = (i * 830 + T * (7 + i % 3 * 3)) % (this.larg + 500) - 250; if (x > x0 - 160 && x < x1 + 160) pinta(c, 'nuvem', x, 66 + (i * 37) % 52, { larg: 130 + (i * 53) % 70, alfa: .93 }); }
    if (escuro || ES.noite) this.noite(c, escuro); else this.destaca(c); if (m) this.bolha(c, m.x, m.y - 84 * escalaV(m.y), 27); else if (!escuro && !this.nome_) { const L = LUG[this.aqui]; if (L && !this.pinosNaTela().some(q => q.lugar === this.aqui)) this.bolha(c, L.px, L.alto - 30 + Math.sin(T * 2) * 3, 25); }
    for (const q of this.pinosNaTela()) if (!(this.saindo && this.nome_ && this.nome_.k !== q.lugar)) this.pintaPino(c, q); this.pintaBeira(c); const n = this.nome_; if (n && T - n.t < 2.6) this.placa(c, n); else this.nome_ = null; pintaParts(c, true); c.restore(); if (this.titulo > T) { const a = clamp(Math.min(this.titulo - T, 5 - (this.titulo - T)) * 1.6, 0, 1); c.save(); c.globalAlpha = a; letra(c, CIDADE_NOME(), W / 2, 170, Math.min(104, W * .078), '#ffe36b', COR, .18); c.restore(); }
  },
  // o lugar que está chamando: o resto do mapa escurece um pouco e o caminho até lá vai acendendo
  destaca(c) {
    const q = this.pinosNaTela()[0]; if (q) this.alvo_ = q; this.kd = lerp(this.kd || 0, q && !(this.saindo && !this.nome_) ? 1 : 0, .07); if (this.kd < .02 || !this.alvo_) return; const L = LUG[this.alvo_.lugar], k = this.kd, z = 8, r0 = L.area ? 330 : Math.max(200, (L.y - L.alto) * .95), rr_ = r0 + 14, lado = Math.ceil(rr_ * 2 / z); if (!this.veu || this.veu.width !== lado) { this.veu = document.createElement('canvas'); this.veu.width = this.veu.height = lado; this.vk_ = 0; }
    // um quadrado com o furo de luz em volta do lugar, e o resto da tela numa cor só (assim fica leve)
    if (!this.vk_) { this.vk_ = 1; const g = this.veu.getContext('2d'), m = lado / 2; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, lado, lado); g.fillStyle = 'rgb(28,14,92)'; g.fillRect(0, 0, lado, lado); g.globalCompositeOperation = 'destination-out'; const f = g.createRadialGradient(m, m, 0, m, m, m); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.66, 'rgba(0,0,0,.96)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, lado, lado); }
    const cy = (Math.max(90, L.alto) + L.y) / 2, R = Math.round(r0 + Math.sin(T * 2.6) * 10), x0 = Math.round(L.px - R), y0 = Math.round(cy - R), a = this.cam - 2, b = this.cam + W + 2, va = c.globalAlpha; c.globalAlpha = va * .5 * k; c.fillStyle = 'rgb(28,14,92)'; const X0 = clamp(x0, a, b), X1 = clamp(x0 + 2 * R, a, b), Y0 = clamp(y0, 0, 720), Y1 = clamp(y0 + 2 * R, 0, 720); c.fillRect(a, 0, b - a, Y0); c.fillRect(a, Y1, b - a, 720 - Y1); c.fillRect(a, Y0, X0 - a, Y1 - Y0); c.fillRect(X1, Y0, b - X1, Y1 - Y0); if (X1 > X0) { c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(this.veu, x0, y0, 2 * R, 2 * R); c.restore(); } c.globalAlpha = va;
    for (let i = 0; i < 2; i++) { const u = (T * .7 + i * .5) % 1; c.strokeStyle = `rgba(255,236,110,${(1 - u) * .95 * k})`; c.lineWidth = 9 * (1 - u) + 2; c.beginPath(); c.ellipse(L.px, L.y - 4, 70 + u * (L.area ? 190 : 110), (70 + u * 110) * .28, 0, 0, 7); c.stroke(); } if (!this.meu) this.trilha(c, k);
  },
  trilha(c, k) { // vaga-luminhos correndo pela rua, de onde ela está até lá
    const a = this.aqui, b = this.alvo_.lugar; if (a === b) return; const ch = a + b; if (this.tr_ !== ch) { this.tr_ = ch; const A = LUG[a], B = LUG[b], R = Ruas.rota(Ruas.perto(A.x, A.y), Ruas.perto(B.x, B.y)); R.push([B.px, B.y - 6]); const P = []; let falta = 0; for (let i = 1; i < R.length; i++) { const d = dist(R[i][0], R[i][1], R[i - 1][0], R[i - 1][1]); let s = falta; while (s < d) { P.push([lerp(R[i - 1][0], R[i][0], s / d), lerp(R[i - 1][1], R[i][1], s / d)]); s += 44; } falta = s - d; } this.tp = P; }
    if (!this.pt_) { const g = (this.pt_ = document.createElement('canvas')).getContext('2d'); this.pt_.width = this.pt_.height = 72; const q = g.createRadialGradient(36, 36, 0, 36, 36, 36); q.addColorStop(0, 'rgba(255,255,235,1)'); q.addColorStop(.24, 'rgba(255,240,120,.95)'); q.addColorStop(1, 'rgba(255,214,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 72, 72); }
    const qs = c.imageSmoothingQuality; c.imageSmoothingQuality = 'low'; this.tp.forEach((p, i) => { if (p[0] < this.cam - 40 || p[0] > this.cam + W + 40) return; const o = Math.max(0, Math.sin(T * 5 - i * .55)), s = 26 + o * 30; c.globalAlpha = (.42 + o * .58) * k; c.drawImage(this.pt_, p[0] - s / 2, p[1] - s / 2 - o * 5, s, s); }); c.globalAlpha = 1; c.imageSmoothingQuality = qs;
  },
  // o lugar está fora da tela: um botão na beirada mostra para que lado fica
  beira() { const q = this.pinosNaTela()[0]; if (!q || this.saindo || this.meu) return null; const x = q.x - this.cam; if (x > 70 && x < W - 70) return null; const e = x <= 70; return { x: e ? 84 : W - 84, y: 226, e, q, px: q.x }; },
  pintaBeira(c) { const b = this.beira(); if (!b) return; const s = Math.sin(T * 6) * 9 * (b.e ? -1 : 1); c.save(); c.translate(this.cam, 0); luz(c, b.x, b.y, 150, '255,238,130', .95); setinha(c, b.x + (b.e ? -50 : 50) + s, b.y, 74, b.e ? 'e' : 'd'); this.carinha(c, b.q, b.x + (b.e ? 14 : -14), b.y, 46); c.restore(); },
  carinha(c, q, x, y, r) { bala(c, x, y, r, '#ffe45c', true); if (q.quem && !IMG[q.quem]) { chamaGente([q.quem]); pinta(c, 'estrelinha', x, y, { larg: r * 1.4, ay: .5 }); } else if (q.quem) rostoDe(c, q.quem, x, y, r - 7); else { const n = this.pinoIc(), f = Math.min(r * 1.44 / SPR[n][2], r * 1.3 / alt(n)); pinta(c, n, x, y, { esc: f, ay: .5 }); } },
  pintaPino(c, q) {
    const z = 1 + Math.sin(T * 5) * .05, r = 64 * z, y = Math.max(104, q.y - 26) + Math.sin(T * 3 + q.x) * 9; raios(c, q.x, y, 210, '255,236,120', T * .45); luz(c, q.x, y, 170 + Math.sin(T * 5) * 14, '255,238,130', .95); c.fillStyle = '#ffe45c'; c.strokeStyle = COR; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(q.x - 22, y + r * .82); c.lineTo(q.x, y + r + 30); c.lineTo(q.x + 22, y + r * .82); c.closePath(); c.fill(); c.stroke();
    this.carinha(c, q, q.x, y, r); pinta(c, 'estrelinha', q.x + r * .8, y - r * .72, { larg: 50 + Math.sin(T * 6) * 5, ay: .5, rot: Math.sin(T * 3) * .2 || .001 });
  },
  bolha(c, x, y, r) { c.fillStyle = '#fff'; c.strokeStyle = COR; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 9, y + r * .75); c.lineTo(x, y + r + 12); c.lineTo(x + 9, y + r * .75); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#ffd6ec'; c.fill(); c.save(); c.clip(); const f = Boneca.rosto(lookAtual(), 190, 250, 520, 520, 90); c.drawImage(f, x - r, y - r, r * 2, r * 2); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); },
  placa(c, n) { const L = LUG[n.k], t = L.n.toLocaleUpperCase('pt-BR'), q = EASE.volta(clamp((T - n.t) * 5, 0, 1)); c.font = `400 42px ${FONTE}`; const w = c.measureText(t).width + 64, x = clamp(L.px, this.cam + w / 2 + 12, this.cam + W - w / 2 - 12), y = clamp(L.alto - 34, 60, 560); c.save(); c.translate(x, y); c.scale(q, q); caixa(c, -w / 2, -37, w, 74, 30, '#ff6fb5', 6, false); letra(c, t, 0, 2, 44, '#fff', COR, .18); c.restore(); },
  noite(c, escuro) {
    const q = 8, w = Math.ceil(W / q), h = 90; if (!this.tela || this.tela.width !== w) { this.tela = document.createElement('canvas'); this.tela.width = w; this.tela.height = h; } const g = this.tela.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = escuro ? 'rgba(26,16,88,.8)' : 'rgba(30,20,96,.6)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    const furo = (x, y, r, a = 1) => { x -= this.cam; if (x < -r || x > W + r) return; const k = g.createRadialGradient(x / q, y / q, 0, x / q, y / q, r / q); k.addColorStop(0, `rgba(0,0,0,${a})`); k.addColorStop(.62, `rgba(0,0,0,${a * .9})`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); };
    if (this.onda !== null) furo(LUG.estacao.px, 330, 40 + this.onda, 1); else if (escuro) { const p = this.pino(); if (p) furo(LUG[p].px, LUG[p].alto + 60, 190 + Math.sin(T * 3) * 10, .8); } if (this.meu) furo(this.meu.x + this.meu.f * 60, this.meu.y - 20, 210, .7); if (!escuro) for (const p of PECAS_M) if (p.lug && p.w > 120) furo(p.x, p.y - p.h * .36, p.w * .5, .45); c.imageSmoothingEnabled = true; c.drawImage(this.tela, this.cam, 0, W, 720);
    if (!escuro) for (const p of PECAS_M) { if (p.x < this.cam - 100 || p.x > this.cam + W + 100) continue; if (p.n === 'poste') luz(c, p.x, p.y - p.h * .86, 62, '255,232,140', .85); else if (p.lug && p.w > 120 && !/roda|carr|casa_v|acampa|cacho/.test(p.n)) { luz(c, p.x - p.w * .2, p.y - p.h * .34, 40, '255,226,120', .6); luz(c, p.x + p.w * .2, p.y - p.h * .34, 40, '255,226,120', .6); } }
    for (let i = 0; i < 16; i++) { const x = this.cam + (i * 173 + T * (6 + i % 4) * 4) % W, y = 120 + (i * 97) % 520 + Math.sin(T * 1.3 + i) * 22; luz(c, x, y, 20, '255,240,140', .5 + .4 * Math.sin(T * 3 + i * 2)); }
  },
  // vista da cidade numa figurinha (carta, passeio na roda-gigante)
  vista(larg, alto, x0) { const k = 'v' + [larg, alto, x0, ES.casa].join(); if (this.vk === k) return this.vt; const z = ZOOM, e = E; const t = document.createElement('canvas'); t.width = larg; t.height = alto; const g = t.getContext('2d'), s = alto / 720; g.imageSmoothingQuality = 'high'; g.scale(s, s); g.translate(-x0, 0); ZOOM = s / E; this.cenario(g, x0, x0 + larg / s); ZOOM = z; this.vk = k; return this.vt = t; }
};
// rostinho redondo de quem está chamando
function rostoDe(c, quem, x, y, r) { const G = GENTE[quem]; if (!G || !SPR[quem]) return; const a = r * 2 / .42 * (quem === 'fuba' || quem === 'prefeito' ? .92 : 1), w = a * SPR[quem][0] / SPR[quem][1]; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#d9f0ff'; c.fill(); c.clip(); pinta(c, quem, x + (.5 - G.rosto[0]) * w, y + a * (1 - G.rosto[1]) - r * .05, { larg: w }); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = COR; c.lineWidth = 4; c.stroke(); }
Mapa.botoes = [
  b_({ x: 74, y: 74, ic: 'i_casa', cor: '#ffd98a', vis: () => !!ES.casa && !Mapa.saindo, acao: () => { ES.aqui = 'casa'; vai('casa', { de: 'mapa' }); } }),
  b_({ x: -74, y: 74, ic: 'i_cabide', cor: '#d9b8ff', vis: () => !!ES.casa && !Mapa.saindo, acao: () => abreSobre('roupa') }),
  b_({ x: -196, y: 74, ic: 'i_album', cor: '#ffe58a', vis: () => ES.historia === 'livre' && !Mapa.saindo, acao: () => abreSobre('album') }),
  ...[-1, 1].map(s => b_({ x: s < 0 ? 62 : -62, y: 366, r: 46, ic: 'i_seta', cor: '#ff86b8', flip: s, vis: () => !Mapa.saindo && (s < 0 ? Mapa.cam > 24 : Mapa.cam < Mapa.larg - W - 24), acao: () => { Mapa.camV = 0; Mapa.camAlvo = Mapa.lim((Mapa.camAlvo === null ? Mapa.cam : Mapa.camAlvo) + s * W * .72); } }))
];
