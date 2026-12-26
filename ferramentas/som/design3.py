# Dor por elemento (fogo, gelo, veneno, choque), zumbido elétrico e ignição. Uso, na pasta que contém game-sound-effects/: python design3.py <pasta do design.py> <pasta sfx>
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
gasp1, gasp2 = trim(L(FS+'gasp-1')), trim(L(FS+'gasp-2')); z = {i: trim(L(OG+f'zombie-{i}')) for i in range(1, 6)}; scr = trim(L(OG+'scream-1')); el = L(OG+'electric-1'); bee = [L(FS+f'bee-{i}') for i in (1, 3)]
siz, bub, burp = L(FS+'frying_sizzle-1'), L(OG+'bubbles-1'), [trim(L(FS+f'burp-{i}')) for i in (1, 3)]; br1, br3 = L(OG+'breath-1'), L(OG+'breath-3')
def hottest(a, d): # trecho mais forte da gravação
    n = min(len(a), int(d * SR)); c = np.concatenate([[0], np.cumsum(a * a)]); k = int(np.argmax(c[n:] - c[:-n])); return a[k:k + n]
def buzz(d, s=0): # bzzz: estalos elétricos reais + zumbido real, picotados na frequência da rede
    n = int(d * SR); t = np.arange(n) / SR; k = R.integers(0, max(1, len(el) - n)); b = fit(hottest(bee[int(s) % 2], .5), d); b = eq(sat(b, 5), lo=170); e = eq(fit(el[k:k + n], d), lo=900); gate = .3 + .7 * (np.sin(2 * np.pi * 60 * t + .6 * np.sin(2 * np.pi * 7 * t)) > -.15); gate = np.convolve(gate, np.ones(40) / 40, 'same')
    burst = np.interp(t, np.arange(0, d + .06, .055), .45 + .55 * R.random(len(np.arange(0, d + .06, .055)))); return mix((sh(b, -4 + s)[:n], .8, 0), (e * gate * burst, 1, 0), (eq(sh(e, -7)[:n], lo=200, hi=1800) * gate[:len(sh(e, -7)[:n])], .5, 0), d=d)
OUT = DEST; jobs = []; info = {}
size = {'Small': 6.5, 'Man': 0, 'Big': -5.5}; only = sys.argv[3] if len(sys.argv) > 3 else None # terceiro argumento: gera só um tamanho, ou 'resto'
if only: size = {k: v for k, v in size.items() if k == only}
for nm, p in size.items():
    lo = {'Small': 260, 'Man': 120, 'Big': 60}[nm]; tone = [(20, -2), (700, 1), (2500, 5), (4500, 3), (9000, -2)]; v = (lambda a: a) if nm != 'Big' else (lambda a: mix((a, 1, 0), (eq(sh(L(OG+'roar-4'), -2), hi=1400)[:len(a)], .35, 0)))
    fin = lambda a, d: fade(eq(comp(sat(a, 2.4), .2, 4), lo=lo, pts=tone), .012, min(.25, d * .3))
    # morte: grito longo que sobe, racha e despenca, com suspiro final
    for i in range(3 if nm == 'Big' else 4):
        rr = [trim(L(OG+'roar-4')), trim(L(OG+'roar-5')), z[2]]
        a = [bend(cut(scr, .47, 1.15, .01, .1), [(0, -13 + p * .7), (.2, -9 + p * .7), (.55, -12 + p * .7), (1, -25 + p * .7)]), bend(stretch(gasp2, 2.5), [(0, -2 + p), (.2, 4 + p), (.6, p), (1, -13 + p)]), bend(stretch(z[2], .95), [(0, 2 + p), (.3, 5 + p), (1, -10 + p)]), bend(stretch(z[5], 2.4), [(0, 2 + p), (.2, 6 + p), (1, -11 + p)])][i] if nm != 'Big' else bend(stretch(rr[i], [2.1, 2.2, 1.1][i]), [(0, -2), (.2, 1), (1, -11)])
        b = bend(stretch(z[1], .8), [(0, p + 1), (.3, p + 2), (1, p - 9)]); d = min(1.75, max(len(a) / SR, 1.2)); g = eq(sh(L(OG+'breath-1'), p * .5), lo=500)[:int(.6 * SR)]
        save('die' + nm, i, stereo(fin(v(mix((a, 1, 0), (env(fit(b, d), [(0, .4), (.3, 1), (1, .3)]), .45, .03), (env(g, [(0, 0), (.3, 1), (1, 0)]), .3, max(0, d - .55)), d=d)), d), .2), .3)
    for i in range(3):
        # fogo: grito que sobe e cai, com chiado de queimado
        a = [bend(cut(scr, .47, 1.05, .02, .25), [(0, -16 + p * .8), (.18, -12 + p * .8 + i), (1, -18 + p * .8)]), bend(stretch(gasp2, 1.7), [(0, -5 + p), (.25, -2 + p), (1, -8 + p)]), bend(stretch(z[5], 1.7), [(0, 1 + p), (.2, 4 + p), (1, -3 + p)])][i]; b = bend(stretch(z[3], 1.4), [(0, p), (1, p - 5)]); d = min(1.15, len(a) / SR)
        save('burn' + nm, i, fin(v(mix((a, 1, 0), (b, .55, .02), (env(eq(fit(siz, d), lo=2500), [(0, .3), (.2, 1), (1, .2)]), .2, 0), d=d)), d), .3)
        # frio: gemido trêmulo e respiração curta de quem bate o queixo
        a = [stretch(gasp1, 1.9), stretch(gasp2, 1.6), stretch(z[3][:int(.5 * SR)], 2)][i]; a = trem(bend(a, [(0, p - 3), (.4, p - 2), (1, p - 6)]), 8.5 + i * 1.3, .85, .12); d = min(1.1, len(a) / SR)
        save('cold' + nm, i, fin(mix((a, 1, 0), (trem(eq(sh(fit(hottest(br3, .45), d), p * .3)[:int(d * SR * .95)], lo=900), 9, .8, .1), .45, .02), d=d), d), .3)
        # veneno: engasgo borbulhante e ânsia
        a = [stretch(z[5], 1.5), stretch(z[3], 1.35), stretch(gasp1, 1.6)][i]; a = trem(bend(a, [(0, p - 2), (.5, p - 4), (1, p - 9)]), 17, .45, .3); g = eq(bend(burp[i % 2][:int(.8 * SR)], [(0, p + 1), (1, p - 4)]), lo=lo, hi=2600); d = min(1.2, max(len(a), len(g)) / SR)
        save('sick' + nm, i, fin(mix((a, 1, .03), (g, .5, .12), (eq(fit(bub, d), hi=4000), .28, 0), d=d), d), .3)
        # choque: voz picotada pela corrente
        a = [stretch(z[3], 1.4), stretch(gasp2, 1.5), stretch(z[5], 1.6)][i]; d = min(.95, len(a) / SR); a = trem(bend(a, [(0, p + 2), (.1, p + 5), (.7, p + 3), (1, p - 2)]), 26 + 3 * i, .9, .08)
        save('shock' + nm, i, fin(mix((v(a), 1, .02), (buzz(d, i), .32, 0), d=d), d), .3)
for i in range(4 if only in (None, 'resto') else 0): d = [.55, .7, .85, .5][i]; save('buzz', i, stereo(fade(eq(comp(buzz(d, i % 3)), lo=110, pts=[(20, 0), (3000, 1), (12000, -3)]), .002, .12), .4), .23)
for i in range(3 if only in (None, 'resto') else 0): save('ignite', i, stereo(fade(mix((L(FS+f'matchstick-{i+1}')[:int(.9 * SR)], .7, 0), (eq(sh(L(OG+f'whoosh-{i+1}'), -5), hi=3500)[:int(.8 * SR)], .9, .02), (env(fit(L(OG+'campfire-1'), .9), [(0, 0), (.25, 1), (1, 0)]), .6, .05), d=.95), .004, .3), .4), .22)
def enc(j): f, b, c, q = j; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(c), '-i', '-', '-codec:a', 'libmp3lame', '-q:a', str(q), f + '.mp3'], input=b, check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(enc, jobs))
print({k: [f'{d:.2f}s p{p:.2f}' for d, p, l in v] for k, v in info.items()}); print('\n'.join(sorted('- `' + u.replace('\\', '/') + '`' for u in used)))
