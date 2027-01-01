// Companheiros: a pessoa ligada a cada dragão (modelos, história em três capítulos) e como cada uma luta na estrada.

// ---------- quem é quem ----------
// ch: capítulos lidos no Santuário (o segundo abre no laço 4 e o terceiro no laço 8); gift: golpe novo do dragão no laço 5
const MATES = {
  fire: { name: 'Tyra', role: 'a menina ferreira', gift: 'Brasa viva: invasor que cai em chamas espalha o fogo.', ch: [
    'Tyra tem onze anos e mãos de quem trabalha há vinte. O Dragão de Fogo entrou na oficina dela numa noite fria, atrás de calor. Ela não correu: abriu o fole.',
    'Quando os soldados levaram o pai dela para forjar correntes, Tyra escondeu o dragão no forno apagado. “Ninguém procura fogo onde só há cinza”, ela diz.',
    'Na Cratera, Tyra reconheceu a marca do pai nas correntes partidas. Em cada uma havia um elo fraco, feito de propósito. Ele ajudou a Rainha a fugir antes mesmo de vocês chegarem.'] },
  poison: { name: 'Yrsa', role: 'a curandeira do brejo', gift: 'Brejo fundo: as poças duram uma vez e meia mais.', ch: [
    'Todo mundo tinha medo do Dragão de Veneno. Yrsa viu outra coisa: uma presa inflamada. Tratou o dente com folhas, e ele nunca mais saiu de perto.',
    'O veneno dele, em gotas, cura febre. Foi assim que os dois salvaram uma aldeia inteira, à noite, sem dizer quem eram.',
    'Yrsa guarda a receita que desfaz qualquer veneno da serra. O último ingrediente é uma lágrima de dragão. Ela já tem o frasco cheio, e nunca o fez chorar de tristeza.'] },
  ice: { name: 'Ivar', role: 'o arqueiro do norte', gift: 'Inverno longo: o congelamento dura metade a mais.', ch: [
    'Ivar se perdeu numa nevasca com três flechas e nenhum fogo. Acordou debaixo de uma asa gelada que, de algum jeito, o manteve vivo.',
    'Ele fala pouco. O Dragão de Gelo também. Passam dias em silêncio olhando a neve, e os dois acham que foi uma ótima conversa.',
    'A terceira flecha daquela noite ele nunca usou. Está amarrada no chifre do dragão, para lembrar que ninguém sobrevive ao inverno sozinho.'] },
  thunder: { name: 'Rei Harald', role: 'o rei da tempestade', gift: 'Tempestade cheia: o raio salta para mais dois invasores.', ch: [
    'Harald perdeu o castelo para o Caçador e ficou só com a espada e a coroa torta. O Dragão do Trovão pousou na frente dele e baixou a cabeça. Foi o único súdito que sobrou.',
    'Ele podia ter fugido com o ouro. Preferiu abrir os portões e segurar a ponte sozinho até a última família passar.',
    'Ofereceram a ele o trono de volta. Harald olhou o vale, os ninhos e o dragão dormindo na chuva. “Já tenho um reino”, respondeu.'] },
  twin: { name: 'Ulf e Rolf', role: 'os gêmeos que brigam por tudo', gift: 'Fôlego duplo: as duas cabeças sopram mais depressa.', ch: [
    'Ulf jura que o ovo era dele. Rolf jura que viu primeiro. O ovo chocou no meio da discussão, com duas cabeças: uma para cada um.',
    'As cabeças também brigam. Quando os meninos param de se falar, o dragão anda em círculos. Eles descobriram que pedir desculpas é mais rápido do que voar torto.',
    'Numa emboscada, Rolf caiu e Ulf voltou para buscá-lo. As duas cabeças sopraram ao mesmo tempo pela primeira vez. Desde esse dia eles ainda brigam, mas do mesmo lado.'] },
  night: { name: 'Sigrid', role: 'a ladra arrependida', gift: 'Olho na presa: o golpe em quem está com a vida cheia fere ainda mais.', ch: [
    'Sigrid foi paga para roubar um ovo escuro da cripta. No caminho, sentiu algo se mexer lá dentro, no ritmo do coração dela. Devolveu o dinheiro.',
    'Ela conhece todas as trilhas dos ladrões, porque abriu metade delas. Hoje usa cada uma ao contrário: para trazer os ovos de volta.',
    'A Sombra da Noite some no escuro, e Sigrid também. Mas toda manhã há um ovo a mais em algum ninho, e pegadas que não levam a lugar nenhum.'] },
  wind: { name: 'Leif', role: 'o menino mensageiro', gift: 'Vento de proa: empurra os invasores mais longe.', ch: [
    'Leif levava cartas de uma vila a outra, correndo. Um dia o vento carregou a sacola, e um dragão de penas a trouxe de volta. Faltava uma carta: ele tinha comido.',
    'Os dois levaram o aviso da guerra a todas as vilas em uma só noite. Foi por isso que tanta gente conseguiu se esconder.',
    'Leif ainda guarda uma carta sem entregar. É para a mãe, que ele não encontra desde a fuga. O dragão sobe mais alto a cada dia, procurando a casa com a porta azul.'] },
  tide: { name: 'Helga', role: 'a velha pescadora', gift: 'Maré alta: a água encharca por mais tempo e deixa lento.', ch: [
    'Helga pescou um ovo na rede e pensou em fazer omelete. O ovo espirrou água na cara dela. Os dois riem disso até hoje.',
    'Ela criou sete filhos e um dragão, e diz que o dragão deu menos trabalho. Ele puxa o barco; ela conta histórias de mar.',
    'Ela sabe que não vai viver tanto quanto um dragão. Por isso ensina a ele todas as músicas que conhece, uma por noite. “Assim, quando eu for, a maré continua cantando.”'] },
  steel: { name: 'O Caçador', role: 'o guardião que se perdeu', gift: 'Garra pesada: a cada três golpes, o chão treme e segura os invasores.', ch: [
    'Antes de caçar dragões, ele teve um. Cresceram juntos na mesma serra. A armadura de ferro foi ele quem fez: jurou que era para proteger o amigo do Devorador.',
    'Ferro não protege, prende. Quando percebeu, já servia ao monstro por medo e não sabia como parar. O dragão nunca o mordeu, nem no pior dia.',
    'O nome dele é Torsten. Fazia vinte anos que ninguém o chamava assim. O dragão, livre, pousou ao lado dele e esperou. Torsten tirou as luvas de ferro e nunca mais as vestiu.'] },
  crystal: { name: 'Bjorn', role: 'o mineiro das grutas', gift: 'Raiz funda: as pontas prendem por mais tempo.', ch: [
    'Bjorn procurava pedras preciosas e bateu a picareta numa que rosnou. Pediu desculpas. A pedra abriu um olho e aceitou.',
    'Ele ficou soterrado por três dias. O dragão cavou sem parar, e cada cristal que quebrou no caminho virou uma luz acesa no túnel.',
    'Os outros mineiros perguntam onde fica o veio mais rico da gruta. Bjorn aponta para o lado errado. O veio mais rico ronca à noite, e ele não o venderia por nada.'] },
  aurora: { name: 'Freya', role: 'a princesa que não enxerga', gift: 'Mão amiga: correntes e gelo soltam os vizinhos três vezes mais rápido.', ch: [
    'Freya nunca viu o céu. No último ninho do Covil, tocou um ovo morno e disse a cor dele em voz alta: rosa. Ninguém tinha contado a ela.',
    'O dragão descreve o mundo com calor: o sol é um sopro na testa, um amigo é uma asa no ombro. Freya diz que enxerga melhor do que muita gente.',
    'Quando a luz da Aurora acende, os outros dragões se levantam, mesmo feridos. Freya sorri antes de todo mundo. Ela sente a luz chegar primeiro.'] },
  root: { name: 'Embla', role: 'a que ouve as árvores', gift: 'Raiz teimosa: as raízes seguram os invasores por mais tempo.', ch: [
    'Embla nasceu numa casa sem quintal e plantou a primeira semente numa bota velha. A bota ainda existe. Virou uma cerejeira.',
    'Ela achou o ovo da Raiz porque ele sonhava alto. Dormiu encostada nele uma noite inteira e sonhou o mesmo sonho: uma floresta andando até o mar.',
    'As pessoas perguntam o que as árvores dizem. “Quase sempre é sobre o tempo”, responde Embla. “Mas elas lembram o nome de todo mundo que já descansou na sombra delas.”'] },
  sand: { name: 'Hakon', role: 'o viajante sem mapa', gift: 'Olhos de areia: a cegueira dura mais, até nos chefes.', ch: [
    'Hakon cruzou o deserto com uma bússola quebrada, um camelo mal-humorado e muita certeza. Só o camelo sabia para onde ia.',
    'O Dragão da Areia o encontrou andando em círculos pela décima primeira vez. Desenhou uma seta no chão com a cauda. Hakon achou que era arte.',
    'Hoje ele guia caravanas. O segredo é simples: quando não sabe o caminho, para, espera o vento passar e olha para onde o dragão está olhando.'] },
  echo: { name: 'Eyvind', role: 'o tocador de trompa', gift: 'Segunda voz: o eco volta quase tão forte quanto o grito.', ch: [
    'Eyvind toca trompa desde os cinco anos e nunca acertou o final de uma música. O vale sempre repetia o erro, só para ter certeza de que ele tinha ouvido.',
    'O Dragão do Eco guarda cada som que escuta. Um dia repetiu a voz do avô de Eyvind contando uma piada. Era ruim. Eyvind pediu para ouvir de novo umas quarenta vezes.',
    'Agora ele compõe para dois. A música tem pausas longas, onde parece que nada acontece. É ali que o dragão entra. O final, enfim, ficou certo.'] },
  magma: { name: 'Gudrun', role: 'a ferreira das mãos quentes', gift: 'Crosta grossa: a lava que esfria prende os pés por mais tempo.', ch: [
    'Gudrun mede a temperatura do ferro com o cotovelo. Diz que o truque é não ter medo. O outro truque é ter um cotovelo sobrando.',
    'O filhote de Magma dormia dentro da fornalha e reclamava quando ela apagava. A conta de lenha acabou. A de cortinas triplicou.',
    'Ela forjou um sino com o metal que o dragão derreteu. Quando ele toca, todo mundo na serra sabe que o jantar está pronto, e provavelmente queimado.'] },
  mirror: { name: 'Vidar', role: 'o guarda do escudo polido', gift: 'Mais um reflexo: a luz salta para um invasor a mais.', ch: [
    'Vidar passa duas horas por dia polindo o escudo. Diz que é estratégia. O cabelo dele, por coincidência, está sempre impecável.',
    'O filhote de Espelho imitava todo mundo: o andar da Rainha, o espirro do Ivar, a cara de sono da Yrsa. Só não sabia fazer a própria cara. Vidar se sentou com ele diante do escudo e esperou.',
    'Demorou uma tarde inteira. Um dos dois sorriu primeiro, e até hoje discutem qual. Desde então o dragão copia só o que quer, e a cara dele é a mais bonita do Santuário. Segundo ele.'] },
  sun: { name: 'Solveig', role: 'a que acorda primeiro', gift: 'Calor guardado: ao trocar de alvo, o raio mantém metade do calor.', ch: [
    'Solveig acorda antes do galo. O galo se sente mal com isso. Ela já tentou dormir até tarde uma vez, aos sete anos, e achou muito demorado.',
    'O filhote de Sol só dorme se tiver alguém olhando. Ela olha. Ele acorda às quatro da manhã, com uma energia que ninguém pediu. Ela também.',
    'Na noite em que a serra inteira acena para o céu, Solveig é a única que cochila. O dragão fica acordado por ela, baixinho, para não clarear demais.'] },
};
const mateBond = t => `${MATES[t].name}, ${MATES[t].role}`;

// ---------- ao lado do dragão, no Santuário e na galeria ----------
S.mates = [];
function clearMates() { for (const m of S.mates) scene.remove(m.M.root); S.mates = []; }
function addMate(t, x, z, yaw, k = 1) { const M = mateModel(t); M.root.scale.multiplyScalar(k); M.root.position.set(x, Math.max(.08, world.height(x, z)), z); M.root.rotation.y = yaw; scene.add(M.root); S.mates.push({ M, t: Math.random() * 6, y: M.root.position.y }); return M; }
function showMates(t) { if (!MATES[t]) return; const n = world.nest; addMate(t, n.x + 2.5, n.z + .35, -.3, 1.5); if (t === 'twin') addMate('twin2', n.x + 3.5, n.z + .1, -.5, 1.5); }
let mateLast = 0; function tickMates(now) { const dt = Math.min(.05, Math.max(0, now - mateLast)); mateLast = now; for (const m of S.mates) { m.t += dt; if (S.fest && !calm) m.M.play(m.t % 14 < 9 ? 'dance' : 'talk'); else m.M.play(m.t % 13 > 9 ? 'talk' : 'idle'); m.M.tick(dt); } }

// ---------- heróis na estrada ----------
// Um por fase. Fica alguns segundos, cansa, volta para o ninho e descansa. A força acompanha a vida dos invasores da onda.
const HEROES = {
  ice: { does: 'Atira de longe e derruba quem voa', call: 'Flechas a caminho!', range: 9.5, far: true, every: .62, dmg: 9 },
  thunder: { does: 'Segura três invasores na espada', call: 'Ninguém passa!', range: 1.7, every: .75, dmg: 13 },
  poison: { does: 'Joga poções que atrasam e envenenam', call: 'Isto vai arder.', range: 7.5, far: true, every: 1.7, dmg: 8 },
  night: { does: 'Caça ladrões e traz de volta os ovos caídos', call: 'Esse ovo não é seu.', range: 1.6, every: .42, dmg: 8, speed: 8.5 },
  tide: { does: 'Lança a rede e prende o grupo', call: 'Hoje tem peixe grande!', range: 6.5, far: true, every: 3.2, dmg: 7 },
  steel: { does: 'Golpe pesado, muito forte contra chefes', call: 'Este eu conheço bem.', range: 1.9, every: 1.05, dmg: 21 },
  root: { does: 'Lança sementes que viram moita e agarram a tropa', call: 'Cresçam, meninas!', range: 7, far: true, every: 2.6, dmg: 9 },
  sand: { does: 'Luta com duas lâminas e cega quem acerta', call: 'Por aqui! Acho.', range: 1.6, every: .46, dmg: 9, speed: 7.5 },
  echo: { does: 'Toca a trompa e atordoa o grupo inteiro', call: 'Mais alto? Dá para mais alto!', range: 6.5, far: true, every: 2.8, dmg: 9 },
  magma: { does: 'Martela a armadura até ela rachar', call: 'Hora de bater ferro!', range: 1.8, every: .95, dmg: 17 },
  mirror: { does: 'Segura dois invasores e os ofusca com o escudo', call: 'Olhem bem para mim!', range: 1.7, every: .72, dmg: 12 },
  sun: { does: 'Lança bolas de luz que queimam e desfazem a sombra', call: 'Bom dia!', range: 7.5, far: true, every: 1.5, dmg: 11 },
  fire: { does: 'Atira brasas da forja que queimam o grupo', call: 'O fole está quente!', range: 7, far: true, every: 1.5, dmg: 10 },
  twin: { does: 'Lutam juntos: um na espada, outro no estilingue', call: 'Eu vou na frente! Não, eu!', range: 1.7, every: .6, dmg: 9 },
  wind: { does: 'Solta rajadas que empurram a tropa para trás', call: 'Entrega rápida!', range: 7, far: true, every: 1.8, dmg: 11 },
  crystal: { does: 'Bate a picareta e prende o grupo em cristais', call: 'Aqui embaixo tem coisa!', range: 1.9, every: 1.3, dmg: 13 },
  aurora: { does: 'Lança luzes que ferem e ajudam dragões presos a se soltar', call: 'Eu ouço todos vocês.', range: 7.5, far: true, every: 1.4, dmg: 10 },
};
const HERO_T = 12, HERO_CD = 45, HERO_FROM = 0; // liberado depois da primeira fase
const heroOk = t => !!HEROES[t] && Camp.has(t) && Camp.won(HERO_FROM), heroPick = () => Camp.data.hero === 'none' ? null : heroOk(Camp.data.hero) ? Camp.data.hero : Object.keys(HEROES).find(heroOk) || null, heroEl = document.getElementById('herob');
S.h = null; S.arrows = [];
const NETG = (() => { const L = []; for (let k = 0; k < 6; k++) L.push(P(new THREE.TorusGeometry(.62, .018, 5, 26, Math.PI), 0xd8c8a0, null, 1, [0, k / 6 * Math.PI, 0])); for (const q of [.05, .35, .7]) L.push(P(new THREE.TorusGeometry(.62 * Math.sqrt(1 - q * q), .018, 5, 28).rotateX(Math.PI / 2), 0xd8c8a0, V(0, q * .62, 0))); return merge(L); })();
function setHero(t) { if (heroOk(t)) loadMate(t); S.h = heroOk(t) ? { t, st: 'off', cd: 0 } : null; heroEl.hidden = true; }
function clearHero() { for (const a of S.arrows) scene.remove(a.m); S.arrows = []; if (S.h && S.h.m) { scene.remove(S.h.m.root); if (S.h.m2) scene.remove(S.h.m2.root); } S.h = null; }
const canHero = () => { const h = S.h; return !!h && h.st === 'off' && h.cd <= 0 && S.running && !S.paused && !S.over && !S.cine && S.screen === 'game'; };
const roadAt = (d, lane) => { const p = world.at(d), q = world.at(d + .4), r = world.at(d - .1), dx = q.x - r.x, dz = q.z - r.z, l = Math.hypot(dx, dz) || 1; return { x: p.x - dz / l * lane, z: p.z + dx / l * lane, yaw: Math.atan2(dx, dz) }; };
// lado da estrada onde o herói que atira fica: longe das pedras e, no empate, virado para a câmera
const sideAt = d => { const v = k => { const p = roadAt(d, k); return Math.min(3, ...world.perches.map(q => Math.hypot(q.x - p.x, q.z - p.z))) + p.z * .15; }; return v(1.9) > v(-1.9) ? 1.9 : -1.9; };
function callHero() {
  if (!canHero()) return false; const h = S.h, H = HEROES[h.t], L = S.foes.filter(e => e.out).sort((a, b) => b.d - a.d); if (!L.length) { UI.toast('<b>Ainda não há ninguém na estrada</b>Espere os invasores saírem da toca.', 1600); return false; }
  h.m = mateModel(h.t); scene.add(h.m.root); if (h.t === 'twin') { h.m2 = mateModel('twin2'); scene.add(h.m2.root); for (const m of [h.m, h.m2]) m.root.scale.setScalar(1.25); } h.d = world.len - 2.2; h.goal = Math.max(OUT + 5, Math.min(world.len - 3, L[0].d + (H.far ? 3 : 1))); h.lane = H.far ? sideAt(h.goal) : h.m2 ? sideAt(h.goal) * .45 : 0; h.st = 'go'; h.left = HERO_T * (1 + Camp.nest('costa')); h.hit = .3; h.sw = 0; h.drawn = 0; h.yaw = Math.PI; h.up = 0;
  S.track.hero = true; UI.float(world.nest.x, 2.6, world.nest.z, H.call, '#ffe9a8'); heroVoice(h.t, 'call'); return true;
}
const heroPow = () => .62 * waveHp(S.wave) * DIFFS[S.diff].hp * (1 + bondOf(S.h.t) * .05) * (1 + Camp.nest('covil'));
function netOn(e, t) { if (e.air) { e.land = t; } if (e.def.boss) { e.slowT = t; e.slow = .4; return; } e.trapT = Math.max(e.trapT, t); if (!e.net) { e.net = mesh(NETG); e.model.root.add(e.net); } e.net.scale.setScalar(.55 + e.model.height * .5); e.netT = t; e.net.visible = true; }
function heroHit(h, H, e) {
  const k = heroPow() * H.dmg, at = chest(e), from = V(h.x, h.y + 1.3, h.z); h.sw = .34; h.m.swing(); heroVoice(h.t, 'hit');
  if (h.t === 'ice') { const m = arrow(from, at); S.arrows.push({ m, a: from, b: at, e, t: 0, T: .1 + from.distanceTo(at) / 30, hit: () => { damage(e, k * (e.def.fly ? 2.2 : 1), 'hero'); FX.burst(at, 0xffffff, 0xa8e0ff, 5, 1.8, .6, .2); } }); Snd.play('flap', h, { rate: 2, vol: .4 }); }
  else if (h.t === 'poison') throwOrb(from, at, .55, 0xa8ff3a, .13, p => { Snd.play('splat', p); FX.burst(p, 0xe0ff9a, 0x5a9a1a, 20, 3, .4, .4); for (const f of around(p.x, p.z, 1.9, 6)) { damage(f, k * .5, 'hero'); f.slow = Math.max(f.slowT > 0 ? f.slow : 0, .4); f.slowT = 2.6; if (!f.imm.includes('poison')) f.poison.set('hero', { t: 3, dps: k * .5 }); } }, 2.2);
  else if (h.t === 'tide') throwOrb(from, at, .5, 0xd8c8a0, .16, p => { Snd.play('splat', p, { rate: .8 }); for (const f of around(p.x, p.z, 2, 5)) { damage(f, k, 'hero'); netOn(f, 1.9); } }, 2.4);
  else if (h.t === 'root') throwOrb(from, at, .5, 0x9ad05a, .12, () => plant(e.d + e.v * e.dir * .2, { dmg: k, hold: 1.3, cap: 4, by: 'hero' }), 2);
  else if (h.t === 'sun') throwOrb(from, at, .4, 0xffc840, .15, p => { Snd.play('ignite', p, { vol: .7, rate: 1.4 }); FX.burst(p, 0xffffff, 0xffc030, 18, 3, 1.5, .32); for (const f of around(p.x, p.z, 1.8, 6)) { damage(f, k * .7, 'hero'); f.sombra = 0; f.litT = 4; if (!f.imm.includes('fire')) { f.burnT = 2; f.burn = Math.max(f.burn, k * .4); } } }, 1.6);
  else if (h.t === 'fire') throwOrb(from, at, .45, 0xff7a2a, .14, p => { Snd.play('ignite', p, { vol: .8, rate: 1.1 }); FX.burst(p, 0xffe0a0, 0xff5a1a, 18, 3, 1.3, .3); for (const f of around(p.x, p.z, 1.8, 6)) { damage(f, k * .7, 'hero'); if (!f.imm.includes('fire')) { f.burnT = 2.4; f.burn = Math.max(f.burn, k * .4); } } }, 2);
  else if (h.t === 'aurora') around(e.x, e.z, 2.2, 3, e).forEach((f, i) => throwOrb(from, chest(f), .42 + i * .05, i % 2 ? 0x8affd8 : 0xff7ac0, .12, p => { FX.burst(p, 0xffffff, i % 2 ? 0x8affd8 : 0xff8ac8, 8, 2, 1.3, .26); f.litT = 5; f.sombra = 0; if (f.hp > 0) damage(f, k * (i ? .7 : 1), 'hero'); if (!i) for (const d of S.dragons) if (d.stun > 1) d.stun -= .9; }, 1));
  else if (h.t === 'wind') { Snd.play('flap', h, { rate: .8, vol: 1.3 }); gust(V(h.x, h.y + .9, h.z), Math.atan2(e.x - h.x, e.z - h.z), 6, 1.8); S.later.push({ t: from.distanceTo(at) / 16, f: () => { for (const f of around(e.x, e.z, 1.9, 5)) { damage(f, k, 'hero'); shove(f, 1.5); } } }); }
  else if (h.t === 'crystal') { Snd.play('crumble', e, { vol: .8, rate: 1.3 }); Snd.play('clang', e, { rate: 1.1 }); sprout(e.x, e.z, .8); for (const f of around(e.x, e.z, 1.6, 4, e)) { damage(f, k * (f === e ? 1 : .6), 'hero'); snare(f, 1.3); FX.burst(V(f.x, .4, f.z), 0xffffff, 0xb49aff, 6, 2.4, .8, .22); } }
  else if (h.t === 'twin') { Snd.play('axe', e, { rate: 1.2 }); damage(e, k, 'hero'); FX.burst(chest(e), 0xffffff, 0xffd98a, 6, 2.4, 1, .22); const o = S.foes.filter(f => f.out && f.hp > 0 && f !== e && Math.hypot(f.x - h.x, f.z - h.z) < 6).sort((a, b) => b.air - a.air || b.d - a.d)[0] || e; if (h.m2) { h.m2.swing(); h.m2.root.rotation.y = Math.atan2(o.x - h.m2.root.position.x, o.z - h.m2.root.position.z); throwOrb(h.m2.root.position.clone().setY(h.y + 1), chest(o), .28, 0xe8dcc8, .07, p => { FX.burst(p, 0xffffff, 0xc8b8a0, 5, 2, .6, .18); if (o.hp > 0) damage(o, k * .8, 'hero'); }, .5); } }
  else if (h.t === 'echo') { Snd.play('horn', h, { rate: 1.5, vol: .8 }); arco(from, at, { r: 2, c: 0xffe0a0 }); S.later.push({ t: from.distanceTo(at) / 15, f: () => { for (const f of around(e.x, e.z, 2.1, 6)) { damage(f, k, 'hero'); if (f.def.boss) { f.slowT = 1; f.slow = Math.max(f.slow || 0, .3); } else f.held = Math.max(f.held || 0, .9); } } }); }
  else { const big = h.t === 'steel' || h.t === 'magma', L = h.t === 'thunder' || h.t === 'mirror' ? around(e.x, e.z, 1.2, h.t === 'mirror' ? 2 : 3, e) : [e]; Snd.play(big ? 'clang' : 'axe', e, { rate: big ? .8 : 1.1, vol: big ? 1.4 : 1 }); for (const f of L) { damage(f, k * (h.t === 'steel' && f.def.boss ? 3.2 : h.t === 'night' && f.carry ? 2.6 : 1), 'hero'); FX.burst(chest(f), 0xffffff, 0xffd98a, 6, 2.4, 1, .22); if (h.t === 'magma' && f.armor > 0) { f.armor = Math.max(0, f.armor - 2); f.hot = false; } if (h.t === 'sand' || h.t === 'mirror') f.blindT = Math.max(f.blindT || 0, 1.6); } if (big) { shockwave(e.x, .3, e.z, 1.6, 0xffb070); S.shake = Math.min(.3, S.shake + .08); } }
}
const ARROWG = merge([rod(V(0, 0, -.35), V(0, 0, .3), .014, .014, 0xb98a50), blade(CRYSTAL, V(0, 0, .28), V(0, 0, .46), .034, .034, 0xbfe8ff, V(0, 1, 0), 2), blade(LEAF, V(0, 0, -.36), V(0, 0, -.18), .05, .01, 0xffffff, V(0, 1, 0), 0)]);
function arrow(a, b) { const m = mesh(ARROWG); m.scale.setScalar(1.35); m.position.copy(a); m.lookAt(b); scene.add(m); return m; }
function tickHero(dt) {
  for (let i = S.arrows.length; i--;) { const o = S.arrows[i], k = Math.min(1, (o.t += dt) / o.T); if (o.e.hp > 0) o.b = chest(o.e); o.m.position.lerpVectors(o.a, o.b, k); o.m.lookAt(o.b); if (k >= 1) { scene.remove(o.m); S.arrows.splice(i, 1); if (o.e.hp > 0) o.hit(); } }
  for (const e of S.foes) if (e.net && e.net.visible && (e.netT -= dt) <= 0) e.net.visible = false;
  const h = S.h; if (!h) return; if (h.st === 'off') { if (S.running && h.cd > 0) h.cd -= dt; return; }
  const H = HEROES[h.t], sp = H.speed || 5.5, out = S.foes.filter(e => e.out && e.hp > 0); let mv = 0, face = null; h.hit -= dt; h.sw = Math.max(0, h.sw - dt);
  if (h.st === 'fight') h.left -= dt; if (h.st !== 'back' && (h.left <= 0 || !S.running)) { h.st = 'back'; h.cd = HERO_CD * (1 - Camp.nest('covil')); if (S.running) UI.float(h.x, 2.6, h.z, 'Preciso de um fôlego', '#ffe9a8'); }
  if (h.st === 'back') { mv = 1; h.d += 10 * dt; if (h.d >= world.len - 1.6) { scene.remove(h.m.root); if (h.m2) scene.remove(h.m2.root); h.m = h.m2 = null; h.st = 'off'; FX.burst(V(h.x, 1, h.z), 0xffffff, 0xffe08a, 12, 2, .8, .3); return; } }
  else if (H.far) {
    const F = out.reduce((a, b) => b.d > (a ? a.d : -1) ? b : a, null); if (F && h.st === 'fight' && F.d > h.d + 1.2) h.st = 'go'; if (F && h.st === 'go') h.goal = Math.max(OUT + 5, Math.min(world.len - 3, F.d + 3.8)); // sempre à frente da tropa
    if (h.st === 'go') { const g = h.goal - h.d; if (Math.abs(g) < .2) h.st = 'fight'; else { mv = Math.sign(g); h.d += mv * Math.min(Math.abs(g), 11 * dt); } } const e = out.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < H.range).sort((a, b) => (h.t === 'ice' ? (!!b.air) - (!!a.air) : 0) || b.carry - a.carry || b.d - a.d)[0]; if (e && h.st === 'fight') { face = e; if (h.hit <= 0) { h.hit = H.every; heroHit(h, H, e); } } else if (h.st === 'fight' && out.length && !e) { const L = out.sort((a, b) => b.d - a.d)[0]; h.goal = Math.max(OUT + 4, Math.min(world.len - 3, L.d + 3)); h.st = 'go'; } }
  else {
    if (h.st === 'go') h.st = 'fight'; const egg = h.t === 'night' && S.ground.find(o => o.t > .8); let goal = null;
    if (egg) { goal = egg.d; if (Math.abs(h.d - egg.d) < .5) { dropGround(egg); S.nest++; syncEggs(); Snd.play('save'); UI.float(h.x, 2.4, h.z, 'Ovo salvo!', '#5ff5da'); goal = null; } }
    else { const rank = e => (h.t === 'steel' && e.def.boss ? 100 : 0) + (h.t === 'night' && e.carry ? 100 : 0) - Math.abs(e.d - h.d) * .5 + e.d * .3, best = out.filter(e => !e.air).sort((a, b) => rank(b) - rank(a))[0], old = h.foe && out.includes(h.foe) && !h.foe.air ? h.foe : null, e = h.foe = old && best && rank(best) - rank(old) < 4 ? old : best; /* só larga o alvo por outro bem melhor */ if (e) { face = e; goal = e.d + (.6 + e.model.height * .3) * e.dir; if (Math.hypot(e.x - h.x, e.z - h.z) < H.range + e.model.height * .3 && h.hit <= 0) { h.hit = H.every; heroHit(h, H, e); } } }
    if (goal !== null) { const g = Math.max(OUT + .8, Math.min(world.len - 2, goal)) - h.d; h.run = Math.abs(g) > (h.run ? .15 : 1.3); /* perto do alvo acompanha de frente, sem correr para lá e para cá */ if (h.run) { mv = Math.sign(g); h.d += mv * Math.min(Math.abs(g), (Math.abs(g) > 5 ? 12 : sp) * dt); } else h.d += g * Math.min(1, dt * 5); } else h.run = false;
    if (h.t === 'thunder') for (const f of out.filter(f => !f.def.boss && !f.air && f.dir > 0 && Math.abs(f.d - h.d) < 1.2).slice(0, 3)) f.held = .2;
  }
  const R = roadAt(h.d, h.st === 'back' ? h.lane * .5 : h.lane); if (H.far && h.st !== 'back') { const q = sideAt(h.d), c = sideAt(h.goal); if (q === c) h.lane += Math.max(-3 * dt, Math.min(3 * dt, c - h.lane)); }
  h.x = R.x; h.z = R.z; h.y = H.far ? Math.max(.1, world.height(R.x, R.z)) : .1; const want = face && Math.abs(mv) < 1 ? Math.hypot(face.x - h.x, face.z - h.z) < .3 ? h.yaw : Math.atan2(face.x - h.x, face.z - h.z) : mv ? R.yaw + (mv < 0 ? Math.PI : 0) : h.yaw; { const a = wrap(want - h.yaw); h.yaw += Math.max(-9 * dt, Math.min(9 * dt, a * Math.min(1, dt * 10))); }
  const M = h.m; M.root.position.set(h.x, h.y, h.z); M.root.rotation.y = h.yaw; M.aim = h.t === 'ice' && !mv && h.st === 'fight' ? Math.min(1, (M.aim || 0) + dt * 5) : Math.max(0, (M.aim || 0) - dt * 6); M.pull = h.sw > 0 ? 0 : Math.min(1, 1 - h.hit / H.every); if (mv && (h.foot = (h.foot || 0) - dt) <= 0) { h.foot = .27; Snd.play('boot', h, { vol: .9 }); } M.play(mv ? 'run' : h.st === 'fight' && !H.far ? 'guard' : 'idle'); M.tick(dt); if (h.m2) { const q = roadAt(Math.min(world.len - 1, h.d + 1.1), h.lane * 2.3), r = h.m2.root, y = Math.max(.1, world.height(q.x, q.z)); r.position.set(q.x, y, q.z); { const a = wrap(h.yaw - r.rotation.y); r.rotation.y += a * Math.min(1, dt * (mv ? 10 : 2)); } h.m2.play(mv ? 'run' : 'idle'); h.m2.tick(dt); } if (Math.random() < dt * 5) FX.emit({ x: h.x + FX.r(.4), y: h.y + .1, z: h.z + FX.r(.4) }, { x: 0, y: .8, z: 0 }, .9, .1, .02, 0xffffff, 0xffe08a, 1);
}
function heroButton() {
  const h = S.h, on = !!h && S.running && !S.over; heroEl.hidden = !on; if (!on) return; const s = h.st === 'go' ? 'Chegando' : h.st === 'fight' ? `Lutando: ${Math.ceil(h.left)} s` : h.st === 'back' ? 'Voltando' : h.cd > 0 ? `Descansa: ${Math.ceil(h.cd)} s` : 'Ajuda na estrada', k = h.t + s;
  if (heroEl.dataset.k !== k) { heroEl.dataset.k = k; const free = h.st === 'off' && h.cd <= 0; heroEl.className = `g pw ${h.t}${free ? ' free' : ''}`; heroEl.innerHTML = `${icon(h.t)}<span><b>${free ? 'Chamar ' : ''}${MATES[h.t].name.replace(/^O /, free ? 'o ' : 'O ')}</b><small>${s}</small></span>`; } heroEl.disabled = !canHero() && !S.paused; heroEl.style.setProperty('--k', h.st === 'fight' ? h.left / HERO_T * 100 + '%' : h.cd > 0 ? 100 - h.cd / HERO_CD * 100 + '%' : '100%');
}
heroEl.onclick = () => { if (callHero()) heroButton(); };
const SEMLUTA = ['fire', 'twin', 'wind', 'crystal', 'aurora']; // só têm a voz de saudação
const mateVoice = (t, k = 'oi') => Snd.play(k + t[0].toUpperCase() + t.slice(1), null, { rate: 1, vol: 1 });
const heroVoice = (t, k) => k === 'call' ? (mateVoice(t), Snd.play('horn', null, { rate: 1.35, vol: .3, delay: .25 })) : SEMLUTA.includes(t) ? Math.random() < .14 && mateVoice(t) : Math.random() < .55 && mateVoice(t, 'luta');
