'use strict';
/* O CHAMADO: uma missão de cada vez. O rostinho de quem está chamando aparece em qualquer lugar; um toque leva direto para lá.
   Quando ela chega, quem chamou fica iluminado, fala com ela, e a atividade começa. */
const NOME_QUEM = { prefeito: 'Prefeito', fuba: 'Dona Fubá', prof: 'Professora', carteiro: 'Carteiro', bone: 'Léo', trancas: 'Nina', ruiva: 'Bia', caio: 'Caio', mae: 'Mãe da Bia', pai: 'Moço dos carros', vovo: 'Vovô', vovoh: 'Vovó', florista: 'Florista', pipoca: 'Pipoqueiro', medica: 'Médica', cient: 'Cientista', policial: 'Policial', bombeiro: 'Bombeiro', vet: 'Veterinária', enferm: 'Enfermeiro', vendedora: 'Vendedora', pizzaiolo: 'Pizzaiolo', cabeleira: 'Cabeleireira', fazendeiro: 'Fazendeiro', salvavidas: 'Salva-vidas', magica: 'Mágico' };
const Chamado = {
  k: 0, t: 0, ditas: 0, chave: '',
  // o que está chamando agora: a próxima parte da história ou a missão da vez
  agora() {
    if (ES.noite) return null; if (ES.historia === 'fases') { if (!ES.luz && !ES.casa && cena !== Mapa) return null; const p = Mapa.pino(); return p ? { lugar: p, fase: 1, id: 'fase' + ES.fase } : null; }
    return Missoes.vez();
  },
  // quem chamou está nesta cena?
  aqui(m) { if (ES.historia !== 'livre') return null; const v = Missoes.vez(); if (!v) return null; const l = LIC[v.id] ? LIC[v.id].lugar : v.lugar; return Missoes.lugaresDe(m).includes(l) ? Missoes.quemTem(m, v.id) || null : null; },
  onde() { // lugar do cartãozinho em cada tela
    const C = naTela(); if (C === Mapa) return { x: W / 2, y: 656, w: 500, h: 104, g: 1 }; if (C === CENAS.roupa) return W < 1150 ? { x: CENAS.roupa.meio() + 8, y: 200, w: 236, h: 84 } : { x: CENAS.roupa.meio() + 60, y: 56, w: 236, h: 84 }; return { x: W / 2 - 30, y: 54, w: 262, h: 84 };
  },
  vis() {
    const C = naTela(); if (!cena || trans || travado) return false; if (C === Mapa) { if (Mapa.saindo || Mapa.meu || Mapa.onda !== null) return false; } else if (C === CENAS.roupa) { if (!sobre || C.a && C.a.inicio || cena.emFase || !(cena === Mapa || cena instanceof Mundo)) return false; } else if (sobre || !(C instanceof Mundo) || C.emFase || C.saindo) return false;
    const m = this.agora(); if (!m) return false; if (C instanceof Mundo) { const q = this.aqui(C); if (q) { const x = q.x - C.cam; return x < 40 || x > W - 40; } if (m.fase && C.nome === (FASES[ES.fase + 1] || {}).cena && !ES.casa) return false; } return true;
  },
  toque() {
    const m = this.agora(); if (!m) return; Som.toca('certo'); this.t = 0; if (cena instanceof Mundo && !sobre) { const q = this.aqui(cena); if (q) { cena.camAlvo = clamp(q.x - W / 2, 0, Math.max(0, cena.larg - W)); dica(() => ({ x: q.x - cena.cam, y: q.y - 150 }), null, .8); return; } }
    if (sobre) { if (sobre === CENAS.roupa) CENAS.roupa.fecha(); else fechaSobre(); } if (cena === Mapa) return Mapa.vaiPara(m.lugar); if (cena.parte) cena.parte('mapa', { direto: m.lugar }); else vai('mapa', { direto: m.lugar });
  },
  // ela chegou onde estão chamando
  recebe(m, id) {
    const q = Missoes.quemTem(m, id); if (!q) return false; const L = Math.max(0, m.larg - W); m.camAlvo = clamp(q.x - W / 2, 0, L); if (m.ela) { m.ela.x = clamp(q.x - 210, 90, m.larg - 90); m.ela.y = clamp(q.y + 40, ...m.chao); m.cam = clamp(m.ela.x - W * .4, 0, L); } m.foco = { q, t: T };
    roteiro(async f => {
      await pausa(f, 800); q.feliz = T + 3; await fala(f, 'ajuda_' + (1 + UID % 3), q); if (cena !== m || sobre) return; dica(() => ({ x: q.x - m.cam, y: q.y - 150 }), null, .5); const t0 = T; await espera(f, () => T - Math.max(t0, atividade) > 4.5 && !dedos.size); if (cena === m && !sobre && !trans && m.foco && m.foco.q === q && m.ents.includes(q)) Missoes.toque(m, q); // se ela ficar só olhando, começa sozinho
    }); return true;
  },
  // escurece de leve em volta de quem chamou, até ela tocar nele ou ir brincar com outra coisa
  veu(c, dt) {
    const m = cena, F = m instanceof Mundo && !sobre && m.foco; if (!F || !m.ents.includes(F.q) || m.emFase || this.aqui(m) !== F.q) { if (F) m.foco = null; this.vk = 0; return; }
    if (T - F.t > 26 || atividade > F.t + 1 && T - F.t > 12) F.sai = 1; this.vk = lerp(this.vk || 0, F.sai ? 0 : 1, 1 - Math.exp(-dt * 4)); if (F.sai && this.vk < .02) { m.foco = null; return; } const b = m.base(F.q), x = b.x - m.cam, h = m.alt(F.q), y = b.y - h * .5, z = 8, w = Math.ceil(W / z) + 1; if (!this.lona || this.lona.width !== w) { this.lona = document.createElement('canvas'); this.lona.width = w; this.lona.height = 90; }
    const g = this.lona.getContext('2d'), r = h * .98 / z; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, 90); g.fillStyle = `rgba(28,14,92,${.46 * this.vk})`; g.fillRect(0, 0, w, 90); g.globalCompositeOperation = 'destination-out'; const f = g.createRadialGradient(x / z, y / z, 0, x / z, y / z, r); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.7, 'rgba(0,0,0,.95)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, w, 90); c.imageSmoothingEnabled = true; c.drawImage(this.lona, 0, 0, w * z, 720);
  },
  // de tempos em tempos o vaga-lume lembra, com carinho
  lembra(dt) {
    const m = this.agora(), ch = m ? m.id + '@' + (naTela() && naTela().nome || '') : ''; if (!m) { this.t = 0; return; } if (this.ult !== m.id) { this.ult = m.id; this.ditas = 0; this.t = 0; } if (!this.vis() || falante || legenda) return; this.t += dt; const lim = [45, 100, 200][Math.min(2, this.ditas)];
    if (this.t > lim && T - atividade > 1.5) { this.t = 0; this.ditas++; this.pula = T + 2.4; fala(null, naTela() === CENAS.roupa ? 'vem_roupa' : m.fase ? 'guia_mapa' : 'vem_' + m.lugar).catch(() => { }); }
  },
  cartao(c) {
    const m = this.agora(), P = this.onde(); if (!m) return; const v = this.pula > T ? Math.sin((this.pula - T) * 13) * .06 : 0, z = 1 + Math.sin(T * 3.4) * .018 + v, h = P.h, w = P.w, r = h * .5; c.save(); c.translate(P.x, P.y); c.scale(z * (this.bot.ap ? .95 : 1), z * (this.bot.ap ? .95 : 1)); luz(c, 0, 0, w * .62, '255,236,120', .55 + Math.sin(T * 4) * .14);
    const bx = w / 2 - r - 2, ch = [m.id, m.quem, m.lugar, w, h, m.quem ? !!IMG[m.quem] : Mapa.pinoIc(), Math.round(E * 100), document.fonts ? document.fonts.status : 0].join(); if (this.ch_ !== ch) { // o cartão parado é desenhado uma vez só
      const e = E * 1.06, l = document.createElement('canvas'); l.width = Math.ceil((w + 40) * e); l.height = Math.ceil((h + 40) * e); const g = l.getContext('2d'); g.scale(e, e); g.translate(w / 2 + 20, h / 2 + 20); g.imageSmoothingQuality = 'high'; rr(g, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, r + 7); g.fillStyle = '#fff'; g.fill(); caixa(g, -w / 2, -h / 2, w, h, r, '#ffe45c', 5, true); Mapa.carinha(g, m, -w / 2 + r + 2, 0, r - 4); const tx = (-w / 2 + r * 2 + bx - r) / 2 + 4, esp = bx - r - (-w / 2 + r * 2) - 4;
      if (P.g) { const n = m.fase ? LUG[m.lugar].n : NOME_QUEM[m.quem] || LUG[m.lugar].n; g.font = `400 38px ${FONTE}`; const a = Math.min(38, 38 * esp / g.measureText(n).width * .94); letra(g, n, tx, -17, a, '#fff', COR, .2); g.font = `600 25px ${FONTE2}`; const t = m.fase ? 'Vamos lá?' : 'está chamando você!', b = Math.min(25, 25 * esp / g.measureText(t).width); g.font = `600 ${b}px ${FONTE2}`; g.fillStyle = COR; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, tx, 25); } else letra(g, 'Vem!', tx, 2, Math.min(36, esp * .42), '#fff', COR, .2); this.lc_ = l; this.ch_ = ch;
    }
    c.drawImage(this.lc_, -w / 2 - 20, -h / 2 - 20, w + 40, h + 40); bala(c, bx, 0, r - 8 + Math.sin(T * 6) * 2, '#7bd13f', false); setinha(c, bx + 3 + Math.sin(T * 6) * 3, 0, r * 1.02, 'd');
    c.restore();
  }
};
Chamado.bot = b_({ x: 0, y: 0, r: 40, vis: () => Chamado.vis(), acao: () => Chamado.toque() });
Chamado.bot.dentro = function (x, y) { if (!this.vis()) return false; const P = Chamado.onde(); return Math.abs(x - P.x) < P.w / 2 + 12 && Math.abs(y - P.y) < P.h / 2 + 12; };
Chamado.bot.desenha = function (c) { if (this.vis()) Chamado.cartao(c); };
