// ARQUIVO ÚNICO DE NÚMEROS DA VILA: tempos, custos, limites, prêmios e o que está previsto de anúncio e loja (tudo desligado). Só números e contas, sem 3D e sem página (um servidor poderá usar o mesmo arquivo).
// Linha k (0 a 8): o que vale enquanto o ninho está no nível k + 1, até subir para k + 2. Tempos em minutos. Conferido por ferramentas/testes/ritmo.js.
const RITMO = {
  modo: 'teste', // 'teste' = tempos em segundos, para os amigos; 'real' = tabela do dono (ninho 10 em cerca de 90 dias)
  dia: [1, 1, 3, 7, 14, 26, 42, 63, 90],              // dia em que se quer chegar aos ninhos 2 a 10
  ninho: [1, 10, 120, 480, 960, 1440, 2160, 2880, 4320], // obra do ninho
  obra: [.4, 5, 180, 240, 480, 720, 960, 1320, 1680],    // média das outras obras
  obras: [3, 6, 13, 29, 27, 29, 35, 35, 35],              // obras pedidas antes de subir o ninho
  hora: [120, 170, 240, 340, 470, 650, 900, 1250, 1700, 2200], // ouro que o Tesouro rende por hora
  precoNinho: [150, 500, 2700, 13000, 31000, 73000, 140000, 250000, 430000], precoObra: [80, 120, 620, 1300, 3400, 7600, 12000, 21000, 37000],
  varia: [.5, .75, 1, 1.25, 1.5], // as obras vão da metade a uma vez e meia da média
  construtores: 2,
  deposito: 8,                    // horas até encher
  acelera: 2,                     // terminar uma obra, um ovo ou um treino na hora: escamas de quantas horas de Mina por hora que falta
  terreno: { comeco: 15.5, cresce: 1.3 }, // raio do terreno no ninho 1 e quanto aumenta a cada nível do ninho
  ataque: { rende: 2, cheios: 10, depois: .3, saque: .6, valor: { ninho: 2, tesouro: 3, mina: 2 } }, // saque: parte do prêmio que vem do que foi destruído (valor = peso de cada construção; o resto vem das estrelas). Cada vitória rende 2 horas de Tesouro; atacar é livre, e depois de 10 no dia o prêmio cai para 30%
  missao: { porDia: 3, guarda: 2, rende: 3 },   // três por dia, guardadas por até 2 dias; cada uma rende 3 horas de Tesouro
  playStore: { aberta: false, link: 'https://play.google.com/store/apps/details?id=com.serradosdragoes.jogo' }, // aberta: true só quando o aplicativo estiver na Play Store; aí a imagem de vitória passa a levar para lá
  publico: { ap: ['iphone', 'android', 'tablet', 'computador'], de: ['instagram', 'tiktok', 'youtube', 'facebook', 'whatsapp', 'google', 'loja', 'convite', 'vitoria', 'grupo', 'panfleto', 'direto', 'outro'], fase: ['0', '1a3', '4a10', '11a25', '26mais'], lingua: ['pt', 'es', 'en', 'outra'] }, // contagem anônima do público (publico.js): só estes valores são aceitos
  online: { termos: 3, novas: 300, idade: 13, novato: 0, escudo: [0, 4, 8, 12], revanche: 3, prazo: 25, guarda: 14, pontos: { gente: 10, robo: 2, nivel: 2 }, ligas: [['Bronze', 0], ['Prata', 60], ['Ouro', 150], ['Lendária', 300]], amigos: 50, convite: { ninho: 3, mes: 5, horas: 6 } }, // pontos por estrela contra jogador ou robô, e por nível de diferença; pontos da semana para cada liga; máximo de amigos; prêmio de convite (ninho a alcançar, máximo por 30 dias, horas de Tesouro para os dois)
  // online, na ordem: versão dos termos (aumentar quando o texto mudar: todos precisam aceitar de novo); idade mínima; horas de escudo de quem começa e por estrela sofrida; dias para a revanche; minutos para terminar um ataque; dias que o replay fica guardado
  // ---- construções (posição na lista = nível do ninho, 1 a 10) ----
  inicio: { ouro: 600, escamas: 60 },
  limite: {
    tesouro: [1, 1, 1, 2, 2, 2, 3, 3, 3, 3], mina: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3], incub: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], acamp: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], totem: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    torre: [3, 3, 4, 5, 6, 7, 8, 8, 9, 10], guarda: [1, 2, 2, 3, 3, 4, 4, 5, 5, 6], balista: [0, 1, 2, 3, 4, 4, 5, 5, 6, 6], espinho: [2, 4, 6, 6, 8, 8, 10, 10, 12, 12], muro: [32, 52, 60, 68, 76, 84, 92, 100, 108, 116], enfeite: [8, 11, 14, 17, 20, 23, 26, 29, 32, 36],
  },
  peso: { tesouro: 1, mina: 1, incub: 1.25, acamp: 1, totem: 1.5, torre: .75, guarda: .75, balista: 1.25, espinho: .2, muro: .05, enfeite: .3 }, // multiplica o tempo e o preço médios da obra
  fases: [0, 0, 1, 3, 6, 9, 12, 15, 18, 21],  // fases da campanha que cada nível do ninho pede
  // ---- dragões da vila: usam escamas, nunca ouro ----
  escHora: [10, 14, 19, 25, 32, 40, 50, 62, 76, 92], // escamas por hora, por nível da Mina
  dragNivel: [3, 4, 6, 7, 9, 10, 12, 13, 14, 15], dragVagas: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
  treino: { preco: lv => 30 * 1.36 ** (lv - 1), horas: [.02, .2, .5, 1, 2, 3, 4, 6, 8, 10, 12, 14, 18, 24] }, // do nível lv para o seguinte
  ovo: { preco: n => 40 + n * 40, horas: 4 }, // n = dragões que já tem
  // ---- previsto para o futuro. NADA disto está ligado (modo-vila/COMPLEMENTO-MONETIZACAO.md) ----
  anuncio: { ligado: false, cliente: '', geral: true, tipo: 'premiado', horas: .25, ouro: 25, escamas: 2, espaco: 15, velocidade: true }, // sem limite de quantos (decisão do dono): a dificuldade é o prêmio pequeno. horas: o que cada um vale na vila (tira de uma obra, ou rende em ouro ou escamas). ouro: na partida da campanha. escamas: no Santuário. velocidade: um anúncio libera 2× e 3× na campanha até fechar o jogo. espaco: segundos que um anúncio leva, para o servidor recusar rajadas. geral: anúncio sem perfil da pessoa. Só quando o jogador toca; nunca automático nem entre partidas
  loja: { ligado: false, menorPreco: 2.99, soAcelera: true, ranking: false, sorteio: false }, // pacotes de escamas em reais
  lendarias: { ligado: false, ninho: 10, dias: [7, 14] },             // obras lendárias depois do ninho 10, com visual exclusivo
  teste: { hora: 5, preco: .2, ninho: k => 10 + k * 6, obra: k => 4 + k * 2, treino: lv => 3 + lv * 1.5, ovo: 15 }, // segundos; 1 hora da vila passa em 5 segundos
};
const ritmoSeg = (tipo, k, v = 1) => RITMO.modo === 'teste' ? RITMO.teste[tipo](k) * v : RITMO[tipo][k] * 60 * v;
const ritmoPreco = (tipo, k, v = 1) => Math.max(5, Math.round((tipo === 'ninho' ? RITMO.precoNinho : RITMO.precoObra)[k] * v * (RITMO.modo === 'teste' ? RITMO.teste.preco : 1) / 5) * 5);
if (typeof module !== 'undefined') module.exports = { RITMO, ritmoSeg, ritmoPreco };
