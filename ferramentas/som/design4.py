# Vozes de dor e morte: gravações reais CC0 (OpenGameArt), só recortadas e niveladas. Nada de esticar, tremer ou distorcer.
# aves/: seagull-1..3 e crow-1 do pacote game-sound-effects.
# Uso: python design4.py <pasta voz com homens/ goblins/ monstros/ aves/> <pasta sfx>
import sys, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
SRC, DEST = sys.argv[1:3]; SR = 44100
H, G, M = 'homens/yelling_sounds_', 'goblins/goblins_goblin-', 'monstros/monster_sfx_pack_monster-'
h = lambda *n: [(H + x, 0) for x in n]; hb = lambda *n: [(H + x, -4) for x in n]; g = lambda *n: [(G + str(x), 0) for x in n]; m = lambda *n: [(M + str(x), 0) for x in n]
SET = { # nome: gravações; o número é o tom em semitons (só as vozes humanas usadas nos grandalhões descem)
    'yelpMan': h('1yell9', '1yell1', '3yell4', '3grunt5', '1yell14'), 'yelpSmall': g(1, 2, 13, 8, 10), 'yelpBig': m(3, 5, 7), # golpe levado
    'dieMan': h('yell2', 'yell5', '3yell1', '3yell6', 'yell8', '3grunt6', '3yell10', 'yell1'), 'burnMan': h('3yell9', 'yell10', 'yell11', '3yell2', '3yell15', 'yell4'), 'coldMan': h('yell6', 'yell9', '2yell6', 'yell3'), 'sickMan': h('2yell4', '3yell16', '1yell6', 'yell13'), 'shockMan': h('1yell12', '1yell15', '3yell3', '1yell13', '3grunt4', '1yell16'),
    'dieSmall': g(12, 3, 4, 9, 15), 'burnSmall': g(15, 11, 5, 12), 'coldSmall': g(9, 7, 10), 'sickSmall': g(4, 14, 13), 'shockSmall': g(1, 2, 8, 6),
    'dieBig': m(6, 8, 10) + hb('3yell6', 'yell5'), 'burnBig': m(6, 4) + hb('yell11', '3yell2'), 'coldBig': m(1, 9) + hb('yell6'), 'sickBig': m(2, 7) + hb('2yell4'), 'shockBig': m(5, 3, 4),
}
A = 'aves/'; SET['harpy'] = [(A + 'seagull-2.mp3', 0, .8, 1), (A + 'seagull-3.mp3', 0, .58, .32), (A + 'crow-1.mp3', 0, 0, .55), (A + 'seagull-1.mp3', 0, .72, .4)]; SET['harpyDie'] = [(A + 'seagull-2.mp3', 0, .08, .62), (A + 'seagull-3.mp3', 0, .42, .72)] # arquivo, tom, começo e duração em segundos
def one(job):
    name, i, (f, st, *cut) = job; p = os.path.join(SRC, f if f.endswith('.mp3') else f + '.wav')
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', 'highpass=f=75', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    if cut: a = a[int(cut[0] * SR):int((cut[0] + cut[1]) * SR)].copy()
    e = np.sqrt(np.convolve(a * a, np.ones(882) / 882, 'same')); k = np.where(e > e.max() * .05)[0]; a = a[max(0, k[0] - 400):k[-1] + 2500]
    lim = int((2.2 if 'die' in name else .5 if 'yelp' in name else 1.5) * SR); a = a[:lim]
    if st: r = 2 ** (st / 12); a = np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a)
    n = min(int(.18 * SR), len(a) // 3); a[-n:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, n)); a[:150] *= np.linspace(0, 1, 150)
    c = np.sqrt(np.convolve(a * a, np.ones(8820) / 8820, 'same')).max(); a *= min((.2 if 'yelp' in name else .25) / c, .89 / np.abs(a).max()) # mesmo volume percebido, sem comprimir
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-q:a', '3', os.path.join(DEST, f'{name}{i}.mp3')], input=a.astype(np.float32).tobytes(), check=True); return f'{name}{i} {len(a) / SR:.2f}s'
with ThreadPoolExecutor(8) as ex: print(', '.join(ex.map(one, [(n, i, x) for n, L in SET.items() for i, x in enumerate(L)])))
print({n: len(L) for n, L in SET.items()})
