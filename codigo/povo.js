'use strict';
/* Os moradores: passeiam pela rua, pela padaria e pelo mapa, conversam e dão presentinhos. E as coisinhas que ficam espalhadas por aí. */
const CRIANCA = { bone: 1, trancas: 1, ruiva: 1, caio: 1 };
let filaPovo = []; const PASSEIA = ['bone', 'trancas', 'ruiva', 'caio', 'mae', 'pai', 'vovo', 'vovoh', 'carteiro', 'florista', 'pipoca', 'medica'];
function proximoMorador(fora, so) { if (!filaPovo.length) filaPovo = embaralha(PASSEIA); let i = filaPovo.findIndex(t => !fora.includes(t) && temGente(t) && (!so || so(t))); if (i < 0) { filaPovo = embaralha(PASSEIA); i = filaPovo.findIndex(t => !fora.includes(t) && temGente(t) && (!so || so(t))); if (i < 0) return null; } return filaPovo.splice(i, 1)[0]; }

/* ---------- na rua e na padaria ---------- */
Object.assign(Mundo.prototype, {
  moradores() { return this.ents.filter(e => DEF[e.t].mora && !e.trab); },
  // um lugar com espaço, longe dos outros
  naFrente(x) { return (this.vago || []).some(([a, b]) => x > a && x < b); }, // pedaço que fica sempre livre (pé da escada, vitrine)
  cabe(x, y, eu, d, so) { const l = this.ela; return !(this.naFrente(x) || l && y > l.y - 84 && Math.abs(x - l.x) < 150 || this.ents.some(o => o !== eu && o !== so && DEF[o.t].gente && o.t !== 'fuba' && Math.abs((o.alvo ? o.alvo.x : o.x) - x) < d && (d > 150 || Math.abs((o.alvo ? o.alvo.y : o.y) - y) < 110))); },
  vagaPovo(t, eu) { let q, k = 0; do q = this.povo.ponto(this, t); while (k++ < 40 && !this.cabe(q[0], q[1], eu, k < 26 ? 190 : 130)); return q; },
  borda(l) { return l < 0 ? Math.min(-100, this.cam - 110) : Math.max(this.larg + 100, this.cam + W + 110); },
  chegaMorador(t, dentro) {
    const P = this.povo, l = rnd() < .5 ? -1 : 1, q = this.vagaPovo(t), e = this.cria(t, dentro ? q[0] : this.borda(l), dentro ? q[1] : rnd(P.y[0], P.y[1]), { temp: 1, vel: CRIANCA[t] ? rnd(150, 185) : t.startsWith('vovo') ? rnd(88, 105) : rnd(112, 140), passeios: 0 }); e.flip = l < 0 ? 1 : -1; e.ia = T + (dentro ? rnd(1, 5) : 0); if (!dentro) this.andaMorador(e, q[0], q[1]); return e;
  },
  andaMorador(e, x, y, ok) { const l = this.ela; if (!ok && l && !l.pai && !l.pego && ((x - l.x) * (e.x - l.x) < 0 || Math.abs(x - l.x) < 110)) { // passa por trás dela, para não tampar
      y = clamp(Math.min(y, l.y - 18), this.chao[0], this.chao[1]); if (e.y > y + 6 && Math.abs(e.x - l.x) > 150 && l.y - 18 >= this.chao[0]) { const s = e.x < l.x ? -1 : 1, X = x, Y = y; return this.andaMorador(e, l.x + s * 140, Y, () => this.andaMorador(e, X, Y)); }
    } e.alvo = { x, y }; e.chegou = ok || (() => { e.ia = T + rnd(1.6, 5); }); if (Math.abs(x - e.x) > 8) e.flip = x < e.x ? -1 : 1; },
  cuidaPovo(dt) {
    const P = this.povo; if (!P || !P.max) return; const l = this.moradores(), max = P.max(this); if (T > (this.povoEm || 0)) { this.povoEm = T + rnd(3.5, 7); if (l.length < max) { const t = proximoMorador(this.ents.map(e => e.t), P.so && (t => P.so(this, t))); if (t) this.chegaMorador(t); } }
    for (const e of l) {
      if (e.pego || e.alvo || T < e.ia) continue;
      if (e.pai) { if (e.enc === 'vaga' && !e.senta) e.senta = rnd(16, 26); else if (e.enc === 'vaga' && !e.dorme && T > (e.quando || 0) + e.senta) { this.levanta(e); e.senta = 0; e.ia = T + .8; } continue; }
      const itens = this.filhos(e).length; if (e.passeios >= 3 && !itens && rnd() < .55) { const s = e.x < this.larg / 2 ? -1 : 1; this.andaMorador(e, this.borda(s), e.y, () => this.tira(e)); continue; }
      e.passeios++; const r = rnd();
      if (P.senta && r < .42 && !CRIANCA[e.t]) { const b = this.ents.find(f => DEF[f.t].vagas && f.t.startsWith('banco') && !f.pego && !f.pai && !this.ents.some(q => q.pai === f)); if (b) { this.andaMorador(e, b.x, clamp(b.y + 10, ...this.chao), () => { if (this.ents.includes(b) && !b.pego && !this.ents.some(q => q.pai === b)) { e.pai = b; e.enc = 'vaga'; e.vaga = 0; e.quando = T; e.senta = rnd(9, 16); b.bal = .3; const c = this.cria(sorte(['bolinho', 'pao']), 0, 0, { temp: 1 }); c.pai = e; c.enc = 'boca'; c.mord = 0; this.come(e, c); } else e.ia = T + 1; }); continue; } }
      const amigo = r > .74 && l.find(o => o !== e && !o.pai && !o.alvo && !o.pego && this.cabe(clamp(o.x + (e.x < o.x ? -142 : 142), 70, this.larg - 70), o.y + 4, e, 130, o)); if (amigo) { const s = e.x < amigo.x ? -1 : 1; this.andaMorador(e, clamp(amigo.x + s * 142, 70, this.larg - 70), clamp(amigo.y + 4, ...this.chao), () => { e.flip = -s; amigo.flip = s; e.feliz = amigo.feliz = T + 2.6; e.falando = true; const q = T + 1.4; espera(null, () => T > q).then(() => { e.falando = false; amigo.falando = true; }); espera(null, () => T > q + 1.4).then(() => { amigo.falando = false; }); e.ia = T + rnd(3.4, 5); amigo.ia = Math.max(amigo.ia, T + 3.6); }); continue; }
      const q = this.vagaPovo(e.t, e); this.andaMorador(e, q[0], q[1]);
    }
  },
  // ela tocou num morador: ele para, olha para ela, fala com a voz dele e às vezes dá um presentinho
  oiMorador(e) {
    const b = this.base(e), h = this.alt(e), l = this.ela; e.bal = .5; e.feliz = T + 2.4; e.falando = false; if (!e.pai) { e.alvo = null; e.chegou = null; e.ia = T + 4.5; if (l && Math.abs(l.x - e.x) > 30) e.flip = l.x < e.x ? -1 : 1; } if (CRIANCA[e.t] && !e.pai) this.pula(e, 44); Som.toca(CRIANCA[e.t] ? 'riso' : 'nota1'); FX.coracao(b.x, b.y - h, 2);
    if (this.emFase) return; const da = (t, max) => { if (this.ents.filter(q => q.t === t && !q.pai).length >= max) return; const n = this.cria(t, clamp(b.x + 70 * (e.flip || 1), 60, this.larg - 60), clamp(b.y + 16, ...this.chao)); n.z = 90; n.vz = 420; FX.brilho(n.x, n.y - 80, 8); };
    if (e.t === 'florista') da('flor', 5); else if (e.t === 'vovoh') da('bolinho', 3); else if (e.t === 'vovo') da('maca', 3); else if (e.t === 'pai') da('pao', 3); else if (e.t === 'medica') FX.bolha(b.x, b.y - h * .5, 10); else if (e.t === 'pipoca') { Som.toca('nhac'); for (let i = 0; i < 26; i++) part({ spr: null, cor: sorte(['#fffbe8', '#fff1b8', '#ffe27a']), x: b.x, y: b.y - h * .55, vx: rnd(-230, 230), vy: rnd(-460, -180), g: 760, v: rnd(.9, 1.4), tam: rnd(11, 19) }); } else if (e.t === 'carteiro') part({ spr: 'carta', x: b.x, y: b.y - h * .7, vx: 26 * (e.flip || 1), vy: -90, v: 2, tam: 96, rot: .1 }); else if (CRIANCA[e.t]) e.danca = T + 1.8;
    fala(null, `mor_${e.t}_${this.nome === 'padaria' ? 2 : 1}`, e).catch(() => { });
  },
  // coisinhas pelo chão, sempre tem alguma para achar
  espalha() {
    const P = this.solto; if (!P) return; const p = todosPostos(), n = this.ents.filter(e => !e.pai && !e.frente && ['brinq', 'comida', 'chapeu'].includes(DEF[e.t].cat)); const l = embaralha(P.tipos).filter(t => !this.um(t) && (DEF[t].inf || !p[t])); const X = n.map(e => e.x);
    for (let i = 0; i < Math.min(P.min - n.length, l.length); i++) { let x = 0, k = 0; do { x = rnd(P.x[0], P.x[1]); } while (k++ < 40 && (X.some(v => Math.abs(v - x) < 120) || (P.fora && P.fora(x)))); X.push(x); const e = this.cria(l[i], x, rnd(P.y[0], P.y[1])); if (DEF[l[i]].voa) e.z = Math.max(0, e.y - 236); }
  },
  comecaPovo() { const P = this.povo; this.povoEm = T + 2; if (!P || !P.max) return; const n = Math.max(1, P.max(this) - 1), l = []; for (let i = 0; i < n; i++) { const t = proximoMorador(l.concat(this.ents.map(e => e.t)), P.so && (t => P.so(this, t))); if (t) { l.push(t); this.chegaMorador(t, true); } } },
  // voltou do celular ou do guarda-roupa
  voltou() { const l = this.ela; if (!l || !this.ents.includes(l)) return; this.filhos(l, 'cab').forEach(c => { if (c.t !== ES.chapeu) this.tira(c); }); if (ES.chapeu && !this.filhos(l, 'cab').length) { const c = this.cria(ES.chapeu, l.x, l.y); c.pai = l; c.enc = 'cab'; } if (Boneca.chave !== this.chaveEla) { this.chaveEla = Boneca.chave; const b = this.base(l); l.feliz = T + 2; l.volta = T + .7; FX.brilho(b.x, b.y - this.alt(l) * .5, 22); Som.toca('plim'); } }
});
