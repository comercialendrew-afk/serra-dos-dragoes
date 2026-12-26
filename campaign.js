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
const mapById = id => id === FORT.id ? FORT : id === CUME.id ? CUME : MAPS.find(m => m.id === id);

Object.assign(ENEMIES, {
  gking:    { name: 'Rei Goblin', hp: 800, speed: .95, armor: 1, gold: 90, imm: [], boss: true, steal: 2, text: 'Chefe da Serra. Chama goblins a cada 8 segundos.', hint: 'Ele chama goblins sem parar. Ataques que pegam muita gente ajudam.' },
  icegiant: { name: 'Gigante do Gelo', hp: 1150, speed: .8, armor: 2, gold: 100, imm: ['ice'], boss: true, steal: 2, text: 'Chefe do Pico. Congela o dragão mais próximo por 4 segundos.', hint: 'Imune ao gelo, e congela seus dragões. Não dependa de um só.' },
  lich:     { name: 'Lich do Brejo', hp: 1050, speed: .9, armor: 0, gold: 110, imm: ['poison'], boss: true, steal: 2, text: 'Chefe do Pântano. Levanta esqueletos e cura quem está perto.', hint: 'Imune ao veneno. Levanta esqueletos, então mire nele primeiro.' },
  salalord: { name: 'Senhor Salamandra', hp: 1450, speed: .85, armor: 4, gold: 130, imm: ['fire'], weak: ['thunder'], boss: true, steal: 2, text: 'Chefe da Cratera. Com metade da vida, fica furioso e dispara.', hint: 'Imune ao fogo. Com metade da vida ele acelera; guarde um poder para essa hora.' },
});
Object.assign(ENEMIES, {
  warden: { name: 'Carcereiro', hp: 1500, speed: .85, armor: 3, gold: 140, imm: ['thunder'], boss: true, steal: 2, text: 'Chefe da Fortaleza. Toca o sino e a tropa inteira dispara por 3 segundos.', hint: 'Imune ao raio. Quando o sino toca, todos correm: gelo e um poder guardado seguram a tropa.' },
  iron: { name: 'Dragão de Ferro', hp: 2100, speed: .95, armor: 5, gold: 160, imm: ['fire'], res: ['thunder'], fly: 1.5, boss: true, steal: 3, text: 'Chefe final. O Caçador monta um dragão preso numa armadura. Voa, acorrenta dragões e pousa por alguns segundos.', hint: 'Imune ao fogo, e o raio faz só metade. No ar, as poças não alcançam; quando ele pousa, ataque com tudo.' },
});
ENEMIES.hunter.hint = 'A aura no chão mostra a imunidade do momento. Ele prende dragões com correntes.';
const BOSS_BASE = { gking: 'goblin', icegiant: 'yeti', lich: 'skeleton', salalord: 'salaman', warden: 'ogre' };

const REGIONS = [
  { map: 'serra', name: 'Serra do Ninho', gift: 'thunder' }, { map: 'pico', name: 'Pico Gelado', gift: 'twin' }, { map: 'pantano', name: 'Pântano da Névoa', gift: 'night' }, { map: 'cratera', name: 'Cratera Rubra', gift: null }, { map: 'fortaleza', name: 'Fortaleza do Caçador', gift: null }, { map: 'cume', name: 'Cume da Tempestade', gift: null },
];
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
  { r: 4, name: 'Torre do Carcereiro', n: 12, hp: 1.28, mob: ['soldier', 'salaman', 'yeti'], hv: 'golem', sh: 2, boss: 'warden', mis: [['touch'], ['stage', 4]], pts: [[-27, 4], [-18, 4], [-11, -1], [-3, -5], [-2, 3], [-9, 9], [1, 10], [7, 4], [4, -4], [10, -9], [18, -5]], text: 'O Carcereiro guarda a chave das correntes da Rainha.' },
  { r: 5, name: 'Escada dos Ventos', n: 11, hp: 1.12, mob: ['goblin', 'yeti', 'skeleton'], hv: 'ogre', sh: 2, mis: [['no', 'thunder'], ['gold', 300]], pts: [[-27, 6], [-18, 6], [-10, 1], [-5, -6], [4, -8], [8, 0], [4, 8], [12, 9], [18, 2]], text: 'O Caçador fugiu para o alto, levando a Rainha.' },
  { r: 5, name: 'Ninho dos Trovões', n: 12, hp: 1.28, mob: ['skeleton', 'salaman', 'yeti'], hv: 'golem', sh: 2, mis: [['maxd', 6], ['kinds', 5]], pts: [[-27, -1], [-18, 0], [-14, 7], [-6, 9], [-6, 1], [-1, -7], [7, -9], [11, -2], [5, 4], [10, 10], [19, 8]], text: 'O último ninho selvagem da serra fica entre as nuvens.' },
  { r: 5, name: 'Cume da Tempestade', n: 14, hp: 1.1, mob: ['soldier', 'yeti', 'salaman'], hv: 'golem', sh: 2, boss: 'iron', mis: [['kinds', 6], ['power', 6]], text: 'Derrote o Caçador e o Dragão de Ferro, e liberte a Rainha.' },
];
const HARD = { base: [1.75, 1.66, 1.38, 1.02, 1.12, 1.12], grow: 1.15, fall: { 10: .8, 11: .95, 12: .82, 13: .79, 14: .87, 15: .86, 16: .79, 17: .93 } }; // fall: alívio por causa do ovo que fica na estrada. // dureza por região e quanto a vida dos invasores cresce a cada onda
PHASES.forEach((f, i) => { f.i = i; f.hp *= HARD.base[f.r] * (HARD.fall[i] || 1); });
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
const PERK_COST = [8, 14, 22, 32, 45];
const Camp = {
  data: { ph: {}, esc: 0, up: {}, sp: {}, eggs: [], seen: {} },
  has: t => ['fire', 'poison', 'ice'].includes(t) || !!Camp.data.sp[t],
  perk: id => (Camp.data.up[id] || 0) * PERKS.find(p => p.id === id).v,
  cost: p => { const n = Camp.data.up[p.id] || 0; return n >= p.max ? null : (p.cost || PERK_COST)[n]; },
  won: i => !!Camp.data.ph[i], open: i => i === 0 || !!Camp.data.ph[i - 1],
  next: () => { const i = PHASES.findIndex((f, k) => !Camp.data.ph[k]); return i < 0 ? PHASES.length - 1 : i; },
  saved: () => Object.values(Camp.data.ph).reduce((s, p) => s + p.e, 0),
  // Paga só o que superou o melhor resultado anterior; repetir ainda rende um pouco
  finish(f, eggs, stars, mis) {
    const D = Camp.data, old = D.ph[f.i] || { e: 0, s: 0, m: [false, false] }, first = !D.ph[f.i]; let esc = Math.max(0, eggs - old.e) + Math.max(0, stars - old.s) * 5; mis.forEach((ok, k) => { if (ok && !old.m[k]) esc += 8; });
    if (first && f.boss) esc += 20; if (!first) esc += 3; D.esc += esc; D.ph[f.i] = { e: Math.max(eggs, old.e), s: Math.max(stars, old.s), m: mis.map((ok, k) => ok || old.m[k]) };
    const g = first && f.boss ? REGIONS[f.r].gift : null; if (g && !D.sp[g] && !D.eggs.includes(g)) D.eggs.push(g); return { esc, first, gift: g };
  },
};

// Ondas da fase
function phaseWave(f, w) { // tropa do chão mais os voadores: harpias desde a fase 4, gárgulas do Pântano em diante, runas da fase 14 em diante
  const L = groundWave(f, w); const k = 1 + f.i * .02; if (f.i > 12 && w > 2 && (w % 2 || w === f.n)) L.push(['rune', Math.round((2 + w * .45) * k), 1.5, 4]); if (f.i < 3 || w < 2 || w === f.n) return L;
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
const waveTier = w => S.phase ? Math.min(2, [0, 0, 1, 1, 2, 2][S.phase.r] + (w > S.phase.n * .6 && S.phase.i > 0 ? 1 : 0)) : tierOf(w);
// Da fase 8 em diante, as duas primeiras ondas são mais leves: há ouro para um dragão só
const waveHp = w => S.phase ? S.phase.hp * Math.pow(HARD.grow, w - 1) * TIER_HP[waveTier(w)] * (S.phase.i > 6 ? [.72, .86][w - 1] ?? 1 : 1) : hpScale(S.map, w);

const STORY = {
  intro: [
    ['A Rainha da serra', 'Por mil anos, a Rainha Dragão guardou estas montanhas. Sob as asas dela, todo ovo chocava em paz.'],
    ['A noite das correntes', 'Numa noite sem lua, o Caçador de Dragões acorrentou a Rainha e a levou para a fortaleza. Depois mandou seus exércitos buscar os ovos que restaram.'],
    ['O último guardião', 'Só você ficou. Proteja os ninhos, crie novos dragões e suba a serra até a fortaleza. A Rainha está esperando.'],
  ],
  r1: [['O caminho do norte', 'O Rei Goblin caiu, e com ele a serra está livre. No alto do Pico Gelado, um rugido partido em dois pede ajuda.']],
  r2: [['Neblina', 'O Gigante tombou e a neve se calou. Do outro lado da montanha, o Pântano da Névoa esconde um ovo que ninguém viu chocar.']],
  r3: [['Cheiro de ferro', 'O Lich virou pó. As pegadas do Caçador seguem para a Cratera Rubra, onde ele forjou as correntes da Rainha.']],
  r4: [['As portas da fortaleza', 'A forja esfriou. Sem novas correntes, o Caçador só tem a que prende a Rainha. Ela já consegue ver seus dragões chegando.']],
  r5: [['Asas de ferro', 'A chave é sua, mas a torre está vazia. O Caçador levou a Rainha para o cume, nas costas de um dragão coberto de ferro. Lá em cima, a tempestade nunca para.']],
  end: [
    ['A armadura se abre', 'O ferro racha e cai em pedaços. Debaixo dele havia só um dragão, preso há tanto tempo quanto a Rainha. Ele derruba o Caçador e sobe, livre, para dentro das nuvens.'],
    ['A corrente se parte', 'A chave gira. O último elo se quebra, e a Rainha abre as asas pela primeira vez em anos.'],
    ['A serra respira', 'Os ovos que você salvou cresceram e voam ao lado dela. A Rainha olha para você, guardião, e baixa a cabeça.'],
    ['Fim da campanha', 'Volte às fases para completar estrelas e missões, terminar o Santuário ou enfrentar tudo na dificuldade Lenda.'],
  ],
};

// Pistas antes da onda: sugerem o que vem, sem números nem lista completa
const HINTS = {
  gking: ['Uma corneta desafinada e muita gritaria. Alguém importante entre os goblins resolveu vir.'], icegiant: ['A neve cai das encostas a cada passada. O que vem aí é imenso e não sente frio.'], lich: ['As covas do brejo amanheceram abertas. Algo está chamando os mortos.'], salalord: ['O ar ferve antes mesmo de ele aparecer. Fogo não vai assustar o mestre da forja.'], hunter: ['Correntes se arrastam no portão. O Caçador em pessoa está descendo.'], warden: ['Um sino pesado bate dentro da torre, e chaves tilintam na escada.'], iron: ['O trovão veio com um rugido de metal dentro. Há asas no meio da tempestade.'],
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
  if (w > 1 && waveTier(w) > waveTier(w - 1)) out[out.length > 1 ? 1 : out.length] = 'Os batedores viram armaduras novas. A tropa está mais forte.'; return out;
}
