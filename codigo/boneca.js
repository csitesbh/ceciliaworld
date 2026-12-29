'use strict';
/* A boneca da Cecília: monta o desenho dela a partir das peças que ela escolheu (blusa, saia, sapato, cabelo, enfeites...).
   As peças ficam em js/pecas.js. Depois de montada, o resto do jogo usa a boneca como qualquer outro personagem. */
const BW = 900, BT = 120, BH = 1150, BU = .2989; // quadro da boneca (com folga em cima para orelhas e chifre) e escala no jogo
const BOX_E = [200, 880, 270, 270], BOX_D = [430, 880, 270, 270], PIV_E = [395, 935], PIV_D = [508, 935];
SPR.cec = [BW, BH, +(BW * BU).toFixed(1), CEC_M[0], CEC_M[1]]; for (const k of ['_b', '_c']) SPR['cec' + k] = [BW, BH, BW * BU, 12, '']; SPR.cec_pe = SPR.cec_pd = [270, 270, 270 * BU, 12, ''];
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
const RECORTE = { e: [[150, 795], [452, 795], [452, 850], [447, 878], [443, 920], [443, 1032], [150, 1032]], d: [[452, 795], [760, 795], [760, 1032], [443, 1032], [443, 920], [447, 878], [452, 850]], q: [[0, 400], [900, 400], [900, 806], [600, 806], [548, 808], [500, 822], [452, 842], [404, 822], [356, 808], [300, 806], [0, 806]] };
const REMENDO = 'M366 660L538 660C540 690 546 720 548 754C510 768 396 768 356 754C358 720 364 690 366 660z';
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
function pintaPerna(g, L, lado) { // uma perna com o sapato
  const B = itemDe('b', L.b[0]), S = itemDe('s', L.s[0]), i = lado === 'e' ? 0 : 1; if (!B[3].t) return; const an = B[3].t[i], nua = B[3].saia || B[3].nua, base = [379, 507][i];
  const pele = () => { if (B[3].meia) peca(g, `bm_${L.b[0]}_${lado}`); else if (nua) { g.save(); if (!B[3].saia) { g.beginPath(); g.rect(0, 822 + BT, BW, 400); g.clip(); } peca(g, 'perna_' + lado, an - base); g.restore(); } else if (B[3].canela) { g.save(); g.beginPath(); g.rect(0, 905 + BT, BW, 60); g.clip(); peca(g, 'perna_' + lado, an - base); g.restore(); } };
  const pano = () => { if (B[3].saia) return; g.save(); poligono(g, RECORTE[lado]); g.clip(); peca(g, `b_${L.b[0]}_${L.b[1]}`); g.restore(); };
  const pe = () => { const n = `p_s_${L.s[0]}_${L.s[1]}`, q = PECA[n], im = IMG[n]; if (!q || !im) return; const m = 443 - q[0], dx = an - S[3].t[i]; if (i) g.drawImage(im, m, 0, q[2] - m, q[3], 443 + dx, q[1] + BT, q[2] - m, q[3]); else g.drawImage(im, 0, 0, m, q[3], q[0] + dx, q[1] + BT, m, q[3]); };
  pele(); if (S[3].bota) { pano(); pe(); } else { pe(); pano(); }
}
function pintaCorpo(g, L, sem) {
  const C = itemDe('c', L.c[0]), B = itemDe('b', L.b[0]), x = L.x; const saia = `b_${L.b[0]}_${L.b[1]}`;
  if (C[3].curta && !B[3].longa) { const p = new Path2D(REMENDO); g.save(); g.translate(0, BT); if (L.c[0] === 'bail' || L.c[0] === 'ser') { g.translate(452, 0); g.scale(.66, 1); g.translate(-452, 0); } /* blusas estreitas: o pedaço da cintura não pode sobrar dos lados */ g.fillStyle = C[3].rem || C[2][L.c[1]]; g.fill(p); g.strokeStyle = '#1c0d08'; g.lineWidth = 8.6; g.lineJoin = 'round'; g.stroke(p); g.restore(); }
  if (B[3].t && !B[3].saia) { g.save(); poligono(g, RECORTE.q); g.clip(); peca(g, saia); g.restore(); } else peca(g, saia);
  peca(g, `c_${L.c[0]}_${L.c[1]}`); if (x && x[0] === 'capa') peca(g, 'x_capaf_' + x[1]); if (x && x[0] === 'colete') { peca(g, 'x_colete_' + x[1]); if (!L.l) peca(g, 'm_' + L.c[0]); } if (L.l) peca(g, `l_${L.c[0]}_${L.l[1]}`);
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
    CAM.cec = B[3].t ? Object.assign(CAM_CEC, { s: B[3].saia ? 1 : 0 }) : {}; const G = GENTE.cec, M = itemDe('c', L.c[0])[3].mao; G.cauda = B[3].t ? 0 : 1; G.mao = M.map(q => [q[0] / BW, (q[1] + BT) / BH]); for (const k of [...PREP.keys()]) if (k.startsWith('cec')) PREP.delete(k);
  },
  mini: new Map(),
  // figurinha pequena de uma boneca (celular, cartões)
  figura(L, alt_ = 300) { const k = alt_ + JSON.stringify(L); let c = this.mini.get(k); if (c) return c; c = lona(Math.round(alt_ * BW / BH), alt_); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const cheio = lona(BW * .6, BH * .6), h = cheio.getContext('2d'); h.imageSmoothingQuality = 'high'; h.scale(.6, .6); pintaTras(h, L); pintaPerna(h, L, 'e'); pintaPerna(h, L, 'd'); pintaCorpo(h, L, {}); g.drawImage(cheio, 0, 0, c.width, c.height); if (this.mini.size > 60) this.mini.delete(this.mini.keys().next().value); this.mini.set(k, c); return c; },
  // recorte da cabeça ou do rosto, para os cartões de cabelo, olhos e maquiagem
  rosto(L, x, y, w, h, larg) { const k = [x, y, w, h, larg].join() + JSON.stringify(L); let c = this.mini.get(k); if (c) return c; c = lona(larg, Math.round(larg * h / w)); const g = c.getContext('2d'), e = larg / w; g.imageSmoothingQuality = 'high'; const BA = Math.max(800, y + h), t = lona(BW * .6, Math.ceil(BA * .6)), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.scale(.6, .6); const M = { ...VAZIO, ...L, x: null }; pintaTras(q, M); pintaCabeca(q, M); g.scale(e, e); g.drawImage(t, -x, -y, BW, BA); if (this.mini.size > 60) this.mini.delete(this.mini.keys().next().value); this.mini.set(k, c); return c; },
  // que poder esta roupa tem quando tocam nela
  jeito() { const L = lookAtual(), x = L.x && L.x[0], h = L.h && L.h[0]; return L.b[0] === 'ser' ? 'sereia' : x === 'asas' || x === 'borb' || x === 'capa' || L.c[0] === 'ceu' || L.c[0] === 'heroi' || L.k[0] === 'trancas' ? 'ceu' : x === 'fitas' || L.c[0] === 'fitas' || L.b[0] === 'bail' || L.b[0] === 'prin' || L.b[0] === 'arco' ? 'fitas' : x === 'violao' || h === 'boi' || L.c[0] === 'boi' ? 'boiadeira' : L.c[0] === 'pij' || L.c[0] === 'gato' ? 'pijama' : 'dia'; }
};
// quem já jogava: a roupa antiga vira a boneca nova
const ANTIGA = { dia: 13, pijama: 15, ceu: 8, fitas: 14, boiadeira: 5, sereia: 2 };
function arrumaBonecas() { if (!Array.isArray(ES.bonecas)) ES.bonecas = []; ES.bonecas = ES.bonecas.map(arrumaLook); if (!ES.bonecas.length) ES.bonecas = [copiaLook(PRONTAS[ANTIGA[ES.roupa] === undefined ? 13 : ANTIGA[ES.roupa]])]; ES.qual = clamp(ES.qual | 0, 0, ES.bonecas.length - 1); ES.roupa = 'cec'; }
