'use strict';
/* A boneca da Cecília: monta o desenho dela a partir das peças que ela escolheu (blusa, saia, sapato, cabelo, enfeites...).
   As peças ficam em js/pecas.js. Depois de montada, o resto do jogo usa a boneca como qualquer outro personagem. */
const BW = 900, BT = 120, BH = 1150, BU = .2989; // quadro da boneca (com folga em cima para orelhas e chifre) e escala no jogo
const BOX_E = [200, 880, 270, 270], BOX_D = [430, 880, 270, 270], PIV_E = [395, 935], PIV_D = [508, 935];
SPR.cec = [BW, BH, +(BW * BU).toFixed(1), CEC_M[0], CEC_M[1]]; for (const k of ['_b', '_c', '_cs']) SPR['cec' + k] = [BW, BH, BW * BU, 12, '']; SPR.cec_pe = SPR.cec_pd = [270, 270, 270 * BU, 12, ''];
FACE.cec = { pisca: [281, 471, 339, 146], feliz: [281, 471, 339, 146], boca: [394, 581, 136, 96] }; for (const t in FACE.cec) SPR['cec_' + t] = [FACE.cec[t][2], FACE.cec[t][3], FACE.cec[t][2] * BU, 12, ''];
const CAM_CEC = { e: [...BOX_E, ...PIV_E], d: [...BOX_D, ...PIV_D], t: 1045, s: 0 };

/* jeito dela: c blusa, b parte de baixo, s sapato, k cabelo (tipo e ponta), h cabeça, p presilha, o óculos, x asas/capa/colete, l luvas, e olhos, q maquiagem. [qual, cor] */
const VAZIO = { c: ['pij', 0], b: ['pij', 0], s: ['pij', 0], k: ['solto', 0], h: null, p: null, o: null, x: null, l: null, e: null, q: null };
const PRONTAS = [
  { c: ['heroi', 0], b: ['heroi', 0], s: ['heroi', 0], k: ['rabo', 0] }, { c: ['prin', 0], b: ['prin', 0], s: ['bail', 0], h: ['tiara', 0] }, { c: ['ser', 0], b: ['ser', 0], s: ['sand', 0], h: ['con', 0] },
  { c: ['gato', 0], b: ['cora', 0], s: ['bran', 0], h: ['gato', 0], q: ['gatinho', 0] }, { c: ['unic', 0], b: ['arco', 0], s: ['sand', 0], h: ['uni', 0], k: ['solto', 7] }, { c: ['boi', 0], b: ['boi', 0], s: ['boi', 0], h: ['boi', 0], x: ['violao', 0] },
  { c: ['prin', 1], b: ['prin', 1], s: ['bail', 1], h: ['tiara', 1], k: ['coque', 0] }, { c: ['bail', 0], b: ['bail', 0], s: ['bail', 0], k: ['coques', 0] }, { c: ['ceu', 0], b: ['ceu', 0], s: ['ceu', 0], h: ['ant', 0], x: ['asas', 0] },
  { c: ['vet', 0], b: ['vet', 0], s: ['bran', 0], k: ['maria', 0] }, { c: ['chuva', 0], b: ['short', 0], s: ['bolin', 0], k: ['maria', 0] }, { c: ['bail', 1], b: ['prin', 3], s: ['bail', 1], h: ['flores', 0], x: ['borb', 0] },
  { c: ['heroi', 1], b: ['heroi', 1], s: ['heroi', 1], k: ['coques', 0], x: ['capa', 3] }, { c: ['dia', 0], b: ['dia', 0], s: ['dia', 0], h: ['flor', 0] }, { c: ['fitas', 0], b: ['fitas', 0], s: ['dia', 1], h: ['ocu', 0], x: ['fitas', 0] },
  { c: ['pij', 0], b: ['pij', 0], s: ['pij', 0], h: ['flor', 0] }, { c: ['gato', 1], b: ['prin', 4], s: ['sand', 1], h: ['coelho', 1], k: ['meio', 1] }, { c: ['boi', 1], b: ['ser', 1], s: ['boi', 1], h: ['boi', 1], k: ['solto', 1] },
  { c: ['jeans', 0], b: ['preta', 0], s: ['plat', 0] }, { c: ['orelha', 0], b: ['jogger', 0], s: ['lilas', 0], k: ['maria', 0] }, { c: ['bomber', 0], b: ['cargo', 0], s: ['colorido', 0], k: ['rabo', 0] }, { c: ['puffer', 0], b: ['clara', 0], s: ['botinha', 0] }, { c: ['xadrez', 0], b: ['shortj', 0], s: ['altinho', 0], k: ['coques', 0] }, { c: ['prata', 0], b: ['brilho', 0], s: ['glitter', 0], k: ['meio', 0] }, { c: ['estrelas', 0], b: ['plissada', 0], s: ['joelho', 0], k: ['trancas', 0] }
].map(l => Object.assign({}, VAZIO, l));
const PONTAS = [null, '#ff62b0', '#a563f2', '#3fa9ff', '#3fc98a', '#ff4f5e', '#ffb52e', 'arco'], ARCO = ['#ff5f7e', '#ff9d3f', '#ffdc4a', '#63cf6b', '#4fb0ff', '#a56bf0'];
const itemDe = (cat, id) => CAT[cat].find(i => i[0] === id), copiaLook = l => JSON.parse(JSON.stringify(Object.assign({}, VAZIO, l)));
const arrumaLook = l => { l = copiaLook(l || {}); for (const c in VAZIO) if (l[c]) { const i = itemDe(c, l[c][0]); if (!i) l[c] = VAZIO[c]; else if (c !== 'k' && Array.isArray(i[2]) && !(l[c][1] < i[2].length)) l[c][1] = 0; } else if (VAZIO[c]) l[c] = VAZIO[c].slice(); return l; };
const lookAtual = () => ES.bonecas[ES.qual] || (ES.bonecas[0] = copiaLook(PRONTAS[15]));

/* ---------- montagem ---------- */
const lona = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function peca(g, nome, dx = 0, dy = 0) { const q = PECA['p_' + nome], im = IMG['p_' + nome]; if (q && im) g.drawImage(im, q[0] + dx, q[1] + BT + dy, q[2], q[3]); return q; }
function ponta(g, nome, cor, box) { // tinge as pontas: o desenho clareado recebe a cor por cima
  const q = PECA['p_' + nome], im = IMG['p_' + nome]; if (!q || !im || !cor) return; const c = lona(q[2], q[3]), x = c.getContext('2d'); x.drawImage(im, 0, 0, q[2], q[3]); const coque = nome.startsWith('k_'); if (coque) { x.globalCompositeOperation = 'screen'; x.fillStyle = '#5a4a48'; x.fillRect(0, 0, q[2], q[3]); } x.globalCompositeOperation = coque ? 'color' : 'multiply';
  if (cor === 'arco') { const v = nome === 'kp_rabo', d = v ? x.createLinearGradient(q[2] * .3, 0, q[2], q[3]) : x.createLinearGradient(0, q[3] * .08, 0, q[3]); ARCO.forEach((k, i) => d.addColorStop(i / 5, k)); x.fillStyle = d; } else x.fillStyle = cor; x.fillRect(0, 0, q[2], q[3]); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, q[2], q[3]);
  if (coque) { const h = q[3], d = h * .045; for (const X of q[2] > h * 1.6 ? [0, q[2] - h] : [(q[2] - h) / 2]) g.drawImage(c, X, 0, h, h, q[0] + X + d, q[1] + BT + d, h - 2 * d, h - 2 * d); return; } // o contorno escuro continua aparecendo
  g.drawImage(c, q[0], q[1] + BT);
}
const poligono = (g, P) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + BT)); g.closePath(); };
const RECORTE = { e: [[150, 795], [454, 795], [454, 850], [449, 878], [443, 920], [443, 1032], [150, 1032]], d: [[450, 795], [760, 795], [760, 1032], [443, 1032], [443, 920], [445, 878], [450, 850]], qs: [[0, 400], [900, 400], [900, 803], [0, 803]], q: [[0, 400], [900, 400], [900, 806], [600, 806], [548, 808], [500, 822], [452, 842], [404, 822], [356, 808], [300, 806], [0, 806]] };
const SEM_CABELO = { rabao: 1, coroa: 1, franja: 1 }; // penteados com cor própria: o rosto vem sem o cabelo castanho
const ABA = [[0, 177], [139, 177], [342, 206], [572, 218], [723, 192], [735, 0], [900, 0], [900, 1030], [0, 1030]]; // chapéu de boiadeira: o cabelo volumoso não passa por cima da aba
const RETA = { franja: .0803 }; // com a franja reta, a cabeça fica reta também (rosto, óculos, maquiagem e chapéu viram juntos)
const reta = (g, K, f) => { const a = RETA[K]; if (!a) return f(); g.save(); g.translate(452, 694); g.rotate(a); g.translate(-452, -694); f(); g.restore(); };
const noChapeu = (g, L, sem, f) => { const K = L.k[0], a = SEM_CABELO[K] && L.h && L.h[0] === 'boi' && !sem.chapeu; if (a) { g.save(); reta(g, K, () => poligono(g, ABA)); g.clip(); } f(); if (a) g.restore(); };
function pintaCabeca(g, L, sem = {}) { // rosto, cabelo da frente e enfeites
  const K = L.k[0], solto = K === 'solto' || K === 'meio'; if (K === 'trancas' && !sem.rosto) peca(g, 'km_trancas'); reta(g, K, () => { peca(g, SEM_CABELO[K] ? 'cab_nu' : solto ? 'cab_frente' : 'cab_preso'); if (sem.rosto) sem.rosto(g); }); noChapeu(g, L, sem, () => peca(g, 'kf_' + K));
  reta(g, K, () => { if (L.e && !sem.olho) peca(g, 'e_' + L.e[0]); if (L.q && !(sem.boca && L.q[0] === 'batom')) peca(g, 'q_' + L.q[0]); if (L.o) peca(g, `o_${L.o[0]}_${L.o[1]}`); if (L.p) peca(g, `p_${L.p[0]}_0`); if (L.h && !sem.chapeu) peca(g, `h_${L.h[0]}_${L.h[1]}`); });
}
function pintaTras(g, L, sem = {}) { // o que fica atrás do corpo
  const K = L.k[0], x = L.x, pt = PONTAS[L.k[1]]; if (x) { if (x[0] === 'fitas') { const M = itemDe('c', L.c[0])[3].mao, A = [[160, 540], [716, 428]]; ['e', 'd'].forEach((s, i) => { const k = Math.min(1, i ? (BW - 3 - M[1][0]) / 149 : (M[0][0] - 3) / 160); g.save(); g.translate(M[i][0], M[i][1] + BT); g.scale(k, k); g.translate(-A[i][0], -A[i][1] - BT); peca(g, 'x_fitas_' + s); g.restore(); }); } else if (x[0] !== 'colete') peca(g, `x_${x[0]}_${x[1]}`); }
  noChapeu(g, L, sem, () => { if (K !== 'solto') peca(g, 'k_' + K); if (K === 'solto' || K === 'meio') { peca(g, 'cab_fundo'); ponta(g, 'kp_solto', pt); } else ponta(g, (PECA['p_kp_' + K] ? 'kp_' : 'k_') + K, pt); });
}
// folhas de rascunho, para montar um pedaço antes de pintar na boneca
const RASC = [], PERNA_Y = 860, rascunho = (i, y = 0) => { const c = RASC[i] || (RASC[i] = lona(BW, BH)), q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, y, BW, BH - y); q.imageSmoothingQuality = 'high'; return q; }, soPerna = (g, c) => g.drawImage(c, 0, PERNA_Y, BW, BH - PERNA_Y, 0, PERNA_Y, BW, BH - PERNA_Y);
let PASSO_PE = 1; // de quantas em quantas linhas a perna é ajustada (nas figurinhas pequenas, de 3 em 3)
// encaixa a perna (calça, meia ou pele) na boca do sapato: vai mudando a largura até ficar igual à da boca e some lá dentro
function encaixa(g, desenha, T, dx, boca, ini, lado, alto, vao = 0, dentro = lado) { // alto = largura no começo (tornozelo que sai da barra da calça); vao = altura em que as pernas se separam: até ali, o lado de dentro não se mexe
  const a = rascunho(0, PERNA_Y), h = rascunho(1, PERNA_Y), P = PASSO_PE, fim = Math.round(boca[3]), em = y => { const k = clamp((y - 830) / 10, 0, T.length / 2 - 1.001), n = Math.floor(k), t = k - n; return [T[2 * n] * (1 - t) + T[2 * n + 2] * t + dx, T[2 * n + 1] * (1 - t) + T[2 * n + 3] * t + dx]; }, [l0, r0] = em(boca[2]); desenha(a);
  for (let y = alto ? ini : 766; y < fim; y += P) {
    const u = clamp((y - ini) / (boca[2] - ini), 0, 1), k = u * u * (3 - 2 * u), id = Math.max(ini, Math.min(vao, boca[2] - 40)), v = clamp((y - id) / (boca[2] - id), 0, 1), kd = v * v * (3 - 2 * v), ke = dentro === 'd' ? kd : k, kr = dentro === 'e' ? kd : k, [l, r] = em(y), me = dentro === 'd' ? 3 : 14, md = dentro === 'e' ? 3 : 14; let L = alto ? alto[0] + (boca[0] - alto[0]) * k : l + (boca[0] - l0) * ke, R = alto ? alto[1] + (boca[1] - alto[1]) * k : r + (boca[1] - r0) * kr; if (alto); else if (lado === 'e') R = Math.min(R, 456); else if (lado === 'd') L = Math.max(L, 448); // no alto as duas coxas se encostam numa linha só
    const z = (R - L) / (r - l); h.drawImage(a.canvas, l - me, y + BT, r - l + me + md, P, L - me * z, y + BT, (r - l + me + md) * z, P); // do lado de dentro, só a beirada: não traz risco da outra perna
  }
  soPerna(g, h.canvas);
}
const PELE_PE = [[332,446,332,444,333,441,334,437,335,432,337,428,338,425,339,422,340,421,340,419,341,418,341,417,341,417,341,416,341,416,341,416,343,414,343,414],[440,553,442,553,445,552,449,551,453,550,457,549,461,548,463,547,465,546,466,545,467,545,468,545,469,544,469,544,469,544,469,544,471,542,471,542]]; // largura da perna de pele, de 10 em 10 a partir de 830
function pintaPerna(g, L, lado) { // uma perna com o sapato
  const B = itemDe('b', L.b[0]), S = itemDe('s', L.s[0]), F = B[3], i = lado === 'e' ? 0 : 1; if (!F.t) return; const an = F.t[i], anda = an - S[3].t[i], b = S[3].b[i], boca = [b[0] + anda, b[1] + anda, b[2], b[3]], curta = F.saia || F.nua || F.meia, fim = F.bar ? F.bar[i] : 0;
  const perna = () => F.meia ? encaixa(g, q => peca(q, `bm_${L.b[0]}_${lado}`), F.mp[i], 0, boca, Math.min(850, boca[2] - 40), lado) : encaixa(g, q => peca(q, 'perna_' + lado, an - [379, 507][i]), PELE_PE[i], an - [379, 507][i], boca, Math.min(850, boca[2] - 40), lado);
  const V = F.vm, corta = !V ? RECORTE[lado] : i ? [[450, 795], [760, 795], [760, 1032], [V[V.length - 1][0], 1032], ...V.slice().reverse(), [450, V[0][1] - 5]] : [[150, 795], [454, 795], [454, V[0][1] - 5], ...V, [V[V.length - 1][0], 1032], [150, 1032]]; // separa as duas pernas bem no meio do vão desta calça
  const pano = q => { q.save(); poligono(q, corta); q.clip(); peca(q, `b_${L.b[0]}_${L.b[1]}`); q.restore(); };
  const pe = q => { const n = `p_s_${L.s[0]}_${L.s[1]}`, z = PECA[n], im = IMG[n]; if (!z || !im) return; const m = S[3].m - z[0], dx = anda; if (i) q.drawImage(im, m, 0, z[2] - m, z[3], S[3].m + dx, z[1] + BT, z[2] - m, z[3]); else q.drawImage(im, 0, 0, m, z[3], z[0] + dx, z[1] + BT, m, z[3]); };
  const kb = clamp(Math.round((fim - 14 - 830) / 10), 0, (F.pe ? F.pe[i].length : 2) / 2 - 1), tornozelo = () => { if (fim <= boca[3]) encaixa(g, q => peca(q, 'perna_' + lado, an - [379, 507][i]), PELE_PE[i], an - [379, 507][i], boca, fim - 14, lado, [F.pe[i][2 * kb] + 9, F.pe[i][2 * kb + 1] - 9]); };
  if (curta) { g.save(); if (!F.saia) { g.beginPath(); g.rect(0, Math.min(F.hb[i][1], F.hb[i][3]) - 8 + BT, BW, 400); g.clip(); } perna(); g.restore(); if (!F.saia) pano(g); pe(g); return; } // short: a perna só aparece da barra para baixo
  if (S[3].bota && !(F.solta && fim > boca[2] + 6)) { if (fim > boca[2] + 6) encaixa(g, pano, F.pe[i], 0, boca, Math.max(838, boca[2] - 78), 0, 0, V ? V[0][1] : 0, lado); else { tornozelo(); pano(g); } pe(g); return; } // calça por dentro da bota
  // calça por cima do tênis: o que passaria para fora da barra some, e o peito do pé desce arredondado
  tornozelo(); const q = rascunho(2, PERNA_Y), v = i ? 1 : -1, [fora, yf, dentro, yd] = F.hb[i], P = [[fora + v * 90, yf + 84], [fora + v * 66, yf + 46], [fora + v * 46, yf + 21], [fora + v * 28, yf + 5], [fora + v * 11, yf - 5], [fora - v * 8, yf - 11], [dentro + v * 10, yd - 11], [dentro, yd - 9], [dentro - v * 7, yd - 1], [dentro - v * 11, yd + 10], [dentro - v * 16, yd + 22], [dentro - v * 90, yd + 26]]; pe(q);
  const linha = () => { q.beginPath(); q.moveTo(P[0][0], P[0][1] + BT); for (let n = 1; n < P.length - 1; n++) q.quadraticCurveTo(P[n][0], P[n][1] + BT, (P[n][0] + P[n + 1][0]) / 2, (P[n][1] + P[n + 1][1]) / 2 + BT); q.lineTo(P[P.length - 1][0], P[P.length - 1][1] + BT); };
  linha(); q.lineTo(dentro - v * 90, 700); q.lineTo(fora + v * 90, 700); q.closePath(); q.globalCompositeOperation = 'destination-out'; q.fill(); q.globalCompositeOperation = 'source-atop'; linha(); q.strokeStyle = '#1c0d08'; q.lineWidth = 15; q.lineJoin = q.lineCap = 'round'; q.stroke(); soPerna(g, q.canvas); pano(g);
}
function maosNaFrente(g, L, tipo) { // só as mãos da blusa que ela está usando, na mesma cor, por cima do que veio depois
  const q = rascunho(0); peca(q, `${tipo}${L.c[0]}_${L.c[1]}`); q.globalCompositeOperation = 'destination-in'; peca(q, 'm_' + L.c[0]); g.drawImage(q.canvas, 0, 0);
}
function pintaCorpo(g, L, sem) {
  const C = itemDe('c', L.c[0]), B = itemDe('b', L.b[0]), x = L.x, saia = `b_${L.b[0]}_${L.b[1]}`, alt = C[3].alt && PECA['p_' + saia][1] > 700, dentro = alt && C[3].alt === 'dentro' && !B[3].saia; // blusa curta com calça: usa a versão comprida, para não sobrar vão na cintura
  const calca = () => { if (B[3].t && !B[3].saia) { g.save(); poligono(g, sem.senta ? RECORTE.qs : RECORTE.q); g.clip(); peca(g, saia); g.restore(); } else peca(g, saia); }, blusa = () => peca(g, `${alt && (dentro || C[3].alt === 'fora') ? 'cd' : 'c'}_${L.c[0]}_${L.c[1]}`);
  if (dentro) { const v = C[3].vao; blusa(); calca(); g.save(); g.beginPath(); g.rect(0, 680 + BT, v[0], 400); g.rect(v[1], 680 + BT, BW, 400); g.clip(); blusa(); g.restore(); } else { calca(); blusa(); }
  if (x && x[0] === 'capa') peca(g, 'x_capaf_' + x[1]);
  if (x && (x[0] === 'colete' || x[0] === 'mochila')) { // colete e alça da mochila: por baixo da gola ou do capuz e por trás das mãos
    const s = C[3].sob, k = C[3].cos; g.save(); if (s) { poligono(g, [[0, 400], [s[0][0][0], 400], ...s[0], ...s[1], [s[1][s[1].length - 1][0], 400], [BW, 400], [BW, 1030], [0, 1030]]); g.clip(); }
    if (x[0] === 'colete') peca(g, 'x_colete_' + x[1]); else { poligono(g, [[300, 400], [BW, 400], [BW, 745], ...k.slice().reverse(), [300, k[0][1]]]); g.clip(); peca(g, 'x_mochilaf_' + x[1]); }
    g.restore(); if (!L.l) maosNaFrente(g, L, alt && dentro ? 'cd_' : 'c_');
  }
  if (L.l) peca(g, `l_${L.c[0]}_${L.l[1]}`);
  pintaCabeca(g, L, sem);
}
const Boneca = {
  chave: '',
  // refaz os desenhos quando ela troca alguma coisa
  olha() { const L = lookAtual(), k = JSON.stringify(L) + '|' + (ES.chapeu || '') + (IMG.p_cab_frente ? 1 : 0); if (k === this.chave) return; this.chave = k; this.monta(L); },
  monta(L) {
    const B = itemDe('b', L.b[0]), sem = { chapeu: !!ES.chapeu }, faz = (w, h, fn, x = 0, y = 0) => { const c = lona(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.translate(-x, -y); fn(g); return c; };
    IMG.cec_b = faz(BW, BH, g => pintaTras(g, L, sem)); IMG.cec_c = faz(BW, BH, g => pintaCorpo(g, L, sem)); IMG.cec_pe = faz(270, 270, g => pintaPerna(g, L, 'e'), BOX_E[0], BOX_E[1]); IMG.cec_pd = faz(270, 270, g => pintaPerna(g, L, 'd'), BOX_D[0], BOX_D[1]);
    IMG.cec = faz(BW, BH, g => { g.drawImage(IMG.cec_b, 0, 0); if (B[3].t) { g.drawImage(IMG.cec_pe, BOX_E[0], BOX_E[1]); g.drawImage(IMG.cec_pd, BOX_D[0], BOX_D[1]); } g.drawImage(IMG.cec_c, 0, 0); });
    for (const t of ['pisca', 'feliz', 'boca']) { const F = FACE.cec[t], o = t === 'boca' ? [394.1, 581.8] : [281.2, 471.4]; IMG['cec_' + t] = faz(F[2], F[3], g => { pintaCabeca(g, L, { ...sem, olho: t !== 'boca', boca: t === 'boca', rosto: q => q.drawImage(IMG['pijama_' + t], ...o) }); g.globalCompositeOperation = 'destination-in'; reta(g, L.k[0], () => g.drawImage(IMG['pijama_' + t], ...o)); }, F[0], F[1]); }
    const sap = BT + PECA[`p_s_${L.s[0]}_${L.s[1]}`][1] + 1, quadril = BT + (B[3].nua || B[3].meia ? Math.max(...(B[3].bar || [800])) + 4 : 800); this.L = L; this.sem = sem; IMG.cec_cs = null;
    CAM.cec = B[3].t ? Object.assign(CAM_CEC, { s: B[3].saia ? 1 : 0, sap, quadril, dobra: BT + (B[3].saia ? 800 : Math.max(832, Math.min((B[3].abre || 0) + 3, 848))), t: Math.min(1045, PIV_E[1] + (sap - quadril) * .84), hem: (q => BT + q[1] + q[3])(PECA[`p_b_${L.b[0]}_${L.b[1]}`]) }) : {}; const G = GENTE.cec, M = itemDe('c', L.c[0])[3].mao; G.cauda = B[3].t ? 0 : 1; G.mao = M.map(q => [q[0] / BW, (q[1] + BT) / BH]); for (const k of [...PREP.keys()]) if (k.startsWith('cec')) PREP.delete(k);
  },
  sentada() { if (!IMG.cec_cs) { const c = lona(BW, BH), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; pintaCorpo(g, this.L, { ...this.sem, senta: 1 }); IMG.cec_cs = c; } return 'cec_cs'; }, // o corpo para quando ela senta: a calça vai só até o quadril, e a coxa curtinha vem por baixo
  mini: new Map(),
  cabe() { if (this.qt !== T) { this.qt = T; this.qn = 0; } return ++this.qn <= 2; }, // no máximo duas figurinhas novas por quadro, para a tela não travar
  // figurinha pequena de uma boneca (celular, cartões)
  figura(L, alt_ = 300, vez = 0) { const k = alt_ + JSON.stringify(L); let c = this.mini.get(k); if (c) return c; if (vez && !this.cabe()) return null; c = lona(Math.round(alt_ * BW / BH), alt_); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const cheio = lona(BW * .6, BH * .6), h = cheio.getContext('2d'); h.imageSmoothingQuality = 'high'; h.scale(.6, .6); pintaTras(h, L); PASSO_PE = 3; pintaPerna(h, L, 'e'); pintaPerna(h, L, 'd'); PASSO_PE = 1; pintaCorpo(h, L, {}); g.drawImage(cheio, 0, 0, c.width, c.height); if (this.mini.size > 60) this.mini.delete(this.mini.keys().next().value); this.mini.set(k, c); return c; },
  // recorte da cabeça ou do rosto, para os cartões de cabelo, olhos e maquiagem
  rosto(L, x, y, w, h, larg, vez = 0) { const k = [x, y, w, h, larg].join() + JSON.stringify(L); let c = this.mini.get(k); if (c) return c; if (vez && !this.cabe()) return null; c = lona(larg, Math.round(larg * h / w)); const g = c.getContext('2d'), e = larg / w; g.imageSmoothingQuality = 'high'; const BA = Math.max(800, y + h), t = lona(BW * .6, Math.ceil(BA * .6)), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.scale(.6, .6); const M = { ...VAZIO, ...L, x: null }; pintaTras(q, M); pintaCabeca(q, M); g.scale(e, e); g.drawImage(t, -x, -y, BW, BA); if (this.mini.size > 60) this.mini.delete(this.mini.keys().next().value); this.mini.set(k, c); return c; },
  // que poder esta roupa tem quando tocam nela
  jeito() { const L = lookAtual(), x = L.x && L.x[0], h = L.h && L.h[0]; return L.b[0] === 'ser' ? 'sereia' : x === 'asas' || x === 'borb' || x === 'capa' || L.c[0] === 'ceu' || L.c[0] === 'heroi' || L.k[0] === 'trancas' ? 'ceu' : x === 'fitas' || L.c[0] === 'fitas' || L.b[0] === 'bail' || L.b[0] === 'prin' || L.b[0] === 'arco' ? 'fitas' : x === 'violao' || h === 'boi' || L.c[0] === 'boi' ? 'boiadeira' : L.c[0] === 'pij' || L.c[0] === 'gato' ? 'pijama' : 'dia'; }
};
// quem já jogava: a roupa antiga vira a boneca nova
const ANTIGA = { dia: 13, pijama: 15, ceu: 8, fitas: 14, boiadeira: 5, sereia: 2 };
function arrumaBonecas() { if (!Array.isArray(ES.bonecas)) ES.bonecas = []; ES.bonecas = ES.bonecas.map(arrumaLook); if (!ES.bonecas.length) ES.bonecas = [copiaLook(PRONTAS[ANTIGA[ES.roupa] === undefined ? 13 : ANTIGA[ES.roupa]])]; ES.qual = clamp(ES.qual | 0, 0, ES.bonecas.length - 1); ES.roupa = 'cec'; }
