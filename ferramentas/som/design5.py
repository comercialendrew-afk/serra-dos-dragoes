# Vozes dos companheiros: oi<Nome> (saudação ou chamado) e luta<Nome> (golpe). Gravações reais CC0: RPG Voice Starter Pack (Cici Fyre) e os homens do design4. Só recorte, volume e poucos semitons.
# Uso: python design5.py <pasta com homens/ e Type 1..3/> <pasta sfx>
import sys, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
SRC, DEST = sys.argv[1:3]; SR = 44100
H = 'homens/yelling_sounds_'
w = lambda k, st, *n: [(f'Type {k}/{x}', st) for x in n]; h = lambda st, *n: [(H + x, st) for x in n]
SET = {
    'oiFire': w(1, 0, 'healed1', 'jump2'), 'oiPoison': w(2, 0, 'healed1', 'healed2'), 'lutaPoison': w(2, 0, 'attack1', 'attack2', 'attack3'), 'oiNight': w(3, 0, 'jump3', 'jump1'), 'lutaNight': w(3, 0, 'attack1', 'attack2', 'attack3'),
    'oiTide': w(3, -3, 'healed3', 'healed1'), 'lutaTide': w(3, -3, 'attack3', 'attack2', 'damaged1'), 'oiAurora': w(2, 1, 'healed2', 'healed3'), 'oiTwin': w(1, -3, 'jump1', 'jump3'), 'oiWind': w(1, -2, 'attack2', 'jump2'),
    'oiIce': h(0, '1yell10', '3yell12'), 'lutaIce': h(0, '3grunt3', '3grunt4', '3grunt5'), 'oiThunder': h(-3, '2yell2', '2yell8'), 'lutaThunder': h(-3, '3grunt1', '3grunt2', '1yell8'), 'oiSteel': h(-5, '2yell9', 'yell7'), 'lutaSteel': h(-5, '3grunt5', '1yell6', '3grunt2'), 'oiCrystal': h(-2, '1yell2', '1yell14'),
    'oiRoot': w(1, -1, 'healed2', 'healed3'), 'lutaRoot': w(1, -1, 'attack1', 'attack3', 'damaged1'), 'oiSand': h(-1, '3yell12', '2yell2'), 'lutaSand': h(-1, '1yell8', '3grunt4', '3grunt1'),
    'oiEcho': h(1, '3yell5', '1yell12'), 'lutaEcho': h(1, '3grunt6', '3yell2', '3grunt3'), 'oiMagma': w(3, -2, 'healed2', 'jump2'), 'lutaMagma': w(3, -2, 'attack1', 'attack3', 'attack2'),
    'oiMirror': h(0, '3yell1', '1yell16'), 'lutaMirror': h(0, '3grunt1', '3grunt6', '3yell7'), 'oiSun': w(1, 1, 'healed3', 'healed1'), 'lutaSun': w(1, 1, 'attack2', 'attack3', 'attack1'),
}
if len(sys.argv) > 3: SET = {k: v for k, v in SET.items() if k in sys.argv[3].split(',')} # só estas
def one(job):
    name, i, (f, st, *cut) = job; p = os.path.join(SRC, f if f.endswith('.mp3') else f + '.wav')
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', 'highpass=f=75', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    if cut: a = a[int(cut[0] * SR):int((cut[0] + cut[1]) * SR)].copy()
    e = np.sqrt(np.convolve(a * a, np.ones(882) / 882, 'same')); k = np.where(e > e.max() * .05)[0]; a = a[max(0, k[0] - 400):k[-1] + 2500]
    lim = int((2.2 if 'die' in name else .5 if 'yelp' in name else 1.1) * SR); a = a[:lim]
    if st: r = 2 ** (st / 12); a = np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a)
    n = min(int(.18 * SR), len(a) // 3); a[-n:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, n)); a[:150] *= np.linspace(0, 1, 150)
    c = np.sqrt(np.convolve(a * a, np.ones(8820) / 8820, 'same')).max(); a *= min((.2 if 'luta' in name else .22) / c, .89 / np.abs(a).max()) # mesmo volume percebido, sem comprimir
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-q:a', '3', os.path.join(DEST, f'{name}{i}.mp3')], input=a.astype(np.float32).tobytes(), check=True); return f'{name}{i} {len(a) / SR:.2f}s'
with ThreadPoolExecutor(8) as ex: print(', '.join(ex.map(one, [(n, i, x) for n, L in SET.items() for i, x in enumerate(L)])))
print({n: len(L) for n, L in SET.items()})
