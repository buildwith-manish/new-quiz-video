# Synthesises the Odd One Out sound set (original audio, no licence needed).
import numpy as np, wave
SR = 48000
rng = np.random.default_rng(7)
t = lambda d: np.arange(int(SR * d)) / SR

def bell(f, d, decay):
    x = t(d)
    y = sum(a * np.sin(2*np.pi*f*m*x) * np.exp(-x*decay*k) for m, a, k in ((1,1,1), (2,.35,1.8), (3.01,.18,2.6), (4.2,.07,4)))
    return y * np.minimum(1, x/0.004)

def chime(notes, step, d, decay):
    out = np.zeros(int(SR*(step*len(notes)+d)))
    for i, f in enumerate(notes):
        a = int(SR*step*i); b = bell(f, d, decay); out[a:a+len(b)] += b
    return out

def air(d, f0, f1):  # band-passed noise sweeping from f0 to f1
    n = int(SR*d); noise = rng.standard_normal(n); out = np.zeros(n); low = band = 0.0
    for i, f in enumerate(np.geomspace(f0, f1, n)):
        k = 2*np.sin(np.pi*f/SR)
        low += k*band; band += k*(noise[i]-low-0.7*band); out[i] = band
    return out * np.sin(np.pi*np.arange(n)/n)**2

def thump():
    x = t(0.55); f = 45 + 110*np.exp(-x*18)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*7) + 0.25*rng.standard_normal(len(x))*np.exp(-x*220)

def wood():
    x = t(0.12)
    return (np.sin(2*np.pi*880*x) + 0.5*np.sin(2*np.pi*2380*x)*np.exp(-x*60)) * np.exp(-x*45) * np.minimum(1, x/0.002)

def save(name, y, peak):
    y = y / np.abs(y).max() * peak
    n = min(len(y), int(SR*0.01)); y[-n:] *= np.linspace(1, 0, n)
    with wave.open(f'public/sfx-odd/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes())

C5, E5, G5, C6 = 523.25, 659.25, 783.99, 1046.5
save('reveal-soft', chime([E5, G5, C6], 0.07, 0.9, 6), 0.7)
save('reveal', chime([C5, E5, G5, C6], 0.075, 1.1, 5), 0.75)
save('pop', wood(), 0.6)
save('swish', air(0.32, 700, 4200), 0.45)
save('swoosh-soft', air(0.6, 300, 2000), 0.4)
save('whoosh', air(0.5, 250, 5000), 0.65)
save('thump', thump(), 0.9)

# Richer reveal (overrides the plain chimes above): soft hit, quick rising chord, sparkle, short echo.
def reveal(notes, peak, name):
    out = np.zeros(int(SR*1.8))
    def mix(at, y, g):
        a = int(SR*at); n = min(len(y), len(out)-a); out[a:a+n] += y[:n]*g
    x = t(0.25)
    mix(0, np.sin(2*np.pi*np.cumsum(70 + 90*np.exp(-x*25))/SR)*np.exp(-x*16), 0.9)
    for i, f in enumerate(notes):
        mix(0.045*i, bell(f, 1.1, 4.2) + 0.5*bell(f*1.004, 1.1, 4.2), 0.5)
    for i, f in enumerate((2093, 2637, 3136, 4186, 3136, 4186)):
        mix(0.2 + 0.055*i, bell(f, 0.35, 14), 0.12*(1 - i/8))
    dry = out.copy()
    for delay, g in ((0.083, .28), (0.137, .2), (0.211, .13), (0.317, .08)):
        mix(delay, dry, g)
    out[-int(SR*0.4):] *= np.linspace(1, 0, int(SR*0.4))
    save(name, out, peak)

reveal([E5, G5, C6, 1318.5], 0.75, 'reveal-soft')
reveal([C5, E5, G5, C6, 1318.5], 0.8, 'reveal')
