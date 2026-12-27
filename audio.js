// Motor de som: escolhe variações, posiciona na tela, limita vozes e mistura tudo.
const Snd = (() => {
  // Cada som é uma mistura de gravações reais guardada em sfx/<nome><número>.mp3.
  // [variações, volume, eco, intervalo mínimo (s), vozes simultâneas]
  const CFG = {
    fire: [4, .62, .2, .07, 5], ice: [4, .46, .28, .07, 5], poison: [4, .5, .14, .07, 4], splat: [4, .46, .15, .06, 4], roarFire: [3, .95, .45, .3, 2], roarPoison: [3, .85, .4, .3, 2], roarIce: [3, .82, .5, .3, 2], growl: [3, .42, .2, .6, 2], flap: [4, .7, .16, .05, 6], land: [3, .85, .28, .08, 3],
    freeze: [3, .52, .28, .09, 4], trec: [7, .55, .14, .06, 6], shatter: [3, .6, .32, .08, 4], boot: [6, .3, .1, .03, 8], patter: [4, .17, .06, .04, 5], bone: [4, .24, .1, .05, 5], stomp: [3, .42, .24, .08, 4], clang: [5, .3, .28, .1, 4], axe: [5, .36, .2, .09, 4], club: [3, .45, .18, .12, 3],
    yelpSmall: [5, .34, .18, .12, 3], yelpMan: [5, .36, .2, .14, 3], yelpBig: [3, .55, .28, .25, 2], harpy: [4, .5, .3, .15, 3], harpyDie: [2, .7, .35, .15, 3], crumble: [3, .65, .28, .2, 2], horn: [1, .8, .55, .5, 2], plasma: [3, .6, .3, .08, 3], boom: [3, .7, .4, .08, 5], zap: [4, .5, .25, .06, 5], charge: [2, .3, .2, .1, 3], roarNight: [3, .8, .5, .3, 2], roarThunder: [3, .9, .5, .3, 2], coin: [3, .16, .06, .06, 4],
    // companheiros: oi (saudação e chamado) e luta (golpe)
    oiFire: [2, .62, .22, .4, 2], oiPoison: [2, .62, .22, .4, 2], lutaPoison: [3, .42, .18, .2, 2], oiNight: [2, .62, .22, .4, 2], lutaNight: [3, .42, .18, .2, 2], oiTide: [2, .62, .22, .4, 2], lutaTide: [3, .42, .18, .2, 2], oiAurora: [2, .62, .22, .4, 2], oiTwin: [2, .62, .22, .4, 2], oiWind: [2, .62, .22, .4, 2], oiIce: [2, .62, .22, .4, 2], lutaIce: [3, .42, .18, .2, 2], oiThunder: [2, .62, .22, .4, 2], lutaThunder: [3, .42, .18, .2, 2], oiSteel: [2, .62, .22, .4, 2], lutaSteel: [3, .42, .18, .2, 2], oiCrystal: [2, .62, .22, .4, 2], oiRoot: [2, .62, .22, .4, 2], lutaRoot: [3, .42, .18, .2, 2], oiSand: [2, .62, .22, .4, 2], lutaSand: [3, .42, .18, .2, 2], oiEcho: [2, .62, .22, .4, 2], lutaEcho: [3, .42, .18, .2, 2], oiMagma: [2, .62, .22, .4, 2], lutaMagma: [3, .42, .18, .2, 2], oiMirror: [2, .62, .22, .4, 2], lutaMirror: [3, .42, .18, .2, 2], oiSun: [2, .62, .22, .4, 2], lutaSun: [3, .42, .18, .2, 2],
    // dor por elemento e porte (Small, Man, Big), choque e ignição
...Object.fromEntries(Object.entries({ burn: [4, 6, 4], cold: [3, 4, 3], sick: [3, 4, 3], shock: [4, 6, 3], die: [5, 8, 5] }).flatMap(([k, n]) => ['Small', 'Man', 'Big'].map((z, i) => [k + z, [n[i], (k === 'die' ? .95 : k === 'cold' || k === 'sick' ? .6 : .72) * [.85, 1, 1.1][i], .22, .12, k === 'die' ? 4 : 3]]))),
    buzz: [4, .8, .16, .09, 4], ignite: [3, .6, .18, .12, 3], up: [1, .42, .2, .1, 3], egg: [1, .5, .25, .2, 2], save: [1, .46, .25, .2, 2], heal: [1, .22, .25, .3, 2],
  };
  const LOOPS = { burnLoop: 9, acidLoop: 9, ambSerra: 13.3, ambPico: 13.3, ambCratera: 13.3, ambPantano: 13.3 }; // duração do trecho que se repete
  // Grupos com volume próprio no painel de som
  const GROUPS = { geral: 'Volume geral', musica: 'Música', dragoes: 'Dragões', invasores: 'Invasores', companheiros: 'Companheiros', efeitos: 'Fogo, gelo e veneno', ambiente: 'Ambiente do mapa', avisos: 'Moedas e avisos' };
  const OF = {}; for (const [g, l] of Object.entries({ dragoes: 'fire ice poison roarFire roarPoison roarIce growl flap land plasma boom zap charge roarNight roarThunder', invasores: 'boot patter bone stomp clang axe club yelpSmall yelpMan yelpBig harpy harpyDie crumble heal burnSmall burnMan burnBig coldSmall coldMan coldBig sickSmall sickMan sickBig shockSmall shockMan shockBig dieSmall dieMan dieBig', efeitos: 'buzz ignite splat freeze trec shatter burnLoop acidLoop', ambiente: 'ambSerra ambPico ambCratera ambPantano', companheiros: 'oiFire oiPoison lutaPoison oiNight lutaNight oiTide lutaTide oiAurora oiTwin oiWind oiIce lutaIce oiThunder lutaThunder oiSteel lutaSteel oiCrystal oiRoot lutaRoot oiSand lutaSand oiEcho lutaEcho oiMagma lutaMagma oiMirror lutaMirror oiSun lutaSun', avisos: 'horn coin up egg save' })) for (const n of l.split(' ')) OF[n] = g;
  const mix = { geral: .8, musica: .6, dragoes: 1, invasores: 1, companheiros: 1, efeitos: 1, ambiente: 1, avisos: 1 }, off = {}, lvl = g => off[g] ? 0 : mix[g];
  let ac, master, world, dry, wet, music, duck, bad = 0; const file = {}, buf = {}, last = {}, live = {}, prev = {}, loops = {}, todo = [], MANY = Math.min(innerWidth, innerHeight) < 600 ? 28 : 40; let ear, now_ = null, cur = null, fail = 0, ask = 0;
  // Baixa em segundo plano, primeiro uma variação de cada; decodifica depois do primeiro toque
  for (const n in CFG) { buf[n] = []; for (let i = 0; i < CFG[n][0]; i++) todo.push([n, i]); } for (const n in LOOPS) { buf[n] = []; todo.push([n, n.startsWith('amb') ? .5 : 0]); }
  todo.sort((a, b) => a[1] - b[1]); let left = todo.length;
  const decode = async (n, i, data) => { try { buf[n][i] = await new Promise((ok, no) => { const p = ac.decodeAudioData(data, ok, no); if (p) p.then(ok, no); }); if (!LOOPS[n]) buf[n][i].skip = lead(buf[n][i]); } catch (e) { bad++; } left--; };
  const lead = b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++; return Math.max(0, i / b.sampleRate - .002); }; // pula o silêncio que o MP3 acrescenta no começo
  const fetcher = async () => { for (let t; (t = todo.shift());) { const [n, k] = t, i = k | 0; try { const r = await fetch(`sfx/${n}${i}.mp3`); if (!r.ok) throw 0; const d = await r.arrayBuffer(); if (ac) await decode(n, i, d); else (file[n] ??= [])[i] = d; } catch (e) { bad++; left--; } } };
  setTimeout(() => { for (let i = 0; i < 4; i++) fetcher(); }, 200);
  // Eco de vale: reflexos espaçados e cauda que escurece
  function valley() {
    const sr = ac.sampleRate, n = 2.2 * sr | 0, b = ac.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = .5 * Math.exp(-t * 2.4) + .03; y += k * ((Math.random() * 2 - 1) - y); d[i] = t < .015 ? 0 : y * Math.exp(-t * 3.1) * (1 - i / n); } for (const [t, g] of [[.031, .5], [.057, .4], [.093, .32], [.17, .3], [.29, .22], [.43, .14]]) { const o = (t + c * .007) * sr | 0; for (let i = 0; i < 160; i++) d[o + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / 40) * .6; } } return b;
  }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone: toca mesmo com a chave lateral no silencioso
  // Ligação, alarme, bloqueio de tela e troca de fone param o som do celular. Pede para voltar e, se não voltar, monta tudo de novo.
  function drop() { const o = ac; ac = null; for (const L of [last, live, loops]) for (const k in L) delete L[k]; cur = null; now_ = null; fail = 0; if (o) try { o.close().catch(() => {}); } catch (e) {} }
  function wake() { if (!ac || document.hidden || ac.state === 'running') { fail = 0; return; } const a = ac; try { a.resume()?.catch?.(() => {}); } catch (e) {} if (ask) return; ask = setTimeout(() => { ask = 0; if (a === ac && !document.hidden) a.state === 'running' ? fail = 0 : fail++; }, 700); }
  let seenT = -1, seenAt = 0, still = 0; const wave = new Float32Array(256);
  function watch() { // uma vez por segundo: o som está mesmo andando?
    const t = performance.now(); if (t - seenAt < 1000) return; seenAt = t; if (ac.state !== 'running') { still = 0; return wake(); }
    still = ac.currentTime === seenT ? still + 1 : 0; seenT = ac.currentTime; ear.getFloatTimeDomainData(wave); if (still > 1 || !wave.every(Number.isFinite)) { still = 0; drop(); start(); }
  }
  function start(ev) {
    if (ac && (ac.state === 'closed' || ev && ev.type !== 'pointerdown' && fail > 1)) drop();
    if (ac) return wake();
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 8; lim.ratio.value = 5; lim.attack.value = .006; lim.release.value = .22;
    master = ac.createGain(); master.gain.value = lvl('geral'); music = ac.createGain(); music.gain.value = lvl('musica'); duck = ac.createGain(); duck.connect(music).connect(lim); dry = ac.createGain(); world = ac.createGain(); wet = ac.createGain(); wet.gain.value = .8;
    const cv = ac.createConvolver(); cv.buffer = valley(); world.connect(dry); // Equalização final: tira o excesso de grave e dá clareza
    const band = (type, freq, gain, q = .7) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.gain.value = gain; f.Q.value = q; return f; };
    const hp = band('highpass', 48, 0), sum = ac.createGain(); [sum, hp, band('lowshelf', 130, -6.5), band('peaking', 2800, 3.5, .6), band('highshelf', 6500, 3), lim].reduce((a, b) => (a.connect(b), b));
    dry.connect(sum); wet.connect(cv).connect(sum); ear = ac.createAnalyser(); ear.fftSize = 256; lim.connect(master).connect(ac.destination); master.connect(ear); ac.resume()?.catch?.(() => {});
    for (const n in file) file[n].forEach((d, i) => { if (d) decode(n, i, d); delete file[n][i]; });
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, start, { capture: true, passive: true }); // no celular, o som só é liberado quando o dedo sai da tela
  for (const e of ['pageshow', 'focus']) addEventListener(e, () => ac && wake());
  const place = p => { // posição no mapa -> lado e volume
    if (!p) return [0, 1]; const q = project(p.x, 1, p.z), W = canvas.clientWidth, H = canvas.clientHeight, x = q.x / W * 2 - 1, y = q.y / H * 2 - 1, off = Math.max(0, Math.abs(x) - 1, Math.abs(y) - 1);
    return [Math.max(-.85, Math.min(.85, x * .75)), Math.min(1.35, .75 + .45 * (cam.base / cam.dist - .8)) / (1 + off * 2.5)];
  };
  const HERO = { roarFire: .42, roarPoison: .5, roarIce: .5, roarNight: .5, roarThunder: .42, horn: .55 }; // sons principais abaixam o resto por um instante
  function play(n, p, o = {}) {
    const c = CFG[n]; if (!c) return; const gv = lvl(OF[n]); if (!ac || !gv || !lvl('geral') || ac.state !== 'running') return; const set = buf[n].filter(Boolean), now = ac.currentTime; if (!set.length) return;
    let total = 0; for (const k in live) total += (live[k] = live[k].filter(t => t > now)).length; if (total > MANY) return; // conta pelo relógio: um som cortado pelo celular não prende a vaga
    if (now - (last[n] ?? -9) < c[3] || (live[n] || []).length >= c[4]) return; last[n] = now;
    let i = Math.random() * set.length | 0; if (set.length > 1 && i === prev[n]) i = (i + 1) % set.length; prev[n] = i;
    const b = set[i], s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), pn = ac.createStereoPanner(), e = ac.createGain(), [pan, near] = place(p);
    s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - .5) * .09); g.gain.value = c[1] * gv * (o.vol ?? 1) * near * (.88 + Math.random() * .24); pn.pan.value = pan; e.gain.value = c[2];
    f.type = 'lowpass'; f.frequency.value = p ? Math.min(18000, 5200 + 12000 * Math.min(1, near)) : 18000; f.Q.value = .3; // longe = mais abafado
    s.connect(g).connect(f).connect(pn).connect(HERO[n] ? dry : world); pn.connect(e).connect(wet); (live[n] ??= []).push(now + (o.delay || 0) + (b.duration - (b.skip || 0)) / s.playbackRate.value);
    if (HERO[n]) { const w = world.gain; w.cancelScheduledValues(now); w.setTargetAtTime(HERO[n], now, .04); w.setTargetAtTime(1, now + 1, .5); const m = duck.gain; m.cancelScheduledValues(now); m.setTargetAtTime(.6, now, .05); m.setTargetAtTime(1, now + .9, .5); }
    s.onended = () => { pn.disconnect(); e.disconnect(); }; s.start(now + (o.delay || 0), b.skip || 0);
  }
  function loop(n, level, pan = 0) { // laço contínuo com volume que sobe e desce suave
    if (!ac || !buf[n][0]) return; level *= lvl(OF[n]); let l = loops[n];
    if (!l) { if (level < .01) return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = buf[n][0]; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + LOOPS[n]; g.gain.value = 0; s.connect(g).connect(p).connect(world); s.start(0, .1 + Math.random() * 6); l = loops[n] = { s, g, p, quiet: 0 }; }
    l.g.gain.setTargetAtTime(level, ac.currentTime, .15); l.p.pan.setTargetAtTime(pan, ac.currentTime, .2);
    if (level < .01) { if (++l.quiet > 40) { l.s.stop(); l.p.disconnect(); delete loops[n]; } } else l.quiet = 0;
  }
  // Trilha: uma música por momento, com passagem suave. Só baixa e decodifica quando precisa.
  const MUS = { menu: 48, calm: 53.12, battle: 55.04, boss: 51.2, win: 0, lose: 0 }, mbuf = {}, mget = {};
  const fetchMus = n => mget[n] ??= fetch(`mus/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, no) => { const p = ac.decodeAudioData(d, ok, no); if (p) p.then(ok, no); })).then(b => { mbuf[n] = b; }, () => { bad++; });
  function setMusic(n, fade = 1.6) {
    if (n !== now_) { now_ = n; if (cur) { const o = cur, t = ac.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, fade / 3); o.s.stop(t + fade * 2); cur = null; } if (n) fetchMus(n); }
    if (!n || cur || !mbuf[n]) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = mbuf[n]; const L = MUS[n]; if (L) { s.loop = true; s.loopStart = .1; s.loopEnd = .1 + L; }
    g.gain.setValueAtTime(L && fade > 1 ? .0001 : 1, t); g.gain.setTargetAtTime(1, t, .5); s.connect(g).connect(duck); s.start(t, .1); cur = { s, g, n };
  }
  function score() { // escolhe a música do momento
    if (S.screen === 'vila') return setMusic('calm'); if (S.screen !== 'game') return setMusic('menu'); if (S.over) return setMusic(S.lost >= 10 ? 'lose' : 'win', .5);
    if (S.wave >= waveTotal() - 2) fetchMus('boss'); fetchMus('battle'); fetchMus('calm');
    setMusic(!S.running ? 'calm' : S.queue.some(q => ENEMIES[q.t].boss) || S.foes.some(f => f.def.boss) ? 'boss' : 'battle', S.running ? .8 : 1.8);
  }
  const AMB = { serra: ['ambSerra', .3], pico: ['ambPico', .32], cratera: ['ambCratera', .4], pantano: ['ambPantano', .3], cume: ['ambPico', .38] }; let tick = 0;
  function frame(dt) { // mistura contínua conforme o que acontece em campo
    if (!ac || (tick += dt) < .1) return; tick = 0; watch(); if (!ac) return; score(); const on = !S.paused && !S.over && S.screen === 'game'; let nb = 0, xb = 0, np = 0, xp = 0;
    if (on) { for (const e of S.foes) { if (e.burnT > 0) { nb++; xb += place(e)[0]; } if (e.poison.size) { np++; xp += place(e)[0]; } } for (const p of S.pools) { np += .6; xp += place(p)[0] * .6; } }
    loop('burnLoop', nb ? Math.min(.6, .2 + .1 * Math.sqrt(nb)) : 0, nb ? xb / nb : 0); loop('acidLoop', np ? Math.min(.5, .16 + .08 * Math.sqrt(np)) : 0, np ? xp / np : 0);
    const here = { fortaleza: 'cratera', covil: 'cratera', gruta: 'pico', floresta: 'pantano', costa: 'pico', dunas: 'cume', ruinas: 'cume', salao: 'pico', canion: 'cume', vulcao: 'cratera', banquisa: 'pico', fundo: 'pantano', origem: 'cume', espelhos: 'pico', nuvens: 'cume', relogio: 'pantano', meianoite: 'pico', alvorada: 'cume' }[S.map.id] || S.map.id; for (const m in AMB) if (m !== (here === 'cume' ? 'pico' : 'cume')) loop(AMB[m][0], m === here && (!S.paused || document.getElementById('sound').open) ? AMB[m][1] : 0);
  }
  const apply = () => { if (master) { master.gain.setTargetAtTime(lvl('geral'), ac.currentTime, .04); music.gain.setTargetAtTime(lvl('musica'), ac.currentTime, .04); } };
  const SAMPLE = { geral: 'horn', dragoes: 'roarFire', invasores: 'clang', efeitos: 'trec', avisos: 'coin' }; // amostra ao soltar o controle
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => {}) : wake(); });
  return { play, frame, start, GROUPS, mix, off, apply, sample: g => { if (SAMPLE[g]) play(SAMPLE[g], null, { vol: g === 'avisos' ? 2 : 1 }); }, get song() { return cur && cur.n; }, get stat() { return { total: Object.values(live).reduce((a, L) => a + L.length, 0), live, fail, loops: Object.keys(loops), todo: left, bad, state: ac && ac.state }; } };
})();
const ROAR = { fire: ['roarFire'], poison: ['roarPoison'], ice: ['roarIce'], thunder: ['roarThunder'], night: ['roarNight'], twin: ['roarFire', 'roarIce'], queen: ['roarThunder', 'roarIce'], wind: ['roarNight'], tide: ['roarPoison', 'roarIce'], steel: ['roarFire', 'roarPoison'], crystal: ['roarThunder', 'roarPoison'], aurora: ['roarIce', 'roarNight'], root: ['roarPoison', 'roarThunder'], sand: ['roarFire', 'roarNight'], echo: ['roarIce', 'growl'], magma: ['roarFire', 'crumble'], mirror: ['roarIce', 'roarThunder'], sun: ['roarFire', 'roarThunder'], eclipse: ['roarNight', 'roarFire'], devourer: ['roarNight', 'roarFire'] };
// Dragão maior soa mais grave
const roar = (d, vol = 1) => ROAR[d.type].forEach((n, i, L) => Snd.play(n, d.perch, { rate: 1.32 - .3 * d.size + i * .06, vol: vol * (.7 + .3 * d.size) / Math.sqrt(L.length), delay: i * .22 }));
const STEP = { rune: 'boot', harpy: 'flap', gargoyle: 'flap', goblin: 'patter', shaman: 'patter', skeleton: 'bone', soldier: 'boot', salaman: 'boot', yeti: 'stomp', ogre: 'stomp', golem: 'stomp', hunter: 'stomp', gking: 'stomp', icegiant: 'stomp', lich: 'bone', salalord: 'stomp', warden: 'stomp', iron: 'flap', geode: 'stomp', devourer: 'flap', wraith: 'none', bark: 'stomp', drowned: 'bone', nomad: 'boot', oak: 'stomp', captain: 'stomp', worm: 'stomp', sphinx: 'flap', sleepless: 'boot', ashen: 'bone', angler: 'boot', shroom: 'stomp', roc: 'flap', smith: 'stomp', serpent: 'stomp', spore: 'stomp', first: 'stomp', glass: 'boot', gale: 'flap', dusk: 'patter', vidra: 'boot', nimbo: 'stomp', hora: 'stomp', breu: 'stomp', eclipse: 'stomp' };
const TOOL = { rune: 'clang', goblin: 'axe', soldier: 'clang', salaman: 'clang', skeleton: 'axe', ogre: 'club', hunter: 'clang', gking: 'axe', salalord: 'clang', warden: 'club', drowned: 'axe', nomad: 'clang', captain: 'club', sleepless: 'clang', ashen: 'axe', angler: 'clang', smith: 'clang', glass: 'clang', dusk: 'axe', vidra: 'clang', breu: 'club' };
const CRY = { rune: 'yelpMan', harpy: 'harpy', gargoyle: 'crumble', goblin: 'yelpSmall', shaman: 'yelpSmall', skeleton: 'bone', soldier: 'yelpMan', salaman: 'yelpMan', yeti: 'yelpBig', ogre: 'yelpBig', golem: 'crumble', hunter: 'yelpBig', gking: 'yelpBig', icegiant: 'yelpBig', lich: 'bone', salalord: 'yelpBig', warden: 'yelpBig', iron: 'growl', geode: 'crumble', devourer: 'growl', wraith: 'harpy', bark: 'crumble', drowned: 'bone', nomad: 'yelpMan', oak: 'crumble', captain: 'yelpBig', worm: 'growl', sphinx: 'harpy', sleepless: 'yelpBig', ashen: 'bone', angler: 'yelpMan', shroom: 'crumble', roc: 'harpy', smith: 'yelpBig', serpent: 'growl', spore: 'crumble', first: 'growl', glass: 'yelpMan', gale: 'harpy', dusk: 'yelpSmall', vidra: 'harpy', nimbo: 'yelpBig', hora: 'crumble', breu: 'yelpBig', eclipse: 'growl' };
// Dor contínua: cada invasor geme do jeito do elemento que o atinge; esqueleto chacoalha e golem racha
const PORTE = { rune: 'Man', goblin: 'Small', shaman: 'Small', soldier: 'Man', salaman: 'Man', yeti: 'Big', ogre: 'Big', hunter: 'Big', gking: 'Big', icegiant: 'Big', salalord: 'Big', warden: 'Big', nomad: 'Man', captain: 'Big', sleepless: 'Big', angler: 'Man', smith: 'Big', glass: 'Man', dusk: 'Small', nimbo: 'Big', breu: 'Big' };
const moan = (e, kind, vol = 1) => { const z = PORTE[e.type]; if (z) Snd.play(kind + z, e, { vol, rate: e.def.boss ? .8 : 1 }); else Snd.play(CRY[e.type], e, { vol: vol * (CRY[e.type] === 'crumble' ? .4 : 1.1), rate: kind === 'shock' ? 1.35 : 1 }); };
// Grito de morte: voz longa que cai, somada ao som do elemento que matou
const die = e => {
  const z = PORTE[e.type], el = { ice: 'cold', thunder: 'shock', fire: 'burn', poison: 'sick' }[e.how] || null, r = e.def.boss ? .72 : 1;
  if (el === 'cold') Snd.play('shatter', e, { vol: 1.3 }); if (el === 'shock') Snd.play('buzz', e, { vol: 1.1 }); if (el === 'burn') Snd.play('ignite', e, { vol: .9 });
  if (z) { Snd.play('die' + z, e, { vol: e.def.boss ? 1.4 : 1, rate: r }); if (el === 'sick') Snd.play('sick' + z, e, { delay: .25, vol: .8, rate: r }); } else if (e.type === 'harpy') Snd.play('harpyDie', e); else cry(e, 2.4, .85);
};
const cry = (e, vol = 1, rate = 1) => Snd.play(CRY[e.type], e, { vol, rate });
