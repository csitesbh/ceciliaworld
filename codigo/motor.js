'use strict';
/* Motor do jogo: tela, toque, desenho, sons, voz e animação. */
const H = 720; let W = 1600, E = 1;
const tela = document.getElementById('tela'), cx = tela.getContext('2d', { alpha: false });
const COR = '#2e1610';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const sorte = a => a[Math.floor(Math.random() * a.length)];
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EASE = { li: t => t, io: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), out: t => 1 - (1 - t) ** 3, volta: t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
let T = 0, VEL = 1, ZOOM = 1;

/* ---------- guardar ---------- */
const CHAVE = 'cecilia-vila-1', VERSAO = '2026-12-30';
const NOVO = () => ({ v: 1, historia: 'inicio', fase: 0, rodada: 0, casa: null, roupa: 'cec', chapeu: null, mala: [], moveis: [], mundos: {}, noite: false, usado: 0, ultima: Date.now(), dormiu: 0, ajustes: {}, diario: [], bonecas: [], qual: 0, luz: false, moedas: 0, comprou: {}, feitas: {}, nivel: {}, serie: {}, aqui: 'casa', carro: null, caoLimpo: 0, dono: 0, nomeCao: '' });
let ES = NOVO();
const Guarda = {
  le() { try { const t = localStorage.getItem(CHAVE); if (t) { const o = JSON.parse(t); if (o && o.v === 1) { if (o.vj !== VERSAO) this.copia(t); ES = atualiza(Object.assign(NOVO(), o), o); ES.vj = VERSAO; } } } catch (e) { } },
  // uma cópia do progresso fica guardada antes de cada versão nova e antes de apagar tudo
  copia(t) { try { const x = t || localStorage.getItem(CHAVE); if (x && x.length > 420) localStorage.setItem(CHAVE + '-copia', JSON.stringify({ d: Date.now(), t: x })); } catch (e) { } },
  temCopia() { try { const c = JSON.parse(localStorage.getItem(CHAVE + '-copia')); return c && c.t ? new Date(c.d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''; } catch (e) { return ''; } },
  volta() { try { const o = JSON.parse(JSON.parse(localStorage.getItem(CHAVE + '-copia')).t); if (!o || o.v !== 1) return false; ES = atualiza(Object.assign(NOVO(), o), o); ES.vj = VERSAO; this.grava(); return true; } catch (e) { return false; } },
  grava() { try { ES.ultima = Date.now(); localStorage.setItem(CHAVE, JSON.stringify(ES)); } catch (e) { } },
  zera() { if (ES.casa) this.copia(); const a = ES.ajustes; ES = NOVO(); ES.ajustes = a; ES.vj = VERSAO; this.grava(); },
  anota(t) { ES.diario.push([Date.now(), t]); if (ES.diario.length > 120) ES.diario.splice(0, ES.diario.length - 120); }
};
// quem já jogava a versão anterior continua de onde parou, com a cidade acesa e um presentinho em moedas
function atualiza(n, o) {
  if (o.luz !== undefined) return n; const comecou = o.fase > 0 || o.historia === 'livre' || o.casa; n.luz = !!comecou; n.moedas = comecou ? 10 + (o.fase | 0) * 3 : 0; if (comecou && o.historia === 'fases' && !o.casa) n.luz = false; delete n.mundos.rua; delete n.mundos.padaria; n.comprou = {}; const L = o.bonecas || [], igual = b => b && b.c && b.c[0] === 'heroi' && b.b && b.b[0] === 'heroi' && b.s && b.s[0] === 'heroi';
  // o que ela já tinha escolhido continua sendo dela (menos a roupa de heroína que vinha pronta)
  L.forEach((b, i) => { if (i === 0 && igual(b) && L.length === 1) { L[0] = { ...b, c: ['dia', 0], b: ['dia', 0], s: ['dia', 0], h: ['flor', 0] }; return; } for (const c of ['c', 'b', 's', 'h', 'k', 'e']) if (b[c]) n.comprou[c + '_' + b[c][0]] = 1; if (b.k && b.k[1] === 7) n.comprou.arco = 1; }); return n;
}
const aj = k => ES.ajustes[k] !== undefined ? ES.ajustes[k] : CONFIG[k];
const limpaNome = t => (t || '').toLocaleUpperCase('pt-BR').normalize('NFC').replace(/[^A-ZÀ-Ü]/g, '').slice(0, 10);
const NOME = () => { const n = limpaNome(aj('nome')); return n.length >= 2 ? n : 'CECÍLIA'; };
const Nome = () => { const n = NOME(); return n[0] + n.slice(1).toLocaleLowerCase('pt-BR'); };

/* ---------- imagens ---------- */
const IMG = {}, PREP = new Map(), NOMES = Object.keys(SPR).concat(Object.keys(PECA));
// os cenários grandes chegam depois que o jogo já abriu; se ela entrar antes, o jogo espera só aquele
const DEPOIS = new Set('bone trancas ruiva caio mae pai vovo vovoh carteiro florista pipoca medica prof cient policial bombeiro vet enferm vendedora pizzaiolo cabeleira fazendeiro salvavidas magica'.split(' '));
const TARDE = n => n.startsWith('f_') || n.startsWith('k_') || n.startsWith('casat_') || n.startsWith('rc_') || (DEPOIS.has(n.replace(/_(boca|c|feliz|pd|pe|pisca)$/, '')) && !/_m$/.test(n)), PEND = {}, SCR = {};
// no jogo publicado, os desenhos e as vozes que chegam depois vêm em pacotinhos (PACOTES diz em qual cada um está)
const roteirinho = u => SCR[u] = SCR[u] || new Promise(ok => { const t = n => { const e = document.createElement('script'); e.src = u; e.onload = () => ok(1); e.onerror = () => { e.remove(); n ? setTimeout(() => t(n - 1), 2500) : (delete SCR[u], ok(0)); }; document.head.appendChild(e); }; t(2); });
const pegaUm = async n => {
  if (window.PACOTES && PACOTES[n]) { for (let i = 0; i < 5 && !(window.EMBUTIDO && EMBUTIDO[n]) && !await roteirinho(PACOTES[n]); i++) await new Promise(r => setTimeout(r, 3000)); if (!(window.EMBUTIDO && EMBUTIDO[n])) { delete PEND[n]; return; } } // internet caiu: fica sem o desenho por enquanto e tenta de novo na próxima vez
  await carrega([n]); if (window.EMBUTIDO) delete EMBUTIDO[n];
};
const garante = l => Promise.all((l || []).filter(n => SPR[n] && !IMG[n]).map(n => PEND[n] = PEND[n] || pegaUm(n)));
const respiro = () => new Promise(r => setTimeout(r, 30));
// um morador só aparece quando todas as partes dele já chegaram
const GENTE_OK = new Set(), partesDe = t => ['', '_b', '_c', '_s', '_x', '_pe', '_pd', '_boca', '_feliz', '_pisca'].map(s => t + s).filter(n => SPR[n]);
const temGente = t => !DEPOIS.has(t) || GENTE_OK.has(t) || (partesDe(t).every(n => IMG[n]) && !!GENTE_OK.add(t));
const chega_ = async (f, t) => { if (!temGente(t)) await garante(partesDe(t)); if (f.morta) throw new Cancelado(); }; // espera o morador ficar pronto antes de ele entrar em cena
const chamaGente = l => { for (const t of l) if (!temGente(t)) garante(partesDe(t)); };
async function carregaResto() {
  const v = window.VOZES_RESTO || []; let k = 0; const l = NOMES.filter(TARDE).sort((a, b) => (DEPOIS.has(b.split('_')[0]) ? 1 : 0) - (DEPOIS.has(a.split('_')[0]) ? 1 : 0));
  for (let i = 0; i < l.length; i++) { if (!IMG[l[i]]) { await garante([l[i]]); await respiro(); } if (i % 14 === 13 && k < v.length) await roteirinho(v[k++]); } while (k < v.length) { await roteirinho(v[k++]); await respiro(); }
}
function carrega(nomes, prog) {
  let n = 0;
  return Promise.all(nomes.map(k => new Promise(ok => {
    const i = new Image(); const fim = () => { n++; prog && prog(n / nomes.length); ok(); };
    i.onload = () => { IMG[k] = i; fim(); };
    i.onerror = () => { // se faltar um desenho, o jogo continua com uma caixinha no lugar
      const s = SPR[k] || (PECA[k] ? PECA[k].slice(2) : [80, 80]), c = document.createElement('canvas'); c.width = s[0]; c.height = s[1]; const g = c.getContext('2d');
      if (k === 'capa') { const l = g.createLinearGradient(0, 0, 0, s[1]); [[0, '#1c1450'], [.3, '#4540a2'], [.55, '#8a55a6'], [.56, '#2f6a38'], [1, '#123326']].forEach(q => l.addColorStop(...q)); g.fillStyle = l; g.fillRect(0, 0, s[0], s[1]); IMG[k] = c; return fim(); } // sem a abertura, fica o céu
      g.fillStyle = '#ffd9a8'; g.strokeStyle = COR; g.lineWidth = 6; g.beginPath(); g.rect(4, 4, s[0] - 8, s[1] - 8); g.fill(); g.stroke(); IMG[k] = c; console.warn('faltou a imagem', k); fim();
    };
    i.src = (window.EMBUTIDO && EMBUTIDO[k]) || 'img/' + k + '.webp';
  })));
}
const alt = n => SPR[n][2] * SPR[n][1] / SPR[n][0];
// versão já reduzida para o tamanho da tela: fica nítido e leve
function prep(n, larg) {
  const s = SPR[n], px = Math.max(2, Math.round(larg * E * ZOOM)); if (!IMG[n]) return null;
  if (px >= s[0] * .82) return IMG[n];
  const passo = px < 80 ? 4 : 16, q = Math.ceil(px / passo) * passo, k = n + '@' + q; let c = PREP.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = q; c.height = Math.max(1, Math.round(q * s[1] / s[0]));
  let fonte = IMG[n], fw = s[0], fh = s[1];
  while (fw > q * 2.2) { const m = document.createElement('canvas'); m.width = Math.round(fw / 2); m.height = Math.max(1, Math.round(fh / 2)); const mg = m.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(fonte, 0, 0, m.width, m.height); fonte = m; fw = m.width; fh = m.height; }
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(fonte, 0, 0, c.width, c.height);
  if (PREP.size > 760) PREP.delete(PREP.keys().next().value); PREP.set(k, c); return c;
}
// desenha com a âncora embaixo no centro (ax, ay mudam isso)
function pinta(c, n, x, y, o = {}) {
  const s = SPR[n]; if (!s) return; const e = o.esc || 1, w = (o.larg || s[2]) * e, h = w * s[1] / s[0], im = prep(n, w); if (!im) return;
  const ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? 1 : o.ay; const simples = !o.rot && !o.flip && !o.sx && !o.sy;
  if (o.alfa !== undefined) { if (o.alfa <= 0) return; c.globalAlpha *= o.alfa; }
  if (simples) c.drawImage(im, x - w * ax, y - h * ay, w, h);
  else { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale((o.flip || 1) * (o.sx || 1), o.sy || 1); c.drawImage(im, -w * ax, -h * ay, w, h); c.restore(); }
  if (o.alfa !== undefined) c.globalAlpha = o.alfa ? c.globalAlpha / o.alfa : 1;
}
// o dedo está em cima do desenho? (lx, ly medidos a partir da base no centro)
function toca(n, lx, ly, folga = 0, esc = 1) {
  const s = SPR[n]; if (!s) return false; const w = s[2] * esc, h = w * s[1] / s[0], u = lx + w / 2, v = ly + h;
  if (u < -folga || v < -folga || u > w + folga || v > h + folga) return false; const m = s[4]; if (!m) return u >= 0 && v >= 0 && u <= w && v <= h;
  const cols = s[3], nib = Math.ceil(cols / 4), rows = m.length / nib, cel = w / cols, r = Math.ceil(folga / cel), cxi = Math.floor(u / cel), cyi = Math.floor(v / (h / rows));
  for (let j = cyi - r; j <= cyi + r; j++) { if (j < 0 || j >= rows) continue; for (let i = cxi - r; i <= cxi + r; i++) { if (i < 0 || i >= cols) continue; if ((i - cxi) ** 2 + (j - cyi) ** 2 > r * r + 1) continue; if (parseInt(m[j * nib + (i >> 2)], 16) & (8 >> (i & 3))) return true; } }
  return false;
}

/* ---------- formas no mesmo traço ---------- */
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function caixa(c, x, y, w, h, r, cor, traco = 5, sombra = true) {
  r = Math.max(r, Math.min(w, h) * .24); rr(c, x, y, w, h, r); c.fillStyle = cor; c.fill();
  if (sombra) { c.save(); c.clip(); c.fillStyle = 'rgba(120,0,70,.15)'; c.fillRect(x, y + h - Math.min(18, h * .16), w, 40); const q = Math.min(w, h, 130); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x + q * .27, y + q * .17, q * .13, q * .062, -.5, 0, 7); c.fill(); c.restore(); }
  rr(c, x, y, w, h, r); c.strokeStyle = COR; c.lineWidth = traco + 1.5; c.lineJoin = 'round'; c.stroke();
}
// bolinha brilhante, no jeito das letras da logo (fica pronta na memória para não pesar)
const BALAS = new Map();
function bala(c, x, y, r, cor, adesivo = true) {
  r = Math.round(r * 2) / 2; const e = E * ZOOM, k = r + cor + adesivo + e.toFixed(3), m = r + 12; let b = BALAS.get(k); if (!b) { b = document.createElement('canvas'); b.width = b.height = Math.ceil(m * 2 * e); const g = b.getContext('2d'); g.scale(e, e); fazBala(g, m, m, r, cor, adesivo); if (BALAS.size > 80) BALAS.delete(BALAS.keys().next().value); BALAS.set(k, b); } c.drawImage(b, x - m, y - m, b.width / e, b.height / e);
}
function fazBala(c, x, y, r, cor, adesivo) {
  if (adesivo) { c.beginPath(); c.arc(x, y, r + 8.5, 0, 7); c.fillStyle = '#fff'; c.fill(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = cor; c.fill(); c.save(); c.clip(); c.fillStyle = escurece(cor, .2); c.beginPath(); c.rect(x - r, y - r, r * 2, r * 2); c.moveTo(x + r * 1.02, y - r * .17); c.arc(x, y - r * .17, r * 1.02, 0, 6.2832); c.closePath(); c.fill('evenodd');
  c.fillStyle = 'rgba(255,255,255,.72)'; c.beginPath(); c.ellipse(x - r * .46, y - r * .55, r * .25, r * .135, -.72, 0, 7); c.fill(); c.beginPath(); c.arc(x - r * .74, y - r * .2, r * .06, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = COR; c.lineWidth = Math.max(4.5, r * .125); c.stroke();
}
const FONTE = '"Titan One", Fredoka, "Baloo 2", system-ui, sans-serif', FONTE2 = 'DynaPuff, Fredoka, "Baloo 2", system-ui, sans-serif';
const escurece = (cor, k = .24) => { const m = /^#(..)(..)(..)$/.exec(cor); return m ? '#' + m.slice(1).map((h, i) => Math.round(parseInt(h, 16) * (1 - k) + [120, 0, 60][i] * k * .5).toString(16).padStart(2, '0')).join('') : cor; };
function letra(c, t, x, y, tam, cor = '#fff', borda = COR, larg = .2, alinha = 'center') {
  tam *= .94; c.font = `400 ${tam}px ${FONTE}`; c.textAlign = alinha; c.textBaseline = 'middle'; c.lineJoin = 'round'; y -= tam * .035;
  if (borda) { c.strokeStyle = borda; c.lineWidth = tam * (larg + .03); c.strokeText(t, x, y); if (tam > 34 && cor[0] === '#') { c.fillStyle = cor === '#fff' || cor === '#ffffff' ? '#ffd3e8' : escurece(cor); c.fillText(t, x, y + tam * .022); c.fillStyle = cor; c.fillText(t, x, y - tam * .030); return; } } c.fillStyle = cor; c.fillText(t, x, y);
}
const LUZ_C = new Map(); // cada cor de brilho é desenhada uma vez só, para o jogo ficar leve
function luz(c, x, y, r, cor = '255,232,130', a = .8) {
  if (!(r > 0) || !(a > 0)) return; let s = LUZ_C.get(cor); if (!s) { s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${cor},1)`); g.addColorStop(.45, `rgba(${cor},.42)`); g.addColorStop(1, `rgba(${cor},0)`); q.fillStyle = g; q.fillRect(0, 0, 128, 128); if (LUZ_C.size > 60) LUZ_C.clear(); LUZ_C.set(cor, s); }
  const v = c.globalAlpha, q = c.imageSmoothingQuality; c.globalAlpha = v * Math.min(1, a); c.imageSmoothingQuality = 'low'; c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = v; c.imageSmoothingQuality = q;
}
function balao(c, x, y, w, h, bx, by) { // balão de fala com biquinho
  const px = clamp(bx, x + 62, x + w - 62); c.lineJoin = 'round'; c.beginPath(); c.moveTo(px - 26, y + h - 8); c.lineTo(bx, by); c.lineTo(px + 26, y + h - 8); c.closePath(); c.fillStyle = '#fff'; c.strokeStyle = COR; c.lineWidth = 6; c.stroke();
  caixa(c, x, y, w, h, 34, '#fff', 6, false); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px - 22, y + h - 6); c.lineTo(bx + (px - bx) * .06, by - 8); c.lineTo(px + 22, y + h - 6); c.closePath(); c.fill();
}

/* ---------- tempo: esperas, movimentos e roteiros ---------- */
class Cancelado extends Error { }
const esperas = [], movs = [];
let ficha = { morta: false };
function roteiro(fn) { ficha.morta = true; const f = ficha = { morta: false }; Promise.resolve().then(() => fn(f)).catch(e => { if (!(e instanceof Cancelado)) { console.error(e); } }); return f; }
const espera = (f, cond) => new Promise((ok, nao) => esperas.push({ f, cond, ok, nao }));
const pausa = (f, ms) => { const fim = T + ms / 1000; return espera(f, () => T >= fim); };
const move = (ms, fn, curva = EASE.io) => new Promise(ok => movs.push({ t: 0, d: Math.max(.001, ms / 1000), fn, curva, ok }));
function tempo(dt) {
  T += dt;
  for (let i = movs.length - 1; i >= 0; i--) { const m = movs[i]; m.t += dt; const k = Math.min(1, m.t / m.d); try { m.fn(m.curva(k), k); } catch (x) { console.error(x); movs.splice(i, 1); m.ok(); continue; } if (k >= 1) { movs.splice(i, 1); m.ok(); } }
  for (let i = esperas.length - 1; i >= 0; i--) { const e = esperas[i]; if (!e) continue; if (e.f && e.f.morta) { esperas.splice(i, 1); e.nao(new Cancelado()); } else { let v = false; try { v = e.cond(); } catch (x) { console.error(x); v = true; } if (v) { esperas.splice(i, 1); e.ok(v); } } }
}

/* ---------- faíscas, corações, folhas... ---------- */
let parts = [];
function part(o) { if (parts.length > 170) parts.shift(); parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, v: 1, t: 0, tam: 30, rot: 0, vr: 0, spr: 'brilho', mundo: true }, o)); }
const FX = {
  brilho(x, y, n = 8, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 260); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 160, v: rnd(.5, 1), tam: rnd(16, 38), vr: rnd(-4, 4), ...o }); } },
  coracao(x, y, n = 3, o = {}) { for (let i = 0; i < n; i++) part({ spr: 'coracao', x: x + rnd(-40, 40), y, vx: rnd(-30, 30), vy: rnd(-150, -80), v: rnd(.9, 1.4), tam: rnd(24, 42), ...o }); },
  nota(x, y, o = {}) { part({ spr: 'nota', x: x + rnd(-20, 20), y, vx: rnd(-40, 40), vy: rnd(-110, -70), v: 1.5, tam: rnd(26, 38), rot: rnd(-.3, .3), ...o }); },
  folha(x, y, n = 8) { for (let i = 0; i < n; i++) part({ spr: 'folha', x: x + rnd(-70, 70), y: y + rnd(-50, 40), vx: rnd(-60, 60), vy: rnd(-40, 30), g: 130, v: rnd(1.2, 2), tam: rnd(20, 34), rot: rnd(6), vr: rnd(-3, 3) }); },
  bolha(x, y, n = 6, o = {}) { for (let i = 0; i < n; i++) part({ spr: 'bolha', x: x + rnd(-80, 80), y: y + rnd(-20, 20), vx: rnd(-30, 30), vy: rnd(-120, -50), v: rnd(1.2, 2.4), tam: rnd(14, 44), ...o }); },
  gota(x, y, n = 8) { for (let i = 0; i < n; i++) part({ spr: 'gota', x: x + rnd(-10, 10), y, vx: rnd(-170, 170), vy: rnd(-300, -120), g: 700, v: rnd(.5, .9), tam: rnd(10, 18) }); },
  farelo(x, y, n = 5) { for (let i = 0; i < n; i++) part({ spr: null, cor: sorte(['#e8a44c', '#f7cd86', '#c97a30']), x, y, vx: rnd(-110, 110), vy: rnd(-160, -40), g: 700, v: .6, tam: rnd(5, 10) }); },
  confete(n = 60, o = {}) { for (let i = 0; i < n; i++) part({ spr: null, conf: 1, cor: sorte(['#ff5b8f', '#ffd23f', '#38a8f0', '#7bd13f', '#a86bf0', '#ff8f3f']), x: rnd(W), y: rnd(-260, -10), vx: rnd(-40, 40), vy: rnd(120, 260), g: 30, v: rnd(2, 3.6), tam: rnd(12, 22), rot: rnd(6), vr: rnd(-7, 7), mundo: false, ...o }); },
  poeira(x, y, n = 4) { for (let i = 0; i < n; i++) part({ spr: null, cor: 'rgba(255,248,230,.85)', x: x + rnd(-26, 26), y, vx: rnd(-90, 90), vy: rnd(-50, -10), v: .4, tam: rnd(9, 20) }); }
};
function andaParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.v) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } }
function pintaParts(c, mundo) {
  for (const p of parts) {
    if (!!p.mundo !== mundo) continue; const k = p.t / p.v, a = k > .65 ? (1 - k) / .35 : 1, s = k < .15 ? k / .15 : 1; c.globalAlpha = clamp(a, 0, 1);
    if (p.spr) pinta(c, p.spr, p.x, p.y, { larg: p.tam * s + .01, ay: .5, rot: p.rot || .0001 });
    else if (p.conf) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.rot * 1.7)); c.fillStyle = p.cor; c.fillRect(-p.tam / 2, -p.tam / 3, p.tam, p.tam * .66); c.restore(); }
    else { c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.tam / 2 * s, 0, 7); c.fill(); }
  }
  c.globalAlpha = 1;
}

/* ---------- sons feitos na hora (não precisa de arquivo) ---------- */
const Som = {
  ctx: null, ef: null, mu: null, atual: null, prox: 0, pos: 0, abaixa: 1,
  liga() {
    if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); } catch (e) { return; } const c = this.ctx; this.ef = c.createGain(); this.mu = c.createGain(); this.vz = c.createGain(); const comp = c.createDynamicsCompressor(); this.ef.connect(comp); this.mu.connect(comp); this.vz.connect(comp); comp.connect(c.destination); this.volumes(); const b = this.rui = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { });
  },
  volumes() { if (!this.ctx) return; this.ef.gain.value = aj('volumeEfeitos') * .8; this.mu.gain.setTargetAtTime(aj('volumeMusica') * .34 * this.abaixa, this.ctx.currentTime, .12); this.vz.gain.value = aj('volumeVoz') * 1.3; },
  tom(f, d = .15, o = {}) { const c = this.ctx; if (!c) return; const t = (o.t || 0) + c.currentTime, os = c.createOscillator(), g = c.createGain(); os.type = o.tipo || 'triangle'; os.frequency.setValueAtTime(f, t); if (o.ate) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.ate), t + d); const v = o.vol === undefined ? .35 : o.vol; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.atq || .008)); g.gain.exponentialRampToValueAtTime(.0008, t + d); os.connect(g); g.connect(o.saida || this.ef); os.start(t); os.stop(t + d + .03); },
  chiado(d = .15, o = {}) { const c = this.ctx; if (!c) return; const t = (o.t || 0) + c.currentTime, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.rui; s.loop = true; f.type = o.tipo || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.ate) f.frequency.exponentialRampToValueAtTime(o.ate, t + d); f.Q.value = o.q || 1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .25, t + (o.atq || .01)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(o.saida || this.ef); s.start(t, Math.random()); s.stop(t + d + .03); },
  toca(n) { if (!this.ctx) return; const f = this.S[n]; if (f) try { f.call(this); } catch (e) { } },
  S: {
    pop() { this.tom(420, .09, { ate: 760, tipo: 'sine', vol: .4 }); }, solta() { this.tom(330, .1, { ate: 190, tipo: 'sine', vol: .4 }); this.chiado(.05, { f: 500, vol: .15 }); },
    plim() { [0, 4, 7, 12].forEach((s, i) => this.tom(660 * 2 ** (s / 12), .3, { t: i * .06, vol: .25 })); }, nota1() { this.tom(784, .25, { vol: .28 }); },
    certo() { [0, 4, 7, 12, 16].forEach((s, i) => this.tom(523 * 2 ** (s / 12), .4, { t: i * .075, vol: .27 })); this.chiado(.5, { f: 6000, vol: .05, t: .2 }); },
    vitoria() { [0, 0, 0, 4, 7, 4, 7, 12].forEach((s, i) => this.tom(523 * 2 ** (s / 12), .32, { t: [0, .12, .24, .36, .5, .64, .76, .9][i], vol: .3 })); [0, 4, 7].forEach(s => this.tom(262 * 2 ** (s / 12), .9, { t: .9, vol: .16 })); },
    opa() { this.tom(420, .14, { ate: 330, tipo: 'sine', vol: .3 }); this.tom(330, .2, { ate: 262, tipo: 'sine', vol: .3, t: .15 }); },
    moeda() { this.tom(988, .08, { tipo: 'square', vol: .1 }); this.tom(1319, .34, { tipo: 'square', vol: .1, t: .08 }); }, chave() { [0, 5, 9, 12].forEach((s, i) => this.tom(1200 * 2 ** (s / 12), .2, { t: i * .05, vol: .14 })); },
    boing() { this.tom(180, .34, { ate: 420, tipo: 'sine', vol: .45 }); this.tom(420, .2, { ate: 200, tipo: 'sine', vol: .2, t: .16 }); }, passo() { this.chiado(.05, { f: 320, vol: .13, q: 2 }); },
    porta() { this.chiado(.3, { f: 300, ate: 700, vol: .14, q: 6 }); this.tom(140, .12, { t: .28, vol: .3 }); }, bate() { [0, .2, .4].forEach(t => { this.tom(150, .09, { t, ate: 90, vol: .6, tipo: 'sine' }); this.chiado(.03, { t, f: 900, vol: .2 }); }); },
    latido() { [0, .22].forEach(t => { this.tom(520, .12, { t, ate: 230, tipo: 'sawtooth', vol: .2 }); this.chiado(.09, { t, f: 900, vol: .24 }); }); }, ganido() { this.tom(700, .3, { ate: 1100, tipo: 'sine', vol: .2 }); this.tom(1100, .25, { ate: 620, tipo: 'sine', vol: .2, t: .28 }); },
    pato() { [0, .16].forEach(t => this.tom(480, .11, { t, ate: 300, tipo: 'sawtooth', vol: .2 })); }, ovelha() { for (let i = 0; i < 7; i++) this.tom(i % 2 ? 330 : 372, .09, { t: i * .07, tipo: 'sawtooth', vol: .1 }); }, bebe() { [660, 880, 760, 990].forEach((f, i) => this.tom(f, .13, { t: i * .13, ate: f * 1.2, tipo: 'sine', vol: .25 })); },
    buzina() { this.tom(440, .16, { tipo: 'square', vol: .09 }); this.tom(554, .16, { tipo: 'square', vol: .09 }); this.tom(440, .3, { tipo: 'square', vol: .09, t: .22 }); this.tom(554, .3, { tipo: 'square', vol: .09, t: .22 }); }, motor() { this.tom(90, .7, { ate: 160, tipo: 'sawtooth', vol: .12 }); },
    agua() { this.chiado(.6, { f: 900, ate: 2400, vol: .2, q: .8 }); }, chuva() { this.chiado(2.4, { f: 5200, vol: .1, q: .4, atq: .3 }); }, bolha() { [0, .09, .2].forEach(t => this.tom(rnd(500, 900), .09, { t, ate: rnd(1000, 1500), tipo: 'sine', vol: .18 })); },
    nhac() { this.chiado(.08, { f: 1800, vol: .3, q: 2 }); this.chiado(.07, { f: 1300, vol: .25, t: .13 }); }, clique() { this.tom(900, .04, { tipo: 'square', vol: .08 }); }, folha() { this.chiado(.4, { f: 4200, ate: 1800, vol: .14 }); }, fogo() { this.chiado(.6, { f: 420, ate: 1400, vol: .3, q: .7 }); },
    ding() { this.tom(1568, .7, { vol: .25, tipo: 'sine' }); this.tom(2093, .5, { vol: .1, tipo: 'sine', t: .02 }); }, giro() { for (let i = 0; i < 9; i++) this.tom(500 + i * 55, .05, { t: i * i * .008, vol: .12 }); }, papel() { this.chiado(.25, { f: 3000, ate: 5200, vol: .16 }); }, zip() { this.tom(240, .28, { ate: 1100, tipo: 'sawtooth', vol: .07 }); this.chiado(.28, { f: 1500, ate: 4200, vol: .12 }); },
    riso() { [0, .11, .22, .35].forEach((t, i) => this.tom([780, 900, 840, 980][i], .1, { t, ate: [900, 820, 960, 860][i], tipo: 'sine', vol: .22 })); }, voa() { this.chiado(.5, { f: 500, ate: 2600, vol: .15 }); }, fogos() { this.tom(300, .5, { ate: 1400, tipo: 'sine', vol: .1 }); this.chiado(.7, { t: .5, f: 1400, ate: 400, vol: .28 }); for (let i = 0; i < 6; i++) this.tom(rnd(900, 2200), .16, { t: .55 + i * .07, vol: .1 }); },
    vaca() { this.tom(170, .75, { ate: 118, tipo: 'sawtooth', vol: .16, atq: .1 }); this.tom(255, .7, { ate: 178, tipo: 'triangle', vol: .12, atq: .1 }); }, porco() { [0, .16, .3].forEach(t => { this.chiado(.1, { t, f: 420, vol: .3, q: 5 }); this.tom(150, .09, { t, ate: 110, tipo: 'sawtooth', vol: .1 }); }); }, gato() { this.tom(620, .5, { ate: 860, tipo: 'triangle', vol: .2, atq: .06 }); this.tom(860, .3, { t: .3, ate: 480, tipo: 'triangle', vol: .16 }); }, cavalo() { for (let i = 0; i < 8; i++) this.tom(900 - i * 62, .09, { t: i * .07, ate: 780 - i * 58, tipo: 'sawtooth', vol: .09 }); }, galinha() { [0, .12, .24, .42].forEach((t, i) => this.tom(i === 3 ? 820 : 560, i === 3 ? .22 : .07, { t, ate: i === 3 ? 520 : 440, tipo: 'square', vol: .08 })); }, pintinho() { [0, .13, .26].forEach(t => this.tom(1900, .07, { t, ate: 2500, tipo: 'sine', vol: .14 })); }, arara() { [0, .2].forEach(t => { this.tom(900, .15, { t, ate: 1300, tipo: 'sawtooth', vol: .08 }); this.chiado(.12, { t, f: 2400, vol: .08 }); }); }, mico() { [0, .1, .2, .3].forEach(t => this.tom(1300, .08, { t, ate: 1900, tipo: 'triangle', vol: .12 })); }, golfinho() { for (let i = 0; i < 6; i++) this.tom(1500 + (i % 2) * 700, .07, { t: i * .07, ate: 2300 - (i % 2) * 500, tipo: 'sine', vol: .12 }); }, sirene() { for (let i = 0; i < 4; i++) this.tom(i % 2 ? 880 : 660, .3, { t: i * .3, tipo: 'triangle', vol: .15 }); }, caixa() { this.tom(1568, .1, { tipo: 'square', vol: .07 }); this.tom(2093, .3, { t: .09, tipo: 'square', vol: .07 }); this.chiado(.12, { f: 5200, vol: .1, t: .02 }); }, palma() { this.chiado(.07, { f: 1700, vol: .5, q: .8 }); },
    ronco() { this.tom(110, .5, { ate: 80, tipo: 'sawtooth', vol: .035 }); }, violao() { [0, 4, 7, 12, 16].forEach((s, i) => this.tom(196 * 2 ** (s / 12), .9, { t: i * .045, vol: .22 })); }, tic() { this.tom(1200, .03, { vol: .12 }); }
  },
  // músicas curtinhas compostas para o jogo; a de dormir é "Brilha, brilha, estrelinha" (domínio público)
  M: {
    vila: { bpm: 208, baixo: [0, 5, 7, 0, 9, 5, 7, 0], mel: '4.7.9.7.|9.C.9.5.|7.B.E.B.|C..74...|9.C.G.C.|9.5.9.C.|B.9.7.2.|0.4.0...', claps: 0 },
    casa: { bpm: 176, baixo: [0, 9, 5, 7, 0, 9, 5, 0], mel: '7...4.7.|9...4...|5.9.C.9.|B...7...|7.4.0.4.|C...9...|5.7.9.B.|C.......', claps: 0 },
    padaria: { bpm: 216, baixo: [5, 0, 7, 0, 5, 2, 7, 0], mel: '9.C.9.C.|7.4.7.4.|B.E.B.7.|C...7...|9.9.C.C.|2.5.9.5.|7.B.E.B.|C...C...', claps: 0 },
    festa: { bpm: 252, baixo: [0, 0, 5, 7, 9, 5, 7, 0], mel: 'C.G.C.E.|C.C.7.7.|9.C.F.C.|B.E.B.7.|C.G.C.G.|9.F.C.9.|B.B.E.E.|C.C.C...', claps: 1 },
    noite: { bpm: 100, baixo: [0, 5, 0, 7, 0, 0, 5, 0], mel: '0077|997.|5544|220.|7755|442.|7755|442.|0077|997.|5544|220.', passos: 4, suave: 1, bx: [0, 5, 5, 0, 0, 7, 0, 7, 0, 5, 5, 0] }
  },
  musica(n) { if (this.atual === n) return; this.atual = n; this.pos = 0; if (this.ctx) this.prox = this.ctx.currentTime + .1; },
  tique() {
    const c = this.ctx, m = this.M[this.atual]; if (!c || !m || c.state !== 'running' || document.hidden) return; if (this.prox < c.currentTime - .3) this.prox = c.currentTime + .05;
    const V = { 0: 0, 2: 2, 4: 4, 5: 5, 7: 7, 9: 9, B: 11, C: 12, E: 14, G: 16, F: 17 };
    while (this.prox < c.currentTime + .25) {
      const p = m.passos || 8, comp = m.mel.split('|'), i = this.pos % (comp.length * p), b = Math.floor(i / p), s = i % p, ch = comp[b][s], d = 60 / m.bpm, t = this.prox - c.currentTime, bx = (m.bx || m.baixo)[b % (m.bx || m.baixo).length];
      if (ch && ch !== '.') this.tom(523 * 2 ** (V[ch] / 12), m.suave ? .9 : .32, { t, saida: this.mu, vol: m.suave ? .34 : .42, tipo: m.suave ? 'sine' : 'triangle' });
      if (s === 0 || (!m.suave && s === 4)) this.tom(131 * 2 ** (bx / 12) * (bx > 6 ? .5 : 1), m.suave ? 1.4 : .5, { t, saida: this.mu, vol: .5, tipo: 'sine' });
      if (!m.suave && s % 4 === 2) [0, 4, 7].forEach(q => this.tom(262 * 2 ** ((bx > 6 ? bx - 12 : bx) / 12) * 2 ** ((bx === 9 || bx === 2 ? [0, 3, 7][[0, 4, 7].indexOf(q)] : q) / 12), .16, { t, saida: this.mu, vol: .13 }));
      if (m.claps && s % 4 === 2) this.chiado(.07, { t, saida: this.mu, f: 1900, vol: .3 });
      this.prox += d; this.pos++;
    }
  }
};
setInterval(() => Som.tique(), 90);

/* ---------- voz: gravada pelo papai > arquivo da pasta sons > voz do aparelho ---------- */
let legenda = null;
const Voz = {
  grav: {}, bd: null, no: null, vez: 0,
  abre() { return new Promise(ok => { try { const r = indexedDB.open('cecilia-vozes', 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => { this.bd = r.result; const t = this.bd.transaction('v').objectStore('v'), k = t.getAllKeys(), v = t.getAll(); v.onsuccess = () => { (k.result || []).forEach((n, i) => this.grav[n] = v.result[i]); ok(); }; v.onerror = () => ok(); }; r.onerror = () => ok(); setTimeout(ok, 1500); } catch (e) { ok(); } }); },
  salva(n, b) { this.grav[n] = b; try { this.bd.transaction('v', 'readwrite').objectStore('v').put(b, n); } catch (e) { } },
  apaga(n) { delete this.grav[n]; try { this.bd.transaction('v', 'readwrite').objectStore('v').delete(n); } catch (e) { } },
  // se faltar alguma fala pronta, a voz do aparelho fala no lugar, com altura e velocidade de cada um
  tom: { prefeito: [.7, .95], fuba: [1.75, .84], guia: [1.3, 1], num: [1.3, .9], bone: [1.8, 1.05], trancas: [2, 1], ruiva: [1.95, 1.08], caio: [1.7, 1], mae: [1.35, 1], pai: [.75, 1], vovo: [.6, .85], vovoh: [1.6, .82], carteiro: [.9, 1.08], florista: [1.6, 1.05], pipoca: [1, 1.1], medica: [1.2, .98], prof: [1.3, 1], cient: [1.25, 1.05], policial: [1.25, 1], bombeiro: [.9, 1.05], vet: [1.35, 1], enferm: [1, 1], vendedora: [1.4, 1.05], pizzaiolo: [.8, 1.08], cabeleira: [1.45, 1.08], fazendeiro: [.7, .92], salvavidas: [1.05, 1.08], magica: [1.1, 1] },
  // vozes prontas, uma para cada personagem (js/vozes.js)
  pronta(quem, texto) { const V = window.VOZES; if (!V) return null; const q = quem === 'num' ? 'guia' : quem, s = V[q + '|' + texto] || V['guia|' + texto]; if (!s) return null; const b = atob(s), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); return u.buffer; },
  cala() { this.vez++; try { speechSynthesis.cancel(); } catch (e) { } if (this.no) { try { this.no.stop(); } catch (e) { } this.no = null; } },
  async toca(chave, texto, quem) {
    this.cala(); const vez = this.vez, est = 420 + texto.length * 66; Som.abaixa = .35; Som.volumes(); let fim, ok = new Promise(r => fim = r), lim = est;
    try {
      let dado = this.grav[chave]; const pr = !dado && !CONFIG.vozesGravadas.some(a => a.replace(/\.\w+$/, '') === chave) && aj('volumeVoz') > 0 && Som.ctx ? this.pronta(quem, texto) : null; const arq = !dado && CONFIG.vozesGravadas.find(a => a.replace(/\.\w+$/, '') === chave);
      if (aj('volumeVoz') > 0 && (dado || arq || pr) && Som.ctx) {
        const buf = await Som.ctx.decodeAudioData(pr ? pr : dado ? await dado.arrayBuffer() : await (await fetch('sons/' + arq)).arrayBuffer()); if (vez !== this.vez) return;
        const s = this.no = Som.ctx.createBufferSource(); s.buffer = buf; s.connect(Som.vz); s.onended = () => fim(); s.start(); lim = buf.duration * 1000 + 500;
      } else if (aj('volumeVoz') > 0 && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(texto), vs = speechSynthesis.getVoices(), fem = !['prefeito', 'pai', 'vovo', 'carteiro', 'pipoca', 'caio', 'bone', 'bombeiro', 'enferm', 'pizzaiolo', 'fazendeiro', 'cient', 'magica'].includes(quem), br = vs.filter(x => /pt[-_]BR/i.test(x.lang)), v = (fem ? br.find(x => /femin|female|maria|francisca|luciana|fernanda|thalita|let[ií]cia|google/i.test(x.name)) : br.find(x => /mascul|male|daniel|antonio|felipe|ricardo/i.test(x.name) && !/female/i.test(x.name))) || vs.find(x => /pt[-_]BR/i.test(x.lang) && x.localService) || vs.find(x => /pt[-_]BR/i.test(x.lang)) || vs.find(x => /^pt/i.test(x.lang)), k = this.tom[quem] || this.tom.guia;
        u.lang = 'pt-BR'; if (v) u.voice = v; u.pitch = k[0]; u.rate = k[1]; u.volume = clamp(aj('volumeVoz'), 0, 1); const ini = performance.now(), resta = () => Math.max(0, est / VEL - (performance.now() - ini)); u.onend = () => performance.now() - ini > est * .22 / VEL ? fim() : setTimeout(fim, resta()); u.onerror = e => vez !== this.vez ? fim() : setTimeout(fim, resta()); this.ultima = u; speechSynthesis.speak(u); lim = vs.length ? est * 2.4 : est;
      }
    } catch (e) { }
    setTimeout(() => fim(), lim / VEL); await ok; if (vez === this.vez) { Som.abaixa = 1; Som.volumes(); }
  }
};
const LETRA_NOME = { A: 'á', B: 'bê', C: 'cê', D: 'dê', E: 'é', F: 'éfe', G: 'gê', H: 'agá', I: 'í', J: 'jóta', K: 'cá', L: 'éle', M: 'ême', N: 'êne', O: 'ó', P: 'pê', Q: 'quê', R: 'érre', S: 'ésse', T: 'tê', U: 'ú', V: 'vê', W: 'dáblio', X: 'xís', Y: 'ípsilon', Z: 'zê' };
const semAcento = l => l.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let falante = null;
// fala(ficha, 'chave', personagem, {n: 'dois'})
async function fala(f, chave, quem, troca) {
  let t = CONFIG.falas[chave]; if (chave.startsWith('letra_')) t = LETRA_NOME[chave.slice(6).toUpperCase()] || chave.slice(6); if (!t) t = chave;
  t = t.replace(/\{nome\}/g, Nome()).replace(/\{vila\}/g, aj('vila')).replace(/\{cidade\}/g, aj('cidade') || 'Cidade Vagalume'); if (troca) for (const k in troca) t = t.replace('{' + k + '}', troca[k]);
  const niv = sobre ? 1 : 0; if (falante) falante.falando = false; falante = quem || null; if (quem) quem.falando = true; const ch = chave.split('_')[0], dono = quem && VOZ_DE[quem.t], num = ch === 'letra' || ch === 'num' || ch === 'ossos'; const voz = ch === 'mor' ? chave.split('_')[1] : dono || (num ? 'num' : VOZ_DE[ch] || 'guia'); const leg = legenda = { t: t[0].toLocaleUpperCase('pt-BR') + t.slice(1), quem: voz, ini: T };
  await Voz.toca(chave, t, voz); if (quem && falante === quem) { quem.falando = false; falante = null; } if (legenda === leg) legenda.fim = T + .5; if ((sobre ? 1 : 0) > niv) await new Promise(r => baixo.fecha.push(r)); if (f && f.morta) throw new Cancelado();
}
const VOZ_DE = { prefeito: 'prefeito', fuba: 'fuba' };
const conta = (f, n, quem) => fala(f, 'num_' + n, quem);
const elogio = (f, quem) => fala(f, 'muito_bem_' + (1 + Math.floor(rnd(3))), quem);

/* ---------- botões redondos ---------- */
class Botao {
  constructor(o) { Object.assign(this, { x: 80, y: 80, r: 54, ic: 'i_ok', cor: '#5cc8e8', vis: () => true, pulsa: () => false, ap: 0 }, o); }
  px() { const x = typeof this.x === 'function' ? this.x() : this.x; return x < 0 ? W + x : x; } py() { const y = typeof this.y === 'function' ? this.y() : this.y; return y < 0 ? H + y : y; }
  dentro(x, y) { return this.vis() && dist(x, y, this.px(), this.py()) < this.r + 16; }
  desenha(c) {
    if (!this.vis()) return; const x = this.px(), y = this.py(), p = this.pulsa() ? 1 + Math.sin(T * 6) * .07 : 1, r = this.r * p * (this.ap ? .9 : 1);
    if (this.pulsa()) luz(c, x, y, r * 2, '255,236,140', .75); bala(c, x, y, r, this.cor);
    if (this.desenho) this.desenho(c, x, y, r); else pinta(c, this.ic, x, y, { larg: r * (this.ic === 'i_seta' ? 1.5 : 1.24), ay: .5, flip: this.flip || undefined });
  }
}

/* ---------- guia: vaga-lume e mãozinha ---------- */
const Guia = {
  x: -80, y: 200, ax: 0, ay: 0, on: false, dica: null, t: 0,
  vai(x, y) { this.on = true; this.ax = x; this.ay = y; }, some() { this.on = false; },
  // mostra o gesto: arrastar de um ponto a outro, ou tocar
  mostra(fn, espera = 7) { this.dica = { fn, desde: T, espera }; }, mexeu() { if (this.dica) this.dica.desde = T; }, limpa() { this.dica = null; },
  desenha(c, dt) {
    if (this.on || this.x > -70) { const tx = this.on ? this.ax + Math.sin(T * 1.7) * 14 : -120, ty = this.on ? this.ay + Math.sin(T * 2.6) * 12 : -100; this.x = lerp(this.x, tx, 1 - Math.pow(.03, dt)); this.y = lerp(this.y, ty, 1 - Math.pow(.03, dt)); luz(c, this.x, this.y + 14, 90, '255,240,130', .75 + Math.sin(T * 5) * .12); const b = Math.sin(T * 40) * .5; pinta(c, 'vl_asa', this.x - 8, this.y + 4, { ax: 1, ay: .8, rot: .3 + b, larg: 48 }); pinta(c, 'vl_asa', this.x + 8, this.y + 4, { ax: 1, ay: .8, rot: -.3 - b, flip: -1, larg: 48 }); pinta(c, 'vl_corpo', this.x, this.y + 46, { larg: 66 }); }
    const d = this.dica; if (!d) return; const q = T - d.desde; if (q < d.espera) return; const g = d.fn(); if (!g) return; const k = ((q - d.espera) % 2.2) / 2.2, a = Math.min(1, k * 8, (1 - k) * 8);
    let x = g.x, y = g.y; if (g.ate) { const m = EASE.io(clamp((k - .2) / .6, 0, 1)); x = lerp(g.x, g.ate.x, m); y = lerp(g.y, g.ate.y, m); } const ap = g.ate ? 1 : 1 - .16 * Math.max(0, Math.sin(k * 12.56));
    if (!g.ate) { c.strokeStyle = `rgba(255,255,255,${a * .8})`; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 20 + (k * 2 % 1) * 46, 0, 7); c.stroke(); } pinta(c, 'mao', x + 10, y - 8, { ax: .42, ay: 0, esc: .92 * ap, alfa: a });
  }
};

/* ---------- cenas e troca com estrelinha ---------- */
let cena = null, trans = null, travado = false;
/* celular e guarda-roupa abrem por cima: o jogo de baixo fica parado e volta igualzinho */
let sobre = null, baixo = null; const naTela = () => sobre || cena;
function abreSobre(nome, arg = {}) {
  if (trans || !cena) return false; if (sobre) { if (sobre.sai) sobre.sai(); } else { solta_tudo(); Voz.cala(); baixo = { ficha, esperas: esperas.splice(0), movs: movs.splice(0), parts, guia: { on: Guia.on, ax: Guia.ax, ay: Guia.ay, dica: Guia.dica }, musica: Som.atual, fecha: [] }; ficha = { morta: false }; parts = []; Guia.limpa(); Guia.some(); const f = baixo.foto = document.createElement('canvas'); f.width = Math.round(W / 3); f.height = 240; f.getContext('2d').drawImage(tela, 0, 0, f.width, f.height); }
  legenda = null; Som.toca('voa'); sobre = CENAS[nome]; sobre.t0 = T; sobre.entra(Object.assign({ sobre: 1 }, arg)); if (sobre.pronta) sobre.pronta(arg); return true;
}
function fechaSobre() {
  if (!sobre) return; if (sobre.sai) sobre.sai(); solta_tudo(); Voz.cala(); ficha.morta = true; esperas.splice(0).forEach(e => { try { e.nao(new Cancelado()); } catch (x) { } }); movs.splice(0); const b = baixo; sobre = null; baixo = null; esperas.push(...b.esperas); movs.push(...b.movs); ficha = b.ficha; parts = b.parts; legenda = null; Guia.on = b.guia.on; Guia.ax = b.guia.ax; Guia.ay = b.guia.ay; Guia.dica = b.guia.dica; Guia.mexeu(); Som.musica(b.musica); Som.toca('solta'); b.fecha.forEach(r => r()); if (cena.voltou) cena.voltou(); Guarda.grava();
}
const CENAS = {};
function vai(nome, arg, rapido) {
  if (sobre) fechaSobre(); if (trans && trans.k < 1) return Promise.resolve(false); const t = trans = { k: 0 }; ficha.morta = true; Guia.limpa(); Som.toca('voa'); solta_tudo();
  return new Promise(ok => {
    move(rapido ? 1 : 330, v => t.k = Math.min(v, .999), EASE.io).then(() => { const pr = CENAS[nome].precisa; return pr ? garante(typeof pr === 'function' ? pr(arg || {}) : pr) : 0; }).then(() => {
      if (cena && cena.sai) cena.sai(); Voz.cala(); legenda = null; parts = []; Guia.some(); cena = CENAS[nome]; cena.nome = nome; if (cena.entra) cena.entra(arg || {}); Guarda.grava(); t.k = 1;
      return move(rapido ? 1 : 380, v => t.k = 1 + v, EASE.io);
    }).then(() => { if (trans !== t) return ok(false); trans = null; if (cena.pronta) cena.pronta(arg || {}); ok(true); });
  });
}
function pintaTrans(c) {
  if (!trans) return; const espera_ = trans.k > .99 && trans.k < 1 ? performance.now() - (trans.ms = trans.ms || performance.now()) : 0; const k = trans.k < 1 ? 1 - trans.k : trans.k - 1, R = Math.hypot(W, H) * .62 * k; c.fillStyle = '#4b2a7a'; c.beginPath(); c.rect(0, 0, W, H); const n = 10, X = W / 2, Y = H / 2; if (R > 2) { for (let i = 0; i <= n * 2; i++) { const a = -i / n * Math.PI - Math.PI / 2 + k, r = i % 2 ? R * .72 : R * 1.12; c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r); } c.closePath(); } c.fill();
  if (espera_ > 450) { const a = Math.min(1, (espera_ - 450) / 400), t = performance.now() / 1000; c.globalAlpha = a; ['#ff5fa6', '#ffc93f', '#38a8f0'].forEach((cor, i) => { const s = Math.max(0, Math.sin(t * 5 - i * .8)); c.fillStyle = cor; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(X + (i - 1) * 62, Y - s * 34, 19, 0, 7); c.fill(); c.stroke(); }); c.globalAlpha = 1; } // lugar ainda chegando pela internet
}

/* ---------- dedo ---------- */
const dedos = new Map(); let botAp = null;
function ponto(ev) { const r = tela.getBoundingClientRect(); if (deitado) return [(ev.clientY - r.top) / r.height * W, (r.right - ev.clientX) / r.width * H]; return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
function solta_tudo() { const C = naTela(); for (const p of dedos.values()) if (C && C.solta && !p.bot) try { C.solta(p); } catch (e) { } dedos.clear(); if (botAp) { botAp.ap = 0; botAp = null; } }
tela.addEventListener('pointerdown', ev => {
  ev.preventDefault(); Som.liga(); atividade = T; if (dedos.size >= 3 || trans || !cena) return; const [x, y] = ponto(ev); const p = { id: ev.pointerId, x, y, x0: x, y0: y, t0: T, vx: 0, vy: 0, lt: performance.now(), and: 0 }; try { tela.setPointerCapture(ev.pointerId); } catch (e) { }
  Guia.mexeu(); if (!travado) for (const b of botoesDaTela().reverse()) if (b.dentro(x, y)) { p.bot = b; b.ap = 1; botAp = b; dedos.set(p.id, p); if (b.desce) b.desce(p); return; } dedos.set(p.id, p); const C = naTela(); if (!travado && C.baixa) C.baixa(p);
});
tela.addEventListener('pointermove', ev => {
  const p = dedos.get(ev.pointerId); if (!p) return; const [x, y] = ponto(ev), n = performance.now(), d = Math.max(4, n - p.lt) / 1000; p.vx = lerp(p.vx, (x - p.x) / d, .35); p.vy = lerp(p.vy, (y - p.y) / d, .35); p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y; p.lt = n; p.and = Math.max(p.and, dist(x, y, p.x0, p.y0)); if (p.bot) return; const C = naTela(); if (C && C.arrasta) C.arrasta(p);
});
function subiu(ev) { const p = dedos.get(ev.pointerId); if (!p) return; dedos.delete(ev.pointerId); if (performance.now() - p.lt > 90) p.vx = p.vy = 0; if (p.bot) { const b = p.bot; b.ap = 0; botAp = null; if (b.sobe) b.sobe(p); if (ev.type === 'pointerup' && b.dentro(p.x, p.y) && !travado && !trans && b.acao) { Som.toca('pop'); b.acao(p); } return; } const C = naTela(); if (C && C.solta) C.solta(p); }
tela.addEventListener('pointerup', subiu); tela.addEventListener('pointercancel', subiu); tela.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.target === tela) e.preventDefault(); }, { passive: false });

/* ---------- legenda ---------- */
function pintaLegenda(c) {
  if (!legenda || !aj('legendas')) return; const l = legenda; if (l.fim && T > l.fim) { legenda = null; return; } const a = Math.min(1, (T - l.ini) * 7, l.fim ? (l.fim - T) * 4 : 1); if (a <= 0) return;
  c.save(); c.globalAlpha = a; let tam = 31; c.font = `600 ${tam}px ${FONTE2}`; let w = c.measureText(l.t).width; const C = naTela(), lx = C && C.legendaX ? C.legendaX() : W / 2, max = C && C.legendaMax ? C.legendaMax() : Math.min(W - 330, 1050); if (w > max) { tam = Math.max(C && C.legendaMax ? 17 : 21, tam * max / w); c.font = `600 ${tam}px ${FONTE2}`; w = c.measureText(l.t).width; } const topo = C && C.legendaTopo, y = topo ? 46 : H - 42 - (C && C.gav ? C.gav.k * 178 : 0);
  rr(c, lx - w / 2 - 30, y - 29, w + 60, 58, 29); c.fillStyle = 'rgba(255,252,244,.94)'; c.fill(); c.strokeStyle = COR; c.lineWidth = 4; c.stroke(); c.fillStyle = COR; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l.t, lx, y + 2); c.restore();
}

/* ---------- laço principal ---------- */
let ultimo = 0, atividade = 0, quadros = 0, pesado = 0;
let deitado = false;
function ajusta() {
  let cw = Math.max(1, innerWidth), ch = Math.max(1, innerHeight); const toque = navigator.maxTouchPoints > 0; deitado = toque && ch > cw * 1.02; const st = tela.style; if (deitado) { st.width = ch + 'px'; st.height = cw + 'px'; st.transformOrigin = '0 0'; st.transform = `translate(${cw}px,0) rotate(90deg)`; [cw, ch] = [ch, cw]; } else { st.width = st.height = st.transform = ''; }
  const d = devicePixelRatio || 1, ph = Math.max(300, Math.min(Math.round(ch * d), pesado > 1 ? 720 : 1100)); const e = ph / H; W = Math.max(700, cw / ch * H); if (Math.abs(e - E) > .001) { PREP.clear(); } E = e; tela.width = Math.round(W * E); tela.height = ph; document.body.classList.toggle('empe', deitado || ch > cw * 1.02); document.body.classList.toggle('largo', !toque); if (cena && cena.mudou) cena.mudou(); if (sobre && sobre.mudou) sobre.mudou();
}
addEventListener('resize', ajusta); addEventListener('orientationchange', () => setTimeout(ajusta, 200));
let lentos = 0;
function quadro(t) {
  requestAnimationFrame(quadro); let dt = (t - ultimo) / 1000; ultimo = t; if (!(dt > 0) || document.hidden) return; if (dt > .034 && quadros > 90) { if (++lentos > 150 && pesado < 2) { pesado = 2; lentos = 0; ajusta(); } } else if (lentos > 0) lentos -= .5; dt = Math.min(dt, .05); quadros++;
  try { for (let i = 0; i < VEL; i++) { tempo(dt); andaParts(dt); const C = naTela(); if (C && C.anda) C.anda(dt); } if (!sobre) relogio(dt * VEL); desenhaTudo(dt); falhas = 0; } catch (e) { socorro(e); }
}
// se algo der errado num cenário, ela volta para o mapa em vez de a tela travar
let falhas = 0;
function socorro(e) { if (!falhas) console.error('erro no quadro:', e && e.stack || e); if (sobre && falhas > 20) { falhas = 0; try { fechaSobre(); } catch (x) { sobre = null; } } if (++falhas > 25 && !trans && cena && cena.nome !== 'mapa') { falhas = 0; if (ES.mundos[cena.nome]) { cena.semGuardar = true; delete ES.mundos[cena.nome]; ES.novos = ES.moveis.slice(); } if (cx.reset) cx.reset(); vai(ES.historia === 'fases' || ES.historia === 'livre' ? 'mapa' : 'menu', {}); } }
// o celular aparece em qualquer lugar
const botoesDaTela = () => { const C = naTela(), l = (C && C.botoes || []).slice(); if (typeof BotCel !== 'undefined' && !sobre && cena) l.push(BotCel); if (typeof Chamado !== 'undefined') l.push(Chamado.bot); return l; };
function desenhaTudo(dt) {
  const C = naTela(); if (!C) return; cx.setTransform(E, 0, 0, E, 0, 0); cx.globalAlpha = 1; C.pinta(cx, dt); if (typeof Chamado !== 'undefined') { Chamado.veu(cx, dt); Chamado.lembra(dt); } for (const b of botoesDaTela()) b.desenha(cx); if (typeof Moedas !== 'undefined') Moedas.pinta(cx, dt); Guia.desenha(cx, dt); pintaParts(cx, false); pintaLegenda(cx); pintaTrans(cx);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { Guarda.grava(); solta_tudo(); try { Voz.cala(); Som.ctx && Som.ctx.suspend(); } catch (e) { } } else { ultimo = performance.now(); try { Som.ctx && Som.ctx.resume(); } catch (e) { } } });
addEventListener('unhandledrejection', e => { if (e.reason instanceof Cancelado) e.preventDefault(); });
addEventListener('pagehide', () => { if (cena && cena.guarda) cena.guarda(); Guarda.grava(); });
