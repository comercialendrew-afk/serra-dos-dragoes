// Campanha: regiões, fases, missões, Santuário e progresso permanente.
const FORT = {
  id: 'fortaleza', name: 'Fortaleza do Caçador', level: 'Final', fav: 'night', dragon: {}, enemy: {}, special: 'salaman', alt: 'skeleton', hp: 1, text: 'A Rainha está acorrentada nestas muralhas.',
  pts: [[-27, 1], [-18, 1], [-12, -6], [-3, -9], [3, -3], [-4, 3], [-8, 9], [3, 10], [11, 5], [10, -4], [18, -7]],
  col: { path: 0xb7a99c, low: 0x5d6468, high: 0x474e57, rock: 0x7b7f8a, top: 0xb9bcc6, pool: 0x2f5a78 },
  sky: ['#2a2748', '#d98a6a'], fog: 0x9c7a80, sun: 0xffc9a0, amb: 0xc8c4ea, gnd: 0x5a4a55, prop: 'spike', propCol: 0x3a3d48,
};
const CUME = {
  id: 'cume', name: 'Cume da Tempestade', level: 'Final', fav: 'thunder', dragon: {}, enemy: {}, special: 'yeti', alt: 'skeleton', hp: 1, text: 'O ponto mais alto da serra, onde a tempestade nunca para.',
  pts: [[-27, 0], [-19, 1], [-13, 7], [-5, 9], [-2, 2], [-7, -4], [0, -9], [8, -7], [7, 1], [12, 8], [19, 4]],
  col: { path: 0xc4b09a, low: 0x8f8450, high: 0x6d6070, rock: 0x625e7c, top: 0xe6e0f4, pool: 0x5a58b8 },
  sky: ['#2a2358', '#c48aa6'], fog: 0x917a9e, sun: 0xffd9c4, amb: 0xcfc6f6, gnd: 0x5c4c66, prop: 'pine', propCol: 0x4a4f72,
};
const GRUTA = {
  id: 'gruta', name: 'Grutas de Cristal', level: 'Final', fav: 'ice', dragon: {}, enemy: {}, special: 'wraith', alt: 'skeleton', hp: 1, text: 'O coração oco da serra. A única luz vem dos cristais.',
  pts: [[-27, -3], [-19, -4], [-13, 3], [-15, 9], [-5, 9], [-2, 1], [-7, -7], [2, -9], [8, -4], [6, 5], [13, 9], [19, 3]],
  col: { path: 0xb4acd0, low: 0x3d7484, high: 0x35597c, rock: 0x56668c, top: 0x9ad8e8, pool: 0x2fc4e0 },
  sky: ['#0a1230', '#3f83a8'], fog: 0x3d6c8c, sun: 0xdcecff, amb: 0xb4d8f6, gnd: 0x34486c, prop: 'mushroom', propCol: 0x9a4fd0,
};
const COVIL = {
  id: 'covil', name: 'Covil do Devorador', level: 'Final', fav: 'night', dragon: {}, enemy: {}, special: 'wraith', alt: 'skeleton', hp: 1, text: 'Um vale sem sol, coberto de ossos. Aqui dorme quem encomendou os ovos.',
  pts: [[-27, 2], [-19, 1], [-14, -6], [-6, -9], [0, -4], [-5, 2], [-11, 7], [-2, 10], [6, 7], [5, -1], [11, -7], [18, -3]],
  col: { path: 0xd0bcae, low: 0x6a565a, high: 0x4e3d47, rock: 0x6a5a66, top: 0xe0d2be, pool: 0x8e1826 },
  sky: ['#1a0814', '#c04a34'], fog: 0x7c403e, sun: 0xffcdb0, amb: 0xe8d0d8, gnd: 0x5e383e, prop: 'spike', propCol: 0x3a2c34,
};
const PLACES = [FORT, CUME, GRUTA, COVIL, ...CAP2.mapas, ...CAP3.mapas, ...CAP4.mapas], mapById = id => PLACES.find(m => m.id === id) || MAPS.find(m => m.id === id);

Object.assign(ENEMIES, {
  gking:    { name: 'Rei Goblin', hp: 800, speed: .95, armor: 1, gold: 90, imm: [], boss: true, steal: 2, text: 'Chefe da Serra. Chama goblins a cada 8 segundos.', hint: 'Ele chama goblins sem parar. Ataques que pegam muita gente ajudam.' },
  icegiant: { name: 'Gigante do Gelo', hp: 1150, speed: .8, armor: 2, gold: 100, imm: ['ice'], boss: true, steal: 2, text: 'Chefe do Pico. Congela o dragão mais próximo por 4 segundos.', hint: 'Imune ao gelo, e congela seus dragões. Não dependa de um só.' },
  lich:     { name: 'Lich do Brejo', hp: 1050, speed: .9, armor: 0, gold: 110, imm: ['poison'], boss: true, steal: 2, text: 'Chefe do Pântano. Levanta esqueletos e cura quem está perto.', hint: 'Imune ao veneno. Levanta esqueletos, então mire nele primeiro.' },
  salalord: { name: 'Senhor Salamandra', hp: 1450, speed: .85, armor: 4, gold: 130, imm: ['fire'], weak: ['thunder'], boss: true, steal: 2, text: 'Chefe da Cratera. Com metade da vida, fica furioso e dispara.', hint: 'Imune ao fogo. Com metade da vida ele acelera; guarde um poder para essa hora.' },
});
Object.assign(ENEMIES, {
  warden: { name: 'Carcereiro', hp: 1500, speed: .85, armor: 3, gold: 140, imm: ['thunder'], boss: true, steal: 2, text: 'Chefe da Fortaleza. Toca o sino e a tropa inteira dispara por 3 segundos.', hint: 'Imune ao raio. Quando o sino toca, todos correm: gelo e um poder guardado seguram a tropa.' },
  iron: { name: 'Dragão de Ferro', hp: 2100, speed: .95, armor: 5, gold: 160, imm: ['fire'], res: ['thunder'], fly: 1.5, boss: true, steal: 3, text: 'Chefe do Cume. O Caçador monta um dragão preso numa armadura. Voa, acorrenta dragões e pousa por alguns segundos.', hint: 'Imune ao fogo, e o raio faz só metade. No ar, as poças não alcançam; quando ele pousa, ataque com tudo.' },
});
Object.assign(ENEMIES, {
  wraith: { name: 'Espectro', hp: 150, speed: 1.6, armor: 0, gold: 12, imm: ['night'], res: ['steel'], weak: ['aurora'], text: 'Imune à Sombra da Noite, e garras quase o atravessam. Com metade da vida, some e reaparece mais adiante, livre de fogo, gelo e veneno. A luz da Aurora não deixa.' },
  geode: { name: 'Colosso de Cristal', hp: 2300, speed: .78, armor: 6, gold: 170, imm: ['poison'], res: ['thunder', 'crystal'], weak: ['steel'], boss: true, steal: 3, text: 'Chefe das Grutas. Fecha uma casca de cristal que segura quase todo o dano por alguns segundos.', hint: 'Imune ao veneno, e o raio faz só metade. Quando a casca fecha, espere: guarde os poderes para depois.' },
  devourer: { name: 'O Devorador', hp: 3300, speed: .8, armor: 4, gold: 250, imm: ['night'], res: ['fire'], weak: ['aurora'], fly: .6, boss: true, steal: 4, text: 'Chefe final. O dragão que se alimenta dos ovos. Apaga dois dragões por vez e chama Espectros.', hint: 'Imune à Sombra, e o fogo faz só metade. Voa baixo: as poças alcançam. Se a coisa apertar, a Rainha vem.' },
});
ENEMIES.hunter.hint = 'A aura no chão mostra a imunidade do momento. Ele prende dragões com correntes.';
const BOSS_BASE = { gking: 'goblin', icegiant: 'yeti', lich: 'skeleton', salalord: 'salaman', warden: 'ogre', geode: 'golem', ...CAP2.base, ...CAP3.base, ...CAP4.base };
Object.assign(ENEMIES, CAP2.inimigos, CAP3.inimigos, CAP4.inimigos);

const REGIONS = [
  { map: 'serra', name: 'Serra do Ninho', gift: 'thunder' }, { map: 'pico', name: 'Pico Gelado', gift: 'twin' }, { map: 'pantano', name: 'Pântano da Névoa', gift: 'night' }, { map: 'cratera', name: 'Cratera Rubra', gift: 'wind' }, { map: 'fortaleza', name: 'Fortaleza do Caçador', gift: 'tide' }, { map: 'cume', name: 'Cume da Tempestade', gift: 'steel' }, { map: 'gruta', name: 'Grutas de Cristal', gift: 'crystal' }, { map: 'covil', name: 'Covil do Devorador', gift: 'aurora' }, ...CAP2.regioes, ...CAP3.regioes, ...CAP4.regioes,
];
const TIME = 7, FINS = { 24: 'end', 49: 'end2', 74: 'end3', 99: 'end4' }; // espécies por fase; fases que fecham um capítulo e a história de cada uma
// mob: [bando, tropa, especial]; mis: duas missões por fase
const PHASES = [
  { r: 0, name: 'Trilha dos Goblins', n: 6, hp: .8, mob: ['goblin', 'goblin', 'soldier'], mis: [['touch'], ['kinds', 2]], pts: [[-27, 2], [-18, 3], [-11, -4], [-3, -6], [4, 0], [10, 6], [18, 5]], text: 'Batedores goblins acharam o primeiro ninho.' },
  { r: 0, name: 'Curva do Rio', n: 7, hp: .85, mob: ['goblin', 'soldier', 'skeleton'], sh: 1, mis: [['maxd', 4], ['stage', 2]], pts: [[-27, -8], [-17, -8], [-11, 0], [-16, 7], [-6, 9], [1, 2], [8, -5], [17, -6]], text: 'Os soldados do Caçador chegaram com reforços.' },
  { r: 0, name: 'Trono do Rei Goblin', n: 8, hp: .85, mob: ['goblin', 'soldier', 'skeleton'], sh: 1, boss: 'gking', mis: [['kinds', 3], ['stage', 3]], text: 'O Rei Goblin guarda um ovo que solta faíscas.' },
  { r: 1, name: 'Subida Gelada', n: 7, hp: .9, mob: ['goblin', 'soldier', 'yeti'], sh: 1, mis: [['no', 'ice'], ['stage', 3]], pts: [[-27, -4], [-18, -5], [-12, 3], [-4, 7], [3, 1], [9, -6], [18, -3]], text: 'Yetis descem a encosta atrás dos ovos.' },
  { r: 1, name: 'Passo da Nevasca', n: 8, hp: .92, mob: ['goblin', 'salaman', 'yeti'], hv: 'ogre', sh: 1, mis: [['maxd', 4], ['power', 2]], pts: [[-27, 9], [-18, 8], [-10, 8], [-7, 0], [-12, -7], [-2, -9], [5, -3], [7, 6], [17, 7]], text: 'Ogros abrem caminho na neve.' },
  { r: 1, name: 'Toca do Gigante', n: 9, hp: .92, mob: ['soldier', 'salaman', 'yeti'], hv: 'ogre', sh: 1, boss: 'icegiant', mis: [['touch'], ['kinds', 4]], text: 'O Gigante do Gelo prendeu um ovo de duas cores.' },
  { r: 2, name: 'Brejo Raso', n: 8, hp: .86, mob: ['goblin', 'soldier', 'skeleton'], hv: 'ogre', sh: 1, mis: [['no', 'poison'], ['power', 2]], pts: [[-27, 7], [-18, 6], [-12, -1], [-5, -8], [3, -5], [6, 3], [18, 4]], text: 'Os mortos do brejo marcham para o Caçador.' },
  { r: 2, name: 'Ponte dos Ossos', n: 9, hp: .97, mob: ['skeleton', 'yeti', 'skeleton'], hv: 'ogre', sh: 2, mis: [['maxd', 4], ['gold', 250]], pts: [[-27, 0], [-19, 1], [-14, 8], [-5, 8], [-4, -1], [-9, -8], [2, -9], [9, -3], [10, 6], [19, 7]], text: 'Uma ponte antiga, e muita coisa andando sobre ela.' },
  { r: 2, name: 'Cripta do Lich', n: 10, hp: 1, mob: ['skeleton', 'soldier', 'skeleton'], hv: 'ogre', sh: 2, boss: 'lich', mis: [['touch'], ['stage', 4]], text: 'O Lich vigia um ovo escuro que brilha à noite.' },
  { r: 3, name: 'Campos de Cinza', n: 9, hp: .74, mob: ['goblin', 'salaman', 'skeleton'], hv: 'ogre', sh: 2, mis: [['no', 'fire'], ['power', 3]], pts: [[-27, -9], [-17, -8], [-8, -4], [-10, 5], [-1, 9], [7, 5], [8, -4], [18, -7]], text: 'A elite do Caçador treina entre as cinzas.' },
  { r: 3, name: 'Rio de Lava', n: 10, hp: 1.05, mob: ['soldier', 'salaman', 'salaman'], hv: 'golem', sh: 2, mis: [['maxd', 5], ['stage', 4]], pts: [[-27, 5], [-18, 6], [-13, -2], [-17, -9], [-6, -10], [0, -3], [-3, 6], [6, 9], [13, 3], [12, -6], [19, -8]], text: 'Golems de pedra atravessam a lava sem sentir.' },
  { r: 3, name: 'Forja da Salamandra', n: 11, hp: .88, mob: ['soldier', 'salaman', 'skeleton'], hv: 'golem', sh: 2, boss: 'salalord', mis: [['touch'], ['kinds', 5]], text: 'Aqui forjaram as correntes da Rainha.' },
  { r: 4, name: 'Portões da Fortaleza', n: 12, hp: 1.18, mob: ['soldier', 'yeti', 'salaman'], hv: 'golem', sh: 2, boss: 'hunter', mis: [['kinds', 6], ['power', 4]], text: 'O Caçador em pessoa defende o portão.' },
  { r: 4, name: 'Pátio das Correntes', n: 11, hp: 1.22, mob: ['skeleton', 'soldier', 'yeti'], hv: 'golem', sh: 2, mis: [['maxd', 5], ['power', 4]], pts: [[-27, -2], [-18, -1], [-11, 4], [-14, 10], [-4, 10], [0, 3], [-5, -4], [2, -9], [10, -7], [9, 1], [18, 5]], text: 'Ferido, ele recuou para dentro. A guarda fechou o pátio.' },
  { r: 4, name: 'Torre do Carcereiro', n: 12, hp: 1.02, grow: 1.2, last: 10, queen: 'warden', mob: ['soldier', 'salaman', 'yeti'], hv: 'golem', sh: 2, boss: 'warden', mis: [['touch'], ['stage', 4]], pts: [[-27, 4], [-18, 4], [-11, -1], [-3, -5], [-2, 3], [-9, 9], [1, 10], [7, 4], [4, -4], [10, -9], [18, -5]], text: 'A luta mais dura da fortaleza. O Carcereiro leva a chave da Rainha: ferido, ele a deixa cair.' },
  { r: 5, name: 'Escada dos Ventos', n: 11, hp: 1.12, mob: ['goblin', 'yeti', 'skeleton'], hv: 'ogre', sh: 2, mis: [['no', 'thunder'], ['gold', 300]], pts: [[-27, 6], [-18, 6], [-10, 1], [-5, -6], [4, -8], [8, 0], [4, 8], [12, 9], [18, 2]], text: 'A Rainha está livre, mas o Caçador escapou para o alto.' },
  { r: 5, name: 'Ninho dos Trovões', n: 12, hp: 1.28, mob: ['skeleton', 'salaman', 'yeti'], hv: 'golem', sh: 2, mis: [['maxd', 6], ['kinds', 5]], pts: [[-27, -1], [-18, 0], [-14, 7], [-6, 9], [-6, 1], [-1, -7], [7, -9], [11, -2], [5, 4], [10, 10], [19, 8]], text: 'O último ninho selvagem da serra fica entre as nuvens.' },
  { r: 5, name: 'Cume da Tempestade', n: 14, hp: 1.1, mob: ['soldier', 'yeti', 'salaman'], hv: 'golem', sh: 2, boss: 'iron', mis: [['kinds', 6], ['power', 6]], text: 'O Caçador e o Dragão de Ferro esperam no topo. Descubra para quem ele rouba os ovos.' },
  { r: 6, name: 'Boca da Fenda', n: 11, hp: 0.825, grow: 1.16, mob: ['goblin', 'yeti', 'wraith'], hv: 'ogre', sh: 2, mis: [['maxd', 6], ['power', 4]], pts: [[-27, -6], [-18, -6], [-12, 0], [-14, 7], [-4, 9], [0, 2], [-3, -6], [6, -9], [11, -2], [18, 2]], text: 'A serra se abriu. Lá embaixo, algo sem corpo sobe para buscar os ovos.' },
  { r: 6, name: 'Lago dos Espelhos', n: 12, hp: 0.726, grow: 1.2, mob: ['goblin', 'wraith', 'salaman'], hv: 'golem', sh: 2, mis: [['no', 'night'], ['gold', 300]], pts: [[-27, 8], [-18, 8], [-10, 4], [-13, -4], [-5, -9], [2, -4], [0, 5], [8, 9], [13, 2], [10, -7], [19, -6]], text: 'A água devolve o reflexo de quem já não está aqui.' },
  { r: 6, name: 'Coração de Cristal', n: 13, hp: 0.99, grow: 1.2, mob: ['skeleton', 'yeti', 'wraith'], hv: 'golem', sh: 2, boss: 'geode', mis: [['kinds', 6], ['stage', 4]], text: 'Um colosso de cristal fecha a passagem para o covil.' },
  { r: 7, name: 'Vale dos Ossos', n: 12, hp: 1.01, grow: 1.19, mob: ['skeleton', 'soldier', 'wraith'], hv: 'ogre', sh: 2, mis: [['no', 'poison'], ['power', 5]], pts: [[-27, -7], [-18, -7], [-13, 0], [-7, 7], [2, 9], [3, 1], [-3, -5], [5, -9], [12, -5], [10, 3], [18, 7]], text: 'Os que vieram antes ficaram por aqui.' },
  { r: 7, name: 'Ninhos Vazios', n: 12, hp: 0.88, grow: 1.2, mob: ['goblin', 'wraith', 'salaman'], hv: 'golem', sh: 2, mis: [['maxd', 6], ['kinds', 5]], pts: [[-27, 5], [-19, 5], [-12, -1], [-6, -8], [2, -8], [1, 0], [-6, 6], [3, 10], [11, 6], [10, -3], [18, -6]], text: 'Centenas de ninhos, e nenhum ovo. O Devorador passou por todos.' },
  { r: 7, name: 'Última Vigília', n: 13, hp: 1.12, grow: 1.2, mob: ['soldier', 'yeti', 'wraith'], hv: 'golem', sh: 2, mis: [['touch'], ['power', 6]], pts: [[-27, 0], [-19, 0], [-15, 7], [-6, 9], [-3, 2], [-9, -4], [-2, -10], [7, -8], [6, 1], [12, 8], [19, 4]], text: 'A guarda do Devorador inteira, numa noite só.' },
  { r: 7, name: 'O Devorador', n: 15, hp: 0.825, grow: 1.18, last: 6, queen: 'devourer', mob: ['skeleton', 'wraith', 'salaman'], hv: 'golem', sh: 2, boss: 'devourer', mis: [['kinds', 6], ['power', 8]], text: 'O fim da estrada. Vença o Devorador e traga os ovos para casa.' },
  ...CAP2.fases, ...CAP3.fases, ...CAP4.fases,
];
const HARD = { mate: { 4: .9, 5: 1.1, 6: 1.02, 7: 1.15, 8: 1.15, 9: 1.61, 10: 1.65, 11: 1.47, 12: 1.12, 13: 1.29, 14: .93, 15: 1.12, 16: 1.38, 17: .93, 18: 1.25, 19: 1.25, 20: .76, 21: 1.44, 22: 1.27, 23: 1.34, 24: 1.14, ...CAP2.dureza.mate, ...CAP3.dureza.mate, ...CAP4.dureza.mate }, // mate: aumento por causa dos laços, dos heróis e do Santuário (medido com a força recomendada)
  base: [1.75, 1.66, 1.38, 1.02, 1.12, 1.12, 1.1, 1.1, ...CAP2.dureza.base, ...CAP3.dureza.base, ...CAP4.dureza.base], grow: 1.15, fall: { 10: .8, 11: .95, 12: .82, 13: .79, 14: .87, 15: .86, 16: .79, 17: .93 } }; // fall: alívio por causa do ovo que fica na estrada. // dureza por região e quanto a vida dos invasores cresce a cada onda
PHASES.forEach((f, i) => { f.i = i; f.hp *= HARD.base[f.r] * (HARD.fall[i] || 1) * (HARD.mate[i] || 1); });
const phaseMap = f => { const b = mapById(REGIONS[f.r].map); return { ...b, pts: f.pts || b.pts, name: f.name, text: f.text }; };

const MISSION = {
  touch: { text: () => 'Ninguém encosta no ninho', ok: t => t.stolen === 0 },
  kinds: { text: n => `Use ${n} espécies de dragão`, ok: (t, n) => t.types.length >= n },
  maxd:  { text: n => `Use no máximo ${n} dragões`, ok: (t, n) => t.max <= n },
  stage: { text: n => `Evolua um dragão até ${STAGES[n]}`, ok: (t, n) => t.stage >= n },
  no:    { text: e => `Vença sem dragão de ${ELEM[e].name.toLowerCase()}`, ok: (t, e) => !t.types.includes(e) },
  power: { text: n => `Use ${n} poderes especiais`, ok: (t, n) => t.powers >= n },
  gold:  { text: n => `Termine com ${n} de ouro`, ok: (t, n) => S.gold >= n },
};
const misText = m => MISSION[m[0]].text(m[1]), misOk = (m, t) => MISSION[m[0]].ok(t, m[1]);

// Santuário: melhorias permanentes compradas com escamas
const PERKS = [
  { id: 'gold', name: 'Tesouro do ninho', max: 5, v: .12, text: n => `+${n * 12}% de ouro inicial` },
  { id: 'dmg', name: 'Garras antigas', max: 5, v: .05, text: n => `+${n * 5}% de dano` },
  { id: 'coin', name: 'Faro para ouro', max: 5, v: .05, text: n => `+${n * 5}% de ouro por inimigo` },
  { id: 'range', name: 'Olhar atento', max: 4, v: .04, text: n => `+${n * 4}% de alcance` },
  { id: 'cd', name: 'Fôlego ancestral', max: 4, v: .08, text: n => `Poderes recarregam ${n * 8}% mais rápido` },
  { id: 'thief', name: 'Guardiã do ninho', max: 4, v: .08, text: n => `Ladrões com ovo andam ${n * 8}% mais devagar` },
  { id: 'born', name: 'Linhagem forte', max: 1, v: 1, cost: [60], text: n => n ? 'Dragões já nascem com 1 melhoria' : 'Dragões nascem sem melhorias' },
];
// Força do Santuário: tudo o que foi investido e vale na batalha, dividido por 10. Dos laços contam só os da equipe e o do ajudante.
const sumTo = (L, n) => L.slice(0, n).reduce((a, b) => a + b, 0);
const forca = () => { const D = Camp.data, T = new Set([...Camp.team(), heroPick()].filter(Boolean)); return Math.round((PERKS.reduce((s, p) => s + sumTo(p.cost || PERK_COST, D.up[p.id] || 0), 0) + NESTS.reduce((s, q) => s + sumTo(NEST_COST, D.nests[q.id] || 0), 0) + [...T].reduce((s, t) => s + sumTo(BOND_COST, bondOf(t)), 0)) / 10); };
const FORCE_FROM = 6, forceFor = i => i < FORCE_FROM ? 0 : Math.round(i * 2.6); // recomendada: o que um jogador comum já ganhou até ali
const LEGEND_PAY = 15; // prêmio da primeira vitória de cada fase na Lenda
const PERK_COST = [8, 14, 22, 32, 45];
// bond: laços; nests: ninhos da Rainha; team: equipe escolhida; hero: herói escolhido; day: desafio do dia
const newCamp = () => ({ ph: {}, esc: 0, up: {}, sp: {}, eggs: [], seen: {}, bond: {}, nests: {}, team: null, hero: null, day: {} });
const bondOf = t => Camp.data.bond[t] || 0;
const Camp = {
  data: newCamp(),
  nest: id => (Camp.data.nests[id] || 0) * NESTS.find(q => q.id === id).v,
  team: () => { const own = TYPES.filter(Camp.has), T = (Camp.data.team || []).filter(t => own.includes(t)); return (T.length ? T : own).slice(0, TIME); }, // até 7 espécies por fase
  slots: () => { const T = Camp.team(); return TYPES.filter(Camp.has).length > TIME ? T : [...T, ...TYPES.filter(t => !Camp.has(t))].slice(0, TIME); }, // com poucas espécies, mostra também as que faltam
  has: t => ['fire', 'poison', 'ice'].includes(t) || !!Camp.data.sp[t],
  perk: id => (Camp.data.up[id] || 0) * PERKS.find(p => p.id === id).v,
  cost: p => { const n = Camp.data.up[p.id] || 0; return n >= p.max ? null : (p.cost || PERK_COST)[n]; },
  won: i => !!Camp.data.ph[i], open: i => i === 0 || !!Camp.data.ph[i - 1],
  next: () => { const i = PHASES.findIndex((f, k) => !Camp.data.ph[k]); return i < 0 ? PHASES.length - 1 : i; },
  saved: () => Object.values(Camp.data.ph).reduce((s, p) => s + p.e, 0),
  // Paga só o que superou o melhor resultado anterior; repetir ainda rende um pouco
  finish(f, eggs, stars, mis) {
    const D = Camp.data, old = D.ph[f.i] || { e: 0, s: 0, m: [false, false] }, first = !D.ph[f.i]; let esc = Math.max(0, eggs - old.e) + Math.max(0, stars - old.s) * 5; mis.forEach((ok, k) => { if (ok && !old.m[k]) esc += 8; });
    if (S.diff === 2 && (old.d || 0) < 2) esc += LEGEND_PAY; if (first && f.boss) esc += 20; if (!first) esc += 3; D.esc += esc; D.ph[f.i] = { e: Math.max(eggs, old.e), s: Math.max(stars, old.s), m: mis.map((ok, k) => ok || old.m[k]), d: Math.max(old.d || 0, S.diff) };
    const g = first && regionEnd(f.i) ? REGIONS[f.r].gift : null; if (g && !D.sp[g] && !D.eggs.includes(g)) D.eggs.push(g); return { esc, first, gift: g };
  },
};

// Ondas da fase
function phaseWave(f, w) { // tropa do chão mais os voadores: harpias desde a fase 4, gárgulas do Pântano em diante, runas da fase 14 em diante
  const L = groundWave(f, w); const k = 1 + f.i * .02; if (f.i > 12 && w > 2 && (w % 2 || w === f.n)) L.push(['rune', Math.round((2 + w * .45) * k), 1.5, 4]); if (f.daily && f.daily.mod === 'sky' && w < f.n) L.push(['harpy', Math.round((3 + w * .4) * k), 1.1, 4]); if (f.i < 3 || w < 2 || w === f.n) return L;
  if (w % 3 === 2) L.push(['harpy', Math.round((2 + w * .4) * k), .9, 6]); else if (f.r > 1 && w % 3 === 0 && w > 3) L.push(['gargoyle', 2 + Math.floor(w / 6), 2.6, 7]); return L;
}
function groundWave(f, w) {
  const [A, B, C] = f.mob, k = 1 + f.i * .02, N = f.n, c = x => Math.max(1, Math.round(x * k)), sh = f.sh && w > 2 ? [['shaman', f.sh, 4, 3]] : [];
  if (w === N) return f.boss ? [[A, c(8), .7, 0], [f.boss, 1, 1, 6], [C, c(6), 1, 10], ...(f.i > 5 ? [[B, c(6), 1, 18]] : [])] : [[A, c(10 + w), .55, 0], [C, c(5 + w * .4), .9, 5], ...(f.hv ? [[f.hv, 2, 4, 8]] : [])];
  switch ((w - 1) % 5) {
    case 0: return [[A, c(6 + 1.6 * w), .75, 0], ...(w > 5 ? [[B, c(4), 1, 4]] : [])];
    case 1: return [[A, c(5 + w), .75, 0], [B, c(3 + w * .6), 1.1, 5]];
    case 2: return [[C, c(4 + w * .75), 1.1, 0], [A, c(4 + w * .5), .7, 5]];
    case 3: return f.hv ? [[f.hv, 1 + Math.floor(w / 5), 5, 0], [B, c(4 + w * .5), 1, 3]] : [[B, c(6 + w * .8), .9, 0], [C, c(3), 1.1, 5]];
    default: return [[A, c(9 + w), .5, 0], ...sh, [C, c(4 + w * .5), 1, 6]];
  }
}
const waveNow = w => S.phase ? phaseWave(S.phase, w) : waveFor(S.map, w);
const waveTotal = () => S.phase ? S.phase.n : WAVES;
const waveTier = w => S.phase ? Math.min(2, ([0, 0, 1, 1][S.phase.r] ?? 2) + (w > S.phase.n * .6 && S.phase.i > 0 ? 1 : 0)) : tierOf(w);
// grow e last (fases novas): quanto a vida cresce por onda e o peso extra da última. Da fase 8 em diante, as duas primeiras ondas são mais leves: há ouro para um dragão só
const waveHp = w => S.phase ? S.phase.hp * Math.pow(S.phase.grow || HARD.grow, w - 1) * (w === S.phase.n && S.phase.last || 1) * TIER_HP[waveTier(w)] * (S.phase.i > 6 ? [.72, .86][w - 1] ?? 1 : 1) : hpScale(S.map, w);

const STORY = {
  intro: [
    ['A Rainha da serra', 'Por mil anos, a Rainha Dragão guardou estas montanhas. Sob as asas dela, todo ovo chocava em paz.'],
    ['A noite das correntes', 'Numa noite sem lua, o Caçador de Dragões acorrentou a Rainha e a levou para a fortaleza. Depois mandou seus exércitos buscar os ovos que restaram.'],
    ['Os companheiros', 'Cada dragão da serra tinha alguém: uma ferreira, um rei, uma ladra. A guerra espalhou todos. Alguns ainda procuram o seu dragão.'],
    ['O último guardião', 'Proteja os ninhos, crie novos dragões e junte outra vez cada um ao seu companheiro. No alto da serra, acorrentada, a Rainha está esperando.'],
  ],
  r1: [['O caminho do norte', 'O Rei Goblin caiu, e com ele a serra está livre. No alto do Pico Gelado, um rugido partido em dois pede ajuda.']],
  r2: [['Neblina', 'O Gigante tombou e a neve se calou. Do outro lado da montanha, o Pântano da Névoa esconde um ovo que ninguém viu chocar.']],
  r3: [['Cheiro de ferro', 'O Lich virou pó. As pegadas do Caçador seguem para a Cratera Rubra, onde ele forjou as correntes da Rainha.']],
  r4: [['As portas da fortaleza', 'A forja esfriou. Sem novas correntes, o Caçador só tem a que prende a Rainha. Ela já consegue ver seus dragões chegando.']],
  r5: [
    ['A Rainha está livre', 'O Carcereiro tombou, e a Rainha abre as asas pela primeira vez em anos. Ao longe, o Caçador foge para o cume, nas costas de um dragão coberto de ferro.'],
    ['O que ela sabe', '“Ele nunca quis os ovos para si”, conta a Rainha. “Leva todos para alguém. Suba atrás dele, guardião, e descubra quem.”'],
  ],
  r6: [
    ['O dragão que era dele', 'O ferro se parte, e o dragão preso dentro dele sobe, livre. No chão, o Caçador não ri. Olha o dragão subir, como quem se despede, e diz baixo: “Agora fujam. Ele já acordou.”'],
    ['A serra se abre', 'O cume treme e racha até a raiz. Da fenda vem um brilho azul e um frio antigo. Os ovos roubados estão lá embaixo.'],
  ],
  r7: [
    ['Um vale sem sol', 'O Colosso virou cacos, e a gruta termina num vale coberto de ossos. Aqui vive o Devorador, o dragão que come o que ainda não nasceu. Foi para ele que o Caçador trabalhou.'],
    ['O medo do Caçador', '“O Caçador já foi guardião, e o Dragão de Ferro era o companheiro dele”, conta a Rainha. “O Devorador prometeu poupar os dois enquanto não faltassem ovos. Ele teve medo e aceitou.”'],
  ],
  end: [
    ['O Devorador caiu', 'O chão para de tremer. No escuro onde ele dormia, pequenas luzes se acendem uma a uma: são os ovos roubados, e ainda estão quentes.'],
    ['O Caçador', 'Na beira da fenda, o Caçador espera sem armas. A Rainha não o acorrenta: manda que ele ajude a refazer todos os ninhos que esvaziou. O Dragão de Ferro, livre, pousa ao lado dele e fica.'],
    ['O caminho de volta', 'Os dragões descem a serra a noite inteira, cada um com um ovo e com o seu companheiro nas costas. O Dragão de Ferro vai na frente, abrindo o caminho. Quando o sol nasce, não sobra um só ninho vazio.'],
    ['A serra respira', 'Os ovos que você salvou cresceram e voam ao lado dela. A Rainha olha para você, guardião, e baixa a cabeça.'],
  ],
  ...CAP2.historia, ...CAP3.historia, ...CAP4.historia,
};

// Pistas antes da onda: sugerem o que vem, sem números nem lista completa
const HINTS = {
  ...CAP2.pistas, ...CAP3.pistas, ...CAP4.pistas,
  gking: ['Uma corneta desafinada e muita gritaria. Alguém importante entre os goblins resolveu vir.'], icegiant: ['A neve cai das encostas a cada passada. O que vem aí é imenso e não sente frio.'], lich: ['As covas do brejo amanheceram abertas. Algo está chamando os mortos.'], salalord: ['O ar ferve antes mesmo de ele aparecer. Fogo não vai assustar o mestre da forja.'], hunter: ['Correntes se arrastam no portão. O Caçador em pessoa está descendo.'], warden: ['Um sino pesado bate dentro da torre, e chaves tilintam na escada.'], iron: ['O trovão veio com um rugido de metal dentro. Há asas no meio da tempestade.'], geode: ['A parede da gruta respirou. Raio e veneno não atravessam cristal.'], devourer: ['Todas as luzes do vale se apagaram ao mesmo tempo. Ele está com fome.'],
  wraith: ['Pegadas começam na estrada e terminam no meio dela. Plasma atravessa quem não tem corpo.', 'Um frio passa sem vento. Eles somem quando apanham e voltam mais perto do ninho.'],
  rune: ['Escudos acesos sobem a trilha, e as runas têm a cor do seu dragão mais forte.', 'Alguém andou estudando seu dragão preferido. É bom que ele não lute sozinho.'],
  gargoyle: ['Faltam estátuas nas torres. Elas não caíram: saíram voando.', 'Sombras de pedra cruzam a lua. Raio não derruba rocha, e labareda só arranha.'],
  harpy: ['Penas escuras caem do céu, e nenhuma ave da serra tem esse tamanho. Poça no chão não pega quem voa.', 'Gritos agudos vêm de cima das árvores. Desta vez, olhe para o alto.'],
  golem: ['Pedras rangem como se andassem. Veneno não corre em rocha.', 'A montanha parece ter se levantado. Vai ser preciso muito mais que fogo.'],
  ogre: ['O chão treme devagar. Algo grande e pesado vem na frente.', 'As árvores se dobram no fundo do vale. Quem empurra tem o couro grosso.'],
  skeleton: ['Ossos estalam na estrada. Veneno pode não adiantar.', 'Passos secos, sem respiração nenhuma. Não há sangue para envenenar.'],
  salaman: ['Cheiro de brasa no vento. Quem vem aí não teme o fogo.', 'Lanças brilham em vermelho lá embaixo. Forjadas na lava, atraem raios.'],
  yeti: ['Pegadas geladas maiores que um escudo. O frio não os incomoda.', 'Urros abafados descem a encosta. Gelo talvez não resolva.'],
  shaman: ['Um canto estranho fecha as feridas de quem o ouve. Convém calar o cantor cedo.', 'Fumaça verde sobe do acampamento. Alguém lá sabe curar.'],
  soldier: ['Tambores e metal batendo ao longe. Armaduras aguentam golpes fracos.', 'Botas marcham no mesmo passo. Muito ferro junto costuma chamar raio.'],
  goblin: ['Risadinhas e passos miúdos ecoam na trilha. São rápidos, e nunca vêm sozinhos.', 'Olhinhos amarelos piscam no mato. Um bando corre na sua direção.'],
};
function hintFor(w) {
  const T = [...new Set(waveNow(w).map(q => q[0]))], order = Object.keys(HINTS), L = T.sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, 2), seed = w + (S.phase ? S.phase.i * 3 : 0), out = L.map((t, i) => HINTS[t][(seed + i) % HINTS[t].length]);
  if (w > 1 && waveTier(w) > waveTier(w - 1)) out[out.length > 1 ? 1 : out.length] = 'Os batedores viram armaduras novas. A tropa está mais forte.'; const r = Regra.aviso(w); if (r) out.unshift(r); return out;
}
