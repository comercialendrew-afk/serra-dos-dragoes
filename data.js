// Tudo que define o balanceamento do jogo mora aqui.
const ELEMS = ['fire', 'poison', 'ice'];
const ELEM = {
  fire:   { name: 'Fogo',   color: 0xff6a1f, css: '#ff8a4a' },
  poison: { name: 'Veneno', color: 0x8fd12a, css: '#a9dd4c' },
  ice:    { name: 'Gelo',   color: 0x6fd6ff, css: '#8fdcff' },
  thunder: { name: 'Trovão', color: 0xffe14a, css: '#ffe56a' },
  twin:   { name: '2 Cabeças', color: 0xff8ac0, css: '#ffa6cf' },
  night:  { name: 'Sombra', color: 0xa078ff, css: '#c0a8ff' },
  wind:   { name: 'Vento', color: 0xcfeee0, css: '#dcf4e6' },
  tide:   { name: 'Maré', color: 0x2cc4b8, css: '#6fe6d8' },
  steel:  { name: 'Ferro', color: 0xd08a4a, css: '#e8b080' },
  crystal: { name: 'Cristal', color: 0x8a9aff, css: '#b4c0ff' },
  aurora: { name: 'Aurora', color: 0xff7ab8, css: '#ff9fce' },
  root: { name: 'Raiz', color: 0x3fae5a, css: '#86dc98' },
  sand: { name: 'Areia', color: 0xe0b45a, css: '#f2d49a' },
  echo: { name: 'Eco', color: 0xb8c8e0, css: '#dbe6f6' },
  magma: { name: 'Magma', color: 0xff5a1e, css: '#ffa884' },
  mirror: { name: 'Espelho', color: 0xc8d4ff, css: '#e2e6ff' },
  sun: { name: 'Sol', color: 0xffc22a, css: '#ffdf7a' },
};
const ICON = {
  root: '<path d="M11 22v-6c-4 0-7-2-8-6 3-1 6 0 8 2.5C11 7 13 3 20 2c1 7-2 11-7 12v8zM5 22c1-2 2.5-3 4-3.5V22zM15 22v-3.5c1.5.5 3 1.5 4 3.5z"/>',
  sand: '<path d="M3 4h18l-1.5 2.5h-15zM5.5 8.5h13L17 11H7zM8 13h8.5L15 15.5H9.5zM10 17.5h5L12 22z"/>',
  echo: '<path d="M3 9h3l5-4v14l-5-4H3zM13.5 8.2l1.4-1.4a7.4 7.4 0 0 1 0 10.4l-1.4-1.4a5.4 5.4 0 0 0 0-7.6zM17 4.7l1.4-1.4a12.3 12.3 0 0 1 0 17.4L17 19.3a10.3 10.3 0 0 0 0-14.6z"/>',
  magma: '<path d="M9 8h6l6 14H3zM10.5 10l-3 7 2.5-1 .5 4 2-5 2 3-.5-8z" fill-rule="evenodd"/><path d="M11 6c-2-2 1-3 0-5 3 1 4 3 2 5zM5 7c0-1.500 1-2 1.500-3 1 1.500 1 3 0 4zM18 8c-1-1.500 0-3 1-4 .5 1.500 1 3-.2 4.300z"/>',
  mirror: '<path d="M12 2c4 0 7 3.600 7 8s-3 8-7 8-7-3.600-7-8 3-8 7-8zm0 2.200c-2.700 0-4.800 2.600-4.800 5.800s2.100 5.800 4.800 5.800 4.800-2.600 4.800-5.800-2.100-5.800-4.800-5.800zM9 10.500l4.500-5 1.200 1.100L10 12zM11 14l4.500-5 .7 1.300L12.500 14.500zM11 18h2v2h3v2H8v-2h3z" fill-rule="evenodd"/>',
  sun: '<path d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2l-.3 4.500h-1.400zM11 23h2l-.3-4.500h-1.400zM1 11v2l4.500-.3v-1.400zM23 11v2l-4.500-.3v-1.400zM3.500 5l1.500-1.500 3 3.300L6.800 8zM20.500 5L19 3.500l-3 3.300L17.200 8zM3.500 19L5 20.500l3-3.300L6.800 16zM20.500 19L19 20.500l-3-3.300 1.200-1.200z"/>',
  wind: '<path d="M3 8h10a3 3 0 1 0-3-3H7.5a5.5 5.5 0 1 1 5.5 5.5H3zM3 12.5h14.5a4 4 0 1 1-4 4H16a1.5 1.5 0 1 0 1.5-1.5H3z"/>',
  tide: '<path d="M2 17c3-9 8-13 14-12 3 .5 5 3 5 5.5-1.5-1.5-4-1.8-5.5-.3-1.8 2-.3 5 3 5 1.5 0 2.5-.4 3.5-1v5H2z"/>',
  steel: '<path d="M5 3c1 5 1.5 9 .5 17C2.5 15 2 8 5 3zM11 2c1.5 6 2 12 .5 20C8 16 7.5 8 11 2zM17.5 3c2 5 2.5 10 1 17-3.5-5-4.5-12-1-17z"/>',
  crystal: '<path d="M12 1l4 6-1.5 15h-5L8 7zM5 9l2.5 3 .8 10H4.5L2.5 13zM19 9l2.5 4-2 9h-3.8l.8-10z"/>',
  aurora: '<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM4 21c4-3 6 0 8-1.5s4-1.5 8 .5v2c-4-2-6-1.5-8 0s-5-1-8 .5z"/>',
  thunder: '<path d="M14 2L5 13.5h5.5L9 22l10-12.5h-6z"/>',
  twin: '<path d="M7 2c.7 3 3.6 4.5 3.6 8.5a4.3 4.3 0 0 1-8.6 0C2 9 2.7 7.6 3.5 7c0 1.3.6 2 1.3 2C5.6 7 5 5 7 2zM17 9l1 3 3-.6-2 2.6 2 2.6-3-.6-1 3-1-3-3 .6 2-2.6-2-2.6 3 .6z"/>',
  night: '<path d="M14 2a10 10 0 1 0 8 14.5A9 9 0 0 1 14 2zm4 3l.9 2.1L21 8l-2.1.9L18 11l-.9-2.1L15 8l2.1-.9z"/>',
  fire: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-10z"/>',
  poison: '<path d="M12 2c4 6 6 9 6 13a6 6 0 0 1-12 0c0-4 2-7 6-13z"/>',
  ice: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};
const icon = e => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" style="color:${ELEM[e].css}" role="img" aria-label="${ELEM[e].name}">${ICON[e]}</svg>`;

const DRAGONS = {
  fire: {
    name: 'Dragão de Fogo', cost: 110, dmg: 17, rate: 1.15, range: 6, area: 0.42, burn: 5,
    text: 'Labareda em cone. Dano alto e queimadura.', tag: 'Labareda',
    tracks: ['Calor', 'Labareda', 'Multidão'],
  },
  poison: {
    name: 'Dragão de Veneno', cost: 130, dmg: 9, rate: 2.3, range: 7, area: 1.5,
    text: 'Cospe poças tóxicas. O veneno ignora armadura.', tag: 'Poça tóxica',
    tracks: ['Toxina', 'Tamanho da poça', 'Multidão'],
  },
  ice: {
    name: 'Dragão de Gelo', cost: 100, dmg: 8, rate: 1.4, range: 5.6, area: 0.5, slow: 0.45, freeze: 0.1,
    text: 'Sopro que deixa lento e às vezes congela.', tag: 'Congela',
    tracks: ['Frio', 'Nevasca', 'Multidão'],
  },
  thunder: {
    name: 'Dragão do Trovão', cost: 150, dmg: 20, rate: 1.55, range: 6.4, area: 2.3,
    text: 'Raio que salta entre inimigos. Fere mais quem veste metal.', tag: 'Raio que salta',
    tracks: ['Voltagem', 'Alcance do raio', 'Saltos'],
  },
  twin: {
    name: 'Dragão de Duas Cabeças', cost: 210, dmg: 15, rate: .8, range: 6, area: .44, burn: 4, slow: .4, freeze: .07, elems: ['fire', 'ice'],
    text: 'Uma cabeça de fogo e outra de gelo. Usa a que o alvo não resiste.', tag: 'Fogo e gelo',
    tracks: ['Fúria', 'Sopro', 'Multidão'],
  },
  night: {
    name: 'Sombra da Noite', cost: 270, dmg: 66, rate: 3.1, range: 8.8, area: 1.15, mode: 1,
    text: 'Plasma de longe que explode. Dano extra em quem está com a vida cheia.', tag: 'Plasma explosivo',
    tracks: ['Plasma', 'Explosão', 'Multidão'],
  },
  wind: {
    name: 'Dragão do Vento', cost: 140, dmg: 13, rate: 2, range: 6.4, area: .6, push: 1.9,
    text: 'Bate as asas e empurra os invasores para trás. Derruba quem voa.', tag: 'Empurra',
    tracks: ['Força do vento', 'Envergadura', 'Multidão'],
  },
  tide: {
    name: 'Dragão da Maré', cost: 145, dmg: 16, rate: 1.35, range: 6.2, area: .46,
    text: 'Jato que encharca. Raio em quem está molhado fere muito mais.', tag: 'Encharca',
    tracks: ['Pressão', 'Jato', 'Multidão'],
  },
  steel: {
    name: 'Dragão de Ferro', cost: 230, dmg: 58, rate: 2.3, range: 5, area: 1.25,
    text: 'Salta e rasga com as garras. Ignora a armadura e a quebra para todos.', tag: 'Quebra armadura',
    tracks: ['Garras', 'Salto', 'Multidão'],
  },
  crystal: {
    name: 'Dragão de Cristal', cost: 190, dmg: 26, rate: 2.7, range: 6.4, area: 1.3, trap: 1.1,
    text: 'Pontas saem do chão, prendem o invasor e refletem os golpes dos outros nele. Não alcança quem voa.', tag: 'Prende no chão',
    tracks: ['Pontas', 'Alcance', 'Multidão'],
  },
  aurora: {
    name: 'Dragão da Aurora', cost: 220, dmg: 12, rate: 1.7, range: 8.6, area: 1, boost: .16,
    text: 'Fortalece os dragões ao redor e solta quem foi preso. A luz não deixa os Espectros sumirem.', tag: 'Fortalece os vizinhos',
    tracks: ['Inspiração', 'Alcance da luz', 'Raios de luz'],
  },
  root: {
    name: 'Dragão da Raiz', cost: 165, dmg: 20, rate: 2.8, range: 6.2, area: 1, hold: 1.15,
    text: 'Raízes brotam na estrada e ficam ali, agarrando quem passa. Pegam fogo com facilidade. Não alcançam quem voa.', tag: 'Agarra na estrada',
    tracks: ['Espinhos', 'Alcance', 'Multidão'],
  },
  sand: {
    name: 'Dragão da Areia', cost: 180, dmg: 24, rate: 2.5, range: 6.6, area: 1.1, blind: 2.4,
    text: 'Solta um redemoinho que sobe a estrada contra a tropa e cega. Chefe cego não usa habilidade.', tag: 'Cega',
    tracks: ['Redemoinho', 'Alcance', 'Multidão'],
  },
  echo: {
    name: 'Dragão do Eco', cost: 185, dmg: 21, rate: 2.2, range: 6.4, area: 1.5,
    text: 'Solta um grito que atravessa armaduras. Pouco depois o eco volta e atinge todo mundo outra vez.', tag: 'Grito em dobro',
    tracks: ['Grito', 'Alcance', 'Multidão'],
  },
  magma: {
    name: 'Dragão do Magma', cost: 195, dmg: 30, rate: 3.1, range: 6, area: 1.35, burn: 9,
    text: 'Cospe lava na estrada. A poça queima quem está no chão e, quando esfria, vira crosta e prende os pés.', tag: 'Poça de lava',
    tracks: ['Calor', 'Alcance', 'Multidão'],
  },
  mirror: {
    name: 'Dragão do Espelho', cost: 200, dmg: 25, rate: 1.9, range: 6.6, area: 1,
    text: 'Copia o elemento do dragão mais próximo e o joga em vários invasores, de um para o outro. Escolha bem o vizinho dele.', tag: 'Copia o vizinho',
    tracks: ['Brilho', 'Alcance', 'Reflexos'],
  },
  sun: {
    name: 'Dragão do Sol', cost: 250, dmg: 44, rate: 2.4, range: 7.2, area: .95, burn: 5,
    text: 'Raio de luz que esquenta: cada golpe seguido no mesmo alvo fere mais. Ótimo contra chefes e contra quem vive no escuro.', tag: 'Esquenta o alvo',
    tracks: ['Calor', 'Alcance', 'Multidão'],
  },
};
// Combinações: golpe direto de um elemento em quem já sofre o outro. k = dano extra; near = respingo em até 4 vizinhos
const COMBO_CD = 2.5, COMBOS = {
  raio: { of: ['ice', 'thunder'], name: 'Raio gelado', k: .7, color: 0xbfe8ff, css: '#d8f2ff', snd: [['zap', .9, 1.15], ['shatter', .7, 1.2]], text: 'Raio em quem está com frio fere 70% a mais.' },
  choque: { of: ['fire', 'ice'], name: 'Choque térmico', k: .8, color: 0xffb0d0, css: '#ffc0dc', snd: [['shatter', .8, .9], ['ignite', .8, 1.1]], text: 'Fogo em quem está com frio, ou gelo em quem está queimando, fere 80% a mais.' },
  toxica: { of: ['poison', 'fire'], name: 'Explosão tóxica', k: .8, area: 1.7, near: .25, color: 0xd8ff3a, css: '#d8ff6a', snd: [['boom', .6, 1.3]], text: 'Fogo em quem está envenenado explode e atinge os vizinhos.' },
  estilhaco: { of: ['ice', 'night'], name: 'Estilhaço', k: .6, color: 0xc8a8ff, css: '#d8c4ff', snd: [['shatter', 1, .8]], text: 'Plasma em quem está com frio fere 60% a mais.' },
  eletro: { of: ['tide', 'thunder'], name: 'Curto-circuito', k: .9, area: 2, near: .3, color: 0xa8fff0, css: '#c0fff4', snd: [['zap', 1, .9], ['buzz', .8, 1.1]], text: 'Raio em quem está encharcado fere 90% a mais e passa para os vizinhos.' },
  vapor: { of: ['fire', 'tide'], name: 'Vapor', k: .6, area: 1.5, near: .2, color: 0xffffff, css: '#ffffff', snd: [['ignite', .9, .8], ['splat', .8, .8]], text: 'Água em quem está queimando, ou fogo em quem está encharcado, solta vapor e fere 60% a mais. A água apaga o fogo.' },
  quebra: { of: ['ice', 'steel'], name: 'Quebra-gelo', k: .6, color: 0xd8f2ff, css: '#e4f6ff', snd: [['shatter', 1, .9], ['crumble', .6, 1.2]], text: 'Garras em quem está com frio ferem 60% a mais.' },
  fogareu: { of: ['fire', 'wind'], name: 'Fogaréu', k: .8, area: 2, near: .5, color: 0xffb04a, css: '#ffc88a', snd: [['ignite', 1, .8], ['boom', .5, 1.3]], text: 'Vento em quem está queimando espalha as chamas pelos vizinhos.' },
};
Object.assign(COMBOS, {
  sino: { of: ['echo', 'ice'], name: 'Sino de gelo', k: .9, area: 1.7, near: .3, color: 0xe8f6ff, css: '#e8f6ff', snd: [['shatter', 1.2, 1.2]], text: 'O grito em quem está congelado estilhaça o gelo e fere os vizinhos.' },
  obsidiana: { of: ['magma', 'tide'], name: 'Obsidiana', k: .8, area: 1.6, near: .25, color: 0xb89aff, css: '#d4c4ff', snd: [['shatter', .8, 1.2], ['ignite', .7, .8]], text: 'Lava em quem está encharcado vira pedra preta e corta 80% mais fundo.' },
  prisma: { of: ['sun', 'crystal'], name: 'Prisma', k: .9, area: 2, near: .35, color: 0xffd8ff, css: '#ffe0ff', snd: [['freeze', 1.1, 1.4], ['shatter', .8, 1.3]], text: 'A luz do Sol em quem está preso no cristal ou congelado se abre em cores e atinge os vizinhos.' },
  arcoiris: { of: ['sun', 'tide'], name: 'Arco-íris', k: .8, area: 1.5, near: .25, color: 0xa8f0ff, css: '#d0f8ff', snd: [['ignite', .7, 1.3], ['freeze', .7, 1.6]], text: 'Sol em quem está encharcado fere 80% a mais e respinga nos vizinhos.' },
  coivara: { of: ['root', 'fire'], name: 'Coivara', k: .8, area: 1.8, near: .3, color: 0xffa040, css: '#ffc07a', snd: [['ignite', 1, .9]], text: 'Fogo em quem está agarrado pelas raízes queima a moita inteira e atinge os vizinhos.' },
  vidro: { of: ['sand', 'fire'], name: 'Vidro', k: .7, area: 1.6, near: .25, color: 0xfff0c0, css: '#fff0c8', snd: [['shatter', 1, 1.1], ['ignite', .6, 1.2]], text: 'Fogo em quem está cego de areia vira vidro e fere 70% a mais.' },
});
const MAXUP = 4;
const POWER = [1, 1.45, 2.1, 3, 4.2];
const CROWD = [2, 3, 5, 7, 10];
const UPCOST = [0.5, 0.8, 1.25, 1.9];
// Economia: o ouro vem de derrubar invasores e vencer ondas; cada dragão em campo encarece o próximo.
const ECON = { start: 170, grow: .2, wave: w => 15 + w * 4, sell: .6 };
const DIFFS = [
  { name: 'Aprendiz', hp: .7, gold: 1.25, text: 'Invasores mais fracos e mais ouro.' },
  { name: 'Guerreiro', hp: .85, gold: 1.1, text: 'Ouro contado. Cada escolha pesa.' },
  { name: 'Lenda', hp: 1, gold: 1, text: 'Para quem já venceu. Quase sem margem de erro.' },
];
const TYPES = Object.keys(DRAGONS); for (const t of TYPES) DRAGONS[t].elems ??= [t];
// Cinco formas: muda a cada 3 melhorias
const STAGES = ['Filhote', 'Jovem', 'Adulto', 'Ancião', 'Lendário'];
const STAGE_BONUS = [1, 1.1, 1.22, 1.42, 1.7];
const stageOf = up => Math.floor((up[0] + up[1] + up[2]) / 3);
// Poder especial: liberado na forma Ancião, usado com um toque durante a onda
const POWER_STAGE = 3, POWER_CD = [0, 0, 0, 45, 32];
const POWERS = {
  fire: { name: 'Chuva de fogo', text: 'Meteoros caem sobre os invasores em todo o mapa.' },
  poison: { name: 'Névoa venenosa', text: 'Envenena e atrasa todos os inimigos do mapa.' },
  ice: { name: 'Nevasca', text: 'Congela todos por 3 segundos. O chefe só fica lento.' },
  thunder: { name: 'Tempestade', text: 'Raios caem sem parar por 3 segundos.' },
  twin: { name: 'Fúria dupla', text: 'As duas cabeças atacam sem parar por 8 segundos.' },
  night: { name: 'Mergulho sombrio', text: 'Mergulha no inimigo mais forte e explode com dano enorme.' },
  wind: { name: 'Vendaval', text: 'Empurra toda a tropa para trás e joga no chão quem voa.' },
  tide: { name: 'Maremoto', text: 'Uma onda desce a estrada inteira, fere e encharca todos.' },
  steel: { name: 'Terremoto', text: 'Um golpe no chão fere todos e destrói as armaduras.' },
  crystal: { name: 'Jardim de cristal', text: 'Pontas brotam sob a tropa toda e prendem quem está no chão.' },
  root: { name: 'Floresta viva', text: 'Raízes tomam a estrada inteira e agarram todos que estão no chão.' },
  sand: { name: 'Tempestade de areia', text: 'Cega e fere a tropa toda, no chão e no ar. Os chefes também.' },
  echo: { name: 'Grito da montanha', text: 'Três ondas de som atravessam o mapa e ferem todos, sem ligar para armadura.' },
  magma: { name: 'Erupção', text: 'Lava jorra em vários pontos da estrada e queima por um bom tempo.' },
  mirror: { name: 'Sala de espelhos', text: 'Cada dragão em campo ganha um reflexo, que dispara três vezes com o elemento dele.' },
  sun: { name: 'Amanhecer', text: 'O sol nasce no meio da batalha: solta os dragões presos, cega e queima a tropa inteira.' },
  aurora: { name: 'Céu aceso', text: 'Solta todos os dragões e aumenta muito a força deles por 9 segundos.' },
};
const MODES = ['primeiro', 'mais forte', 'mais perto'];

// imm = imune, res = recebe metade do dano
const ENEMIES = {
  goblin:   { name: 'Goblin', hp: 40, speed: 2.4, armor: 0, gold: 4, imm: [], text: 'Fraco, mas rápido e em bando.' },
  soldier:  { name: 'Soldado', hp: 75, speed: 1.6, armor: 3, gold: 6, imm: [], weak: ['thunder'], text: 'A armadura reduz os golpes, mas atrai raios.' },
  shaman:   { name: 'Xamã goblin', hp: 85, speed: 1.6, armor: 0, gold: 10, imm: [], text: 'Cura os aliados próximos.' },
  skeleton: { name: 'Esqueleto', hp: 65, speed: 1.9, armor: 0, gold: 7, imm: ['poison'], res: ['thunder'], weak: ['steel', 'aurora', 'sun'], text: 'Sem carne para envenenar, e osso seco conduz mal: o raio faz só metade. Garras e luz o desmontam.' },
  salaman:  { name: 'Cavaleiro Salamandra', hp: 105, speed: 1.5, armor: 3, gold: 9, imm: ['fire'], weak: ['thunder', 'tide'], text: 'Armadura forjada em lava, mas metal atrai raio, e água a racha.' },
  yeti:     { name: 'Yeti', hp: 130, speed: 1.5, armor: 0, gold: 9, imm: ['ice'], res: ['wind'], text: 'Nasceu na nevasca, e vento não o assusta.' },
  ogre:     { name: 'Ogro', hp: 330, speed: 1.05, armor: 2, gold: 20, imm: [], res: ['ice', 'wind'], text: 'Enorme. Gelo e vento fazem só metade.' },
  golem:    { name: 'Golem', hp: 620, speed: 0.85, armor: 6, gold: 38, imm: ['poison'], res: ['fire', 'thunder', 'crystal'], weak: ['steel'], steal: 2, text: 'Pedra viva: fogo, raio e cristal fazem só metade, mas garras de ferro a partem. Leva dois ovos.' },
  harpy:    { name: 'Harpia', hp: 70, speed: 1.9, armor: 0, gold: 8, imm: [], fly: 2, text: 'Voa por cima das poças: o veneno não alcança. Congelada, ela cai.' },
  gargoyle: { name: 'Gárgula', hp: 270, speed: 1.2, armor: 5, gold: 18, imm: ['thunder'], res: ['fire'], fly: 1.7, text: 'Estátua que voa. O raio não a fere, as poças não alcançam e o fogo faz só metade. Gelo e plasma resolvem.' },
  rune:     { name: 'Cavaleiro Rúnico', hp: 170, speed: 1.55, armor: 2, gold: 13, imm: [], text: 'O escudo de runas copia o dragão em que você mais investiu e fica imune a ele. Tenha outra espécie forte.' },
  hunter:   { name: 'Caçador de Dragões', hp: 1700, speed: 0.9, armor: 4, gold: 120, imm: ['fire'], boss: true, steal: 3, text: 'Chefe. A imunidade muda a cada 5 segundos. Leva três ovos.' },
};
const TIERS = ['I', 'II', 'III'];
const TIER_HP = [1, 1.25, 1.55];
const TIER_ARMOR = [0, 1, 3];
const tierOf = w => w >= 9 ? 2 : w >= 5 ? 1 : 0;

const MAPS = [
  {
    id: 'serra', name: 'Serra do Ninho', level: 'Fácil', fav: 'fire',
    dragon: { fire: 1.15, thunder: 1.1 }, enemy: { goblin: { speed: 1.1 } }, special: 'skeleton', alt: 'salaman', hp: 1,
    text: 'Desfiladeiro verde. O capim seco alimenta o fogo; goblins correm mais.',
    pts: [[-27,-6],[-17,-7],[-9,-2],[-13,6],[-4,9],[3,3],[0,-6],[9,-9],[15,-3],[12,5],[19,8]],
    col: { path: 0xc9a26a, low: 0x6f9b3f, high: 0x4f7a35, rock: 0x8b7d6e, top: 0xf2f0e6, pool: 0x3f9fb5 },
    sky: ['#4f9cc4', '#f6dfb0'], fog: 0xdfd9b8, sun: 0xffe2b0, amb: 0xbfe0ff, gnd: 0x6b6a3a, prop: 'pine', propCol: 0x3f6f38,
  },
  {
    id: 'pico', name: 'Pico Gelado', level: 'Médio', fav: 'ice',
    dragon: { ice: 1.35, fire: 0.8 }, enemy: { yeti: { hp: 1.25 } }, special: 'yeti', alt: 'salaman', hp: .92,
    text: 'Nevasca eterna. O gelo ganha força, o fogo perde. Yetis são mais resistentes.',
    pts: [[-27,8],[-18,8],[-14,0],[-16,-8],[-7,-9],[-5,0],[-3,8],[6,8],[7,0],[9,-8],[17,-7],[19,2]],
    col: { path: 0xa9a7b4, low: 0xe9f1f6, high: 0xcfe0ea, rock: 0x74839a, top: 0xffffff, pool: 0x8fd8ee },
    sky: ['#5d86b0', '#e8f0f2'], fog: 0xdbe6ec, sun: 0xfff1dc, amb: 0xc5dcf5, gnd: 0x8b98ad, prop: 'pine', propCol: 0x4e7f7c,
  },
  {
    id: 'cratera', name: 'Cratera Rubra', level: 'Difícil', fav: 'fire',
    dragon: { fire: 1.35, night: 1.15, ice: 0.75 }, enemy: { salaman: { hp: 1.25 } }, special: 'salaman', alt: 'skeleton', hp: .95,
    text: 'Rios de lava. Fogo muito forte, gelo derrete. Salamandras são mais resistentes.',
    pts: [[-27,0],[-19,-7],[-7,-10],[7,-9.5],[17,-5],[16,5],[5,9.5],[-8,8.5],[-12,2],[-5,-2.5],[4,0]],
    col: { path: 0xd6b49c, low: 0x75606a, high: 0x5f4d59, rock: 0x86707a, top: 0x8c4a3a, pool: 0xff6a1a },
    sky: ['#3b1a24', '#e0683a'], fog: 0xb0604a, sun: 0xffd2a8, amb: 0xffdccf, gnd: 0x9a4a38, prop: 'spike', propCol: 0x2f2529, hotPool: true,
  },
  {
    id: 'pantano', name: 'Pântano da Névoa', level: 'Difícil', fav: 'poison',
    dragon: { poison: 1.35, thunder: 1.2, fire: 0.85 }, enemy: { goblin: { speed: 1.15, hp: 1.2 }, skeleton: { hp: 1.2 } }, special: 'skeleton', alt: 'yeti', hp: 1.12,
    text: 'Brejo tóxico. Veneno muito forte, fogo úmido. Goblins e esqueletos são mais perigosos.',
    pts: [[-27,-9],[-16,-9],[-10,-3],[-16,3],[-12,10],[-3,8],[-1,0],[4,-8],[13,-8],[11,1],[18,6]],
    col: { path: 0x94805a, low: 0x5a7347, high: 0x46603f, rock: 0x646a58, top: 0x9aa884, pool: 0x5f8f4e },
    sky: ['#4b6f68', '#cfd6a0'], fog: 0xa9b78e, sun: 0xfff0c0, amb: 0xc8e6c4, gnd: 0x4d5b36, prop: 'mushroom', propCol: 0xb0503f,
  },
];

const WAVES = 12;
// Cada grupo: [tipo, quantidade, intervalo entre eles, atraso inicial]
function waveFor(map, w) {
  const S = map.special, A = map.alt;
  const table = [
    [['goblin', 8, .9, 0]],
    [['goblin', 8, .7, 0], ['soldier', 4, 1.3, 5]],
    [['soldier', 9, 1.1, 0]],
    [[S, 6, 1.2, 0], ['goblin', 10, .6, 4]],
    [['goblin', 18, .5, 0], ['shaman', 1, 1, 3], ['soldier', 5, 1.1, 7]],
    [['soldier', 9, .9, 0], [S, 7, 1.1, 5], ['harpy', 3, 1.2, 9]],
    [['ogre', 2, 4, 0], [A, 8, 1, 3]],
    [[S, 12, .8, 0], ['shaman', 2, 4, 2], ['harpy', 5, 1, 6]],
    [['goblin', 24, .4, 0], ['soldier', 10, .8, 6]],
    [['ogre', 4, 3, 0], [A, 9, .9, 2], ['shaman', 2, 4, 4], ['gargoyle', 2, 3, 7]],
    [['golem', 2, 7, 0], [S, 13, .8, 3]],
    [['soldier', 12, .8, 0], ['hunter', 1, 1, 7], [A, 10, .9, 9]],
  ];
  if (w <= WAVES) return table[w - 1];
  const k = 1 + (w - WAVES) * .07;
  return table[4 + (w - WAVES - 1) % 8].map(([t, n, g, d]) => [t, Math.round(n * k), g * .9, d]);
}
const hpScale = (map, w) => map.hp * Math.pow(1.085, w - 1) * TIER_HP[tierOf(w)];
