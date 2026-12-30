'use strict';
/* Moedas: ela ganha nas missões e gasta nas roupas modernas, nos itens especiais e no carro. Nada aqui custa dinheiro de verdade. */
const PRECO_CARRO = 80;
// preço de cada peça (vale para todas as cores dela). O que não está aqui é de graça.
const PRECOS = {
  c: { heroi: 20, boi: 14, jeans: 14, orelha: 15, bomber: 16, puffer: 18, xadrez: 12, prata: 18, estrelas: 45, lisa: 8, noite: 16, ativa: 14, vagaj: 30 },
  b: { heroi: 15, boi: 10, preta: 8, jogger: 8, cargo: 10, clara: 8, shortj: 9, brilho: 12, plissada: 12, chave: 12, luar: 16, larga: 14 },
  s: { heroi: 15, boi: 10, plat: 10, lilas: 8, colorido: 10, botinha: 10, altinho: 9, glitter: 12, joelho: 30 },
  h: { boi: 6 }, k: { trancas: 60, rabao: 40, coroa: 40, franja: 40 }, e: { coracao: 30 }
}, PRECO_ARCO = 40; // as pontas de arco-íris do cabelo
const chaveItem = (c, id) => c + '_' + id;
const preco = (c, id) => { const p = PRECOS[c] && PRECOS[c][id]; return !p || ES.livreTudo || (ES.comprou && ES.comprou[chaveItem(c, id)]) ? 0 : p; };
const precoArco = () => ES.livreTudo || (ES.comprou && ES.comprou.arco) ? 0 : PRECO_ARCO;
// tudo o que falta pagar para usar uma roupa: [[cat, id, preço]...]
function faltaPagar(L) { const r = []; for (const c in PRECOS) if (L[c]) { const p = preco(c, L[c][0]); if (p) r.push([c, L[c][0], p]); } if (L.k && PONTAS[L.k[1]] === 'arco' && precoArco()) r.push(['arco', 0, PRECO_ARCO]); return r; }
const somaPreco = l => l.reduce((a, q) => a + q[2], 0);
const Moedas = {
  voando: [], k: 0, mostra: 0, visto: null,
  tem: () => ES.moedas | 0,
  onde() { const C = naTela(); return C === CENAS.roupa ? [330, 122] : C === CENAS.album ? [C.x0() + C.L() - 276, 62] : [C && C.nome === 'terreno' && !C.emFase ? 350 : W < 1100 ? 228 : 270, C && C.legendaTopo && !(C instanceof Mundo) ? 132 : 50]; },
  vis() { const C = naTela(); if (!C || trans && trans.k < 1 && !this.voando.length) return false; if (this.voando.length || this.mostra > T) return true; if (!ES.luz && !ES.moedas) return false; if (sobre) return C === CENAS.roupa || C === CENAS.album; return cena === Mapa ? !Mapa.saindo : cena instanceof Mundo && !cena.emFase || cena === CENAS.escada; },
  ganha(n, x = W / 2, y = 380) { ES.moedas = this.tem() + n; Guarda.grava(); this.mostra = T + 3.5; for (let i = 0; i < Math.min(n, 14); i++) this.voando.push({ x: x + rnd(-70, 70), y: y + rnd(-40, 40), t: -i * .09, x0: x + rnd(-90, 90), y0: y + rnd(-60, 60) }); this.visto = this.visto === null ? this.tem() - n : this.visto; },
  paga(n) { ES.moedas = Math.max(0, this.tem() - n); Guarda.grava(); this.visto = null; this.mostra = T + 2.5; Som.toca('caixa'); },
  falta(p) { const f = p - this.tem(); Som.toca('opa'); this.treme = T + .6; this.mostra = T + 3; const t = f === 1 ? 'Falta uma moeda!' : `Faltam ${f} moedas!`; this.aviso_ = { t, a: T + 2.6 }; fala(null, 'moeda_falta').catch(() => { }); },
  pinta(c, dt) {
    const v = this.vis(); this.k = lerp(this.k, v ? 1 : 0, 1 - Math.exp(-dt * 9)); const [x, y] = this.onde();
    if (this.k > .02) { const n = this.visto !== null ? this.visto : this.tem(), t = String(n), w = 92 + t.length * 24, d = this.treme > T ? Math.sin(T * 50) * 6 : 0; c.save(); c.globalAlpha = this.k; c.translate(x + d, y - (1 - this.k) * 60); const p = this.bate > T ? 1 + (this.bate - T) * .5 : 1; c.scale(p, p); caixa(c, -w / 2, -31, w, 62, 30, '#fff4c9', 5, false); pinta(c, 'moeda', -w / 2 + 34, 0, { larg: 52, ay: .5 }); letra(c, t, 20, 2, 42, '#ff9d2e', COR, .16); c.restore(); }
    for (let i = this.voando.length - 1; i >= 0; i--) { const q = this.voando[i]; q.t += dt * 1.35; if (q.t < 0) { pinta(c, 'moeda', q.x0, q.y0, { larg: 50, ay: .5 }); continue; } const k = EASE.io(Math.min(1, q.t)); if (q.t >= 1) { this.voando.splice(i, 1); this.bate = T + .2; Som.toca('moeda'); if (this.visto !== null && ++this.visto >= this.tem()) this.visto = null; if (!this.voando.length) this.visto = null; continue; } pinta(c, 'moeda', lerp(q.x0, x - 20, k), lerp(q.y0, y, k) - Math.sin(k * 3.14) * 90, { larg: lerp(56, 40, k), ay: .5, rot: k * 5 }); }
    const a = this.aviso_; if (a) { if (T > a.a) this.aviso_ = null; else { const k = clamp((a.a - T) * 4, 0, 1) * clamp((T - a.a + 2.6) * 6, 0, 1); c.save(); c.globalAlpha = k; c.font = `400 44px ${FONTE}`; const w = c.measureText(a.t).width + 130; caixa(c, W / 2 - w / 2, 108, w, 86, 36, '#fff', 6, false); pinta(c, 'moeda', W / 2 - w / 2 + 48, 151, { larg: 56, ay: .5 }); letra(c, a.t, W / 2 + 26, 153, 40, '#ff5b8f', COR, .16); c.restore(); } }
  }
};
// etiquetinha de preço
function etiqueta(c, x, y, p, k = 1) { const t = String(p), w = (50 + t.length * 19) * k, tem = Moedas.tem() >= p; caixa(c, x - w / 2, y - 19 * k, w, 38 * k, 16 * k, tem ? '#b9f08a' : '#fff4c9', 4 * k, false); pinta(c, 'moeda', x - w / 2 + 20 * k, y, { larg: 30 * k, ay: .5 }); letra(c, t, x + 15 * k, y + 1, 27 * k, tem ? '#2f9e3a' : '#ff9d2e', '#fff', .2); }

/* ---------- comprar no guarda-roupa: ela experimenta primeiro e só leva se tiver moedas ---------- */
Object.assign(CENAS.roupa, {
  // o que ela está experimentando e ainda não é dela
  devendo() { return this.a && this.a.inicio ? [] : faltaPagar(this.L); },
  precoCartao(it) { if (this.a && this.a.inicio && it.k !== 'pronta') return preco(it.k, it.id); if (it.k === 'pronta') return somaPreco(faltaPagar(PRONTAS[it.id])); return it.id ? preco(it.k, it.id) : 0; },
  compra() { const l = this.devendo(), p = somaPreco(l); if (!l.length) return; if (Moedas.tem() < p) return Moedas.falta(p); Moedas.paga(p); ES.comprou = ES.comprou || {}; for (const [c, id] of l) ES.comprou[c === 'arco' ? 'arco' : chaveItem(c, id)] = 1; Guarda.grava(); Som.toca('vitoria'); FX.confete(70); FX.brilho(this.meio(), 380, 30); this.e.volta = T + .7; this.e.feliz = T + 3; fala(null, 'moeda_comprou').catch(() => { }); this.guardaBoa(); },
  // a última combinação que é toda dela
  guardaBoa() { this.boa = copiaLook(this.L); },
  devolve() { if (this.devendo().length && this.boa) { Object.assign(this.L, copiaLook(this.boa)); Boneca.olha(); } }
});
{
  const R = CENAS.roupa, entra0 = R.entra, sai0 = R.sai, pinta0 = R.pinta, escolhe0 = R.escolhe, surpresa0 = R.surpresa, fecha0 = R.fecha;
  R.entra = function (a) { entra0.call(this, a); if (this.a.inicio && faltaPagar(this.L).length) { Object.assign(this.L, copiaLook(PRONTAS[13])); Boneca.olha(); } if (a.nova) for (let i = 0; faltaPagar(this.L).length && i < 40; i++) Object.assign(this.L, copiaLook(sorte(PRONTAS))); this.boa = null; if (!faltaPagar(this.L).length) this.guardaBoa(); else this.boa = copiaLook(PRONTAS[13]); };
  R.sai = function () { this.devolve(); sai0.call(this); };
  R.escolhe = function (it) { if (this.a.inicio && this.precoCartao(it)) { Som.toca('opa'); fala(null, 'moeda_depois').catch(() => { }); return; } if (!this.devendo().length) this.guardaBoa(); escolhe0.call(this, it); if (!this.devendo().length) this.guardaBoa(); else if (!this.avisou) { this.avisou = 1; fala(null, 'moeda_experimenta').catch(() => { }); } };
  R.surpresa = function () { for (let i = 0; i < 60; i++) { const L = this.L, s = (c, q) => { const l = CAT[c].filter(i => !preco(c, i[0])), i = sorte(l); return [i[0], q || Math.floor(rnd(Array.isArray(i[2]) ? i[2].length : 1))]; }; if (i === 0) { surpresa0.call(this); } if (!faltaPagar(this.L).length) break; for (const c of ['c', 'b', 's']) if (preco(c, L[c][0])) L[c] = s(c); if (L.h && preco('h', L.h[0])) L.h = null; if (L.e && preco('e', L.e[0])) L.e = null; if (L.k && (preco('k', L.k[0]) || PONTAS[L.k[1]] === 'arco')) L.k = ['solto', 0]; } this.guardaBoa(); Boneca.olha(); };
  R.fecha = function () { Moedas.aviso_ = null; this.devolve(); fecha0.call(this); };
  R.pinta = function (c) {
    pinta0.call(this, c); const q = clamp((T - this.anima) * 6, 0, 1); if (q >= 1 || !this.anima) for (const k of this.cartoes()) { const p = this.precoCartao(k); if (p) etiqueta(c, k.x, k.y + k.h / 2 - 14, p, k.w / 146); }
    if (ABA_ROUPA[this.aba][0] === 'k' && precoArco()) { const b = this.bolinhas().find(b => b.c === 'arco'); if (b) etiqueta(c, b.x - 8, b.y + 42, precoArco(), .8); }
  };
  R.botoes.push(b_({ x: () => (R.meio() + R.painelX()) / 2 + 14, y: 448, r: 58, cor: '#7bd13f', vis: () => R.devendo().length > 0, pulsa: () => Moedas.tem() >= somaPreco(R.devendo()), acao: () => R.compra(), desenho: (c, x, y, r) => { pinta(c, 'compras', x, y - 4, { larg: 74, ay: .5 }); etiqueta(c, x, y + 52, somaPreco(R.devendo()), 1.15); } }));
}
