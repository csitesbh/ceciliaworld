'use strict';
/* As missões do mapa: quem chama, onde, o álbum de figurinhas e as missões especiais (o banho e o dono do cachorrinho). */
const LUG_DE = { shopping2: 'shopping' }; // andar de cima do shopping é o mesmo lugar no mapa
const CENA_DE = { terreno: ['casa'], policia: ['policia', 'bombeiros'] };
const TODAS = () => Object.values(LIC), cenaDe = id => LIC[id].cena || 'licao';
const Missoes = {
  feita: id => !!(ES.feitas && ES.feitas[id]), quantas: () => Object.keys(ES.feitas || {}).filter(k => LIC[k]).length,
  // especiais: aparecem na hora certa da história
  especiais() { const l = []; if (ES.historia !== 'livre') return l; if (ES.fase >= 3 && !ES.caoLimpo) l.push({ id: 'banho', lugar: 'vet', quem: 'vet', esp: 1 }); if (ES.caoLimpo && !ES.dono && this.quantas() >= 12) l.push({ id: 'dono', lugar: 'policia', quem: 'policial', esp: 1 }); const n = quantosPratos(); if (n >= PRATOS_FESTA && !ES.festas || n >= 10 && (ES.festaCom || 0) < 10) l.unshift({ id: 'festao', lugar: 'prefeitura', quem: 'prefeito', esp: 1 }); return l; },
  especialFeita(id) { if (id === 'banho') ES.caoLimpo = 1; if (id === 'dono') ES.dono = 1; if (ES.vez === id) { ES.vez = null; ES.vezN = 0; } Guarda.anota(id === 'banho' ? 'deu banho e remédio no cachorro' : 'conheceu o antigo dono do cachorro'); Guarda.grava(); },
  // a missão da vez: UMA só, para ela saber direitinho aonde ir. Depois de uma receita vem uma lição de outra matéria, em outro lugar
  escolhe() {
    const F = ES.feitas || {}, u = ES.ultimas || [], q0 = LIC[u[0]], lug = q => LUG_DE[q.lugar] || q.lugar, um = u.slice(0, 3).map(id => LIC[id] && LIC[id].m), coz = q0 && q0.m === 'coz';
    const nota = q => (F[q.id] ? 60 + F[q.id].n * 4 + (F[q.id].t - 1.7e12) / 1e12 * 9 : 0) + (um.includes(q.m) && q.m !== 'coz' ? 20 : 0) + (q0 && lug(q0) === lug(q) ? 12 : 0) + (u.includes(q.id) ? 40 : 0) + (q.m === 'coz' ? (coz ? 40 : -15) + (q.ord || 0) * .8 : rnd(8));
    const l = TODAS().filter(q => q.id !== 'fios').map(q => [nota(q), q.id]).sort((a, b) => a[0] - b[0]); return l.length ? l[0][1] : null;
  },
  vez() {
    if (ES.historia !== 'livre' || ES.noite) return null; const esp = this.especiais(), id = ES.vez, e = esp.find(q => q.id === id) || (esp.length && !(LIC[id] && ES.vezN === 0) && esp[0]); if (e) { ES.vez = e.id; return e; }
    if (!LIC[id] || ES.vezN > 1) { ES.vez = this.escolhe(); ES.vezN = 0; } const q = LIC[ES.vez]; return q ? { id: q.id, lugar: LUG_DE[q.lugar] || q.lugar, quem: q.quem } : null;
  },
  pinos() { const m = this.vez(); return m ? [m] : []; },
  lugaresDe: m => CENA_DE[m.nome] || [m.nome],
  de(m, quem) { const L = this.lugaresDe(m), F = ES.feitas || {}, p = [ES.vez]; return TODAS().filter(q => q.quem === quem && L.includes(q.lugar)).sort((a, b) => (p.includes(b.id) - p.includes(a.id)) || (F[a.id] ? 1 : 0) - (F[b.id] ? 1 : 0) || (F[a.id] ? F[a.id].t : 0) - (F[b.id] ? F[b.id].t : 0)); },
  espDe(m, quem) { return this.especiais().find(e => e.quem === quem && this.lugaresDe(m).includes(e.lugar)); },
  quemTem(m, id) { const q = LIC[id] || this.especiais().find(e => e.id === id); return q && m.ents.find(e => e.trab && e.t === q.quem); },
  toque(m, e) { // ela tocou em quem trabalha ali
    if (m.emFase) { e.bal = .5; Som.toca('riso'); return; } Guia.limpa(); e.bal = .5; e.feliz = T + 2; const esp = this.espDe(m, e.t); if (esp) return this.comecaEsp(esp.id, m, e); const l = this.de(m, e.t), q = l.find(q => q.id === m.missao) || l[0]; if (!q) { Som.toca('nota1'); FX.coracao(m.base(e).x, m.base(e).y - m.alt(e), 3); fala(null, `mor_${e.t}_1`, e).catch(() => { }); return; }
    m.missao = null; ES.ultLic = q.id; Som.toca('certo'); FX.brilho(m.base(e).x, m.base(e).y - m.alt(e) * .8, 12); abreSobre(cenaDe(q.id), { id: q.id, quem: e.t });
  },
  aoTerminar(id) { if (id === ES.vez) { ES.vez = null; ES.vezN = 0; } else ES.vezN = (ES.vezN || 0) + 1; ES.ultimas = [id, ...(ES.ultimas || []).filter(q => q !== id)].slice(0, 6); },
  // balãozinho em cima de quem tem missão
  sinais(c, m) {
    const v = Chamado.aqui(m); for (const e of m.ents) {
      if (!e.trab) continue; const esp = this.espDe(m, e.t), l = esp ? [1] : this.de(m, e.t); if (!l.length) continue; const da = v && v === e, b = m.base(e), x = b.x + 6, r = da ? 46 : 21, y = b.y - m.alt(e) - (da ? 66 : 38) + Math.sin(T * 3 + e.id) * (da ? 9 : 4);
      if (da) { raios(c, x, y, 150, '255,236,120', T * .5); luz(c, x, y, 130 + Math.sin(T * 5) * 12, '255,238,130', .95); } c.fillStyle = da ? '#ffe45c' : '#fff'; c.strokeStyle = COR; c.lineWidth = da ? 5.5 : 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .3, y + r * .7); c.lineTo(x, y + r + r * .45); c.lineTo(x + r * .3, y + r * .7); c.fill(); c.stroke(); bala(c, x, y, r, da ? '#ffe45c' : '#fff', false); figuraEm(c, esp ? esp.id === 'festao' ? 'balao_r' : 'coracao' : l[0].ic, x, y, r * 1.35);
    }
  },
  comecaEsp(id, m, e) { if (id === 'festao') { roteiro(async f => { await fala(f, 'festa_vai', e); vai('festao', {}); }); return; } if (id === 'banho') { m.parte('cuidacao', { soBanho: 1 }); return; } vai('dono', {}); }
};
for (const k of Object.keys(MOR)) if (!VOZ_DE[k]) VOZ_DE[k] = k;

/* ================= O ÁLBUM: todas as lições, por matéria ================= */
const AVENT = [['i_lapis', 'Escrever o nome', () => vai('nome')], ['osso', 'Cuidar do cachorro', () => vai('cuidacao', { denovo: 1 })], ['pao', 'Padaria da Dona Fubá', () => vai('padaria', { fase: 4 })], ['ovelha', 'Contar carneirinhos', () => vai('carneiros', { n: Math.min(12, 8 + (ES.rodada % 5)) })], ['lanterna', 'A festa das lanternas', () => vai('festa')]];
const Album = CENAS.album = {
  legendaTopo: 0, botoes: [], entra() { this.foto = baixo && baixo.foto; this.aba = this.aba || 0; this.pg = 0; Som.musica('casa'); this.anima = T; },
  pronta() { roteiro(async f => { await fala(f, 'album_abre'); }); },
  L() { return Math.min(1440, W - 36); }, x0() { return (W - this.L()) / 2; }, largo() { return this.L() >= 1400; }, yt() { return this.largo() ? 112 : 184; },
  abas() { const k = [...Object.keys(MATERIA), 'av'], g = this.largo(), a = g ? this.x0() + 470 : this.x0() + 70, b = g ? this.x0() + this.L() - 400 : this.x0() + this.L() - 70, n = k.length - 1, d = Math.min(120, (b - a) / n); return k.map((m, i) => ({ m, i, x: (a + b) / 2 + (i - n / 2) * d, y: g ? 62 : 138, r: Math.min(40, d * .44) })); },
  lista() { const k = this.abas()[this.aba].m; return k === 'av' ? AVENT.map(([ic, n, f]) => ({ ic, n, f, on: 1 })) : TODAS().filter(q => q.m === k).map(q => ({ ic: q.ic, n: q.nome, id: q.id, on: Missoes.feita(q.id), e: (ES.feitas && ES.feitas[q.id] || {}).e || 0 })); },
  col() { return this.L() >= 1250 ? 5 : this.L() >= 1000 ? 4 : 3; }, pags() { return Math.max(1, Math.ceil(this.lista().length / (this.col() * 2))); },
  cartoes() {
    const l = this.lista(), pp = Math.ceil(l.length / this.pags()), col = Math.min(this.col(), pp <= 5 && this.col() >= pp ? pp : Math.ceil(pp / 2)), q = l.slice(this.pg * pp, this.pg * pp + pp), lin = Math.ceil(q.length / col), w = Math.min(250, (this.L() - 210 - (col - 1) * 16) / col), h = Math.min(262, (676 - this.yt() - 40 - 16) / 2), cy = (this.yt() + 690) / 2;
    return q.map((k, i) => { const r = Math.floor(i / col), n = r < lin - 1 ? col : q.length - r * col; return { ...k, w, h, x: W / 2 + (i % col - (n - 1) / 2) * (w + 16), y: cy + (r - (lin - 1) / 2) * (h + 16) }; });
  },
  vira(d) { this.pg = clamp(this.pg + d, 0, this.pags() - 1); this.anima = T; Som.toca('papel'); },
  baixa() { }, arrasta() { },
  solta(p) {
    if (p.and > 30) { if (Math.abs(p.x - p.x0) > 90 && Math.abs(p.x - p.x0) > Math.abs(p.y - p.y0)) this.vira(p.x < p.x0 ? 1 : -1); return; }
    for (const a of this.abas()) if (dist(p.x, p.y, a.x, a.y) < a.r + 10) { this.aba = a.i; this.pg = 0; this.anima = T; Som.toca('papel'); fala(null, a.m === 'av' ? 'Aventuras' : MATERIA[a.m][0]).catch(() => { }); return; }
    for (const k of this.cartoes()) if (Math.abs(p.x - k.x) < k.w / 2 + 5 && Math.abs(p.y - k.y) < k.h / 2 + 5) { Som.toca('certo'); if (k.f) { if (sobre) fechaSobre(); return k.f(); } abreSobre(cenaDe(k.id), { id: k.id }); return; }
  }, anda() { },
  // nome em duas linhas quando nao cabe em uma
  linhas(c, t, w, tam) { c.font = `400 ${tam}px ${FONTE}`; if (c.measureText(t).width <= w) return [t]; const p = t.split(' '); let m = [t], md = 1e9; for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), d = Math.max(c.measureText(a).width, c.measureText(b).width); if (d < md) { md = d; m = [a, b]; } } return m; },
  pinta(c) {
    if (this.foto) { c.imageSmoothingEnabled = true; c.drawImage(this.foto, 0, 0, W, H); } c.fillStyle = 'rgba(60,24,96,.45)'; c.fillRect(0, 0, W, H); const x = this.x0(), L = this.L(), A = this.abas(), a = A[this.aba], cor = a.m === 'av' ? '#ff9ec9' : MATERIA[a.m][1], yt = this.yt();
    rr(c, x - 6, 8, L + 12, H - 16, 52); c.fillStyle = '#fff'; c.fill(); painel(c, x, 14, L, H - 28, 46, cor, 7); c.save(); rr(c, x + 4, 18, L - 8, 92, 42); c.clip(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, 14, L, 44); c.restore(); painel(c, x + 22, yt, L - 44, 690 - yt, 34, '#fffaf2', 5);
    const nm = a.m === 'av' ? 'Aventuras' : MATERIA[a.m][0]; let t = 44; c.font = `400 ${t}px ${FONTE}`; const lt = c.measureText(nm).width; if (lt > 300) t *= 300 / lt; letra(c, nm, x + 108, 64, t, '#fff', COR, .2, 'left');
    const s = `${Missoes.quantas()} de ${TODAS().length}`; caixa(c, x + L - 196, 36, 168, 52, 24, '#fff4c9', 5, false); pinta(c, 'estrelinha', x + L - 168, 62, { larg: 38, ay: .5 }); letra(c, s, x + L - 98, 63, 29, '#ff9d2e', COR, .16);
    for (const q of A) { const on = q.i === this.aba; if (on) luz(c, q.x, q.y, 78, '255,255,220', .9); bala(c, q.x, q.y, on ? q.r + 5 : q.r, q.m === 'av' ? '#ffd6ec' : on ? '#fff' : '#fff6e0', on); figuraEm(c, q.m === 'av' ? 'coracao' : MATERIA[q.m][2], q.x, q.y, q.r * 1.2); }
    const z = .9 + .1 * EASE.volta(clamp((T - this.anima) * 5, 0, 1));
    for (const k of this.cartoes()) {
      const g = k.h; c.save(); c.translate(k.x, k.y); c.scale(z, z); caixa(c, -k.w / 2, -g / 2, k.w, g, 30, k.on ? '#fff' : '#f3ecfc', 5, false); c.save(); rr(c, -k.w / 2 + 14, -g / 2 + 14, k.w - 28, g * .50, 20); c.fillStyle = k.on ? cor : '#dccff0'; c.globalAlpha = k.on ? .30 : .45; c.fill(); c.restore(); c.save(); if (!k.on) c.globalAlpha = .62; figuraEm(c, k.ic, 0, -g / 2 + 14 + g * .25, g * .40); c.restore();
      if (k.id) for (let i = 0; i < 3; i++) { c.globalAlpha = i < k.e ? 1 : .22; pinta(c, 'estrelinha', (i - 1) * 42, g * .12, { larg: 38, ay: .5 }); c.globalAlpha = 1; }
      const ls = this.linhas(c, k.n, k.w - 26, 25), tm = Math.min(25, 25 * (k.w - 22) / Math.max(...ls.map(l => { c.font = `400 25px ${FONTE}`; return c.measureText(l).width; }))); const y0 = k.id ? g * .335 : g * .22; ls.forEach((l, i) => letra(c, l, 0, y0 + (i - (ls.length - 1) / 2) * 29, tm, k.on ? '#6a3aa6' : '#8a72ad', null)); c.restore();
    }
    pintaParts(c, true);
  }
};
Album.botoes = [b_({ x: () => Album.x0() + 58, y: 62, r: 36, ic: 'i_fechar', cor: '#ff9db0', acao: () => fechaSobre() }),
  b_({ x: () => Album.x0() + 62, y: () => (Album.yt() + 690) / 2, r: 38, cor: '#ff7ec0', vis: () => Album.pg > 0, acao: () => Album.vira(-1), desenho: (c, x, y, r) => setinha(c, x, y, r * 1.24, 'e') }),
  b_({ x: () => Album.x0() + Album.L() - 62, y: () => (Album.yt() + 690) / 2, r: 38, cor: '#ff7ec0', vis: () => Album.pg < Album.pags() - 1, pulsa: () => true, acao: () => Album.vira(1), desenho: (c, x, y, r) => setinha(c, x, y, r * 1.24, 'd') })];

/* ================= O DONO DO CACHORRINHO ================= */
const nomeCao = () => ES.nomeCao || 'Biscoito';
const Dono = CENAS.dono = {
  legendaTopo: 1, precisa: () => ['f_policia_0', 'f_parque_0', 'f_parque_1', ...partesDe('policial'), ...partesDe('vovo')], botoes: [],
  entra() { this.et = 0; this.k = 0; this.pol = { ...figura('dia'), t: 'policial' }; this.e = figura('cec'); this.vv = { ...figura('dia'), t: 'vovo' }; this.cao = { ...figura('dia'), t: 'cao', prox: T + 2 }; this.op = null; this.pat = null; this.cx_ = -200; this.vx = W + 200; Som.musica('casa'); },
  pronta() {
    roteiro(async f => {
      await fala(f, 'dono_1', this.pol); await fala(f, 'dono_2', this.pol); // qual é o cachorro da foto?
      this.op = embaralha([{ d: c => fotoCao(c, 0), bom: 1 }, { d: c => fotoCao(c, 1) }, { d: c => fotoCao(c, 2) }]); await fala(f, 'dono_3', this.pol); dica(() => { const i = this.op ? this.op.findIndex(o => o.bom) : -1; return i < 0 ? null : { x: this.xo(i), y: 380 }; }, null, 6); await espera(f, () => this.ok); Guia.limpa(); this.ok = 0; this.op = null; await fala(f, 'dono_4', this.pol);
      // seguir as pegadas numeradas até o parque
      this.et = 1; Som.musica('vila'); const N = [1, 2, 3, 4, 5, 8, 9, 10].slice(0, 5); this.pat = N.map((n, i) => ({ n: i + 1, x: W * (.12 + .16 * i) + rnd(-10, 10), y: 610 - (i % 2) * 74, on: 0 })); await fala(f, 'dono_5'); dica(() => { const p = this.pat && this.pat.find(p => !p.on); return p && { x: p.x, y: p.y }; }, null, 4); await espera(f, () => this.pat.every(p => p.on)); Guia.limpa(); await pausa(f, 500);
      // o encontro
      this.et = 2; this.vv.alvo = {}; const a = W + 140, b = W * .72; await move(1700, k => { this.vx = lerp(a, b, k); this.vv.passo = k * 13; this.vv.flip = -1; }, EASE.li); this.vv.alvo = null; await fala(f, 'dono_6', this.vv); this.cao.alvo = {}; const c0 = W * .3, c1 = W * .58; Som.toca('latido'); await move(900, k => { this.cx_ = lerp(c0, c1, k); this.cao.passo = k * 14; this.cao.flip = 1; }, EASE.li); this.cao.alvo = null; this.cao.feliz = this.vv.feliz = T + 5; FX.coracao(W * .64, 380, 8); Som.toca('ganido'); await fala(f, 'dono_7', this.vv); await pausa(f, 300); await fala(f, 'dono_8', this.vv); await fala(f, 'dono_9', this.vv); this.cao.alvo = {}; this.cao.flip = -1; await move(1100, k => { this.cx_ = lerp(c1, W * .40, k); this.cao.passo = k * 14; }, EASE.li); this.cao.alvo = null; this.cao.feliz = this.e.feliz = T + 6; Som.toca('latido'); FX.coracao(W * .36, 380, 12); await fala(f, 'dono_10', this.vv); Som.toca('vitoria'); FX.confete(90); Missoes.especialFeita('dono'); Moedas.ganha(20, W / 2, 330); await fala(f, 'dono_11'); await pausa(f, 2200); ES.aqui = 'parque'; vai('mapa', {});
    }); this.ok = 0;
  },
  xo(i) { return W / 2 + 60 + (i - 1) * Math.min(270, W * .24); }, baixa() { },
  solta(p) { if (this.op) this.op.forEach((o, i) => { if (Math.abs(p.x - this.xo(i)) < 112 && Math.abs(p.y - 370) < 140) { if (o.bom) { this.ok = 1; Som.toca('certo'); FX.brilho(this.xo(i), 370, 18); } else { o.tr = T + .5; Som.toca('opa'); fala(null, 'quase_1').catch(() => { }); } } }); if (this.pat) { const q = this.pat.find(q => !q.on); for (const k of this.pat) if (!k.on && dist(p.x, p.y, k.x, k.y) < 62) { if (k === q) { k.on = 1; Som.toca('certo'); FX.brilho(k.x, k.y, 10); conta(null, k.n).catch(() => { }); } else { k.tr = T + .4; Som.toca('opa'); } return; } } }, anda() { },
  pinta(c) {
    const F = this.et ? ['f_parque_0', 'f_parque_1'] : ['f_policia_0'], k = Math.max(1, W / (this.et ? 2200 : 1280)), a = this.et ? clamp(1100 - W / k / 2, 0, 2560 - W / k) : Math.max(0, 640 - W / k / 2); c.save(); c.scale(k, k); c.translate(-a, 0); F.forEach((n, i) => { if (IMG[n]) c.drawImage(IMG[n], i * 1280, 0, 1281, 720); }); c.restore();
    if (!this.et) { boneco(c, this.pol, Math.max(130, W * .11), 706, 1.12); if (!this.op) boneco(c, this.e, W * .74, 706, 1.05); if (this.op) { c.fillStyle = 'rgba(40,20,80,.35)'; c.fillRect(0, 0, W, H); boneco(c, this.pol, Math.max(130, W * .11), 706, 1.12); this.op.forEach((o, i) => { const d = o.tr > T ? Math.sin(T * 46) * 7 : 0; c.save(); c.translate(this.xo(i) + d, 370); caixa(c, -108, -132, 216, 264, 30, '#fff', 7, false); rr(c, -92, -116, 184, 196, 18); c.save(); c.clip(); c.fillStyle = ['#c9ecff', '#ffe3f0', '#e3f8d2'][i]; c.fillRect(-92, -116, 184, 196); o.d(c); c.restore(); rr(c, -92, -116, 184, 196, 18); c.strokeStyle = COR; c.lineWidth = 4; c.stroke(); c.restore(); }); } }
    else { for (const q of this.pat || []) { const d = q.tr > T ? Math.sin(T * 46) * 6 : 0; if (this.et === 1 || q.on) { if (!q.on) luz(c, q.x, q.y, 70, '255,240,140', .8); bala(c, q.x + d, q.y, 40, q.on ? '#c9f59a' : '#ffe9c9', !q.on); pinta(c, 'i_pata', q.x + d, q.y - 4, { larg: 50, ay: .5, alfa: .5 }); letra(c, String(q.n), q.x + d, q.y + 2, 44, '#ff5b8f', COR, .16); } } const n = this.pat ? this.pat.filter(p => p.on).length : 0, ex = this.et === 1 ? W * (n ? .12 + .16 * (n - 1) : .02) + (n ? 26 : 20) : W * .28; this.ex = lerp(this.ex || ex, ex, .06); boneco(c, this.e, this.ex, 704, 1); if (this.et === 1) boneco(c, this.cao, this.ex - 118, 706, 1.05); else { if (this.cx_ < -100) this.cx_ = W * .4; boneco(c, this.cao, this.cx_, 706, 1.15); boneco(c, this.vv, this.vx, 704, 1.08); } }
    pintaParts(c, true);
  }
};
function fotoCao(c, i) { if (i === 0) return pinta(c, 'cao', 0, 78, { larg: 150 }); if (i === 1) return pinta(c, 'gato', 0, 78, { larg: 160 }); pinta(c, 'coelho2', 0, 78, { larg: 130 }); }
