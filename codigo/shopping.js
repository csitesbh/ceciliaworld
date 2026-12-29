'use strict';
/* O SHOPPING: dois andares, sete lojas e a escada rolante. Os dois andares são um desenho só; a câmera sobe e desce junto com ela. */
const SHOP_IM = ['f_shopping_00', 'f_shopping_01', 'f_shopping_10', 'f_shopping_11'];
const EX = v => v * .76555 + 823, EY = v => v * .76555 + 566.5; // da medida do desenho para a do mundo (y contando do teto do andar de cima)
const DEGRAUS = [[70, 990], [275, 992], [292, 955], [395, 848], [880, 362], [1060, 185], [1165, 150], [1215, 95], [1215, 55], [1190, 43], [1085, 43], [1045, 56], [985, 110], [212, 828], [150, 862], [88, 905], [64, 950]].map(p => [EX(p[0]), EY(p[1])]);
function pintaDegraus(c, dy) { // degraus subindo sem parar
  c.save(); c.translate(0, -dy); c.beginPath(); DEGRAUS.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.save(); c.clip(); c.fillStyle = '#565b6e'; c.fillRect(EX(40), EY(20), 960, 780); const f = (T * .62) % 1, sx = 72 * .76555, sy = 66 * .76555;
  for (let k = 15; k >= -2; k--) { const q = k + f, x = EX(92) + q * sx, y = EY(984) - q * sy; c.fillStyle = '#868ca0'; c.fillRect(x, y - sy, 420, sy + 3); c.fillStyle = '#a9afc1'; c.fillRect(x, y - sy, 420, 9); c.fillStyle = 'rgba(40,44,60,.20)'; c.fillRect(x, y - 9, 420, 10); c.strokeStyle = '#2c2f3c'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y - sy); c.lineTo(x + 420, y - sy); c.stroke(); }
  c.restore(); c.beginPath(); DEGRAUS.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.strokeStyle = '#1f2230'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.restore();
}
const fundoShop = andar => function (c) { const dy = andar ? 0 : 720; [0, 1].forEach(i => { const a = i * 1280, n = SHOP_IM[(andar ? 0 : 2) + i]; if (a < this.cam + W + 4 && a + 1280 > this.cam - 4 && IMG[n]) c.drawImage(IMG[n], a, 0, 1281, 720.4); }); if (EX(1240) > this.cam && EX(20) < this.cam + W) pintaDegraus(c, dy); };
const vitrine = l => function (x, y) { Som.toca('pop'); const t = sorte(l); if (this.ents.filter(e => !e.pai && l.includes(e.t)).length > 7) return; const e = this.cria(t, x, rnd(...this.chao)); e.z = Math.max(20, e.y - y); };
const Shop1 = Lugar('shopping', {
  lugar: 'shopping', musica: 'padaria', chao: [604, 700], gentes: 3, vago: [[880, 1230]], precisa: () => SHOP_IM, trab: [['vendedora', 1430, 640, -1]], oi: ['vendedora', 'oi_shopping'], coisas: [['ursinho', 700, 660], ['sacola', 1240, 690], ['compras', 1900, 690], ['livro', 2300, 660]], solto: { min: 4, tipos: ['sacola', 'compras', 'bolsa', 'balao_r', 'sorvete', 'robo'] }, chega() { return [470, 650]; },
  zs: [[60, 70, 410, 600, function () { this.parte('mapa'); }], [510, 90, 1003, 600, vitrine(['ursinho', 'robo', 'dino', 'coelho', 'bola', 'foguete2', 'carro_rosa', 'carro_verde', 'locomotiva'])], [820, 0, 1480, 600, function () { this.escada(1); }], [1508, 90, 2100, 600, vitrine(['tomate', 'laranja', 'leite', 'queijo', 'uva', 'maca', 'melancia', 'morango', 'cenoura', 'alface', 'banana'])], [2140, 90, 2540, 600, { da: 'livro' }]]
});
const Shop2 = Lugar('shopping2', {
  lugar: 'shopping', musica: 'padaria', chao: [640, 706], gentes: 3, vago: [[1430, 1750]], precisa: () => SHOP_IM, trab: [['cabeleira', 1120, 664, -1], ['pizzaiolo', 2010, 668, 1]], coisas: [['bolsa', 420, 690], ['pizza', 2240, 690], ['suco', 2380, 684]], solto: { min: 4, tipos: ['pizza', 'sorvete', 'suco', 'pipoca2', 'bolsa', 'sacola', 'coroa2'] }, chega() { return [1770, 676]; }, senta_: [],
  zs: [[46, 150, 594, 620, function () { abreSobre('roupa', { aba: 1 }); }], [651, 150, 1090, 620, function () { abreSobre('roupa', { aba: 4 }); }], [1148, 150, 1462, 560, function (x, y) { Som.toca('plim'); FX.brilho(x, y, 12); }], [1400, 560, 1790, 720, function () { this.escada(0); }], [1531, 150, 1963, 600, function () { abreSobre('licao', { id: 'historinha', livre: 1 }); }], [2018, 150, 2540, 620, vitrine(['pizza', 'sorvete', 'suco', 'pipoca2', 'bolinho'])]]
});
Shop1.fundo = fundoShop(0); Shop2.fundo = fundoShop(1);
const seta90 = cima => (c, x, y, r) => setinha(c, x, y, r * 1.24, cima ? 'c' : 'b');
Shop1.botoes.push(b_({ x: () => EX(330) - Shop1.cam, y: 420, r: 38, cor: '#ff86b8', vis: () => !Shop1.emFase && !Shop1.saindo, pulsa: () => T % 8 > 5 || Shop1.sobeJa, acao: () => Shop1.escada(1), desenho: seta90(1) }));
Shop2.botoes.push(b_({ x: () => EX(1000) - Shop2.cam, y: 566, r: 38, cor: '#ff86b8', vis: () => !Shop2.emFase && !Shop2.saindo, pulsa: () => T % 8 > 5, acao: () => Shop2.escada(0), desenho: seta90(0) }));
// a missão é no andar de cima: mostra a escada
{ const c0 = Shop1.comeca; Shop1.comeca = function (a) { c0.call(this, a); this.sobeJa = 0; const q = a.missao && LIC[a.missao]; if (q && q.lugar === 'shopping2') { this.sobeJa = 1; this.camAlvo = clamp(1180 - W / 2, 0, this.larg - W); roteiro(async f => { await pausa(f, 800); fala(f, 'guia_escada').catch(() => { }); dica(() => ({ x: EX(330) - this.cam, y: 430 }), null, 2); }); Shop2.missaoPos = function () { this.missaoPos = null; const w = Missoes.quemTem(this, q.id); if (!w) return; this.missao = q.id; roteiro(async f => { await pausa(f, 700); this.camAlvo = clamp(w.x - W / 2, 0, this.larg - W); fala(f, 'ajuda_1', w).catch(() => { }); w.feliz = T + 3; dica(() => ({ x: w.x - this.cam, y: w.y - 150 }), null, 2.5); }); }; } }; }
Shop2.botoes.splice(Shop2.botoes.findIndex(b => b.ic === 'i_mapa'), 1, botMapa(Shop2));

/* ---------- a viagem na escada: os dois andares ao mesmo tempo ---------- */
const BASE_E = [EX(185), EY(955)], TOPO_E = [EX(1120), EY(92)];
for (const m of [Shop1, Shop2]) m.escada = function (sobe) {
  if (this.saindo || trans || sobre) return; const e = this.ela; if (!e || e.pego) return; this.saindo = true; Guia.limpa(); const p = sobe ? [BASE_E[0] - 26, clamp(BASE_E[1] - 720 + 20, ...this.chao)] : [TOPO_E[0] + 60, clamp(TOPO_E[1] + 14, ...this.chao)]; this.camAlvo = clamp(1330 - W / 2, 0, this.larg - W);
  this.vaiAte(e, p[0], p[1], () => { VIAJA = []; for (const q of this.ents.slice()) { if (q === e || !DEF[q.t].gente || q.pego || q.pai || q.temp) continue; if (q.t === 'cao' || dist(q.x, q.y, e.x, e.y) < 330) { VIAJA.push(this.tudo(q)); this.tira(q); } } const nov = VIAJA.map(d => d.t); VIAJA.unshift(this.tudo(e)); this.tira(e); this.guarda(); this.semGuardar = true; const A = this, B = sobe ? Shop2 : Shop1; B.entra({ de: 'escada' }); B.semGuardar = true; const vj = B.ents.filter(q => q.t === 'ela' || nov.includes(q.t)), ju = vj.concat(B.ents.filter(q => vj.includes(q.pai))); B.ents = B.ents.filter(q => !ju.includes(q)); cena = CENAS.escada; cena.nome = 'escada'; cena.entra({ A, B, vj, ju, sobe }); });
};
CENAS.escada = {
  legendaTopo: 1, entra(a) { Object.assign(this, a); this.k = 0; this.cam = clamp(1330 - W / 2, 0, 2560 - W); this.A.cam = this.B.cam = this.cam; this.A.camAlvo = this.B.camAlvo = null; this.gente = this.vj.map((q, i) => { const g = { ...q, x: 0, y: 0, alvo: null, pai: null, flip: this.sobe ? 1 : -1 }; return { g, i, filhos: this.ju.filter(f => f.pai === q).map(f => ({ ...f, pai: g })) }; }); Som.musica('padaria'); roteiro(async f => { await move(3600, k => this.k = k, EASE.li); if (f.morta) return; this.chega(); }); },
  chega() { const B = this.B, y = this.sobe ? clamp(TOPO_E[1] + 40, ...B.chao) : clamp(BASE_E[1] - 720 + 40, ...B.chao); this.vj.forEach((q, i) => { q.x = this.sobe ? TOPO_E[0] + 70 + i * 80 : BASE_E[0] - 60 - i * 80; q.y = y; q.flip = this.sobe ? 1 : -1; }); B.ents.push(...this.ju); B.semGuardar = false; B.saindo = false; this.A.saindo = false; this.A.ents = []; cena = B; cena.nome = B.nome; B.cam = this.cam; if (B.missaoPos) B.missaoPos(); const l = B.ela; B.vaiAte(l, l.x + (this.sobe ? 90 : -90), l.y); FX.brilho(l.x, l.y - 120, 8); Guarda.grava(); },
  baixa() { }, solta() { }, anda(dt) { for (const m of [this.A, this.B]) for (const e of m.ents) if (DEF[e.t].gente && !e.pai) m.vive(e, dt); },
  pinta(c, dt) {
    const k = EASE.io(this.k), q = this.sobe ? k : 1 - k, camY = lerp(720, 0, q); c.save(); c.translate(0, -Math.round(camY * E) / E); Shop2.pinta(c, dt); c.translate(0, 720); Shop1.pinta(c, dt); c.restore();
    c.save(); c.translate(-this.cam, -camY); const r = this.sobe ? this.k : 1 - this.k; for (const { g, i, filhos } of this.gente) { const s = clamp(r - i * .09 * (this.sobe ? 1 : -1), 0, 1), x = lerp(BASE_E[0], TOPO_E[0], s) + 12, y = lerp(BASE_E[1], TOPO_E[1], s) + Math.sin(T * 8) * .6; g.prox = g.prox > T + 9 ? T + 2 : g.prox; pintaGente(c, g, x, y, 'pe', { ents: filhos }); } c.restore();
  }
};
