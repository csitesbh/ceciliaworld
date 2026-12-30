'use strict';
/* Tudo o que existe na vila: gente, móveis, brinquedos e comidas, e o que cada coisa faz. */
const pv = (n, x, y) => { const b = PV[n], k = SPR[n][2] / (b[2] - b[0]); return [(x - (b[0] + b[2]) / 2) * k, (y - b[3]) * k]; };

// medidas de cada personagem em fração do desenho: pernas [x0, meio, x1, altura do quadril], mãos, cabeça (onde assenta o chapéu: x, y da aba, largura e inclinação), boca
const GENTE = {
  dia: { alt: 266, perna: [.24, .535, .82, .765], mao: [[.33, .70], [.75, .70]], cab: [.515, .205, .70, -.09], boca: [.555, .43], rosto: [.53, .30] },
  ceu: { alt: 284, perna: [.30, .55, .80, .775], mao: [[.37, .72], [.74, .72]], cab: [.53, .265, .66, -.12], boca: [.557, .475], rosto: [.55, .36] },
  pijama: { alt: 269, perna: [.28, .535, .78, .775], mao: [[.27, .73], [.84, .73]], cab: [.51, .195, .68, -.07], boca: [.55, .42], rosto: [.53, .29] },
  fitas: { alt: 285, perna: [.24, .555, .70, .81], mao: [[.15, .56], [.87, .42]], cab: [.475, .175, .50, -.24], boca: [.525, .395], rosto: [.52, .27] },
  boiadeira: { alt: 318, perna: [.30, .575, .86, .74], mao: [[.44, .68], [.74, .68]], cab: [.535, .205, .76, -.16], boca: [.60, .41], rosto: [.55, .33] },
  sereia: { alt: 305, cauda: 1, perna: [.30, .60, 1, .70], mao: [[.23, .70], [.81, .47]], cab: [.45, .195, .58, -.18], boca: [.51, .42], rosto: [.48, .30] },
  cec: { alt: +(1150 * .2989).toFixed(1), perna: [.36, .502, .64, .8], mao: [[.38, .76], [.62, .76]], cab: [.488, .370, .495, -.07], boca: [.517, .546], rosto: [.502, .444] },
  prefeito: { alt: 345, perna: [.17, .475, .78, .775], mao: [[.27, .70], [.90, .39]], cab: [.405, .165, .60, -.12], boca: [.48, .385], rosto: [.48, .29], quieto: 1 },
  fuba: { alt: 300, perna: [.25, .50, .78, .905], mao: [[.24, .755], [.24, .755]], cab: [.44, .125, .62, -.05], boca: [.49, .455], rosto: [.47, .36], cega: 1 },
  bebe: { alt: 140, mao: [[.72, .60]], cab: [.40, .20, .70, -.08], boca: [.50, .47], rosto: [.42, .33] },
  cao: { alt: 165, mao: [[.655, .47]], cab: [.525, .115, .54, -.10], boca: [.655, .46], rosto: [.55, .27] }
};
const MORADORES = Object.keys(MOR); for (const k of MORADORES) { const m = MOR[k]; GENTE[k] = { alt: m.alt, perna: m.perna, mao: m.mao, cab: m.cab, boca: m.boca, rosto: m.rosto }; }
// quem já usa chapéu: o outro senta em cima dele, empilhado (x, altura da aba, largura)
for (const [k, x, y, l] of [['bone', .55, .088, .62], ['carteiro', .506, .072, .74], ['policial', .632, .072, .54], ['bombeiro', .522, .086, .56], ['enferm', .482, .072, .72], ['pizzaiolo', .508, .086, .66], ['fazendeiro', .496, .068, .52], ['salvavidas', .60, .068, .52], ['magica', .492, .040, .66], ['pipoca', .497, .052, .66], ['vovo', .50, .092, .74]]) GENTE[k].cab = [x, y, l, -.03];
const corpo = e => GENTE[e.t === 'ela' ? e.roupa : e.t], desenhoDe = e => e.t === 'ela' ? e.roupa : e.t;
const larguraG = (n, G) => G.alt * SPR[n][0] / SPR[n][1];

/* cat: movel (segura para levantar), brinq, comida, chapeu, gente, fixo
   vagas: onde alguém senta/deita; tampos: onde dá para apoiar coisas; dentro: onde coisas entram (banheira, cesta, berço) */
const T3 = (n, pts, h) => pts.map(p => { const a = pv(n, p[0], p[2]), b = pv(n, p[1], p[3]); return { x0: a[0], x1: b[0], y0: a[1], y1: b[1], h: p[4] || h }; });
const V = (t, p, o) => Object.assign({ t, p }, o);
const DEF = {
  // gente
  ...Object.fromEntries(Object.keys(MOR).map(k => [k, { cat: 'gente', mora: 1 }])),
  ela: { cat: 'gente' }, prefeito: { cat: 'gente' }, fuba: { cat: 'gente' }, bebe: { cat: 'gente' }, cao: { cat: 'gente' },
  // móveis
  cama: { cat: 'movel', frente: 'cama_f', vagas: [V('deita', pv('cama', 255, 553), { corta: pv('cama', 0, 768)[1] })], toque: (m, e) => { Som.toca('boing'); } },
  sofa: { cat: 'movel', vagas: [1118, 1227, 1337].map(x => V('senta', pv('sofa', x, 690))), tampos: T3('sofa', [[1080, 1375, 672, 700, 130]]), toque: () => Som.toca('boing') },
  sofa2: { cat: 'movel', vagas: [1128, 1227, 1327].map(x => V('senta', pv('sofa2', x, 700))), tampos: T3('sofa2', [[1090, 1365, 684, 710, 130]]), toque: () => Som.toca('boing') },
  banco_rosa: { cat: 'movel', leve: 1, vagas: [V('senta', pv('banco_rosa', 1582, 664))], tampos: T3('banco_rosa', [[1545, 1620, 652, 664, 150]]), toque: () => Som.toca('pop') },
  banco_azul: { cat: 'movel', leve: 1, vagas: [V('senta', pv('banco_azul', 1842, 664))], tampos: T3('banco_azul', [[1805, 1880, 652, 664, 150]]), toque: () => Som.toca('pop') },
  mesa: { cat: 'movel', tampos: T3('mesa', [[1600, 1822, 584, 626, 230]]), toque: () => Som.toca('bate') },
  estante: { cat: 'movel', tampos: T3('estante', [[600, 905, 974, 986, 230], [592, 908, 1096, 1100, 84], [592, 908, 1180, 1184, 74]]), toque: m => Som.toca('pop') },
  estante2: { cat: 'movel', tampos: T3('estante2', [[625, 930, 952, 964, 230], [632, 922, 1072, 1076, 90], [632, 922, 1160, 1164, 84]]), toque: m => Som.toca('pop') },
  guarda_roupa: { cat: 'movel', tampos: T3('guarda_roupa', [[1596, 1800, 146, 148, 96]]), toque: m => m.abreRoupa && m.abreRoupa() },
  banheira: { cat: 'movel', frente: 'banheira_f', agua: 1, vagas: [V('banho', pv('banheira', 2066, 352), { corta: pv('banheira', 0, 398)[1] }), V('banho', pv('banheira', 2198, 352), { corta: pv('banheira', 0, 398)[1] })], dentro: T3('banheira', [[1975, 2262, 262, 280, 190]])[0], toque: (m, e) => { Som.toca('agua'); Som.toca('bolha'); const b = m.base(e); FX.bolha(b.x, b.y - 210, 12); e.chuva = T + 1.6; } },
  berco: { cat: 'movel', frente: 'berco_f', vagas: [V('berco', pv('berco', 1214, 1108), { so: ['bebe', 'cao'] })], dentro: T3('berco', [[1100, 1335, 1090, 1104, 200]])[0], toque: (m, e) => { e.embala = T + 7; m.ninar(); } },
  luminaria: { cat: 'movel', luz: [0, -262, 150], toque: (m, e) => { e.off = !e.off; Som.toca('clique'); } },
  luminaria2: { cat: 'movel', luz: [0, -255, 150], toque: (m, e) => { e.off = !e.off; Som.toca('clique'); } },
  tapete: { cat: 'movel', chao: 1 }, tapete2: { cat: 'movel', chao: 1 },
  casinha: { cat: 'movel', toque: (m, e) => { e.acesa = !e.acesa; Som.toca(e.acesa ? 'plim' : 'clique'); const b = m.base(e); FX.brilho(b.x, b.y - 130, 8); } },
  casinha2: { cat: 'movel', toque: (m, e) => { e.acesa = !e.acesa; Som.toca(e.acesa ? 'plim' : 'clique'); const b = m.base(e); FX.brilho(b.x, b.y - 120, 8); } },
  prateleira: { cat: 'movel', parede: 1, toque: () => Som.toca('ding') },
  prat: { cat: 'movel', parede: 1, tampos: [{ x0: -185, x1: 185, y0: -70, y1: -67, h: 170 }] },
  quadro: { cat: 'movel', parede: 1, leve: 1, toque: (m, e) => { Som.toca('riso'); const b = m.base(e); FX.coracao(b.x, b.y - 60, 4); } },
  radio: { cat: 'brinq', alt: 108, toque: (m, e) => { e.toca = !e.toca; Som.toca('clique'); m.radio(e.toca); } },
  // fixos do cenário
  janela: { cat: 'fixo', parede: 1, toque: (m, e) => { e.fecha = !e.fecha; Som.toca('papel'); } },
  porta: { cat: 'fixo', parede: 1, toque: (m, e) => m.pelaPorta(e) },
  // brinquedos
  urso: { cat: 'brinq', toque: (m, e) => { Som.toca('riso'); const b = m.base(e); FX.coracao(b.x, b.y - 130, 1); } }, ursinho: { cat: 'brinq', alt: 104, toque: () => Som.toca('riso') }, coelho: { cat: 'brinq', alt: 102, toque: () => Som.toca('riso') },
  dino: { cat: 'brinq', alt: 104, toque: () => Som.toca('ronco') }, globo: { cat: 'brinq', alt: 150, toque: (m, e) => { Som.toca('giro'); e.gira = T + 1.1; } }, argolas: { cat: 'brinq', alt: 100, toque: (m, e) => Som.toca('plim') },
  carro: { cat: 'brinq', alt: 78, rodas: 1, toque: (m, e) => m.correCarro(e) }, carrinho: { cat: 'brinq', alt: 84, rodas: 1, toque: (m, e) => m.correCarro(e) },
  estrela: { cat: 'brinq', alt: 78, toque: (m, e) => { Som.toca('plim'); const b = m.base(e); FX.brilho(b.x, b.y - 40, 12); } }, bola: { cat: 'brinq', alt: 88, bola: 1, toque: (m, e) => { Som.toca('boing'); if (!e.pai) { e.vz = 620; e.vx = rnd(-160, 160); } } },
  pato: { cat: 'brinq', alt: 80, toque: () => Som.toca('pato') }, xampu: { cat: 'brinq', alt: 92, toque: (m, e) => { Som.toca('bolha'); const b = m.base(e); FX.bolha(b.x, b.y - 90, 8); } }, boia: { cat: 'brinq', toque: () => Som.toca('boing') },
  planta: { cat: 'brinq', toque: (m, e) => { Som.toca('folha'); } }, vaso: { cat: 'brinq', toque: () => Som.toca('folha') }, flor: { cat: 'brinq', inf: 1, toque: () => Som.toca('plim') },
  balao_r: { cat: 'brinq', inf: 1, voa: 1, toque: (m, e) => m.estoura(e) }, balao_a: { cat: 'brinq', inf: 1, voa: 1, toque: (m, e) => m.estoura(e) }, balao_y: { cat: 'brinq', inf: 1, voa: 1, toque: (m, e) => m.estoura(e) },
  mala: { cat: 'brinq', alt: 150, toque: () => Som.toca('zip') }, presente: { cat: 'brinq', alt: 120, toque: (m, e) => m.abrePresente(e) }, moeda: { cat: 'brinq', alt: 74, inf: 1, toque: () => Som.toca('moeda') }, chave2: { cat: 'brinq', alt: 88, toque: () => Som.toca('chave') },
  mobile: { cat: 'brinq', toque: () => Som.toca('ding') }, caixote: { cat: 'fixo', da: 'osso', larg: 250 }, pratao: { cat: 'fixo', spr: 'prato', larg: 360, dentro: { x0: -150, x1: 150, y0: -56, y1: -24, h: 170 } },
  cesta: { cat: 'brinq', alt: 170, toque: () => Som.toca('pop') }, cesta2: { cat: 'brinq', larg: 262, frente: 'cesta2_f', dentro: T3('cesta2', [[650, 885, 1392, 1400, 190]])[0], toque: () => Som.toca('pop') },
  tigela: { cat: 'brinq', toque: (m, e) => { Som.toca('pop'); m.chamaCao(e); } }, prato: { cat: 'brinq', larg: 150, tampos: [{ x0: -50, x1: 50, y0: -30, y1: -18, h: 110 }], toque: () => Som.toca('ding') },
  mochila: { cat: 'brinq', inf: 1, alt: 128, toque: () => Som.toca('zip') }, bolsa: { cat: 'brinq', inf: 1, alt: 124, toque: () => Som.toca('ding') }, varinha: { cat: 'brinq', inf: 1, alt: 126, toque: (m, e) => { Som.toca('plim'); const b = m.base(e); FX.brilho(b.x, b.y - 100, 18); for (const g of m.ents) if (DEF[g.t].gente && dist(g.x, g.y, b.x, b.y) < 420) { g.danca = T + 2.4; g.feliz = T + 2.4; } } },
  // coisas dos lugares novos
  ...Object.fromEntries(['lapis', 'tesoura', 'tintas', 'esteto', 'termometro', 'curativo', 'socorros', 'escova', 'sabonete', 'remedio2', 'escova_p', 'compras', 'sacola', 'caixa_r', 'regador', 'sementes', 'muda', 'girassol', 'concha', 'balde', 'microscopio', 'telescopio', 'telefone', 'livro', 'tubo', 'esponja', 'toalha', 'pedra'].map(k => [k, { cat: 'brinq', inf: 1, toque: (m, e) => usaCoisa(m, e) }])),
  robo: { cat: 'brinq', inf: 1, toque: (m, e) => { Som.toca('giro'); e.vx = rnd(-200, 200); const b = m.base(e); FX.brilho(b.x, b.y - 130, 6); } }, foguete2: { cat: 'brinq', inf: 1, toque: (m, e) => m.lancaFoguete(e) },
  carro_azul: { cat: 'brinq', inf: 1, rodas: 1, larg: 130, toque: (m, e) => m.correCarro(e) }, carro_rosa: { cat: 'brinq', inf: 1, rodas: 1, larg: 130, toque: (m, e) => m.correCarro(e) }, carro_verde: { cat: 'brinq', inf: 1, rodas: 1, larg: 130, toque: (m, e) => m.correCarro(e) }, locomotiva: { cat: 'brinq', inf: 1, rodas: 1, larg: 150, toque: (m, e) => m.correCarro(e) },
  ...Object.fromEntries(['queijo', 'ovo', 'cenoura', 'tomate', 'milho', 'alface', 'uva', 'laranja', 'morango', 'melancia', 'pizza', 'pipoca2'].map(k => [k, { cat: 'comida', inf: 1 }])), leite: { cat: 'comida', inf: 1, bebe: 1 },
  // bichos que passeiam
  vaca: { bicho: 1, som: 'vaca', vel: 40, larg: 214 }, cavalo: { bicho: 1, som: 'cavalo', vel: 66, larg: 226 }, porco: { bicho: 1, som: 'porco', vel: 46, larg: 160 }, cabrito: { bicho: 1, som: 'ovelha', vel: 60, larg: 150 }, ovelha: { bicho: 1, som: 'ovelha', vel: 46, larg: 150 }, galinha: { bicho: 1, som: 'galinha', vel: 58, larg: 116 }, pintinho: { bicho: 1, som: 'pintinho', vel: 62, larg: 62 }, gato: { bicho: 1, som: 'gato', vel: 70, larg: 122 }, coelho2: { bicho: 1, som: 'boing', vel: 90, larg: 98 }, arara: { bicho: 1, som: 'arara', vel: 40, larg: 104 }, capivara: { bicho: 1, som: 'ronco', vel: 34, larg: 168 }, mico: { bicho: 1, som: 'mico', vel: 84, larg: 124 }, tartaruga: { bicho: 1, som: 'pop', vel: 16, larg: 140 }, caranguejo: { bicho: 1, som: 'tic', vel: 74, larg: 100 }, peixe: { bicho: 1, som: 'bolha', vel: 0, larg: 100 },
  // lugares de sentar que já estão desenhados no cenário
  assento: { cat: 'fixo', inv: 1, w: 130, h: 110, vagas: [V('senta', [0, -58])] }, assento3: { cat: 'fixo', inv: 1, w: 250, h: 120, vagas: [-76, 0, 76].map(x => V('senta', [x, -62])) }, espreguica: { cat: 'fixo', inv: 1, w: 150, h: 110, vagas: [V('senta', [0, -44])] }, casinha_v: { cat: 'fixo', inv: 1, w: 160, h: 130, vagas: [V('senta', [0, -6], { so: ['cao', 'gato', 'coelho2'] })] }, piscina_v: { cat: 'fixo', inv: 1, agua: 1, w: 420, h: 210, vagas: [-120, 0, 120].map(x => V('banho', [x, 64], { corta: -84 })) }, lago_v: { cat: 'fixo', inv: 1, agua: 1, w: 420, h: 190, vagas: [-120, 0, 120].map(x => V('banho', [x, 116], { corta: -26 })) },
  // chapéus
  coroa: { cat: 'chapeu', larg: 100, veste: .62 }, coroa2: { cat: 'chapeu', larg: 112, veste: .70 }, chapeu_mago: { cat: 'chapeu', larg: 184, veste: 1.10 }, chapeu_rosa: { cat: 'chapeu', larg: 164, veste: 1.14 }, chapeu_marrom: { cat: 'chapeu', larg: 168, veste: 1.16 },
  // comidas
  pao: { cat: 'comida', inf: 1 }, pao2: { cat: 'comida', inf: 1, larg: 112 }, maca: { cat: 'comida', inf: 1 }, banana: { cat: 'comida', inf: 1 }, bolinho: { cat: 'comida', inf: 1 }, sorvete: { cat: 'comida', inf: 1, alt: 112 }, suco: { cat: 'comida', inf: 1, bebe: 1, alt: 98 }, mamadeira: { cat: 'comida', bebe: 1, fica: 1, alt: 104 }, osso: { cat: 'comida', inf: 1 },
  massa: { cat: 'brinq', inf: 1, larg: 112, toque: () => Som.toca('boing') }, bolo: { cat: 'movel', leve: 1, toque: (m, e) => { Som.toca('vitoria'); const b = m.base(e); FX.brilho(b.x, b.y - 230, 14); e.apaga = !e.apaga; } }
};
DEF.sofa.toque = DEF.sofa2.toque; for (const k in DEF) { const d = DEF[k]; if (d.cat === 'gente') { d.gente = 1; continue; } if (d.bicho) { d.cat = 'bicho'; d.inf = 1; } if (d.inv) { d.esc = 1; continue; } const s = SPR[d.spr || k]; if (d.spr) SPR[k] = s; d.w = d.larg || (d.alt ? d.alt * s[0] / s[1] : s[2]); d.h = d.w * s[1] / s[0]; d.esc = d.w / s[2]; }

// o que cada coisa faz quando ela toca
const USO = { regador: ['agua', 'gota'], tubo: ['bolha', 'bolha'], sabonete: ['bolha', 'bolha'], esponja: ['bolha', 'bolha'], livro: ['papel', 'brilho'], telefone: ['ding', 'nota'], microscopio: ['ding', 'brilho'], telescopio: ['plim', 'brilho'], tintas: ['pop', 'cores'], lapis: ['tic', 'cores'], girassol: ['folha', 'brilho'], muda: ['folha', 'folha'], sementes: ['folha', 'farelo'], concha: ['agua', 'brilho'], balde: ['solta', 'farelo'], tesoura: ['clique', 0], curativo: ['plim', 'coracao'], socorros: ['zip', 'coracao'], esteto: ['bate', 'coracao'], termometro: ['ding', 0], escova: ['bolha', 'bolha'], escova_p: ['bolha', 'bolha'], pedra: ['solta', 0] };
function usaCoisa(m, e) { const u = USO[e.t] || ['pop', 'brilho'], b = m.base(e), h = DEF[e.t].h; Som.toca(u[0]); if (u[1] === 'cores') { for (let i = 0; i < 12; i++) part({ spr: null, cor: sorte(['#ff5b8f', '#ffd23f', '#38a8f0', '#7bd13f', '#a86bf0']), x: b.x, y: b.y - h * .7, vx: rnd(-160, 160), vy: rnd(-260, -80), g: 420, v: .9, tam: rnd(8, 16) }); } else if (u[1] === 'nota') { for (let i = 0; i < 3; i++) FX.nota(b.x, b.y - h); } else if (u[1]) FX[u[1]](b.x, b.y - h * .7, 6); }

/* ---------- desenhar gente ----------
   x, y = onde ficam os pés. O corpo, cada perna, o rabo do cachorro e a mão do prefeito são peças separadas,
   por isso eles andam, sentam, balançam no ar e acenam de verdade. */
function quantoSenta(n, G, h) { const L = CAM[n]; if (!G.perna) return 0; const baixo = h * (1 - G.perna[3]); if (G.cauda) return baixo * .45; if (!L || !L.e) return 0; return L.s ? baixo * .40 : (L.t - L.e[5]) / SPR[n][1] * h * .62; }
function medidas(e, modo) {
  const n = desenhoDe(e), G = GENTE[n], s = SPR[n], h = G.alt, w = h * s[0] / s[1]; let ae = 0, ad = 0, se = 0, sd = 0, dy = 0, rot = 0, sy = 1, off = 0; const temPerna = CAM[n] && CAM[n].e;
  if (modo === 'senta') { off = quantoSenta(n, G, h); const b = Math.sin(T * 2.3 + e.fase) * .05; ae = .07 + b; ad = -.07 + b; }
  else if (modo !== 'pe') { }
  else if (e.pego) { const v = clamp(-(e.vxp || 0) / 2400, -.38, .38); rot = v; ae = v * .7 + Math.sin(T * 9) * .26 + .06; ad = v * .7 + Math.sin(T * 9 + 2.5) * .26 - .06; }
  else if (e.alvo && !e.pai) { const f = e.passo || 0, A = L_ANDA[n] || .22; if (temPerna) { ae = Math.sin(f) * A; ad = -Math.sin(f) * A; se = Math.max(0, Math.cos(f)) * 8; sd = Math.max(0, -Math.cos(f)) * 8; dy = Math.abs(Math.cos(f)) * 5; rot = Math.sin(f) * .028 + .03 * (e.flip || 1) * (e.flip || 1); } else { dy = Math.abs(Math.sin(f)) * 20; rot = Math.sin(f) * .05; sy = 1 + Math.sin(f * 2 + 1.5) * .025; } }
  else if ((e.salto || 0) > 4) { ae = .20; ad = -.20; }
  else if (e.danca > T) { const f = T * 8.4 + e.fase, q = Math.sin(f); rot = q * .09; dy = Math.abs(q) * 14; ae = .10 + Math.max(0, q) * .30; ad = -.10 - Math.max(0, -q) * .30; se = Math.max(0, q) * 10; sd = Math.max(0, -q) * 10; }
  else { sy = 1 + Math.sin(T * 2.1 + e.fase) * .008; rot = Math.sin(T * .9 + e.fase) * .008; }
  if (CAM[n] && CAM[n].s && modo === 'pe') { ae = clamp(ae, -.24, .24); ad = clamp(ad, -.24, .24); }
  return { n, G, w, h, k: w / s[0], ae, ad, se, sd, off, dy, rot, sy, baixo: G.perna ? h * (1 - G.perna[3]) : 0 };
}
const L_ANDA = { fitas: .19, fuba: .30, ceu: .20 };
/* A perna dobra aos poucos a partir do quadril, como se fosse de pano: não aparece emenda nem ponta. Andando, a canela encolhe um pouquinho quando o pé sobe;
   sentada (desce = quanto o corpo baixa), a coxa encurta e o sapato continua inteiro. */
function pernaDobra(c, im, q, L, k, X, Y, ang, sobe, desce, desde) {
  const z = im.width / q[2], y0 = q[1], y1 = q[1] + q[3], faixa = (de, ate, alto) => c.drawImage(im, 0, (de - y0) * z, im.width, (ate - de) * z, q[0] - q[4], 0, q[2], alto); c.save(); c.translate(X + q[4] * k, Y); c.scale(k, k); if (desde) { c.beginPath(); c.rect(-900, desde, 1800, 900); c.clip(); } // sentada de saia: a perna só aparece da barra para baixo
  if (desce) {
    const o = desce / k, m = L.sap; c.save(); c.translate(0, y0 + o); faixa(y0, L.quadril, L.quadril - y0 + 1); c.translate(0, L.quadril - y0); faixa(L.quadril, m, m - L.quadril - o + 1); c.restore(); c.translate(0, m); faixa(m, m + 9, 9); c.rotate(ang * .6); faixa(m, y1, y1 - m);
  } else if (!ang && !sobe) { c.translate(0, y0); faixa(y0, y1, y1 - y0); }
  else {
    ang = clamp(ang, -.46, .46); const u = L.u || 1, a = L.dobra, N = clamp(Math.ceil(Math.abs(ang) * q[2] * k * ZOOM * E * .5), 3, 14), t = 55 * u, d = t / N, m = Math.max(L.sap, a + 56 * u), r = 1 - Math.min(L.sap > a + 40 * u ? .45 : .22, sobe / k / (m - a)); let x = 0, y = a; c.save(); c.translate(0, y0); faixa(y0, a, a - y0 + 1); c.restore();
    for (let i = 0; i < N; i++) { const f = ang * (i + .5) / N; c.save(); c.translate(x, y); c.rotate(f); faixa(a + i * d, a + i * d + d + 5, (d + 5) * r); c.restore(); x -= Math.sin(f) * d * r; y += Math.cos(f) * d * r; }
    c.translate(x, y); c.rotate(ang); faixa(a + t, m + 2, (m + 2 - a - t) * r); c.translate(0, (m - a - t) * r); faixa(m, y1, y1 - m);
  }
  c.restore();
}
function pintaGente(c, e, x, y, modo, m) {
  if (!temGente(e.t)) return;
  if (desenhoDe(e) === 'cec') Boneca.olha(); const M = medidas(e, modo), { n, G, w, h, k } = M, s = SPR[n], L = CAM[n]; c.save(); c.translate(x, y - M.dy - (e.salto || 0)); if (e.bal > 0) { const b = Math.sin(e.bal * 26) * .07 * Math.min(1, e.bal * 2.4); c.scale(1 + b, 1 - b); }
  if (e.pego) { c.translate(0, -h * .72); c.rotate(M.rot); c.translate(0, h * .72); } else if (M.rot) c.rotate(M.rot); if (e.volta > T) { const q = 1 - (e.volta - T) / .7; c.scale(Math.cos(q * 6.283), 1); }
  c.scale(e.flip || 1, M.sy); const X = -w / 2, Y = -h;
  const peca = (nome, q, ang, sobe, desce) => { const im = prep(nome, q[2] * k); if (!im) return; c.save(); c.translate(X + q[4] * k, Y + q[5] * k - sobe + desce); c.rotate(ang); c.drawImage(im, (q[0] - q[4]) * k, (q[1] - q[5]) * k, q[2] * k, q[3] * k); c.restore(); };
  if (IMG[n + '_b'] && L && L.e) c.drawImage(prep(n + '_b', w), X, Y + M.off, w, h);
  if (L && (L.e || L.x)) {
    if (L.x) { const cao = n === 'cao', feliz = e.feliz > T || e.falando || e.aceno > T; peca(n + '_x', L.x, cao ? Math.sin(T * (feliz ? 19 : 5) + e.fase) * (feliz ? .26 : .10) : feliz ? Math.sin(T * 10) * .30 : Math.sin(T * 1.6 + e.fase) * .05, 0, M.off); }
    if (L.e) for (const [p, ang, sobe] of [['e', M.ae, M.se], ['d', M.ad, M.sd]]) {
      const q = L[p]; if (L.dobra) pernaDobra(c, prep(n + '_p' + p, q[2] * k), q, L, k, X, Y, ang, sobe, modo === 'senta' && !L.s ? M.off : 0, modo === 'senta' && L.s && L.hem ? L.hem - 40 + M.off / k : 0); else if (modo === 'senta' && !L.s) { // sentada: a coxa encurta e o pé continua do tamanho certo
        const im = prep(n + '_p' + p, q[2] * k), z = im.width / q[2], yt = L.t - q[1]; c.save(); c.translate(X + q[4] * k, Y + L.t * k); c.rotate(ang); c.drawImage(im, 0, yt * z, im.width, im.height - yt * z, (q[0] - q[4]) * k, 0, q[2] * k, (q[3] - yt) * k); c.restore(); c.drawImage(im, 0, 0, im.width, yt * z, X + q[0] * k, Y + q[1] * k + M.off, q[2] * k, yt * k - M.off + 2);
      } else peca(n + '_p' + p, q, ang, sobe, 0);
    }
    const chap = m && SPR[n + '_s'] && m.ents.some(f => f.pai === e && f.enc === 'cab' && !f.pego), b = prep(n === 'cec' && modo === 'senta' && !L.s ? Boneca.sentada() : n + (chap ? '_s' : '_c'), w); if (b) c.drawImage(b, X, Y + M.off, w, h);
  } else if (G.cauda && modo === 'senta') { const im = prep(n, w), z = im.width / s[0], hy = G.perna[3] * s[1]; c.drawImage(im, 0, (hy - 4) * z, im.width, (s[1] - hy + 4) * z, X, Y + M.off + (hy - 4) * k, w, (s[1] - hy + 4) * k * .55); c.drawImage(im, 0, 0, im.width, hy * z, X, Y + M.off, w, hy * k); }
  else c.drawImage(prep(n, w), X, Y, w, h);
  const F = FACE[n]; if (F) {
    const cara = t => { const f = F[t]; if (f) { const q = prep(n + '_' + t, f[2] * k); if (q) c.drawImage(q, X + f[0] * k, Y + M.off + f[1] * k, f[2] * k, f[3] * k); } };
    const dorme = e.dorme; if (dorme) cara('pisca'); else if (e.feliz > T) cara('feliz'); else if (T > e.prox) { cara('pisca'); if (T > e.prox + .13) e.prox = T + rnd(1.6, 5); }
    if (dorme) { if (!G.quieto) cara('boca'); } else if ((e.falando || e.mastiga > T) && Math.sin(T * (e.falando ? 19 : 14)) > -.1) cara('boca');
  }
  // chapéu e o que está na mão acompanham o corpo
  if (m) for (const f of m.ents) if (f.pai === e && !f.pego) {
    const D = DEF[f.t];
    if (f.enc === 'cab') pinta(c, f.t, X + G.cab[0] * w, Y + M.off + G.cab[1] * h, { larg: G.cab[2] * w * (D.veste || .8), ay: .92, rot: G.cab[3] || 0 });
    else if (f.enc === 'mao' && modo !== 'deita') { const q = G.mao[Math.min(f.mao || 0, G.mao.length - 1)], lado = q[0] < .5 ? -1 : 1; if (D.voa) pinta(c, f.t, X + q[0] * w, Y + M.off + q[1] * h, { larg: D.w * .86, ay: 1, rot: lado * (.52 + Math.sin(T * 1.7 + f.fase) * .05) }); else pinta(c, f.t, X + q[0] * w, Y + M.off + q[1] * h + D.h * .1, { larg: Math.min(D.w * .86, 118), ay: .5, flip: e.flip || 1 }); }
    else if (f.enc === 'boca') { pinta(c, f.t, X + G.boca[0] * w + 14, Y + M.off + G.boca[1] * h + 18, { larg: D.w * .74 * (1 - .24 * (f.mord || 0)), ay: D.bebe ? .1 : .5, rot: D.bebe ? .5 : -.12 }); }
  }
  c.restore();
}
