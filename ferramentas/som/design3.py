# Zumbido elétrico e ignição (as vozes ficam em design4.py). Uso, na pasta que contém game-sound-effects/: python design3.py <pasta do design.py> <pasta sfx>
import sys, os
HERE, DEST = sys.argv[1], sys.argv[2]
src = open(os.path.join(HERE, 'design.py'), encoding='utf-8').read(); exec(src[:src.index("OUT='")]); exec(src[src.index('def save('):src.index('def loopfile(')])
R = np.random.default_rng(11)
def bend(a, pts): # muda o tom ao longo do tempo: [(posição 0..1, semitons)]
    st = np.interp(np.linspace(0, 1, len(a)), [p[0] for p in pts], [p[1] for p in pts]); r = 2 ** (st / 12)
    if r.max() > 1: a = eq(a, hi=SR / 2 / r.max() * .95)
    t = np.concatenate([[0], np.cumsum(1 / r)]); return np.interp(np.arange(int(t[-1])), t[:-1], a)
def stretch(a, k, w=.05): # alonga sem mudar o tom, casando as ondas (WSOLA)
    W = int(w * SR); H = W // 2; win = np.hanning(W); n = int(len(a) * k); o = np.zeros(n + 2 * W); g = np.zeros_like(o); prev = None; S = int(.012 * SR)
    a = np.concatenate([a, np.zeros(2 * W + 2 * S)])
    for i in range(0, n, H):
        c = int(i / k); best = c
        if prev is not None:
            ref = a[prev + H:prev + H + H]; lo = max(0, c - S); hi = min(len(a) - W, c + S)
            if hi > lo and len(ref) == H: q = np.correlate(a[lo:hi + H], ref, 'valid')[:hi - lo]; best = lo + int(np.argmax(q)) if len(q) else c
        if best + W > len(a): break
        o[i:i + W] += a[best:best + W] * win; g[i:i + W] += win; prev = best
    return (o / np.maximum(g, .3))[:n]
def trem(a, hz, depth, jit=.0): # tremor (frio ~9 Hz, choque ~28 Hz)
    t = np.arange(len(a)) / SR; ph = 2 * np.pi * np.cumsum(hz * (1 + jit * np.interp(t, np.arange(0, t[-1] + .2, .05), R.normal(0, 1, len(np.arange(0, t[-1] + .2, .05)))))) / SR; return a * (1 - depth * (.5 + .5 * np.sin(ph)) ** .7)
def trim(a, th=.06): i = np.where(np.abs(a) > th)[0]; return a[max(0, i[0] - 200):i[-1] + 800]
el = L(OG+'electric-1'); bee = [L(FS+f'bee-{i}') for i in (1, 3)]
siz, bub, burp = L(FS+'frying_sizzle-1'), L(OG+'bubbles-1'), [trim(L(FS+f'burp-{i}')) for i in (1, 3)]; br1, br3 = L(OG+'breath-1'), L(OG+'breath-3')
def hottest(a, d): # trecho mais forte da gravação
    n = min(len(a), int(d * SR)); c = np.concatenate([[0], np.cumsum(a * a)]); k = int(np.argmax(c[n:] - c[:-n])); return a[k:k + n]
def buzz(d, s=0): # bzzz: estalos elétricos reais + zumbido real, picotados na frequência da rede
    n = int(d * SR); t = np.arange(n) / SR; k = R.integers(0, max(1, len(el) - n)); b = fit(hottest(bee[int(s) % 2], .5), d); b = eq(sat(b, 5), lo=170); e = eq(fit(el[k:k + n], d), lo=900); gate = .3 + .7 * (np.sin(2 * np.pi * 60 * t + .6 * np.sin(2 * np.pi * 7 * t)) > -.15); gate = np.convolve(gate, np.ones(40) / 40, 'same')
    burst = np.interp(t, np.arange(0, d + .06, .055), .45 + .55 * R.random(len(np.arange(0, d + .06, .055)))); return mix((sh(b, -4 + s)[:n], .8, 0), (e * gate * burst, 1, 0), (eq(sh(e, -7)[:n], lo=200, hi=1800) * gate[:len(sh(e, -7)[:n])], .5, 0), d=d)
OUT = DEST; jobs = []; info = {}; only = None
for i in range(4 if only in (None, 'resto') else 0): d = [.55, .7, .85, .5][i]; save('buzz', i, stereo(fade(eq(comp(buzz(d, i % 3)), lo=110, pts=[(20, 0), (3000, 1), (12000, -3)]), .002, .12), .4), .23)
for i in range(3 if only in (None, 'resto') else 0): save('ignite', i, stereo(fade(mix((L(FS+f'matchstick-{i+1}')[:int(.9 * SR)], .7, 0), (eq(sh(L(OG+f'whoosh-{i+1}'), -5), hi=3500)[:int(.8 * SR)], .9, .02), (env(fit(L(OG+'campfire-1'), .9), [(0, 0), (.25, 1), (1, 0)]), .6, .05), d=.95), .004, .3), .4), .22)
def enc(j): f, b, c, q = j; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(c), '-i', '-', '-codec:a', 'libmp3lame', '-q:a', str(q), f + '.mp3'], input=b, check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(enc, jobs))
print({k: [f'{d:.2f}s p{p:.2f}' for d, p, l in v] for k, v in info.items()}); print('\n'.join(sorted('- `' + u.replace('\\', '/') + '`' for u in used)))
