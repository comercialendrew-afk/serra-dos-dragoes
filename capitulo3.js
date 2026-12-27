// Capítulo 3, "O Nome Esquecido": fases 51 a 75. Só números e textos, no mesmo molde de capitulo2.js. Ataques, regras e chefes ficam em fundo.js.
const CAP3 = (() => {
  const M = (id, name, text, fav, special, pts, col, sky, l) => ({ id, name, text, fav, special, alt: 'skeleton', level: 'Final', hp: 1, dragon: {}, enemy: {}, pts, col, sky, ...l });
  const mapas = [
    M('canion', 'Vale dos Ecos', 'Tudo o que se grita aqui volta. Menos, ultimamente, os nomes.', 'echo', 'harpy', [[-27, -4], [-18, -4], [-11, 1], [-13, 8], [-4, 9], [0, 2], [-4, -5], [4, -9], [11, -4], [9, 4], [18, 6]],
      { path: 0xd8b48c, low: 0xb87a54, high: 0x9a5c42, rock: 0x8f5440, top: 0xe8bc90, pool: 0x3f9aa0 }, ['#4a6aa8', '#ffd0a0'], { fog: 0xe0b094, sun: 0xffe6c0, amb: 0xf4dcd0, gnd: 0x8a5a44, prop: 'paredao', propCol: 0xb06a4a }),
    M('vulcao', 'Coração do Vulcão', 'O chão respira. Quem trabalha aqui não dorme há séculos, e não reclama.', 'tide', 'ashen', [[-27, 5], [-18, 5], [-12, -2], [-15, -9], [-5, -9], [-1, -2], [-5, 6], [4, 9], [10, 3], [7, -5], [18, -6]],
      { path: 0x6a5450, low: 0x3c2c2e, high: 0x2c2024, rock: 0x3a2a2c, top: 0x7a5a50, pool: 0xff5a1a }, ['#2a1220', '#ff7a3a'], { fog: 0x6a3428, sun: 0xffc090, amb: 0xc88a80, gnd: 0x4a2018, prop: 'basalto', propCol: 0x3a2c30, hotPool: true }),
    M('banquisa', 'Mar Partido', 'Um mar inteiro parado no meio de uma onda.', 'magma', 'angler', [[-27, 0], [-19, 1], [-13, 8], [-5, 9], [-2, 1], [-9, -4], [-3, -10], [6, -8], [6, 0], [12, 6], [19, 4]],
      { path: 0xc4e0ee, low: 0xe4f0f8, high: 0xb8d0e4, rock: 0x7a9ab4, top: 0xf8fdff, pool: 0x2a6a9a }, ['#3a6aa0', '#e8f4ff'], { fog: 0xc8dcec, sun: 0xfff4e0, amb: 0xd4e8ff, gnd: 0x7a90a8, prop: 'gelo', propCol: 0x9ac8e4 }),
    M('fundo', 'Jardim Fundo', 'Debaixo de todas as montanhas há um jardim, e ele nunca viu o sol.', 'fire', 'shroom', [[-27, -7], [-18, -7], [-12, -1], [-15, 7], [-6, 9], [-1, 3], [-3, -6], [5, -9], [10, -3], [6, 4], [12, 9], [19, 6]],
      { path: 0x8a7a9a, low: 0x2c4a5a, high: 0x243a50, rock: 0x4a4466, top: 0x7a8ab0, pool: 0x4affc8 }, ['#10142e', '#3a5a78'], { fog: 0x2c4460, sun: 0xc0d8ff, amb: 0x8ab4dc, gnd: 0x2a3050, prop: 'cogumelo', propCol: 0x4a4a7a }),
    M('origem', 'O Primeiro Ninho', 'Antes da serra, antes da Rainha, alguém esperou aqui sozinho.', 'aurora', 'rune', [[-27, 3], [-19, 3], [-14, -4], [-7, -9], [0, -5], [-4, 2], [-9, 8], [1, 10], [7, 4], [5, -4], [12, -8], [19, -3]],
      { path: 0xe8d8b0, low: 0x5a4a7a, high: 0x443866, rock: 0x6a5a8a, top: 0xf0e0c0, pool: 0xffd890 }, ['#120a2c', '#7a4a90'], { fog: 0x4a3870, sun: 0xffe8c0, amb: 0xc8b4f0, gnd: 0x3a2a54, prop: 'monolito', propCol: 0x8a78b0 }),
  ];
  const regra = { // quem executa é EXTRA, em fundo.js
    canion: { id: 'pedra', nome: 'Pedras que rolam', text: 'De tempos em tempos uma pedra enorme desce a estrada. Ela esmaga quem estiver no caminho e faz tremer os dragões das pedras por onde passa.' },
    vulcao: { id: 'forja', nome: 'Chão de forja', text: 'Dois trechos da estrada estão em brasa. Quem passa por eles a pé sai com a armadura muito mais dura. Maré e Gelo esfriam essa armadura na hora.' },
    banquisa: { id: 'gelo', nome: 'Gelo fino', text: 'Em dois trechos a tropa escorrega e passa depressa. Queimar alguém ali quebra o gelo e o prende por um instante: use Fogo, Magma ou Duas Cabeças.' },
    fundo: { id: 'esporo', nome: 'Cogumelo curandeiro', text: 'Um cogumelo gigante solta uma nuvem que cura a tropa em volta. Fogo, Magma, Trovão ou Duas Cabeças numa pedra perto dele o mantêm fechado.' },
    origem: { id: 'estrela', nome: 'O céu escolhe', text: 'A cada onda uma espécie da sua equipe brilha e bate mais forte, e outra se apaga e bate mais fraco. O aviso sai antes da onda.' },
  };
  const regioes = [
    { map: 'canion', name: 'Vale dos Ecos', gift: 'echo' }, { map: 'vulcao', name: 'Coração do Vulcão', gift: 'magma' }, { map: 'banquisa', name: 'Mar Partido', gift: null }, { map: 'fundo', name: 'Jardim Fundo', gift: null }, { map: 'origem', name: 'O Primeiro Ninho', gift: null },
  ].map(r => ({ ...r, cap: 2, regra: regra[r.map] }));
  const inimigos = {
    ashen: { name: 'Cinzento', hp: 105, speed: 1.7, armor: 2, gold: 9, imm: ['magma', 'fire'], res: ['poison'], weak: ['tide'], text: 'Feito de cinza e brasa. Fogo é o café da manhã dele, mas água o desmancha.' },
    angler: { name: 'Pescador do Gelo', hp: 115, speed: 1.9, armor: 2, gold: 9, imm: ['ice'], res: ['tide'], weak: ['fire', 'magma'], text: 'Passou a vida no frio e não sente mais nada. Calor, porém, ele odeia.' },
    shroom: { name: 'Chapelão', hp: 170, speed: 1.35, armor: 0, gold: 11, imm: ['echo', 'poison'], res: ['tide'], weak: ['thunder'], text: 'Um cogumelo de mau humor. É tão fofo por dentro que engole qualquer grito.' },
    roc: { name: 'Rainha das Harpias', hp: 2700, speed: 1, armor: 3, gold: 230, imm: ['wind'], res: ['night'], weak: ['thunder'], fly: 1.6, boss: true, steal: 3, text: 'Chefe do Vale. O grito dela tira dois dragões do ar, e as filhas vêm atrás.', hint: 'Voa e é imune ao Vento. O grito atinge os dois dragões mais próximos: espalhe a força pela estrada.' },
    smith: { name: 'Forjador Cego', hp: 3000, speed: .8, armor: 6, gold: 240, imm: ['fire', 'magma'], res: ['thunder'], weak: ['tide', 'ice'], boss: true, steal: 3, text: 'Chefe do Vulcão. Endurece a armadura da tropa inteira e atira o martelo.', hint: 'Imune a Fogo e Magma. Ele reforça a armadura de todos: leve Ferro, Maré ou Gelo.' },
    serpent: { name: 'Serpente do Mar Partido', hp: 2900, speed: .95, armor: 4, gold: 250, imm: ['ice'], res: ['tide'], weak: ['fire', 'magma'], boss: true, steal: 3, text: 'Chefe do Mar Partido. Sopra um frio que congela três dragões de uma vez.', hint: 'Imune ao Gelo. O sopro congela os três dragões mais próximos: tenha gente do outro lado da estrada.' },
    spore: { name: 'Mãe dos Esporos', hp: 2900, speed: .75, armor: 3, gold: 260, imm: ['poison', 'echo'], res: ['tide'], weak: ['fire'], boss: true, steal: 3, text: 'Chefe do Jardim. Cura a si mesma e a tropa, e o cheiro dela dá sono.', hint: 'Imune a Veneno e Eco. Ela se cura: junte os poderes e bata tudo de uma vez.' },
    first: { name: 'O Primeiro', hp: 4200, speed: .8, armor: 5, gold: 320, imm: [], res: [], weak: [], boss: true, steal: 4, text: 'O primeiro dragão do mundo. Esqueceu o próprio nome e quer de volta os ovos que acha que são dele.', hint: 'De tempos em tempos ele fica imune à espécie em que você mais investiu. Um time variado sempre tem quem acerte.' },
  };
  const base = { roc: 'harpy', smith: 'ogre', spore: 'golem' }, T = CAP2.trajetos, V2 = k => T[k].map(([x, z]) => [x, -z]);
  const F = (r, name, n, hp, mob, hv, mis, pts, text, l) => ({ r, name, n, hp, grow: 1.19, mob, hv, sh: 2, mis, ...(pts ? { pts: V2(pts) } : {}), text, ...l });
  const fases = [
    F(13, 'Boca do Vale', 12, .95, ['goblin', 'harpy', 'soldier'], 'ogre', [['maxd', 7], ['power', 6]], 'a', 'A Rainha gritou o nome de cada filhote. O vale devolveu todos, menos um.', { grow: 1.175 }),
    F(13, 'Ponte de Vento', 12, .95, ['soldier', 'nomad', 'harpy'], 'golem', [['no', 'fire'], ['kinds', 6]], 'b', 'A ponte balança. Do outro lado alguém também balança, de propósito.'),
    F(13, 'Pedra Cantora', 12, 1, ['skeleton', 'gargoyle', 'goblin'], 'golem', [['touch'], ['gold', 400]], 'c', 'Se você encostar o ouvido, ela canta. Se encostar os dois, ela ri.'),
    F(13, 'Desfiladeiro', 13, 1, ['soldier', 'harpy', 'wraith'], 'golem', [['maxd', 7], ['stage', 4]], 'd', 'Só há um caminho, e as pedras lá em cima sabem disso.'),
    F(13, 'O Ninho das Harpias', 13, .95, ['harpy', 'soldier', 'nomad'], 'golem', [['kinds', 7], ['power', 8]], null, 'A Rainha das Harpias coleciona vozes. Uma delas mora num ovo.', { boss: 'roc' }),
    F(14, 'Primeira Brasa', 12, .95, ['goblin', 'ashen', 'salaman'], 'ogre', [['no', 'steel'], ['power', 6]], 'e', 'A neve em volta derreteu. A placa de "cuidado" também.'),
    F(14, 'Ponte de Basalto', 12, .95, ['ashen', 'soldier', 'ashen'], 'golem', [['maxd', 7], ['kinds', 6]], 'f', 'Seis lados em cada pedra, e nenhuma falha. Alguém construiu isto.'),
    F(14, 'Rio que Queima', 12, 1, ['salaman', 'ashen', 'skeleton'], 'golem', [['touch'], ['power', 7]], 'g', 'Não é bom para pescar.'),
    F(14, 'Bigornas Velhas', 13, 1, ['soldier', 'ashen', 'gargoyle'], 'golem', [['no', 'ice'], ['gold', 400]], 'h', 'Cem bigornas, e uma única batida, sempre a mesma.'),
    F(14, 'A Forja do Cego', 13, .95, ['ashen', 'soldier', 'salaman'], 'golem', [['kinds', 7], ['stage', 4]], null, 'Ele forja sem ver há tanto tempo que já não pergunta para quem.', { boss: 'smith' }),
    F(15, 'Margem Branca', 12, .95, ['goblin', 'angler', 'yeti'], 'ogre', [['maxd', 7], ['power', 7]], 'i', 'O mar parou no meio de uma onda e ficou assim, de boca aberta.'),
    F(15, 'Barcos no Gelo', 12, .95, ['angler', 'drowned', 'soldier'], 'golem', [['no', 'thunder'], ['kinds', 6]], 'j', 'Os remos ainda estão na água. A água é que não está mais.'),
    F(15, 'Lua de Baixo', 13, 1, ['yeti', 'angler', 'wraith'], 'golem', [['touch'], ['gold', 450]], 'k', 'De noite há duas luas, e uma delas nada.'),
    F(15, 'A Fenda', 13, 1, ['angler', 'angler', 'gargoyle'], 'golem', [['maxd', 7], ['power', 8]], 'l', 'Dá para ouvir alguém respirando lá no fundo. É muito, muito grande.'),
    F(15, 'O Mar se Mexe', 13, .95, ['angler', 'soldier', 'yeti'], 'golem', [['kinds', 7], ['stage', 4]], null, 'O gelo rachou em linha reta. Alguma coisa vem nadando por dentro dele.', { boss: 'serpent' }),
    F(16, 'A Descida', 12, .95, ['goblin', 'shroom', 'bark'], 'golem', [['no', 'night'], ['power', 7]], 'm', 'Mil degraus para baixo, e está cada vez mais claro.'),
    F(16, 'Bosque de Chapéus', 13, .95, ['shroom', 'skeleton', 'bark'], 'golem', [['maxd', 7], ['kinds', 6]], 'n', 'Eles tiram o chapéu quando você passa. É assim que atacam.'),
    F(16, 'Lago de Luz', 13, 1, ['shroom', 'wraith', 'drowned'], 'golem', [['touch'], ['power', 8]], 'o', 'Quem bebe daqui sonha acordado por uma semana.'),
    F(16, 'Raiz do Mundo', 13, 1, ['bark', 'shroom', 'wraith'], 'golem', [['no', 'aurora'], ['gold', 450]], 'a', 'Embla encostou a mão e chorou. “Ela lembra de todo mundo”, disse. “Menos dele.”'),
    F(16, 'Mãe dos Esporos', 14, .95, ['shroom', 'bark', 'skeleton'], 'golem', [['kinds', 7], ['power', 9]], null, 'Ela planta esquecimento e colhe silêncio. E está com fome.', { boss: 'spore' }),
    F(17, 'Escada de Estrelas', 13, .95, ['soldier', 'wraith', 'nomad'], 'golem', [['maxd', 7], ['power', 8]], 'h', 'Embaixo do mundo também há céu.'),
    F(17, 'Cascas Antigas', 13, .95, ['ashen', 'angler', 'shroom'], 'golem', [['no', 'poison'], ['kinds', 7]], 'f', 'Cascas de ovo do tamanho de casas, todas vazias, todas muito bem cuidadas.'),
    F(17, 'O Berço de Pedra', 13, 1, ['yeti', 'wraith', 'gargoyle'], 'golem', [['touch'], ['stage', 4]], 'k', 'Alguém riscou os dias na parede. A parede não acaba.'),
    F(17, 'Última Porta', 14, 1, ['soldier', 'shroom', 'wraith'], 'golem', [['maxd', 7], ['power', 9]], 'g', 'Atrás dela alguém pergunta, há mil anos, a mesma coisa: “Quem sou eu?”'),
    F(17, 'O Primeiro', 15, .9, ['wraith', 'soldier', 'ashen'], 'golem', [['kinds', 7], ['power', 10]], null, 'Ele não é mau. Só esqueceu. Aguente firme até que alguém consiga lembrá-lo.', { boss: 'first', grow: 1.17, last: 1.6 }),
  ];
  const historia = {
    r13: [
      ['O eco que faltou', 'Todas as noites a Rainha chama os filhotes pelo nome, e a montanha repete. Nesta noite, um dos nomes não voltou. Na manhã seguinte, ninguém lembrava qual era.'],
      ['O fim do mapa', '“Isso já aconteceu uma vez”, diz a Rainha. “Com alguém muito antes de mim.” Ela aponta para onde o mapa acaba. “Ninguém nunca voltou de lá sabendo quem era.”'],
    ],
    r14: [
      ['Todas as vozes', 'A Rainha das Harpias caiu, e as vozes que ela guardava saíram voando: risadas, canções, um espirro. No fundo do ninho, um ovo respondeu a cada uma.'],
      ['Eyvind', '“Ele repete tudo o que ouve”, avisa um rapaz com uma trompa maior que ele. “Eu sou o Eyvind. Ele já sabe. Ele contou para o vale inteiro.” Lá embaixo, a montanha fumega.'],
    ],
    r15: [
      ['O martelo parou', 'O Forjador largou o martelo e, pela primeira vez, a montanha ficou quieta. “Eu fazia armaduras para ele”, disse. “Esqueci o rosto. Esqueci o motivo. Só lembrei de bater.”'],
      ['Gudrun', 'Uma ferreira tira um ovo de dentro da fornalha com as mãos nuas. “Estava no ponto”, diz Gudrun. “Quem mandou fazer isso tudo mora embaixo do gelo. Eu levo a marreta.”'],
    ],
    r16: [['A fenda', 'A Serpente afundou devagar, e o gelo se abriu com ela. Debaixo do mar não havia água. Havia uma escada, e vinha luz lá de baixo.']],
    r17: [
      ['O que ela plantava', 'Quando a Mãe dos Esporos caiu, Embla lembrou o nome da avó. Hakon lembrou o caminho de casa. Todo mundo lembrou alguma coisa que nem sabia ter perdido.'],
      ['Antes da Rainha', '“Houve um primeiro”, conta a Rainha. “Nasceu sozinho e guardou um ninho vazio por mil anos, esperando. Quando nós chegamos, ele já tinha esquecido até quem esperava.”'],
    ],
    end3: [
      ['O silêncio', 'O Primeiro cai de joelhos. Não ruge. Olha para os ovos, para os dragões, para as próprias garras, e pergunta baixinho: “Quem sou eu?”'],
      ['O nome', 'O Dragão do Eco chega perto. Ele guarda todas as vozes que o vale já ouviu, até a mais antiga: uma mãe chamando um filhote. Ele repete o nome. Uma vez só.'],
      ['Todos em casa', 'Nesta noite a Rainha chama os filhotes, e a montanha devolve todos os nomes. No fim da lista há um novo, muito velho. Lá do fundo do mundo, alguém responde: “Presente.”'],
    ],
  };
  const pistas = {
    roc: ['Um grito rachou a pedra cantora. Os passarinhos se esconderam, e com razão.'], smith: ['A batida da bigorna parou. Agora são passos, no mesmo ritmo.'], serpent: ['O gelo range numa linha comprida, vindo do mar. Aqui dentro ficou mais frio.'], spore: ['Um cheiro doce sobe da trilha, e todo mundo começou a bocejar.'], first: ['As estrelas se apagaram uma a uma. Alguém muito velho está de pé.'],
    ashen: ['Pegadas de cinza quente na trilha. Fogo contra fogo não resolve: pense em água.', 'Cai fuligem, e nada está queimando.'], angler: ['Gorros de pele descem pelo gelo, assobiando. O frio não os incomoda, o calor sim.', 'Alguém abriu buracos no gelo, todos em fila.'], shroom: ['Há chapéus vermelhos na trilha que ontem não estavam lá. Gritar não adianta: eles são fofos demais.', 'Um cheiro de chuva sem chuva. Raio costuma cair em lugar úmido.'],
  };
  return { mapas, regioes, inimigos, base, fases, historia, pistas, dureza: { base: [1.1, 1.1, 1.1, 1.1, 1.1], mate: { 50: 2.58, 51: 2.71, 52: 1.22, 53: 2.65, 54: 2.39, 55: 1.73, 56: 1.96, 57: 1.98, 58: 1.93, 59: 1.93, 60: 1.88, 61: 1.44, 62: 1.53, 63: 1.56, 64: 2.1, 65: 2.85, 66: 2.45, 67: 2.3, 68: 2.01, 69: 2.65, 70: 3.04, 71: 1.99, 72: 1.81, 73: 2.85, 74: 1.62 } } };
})();
