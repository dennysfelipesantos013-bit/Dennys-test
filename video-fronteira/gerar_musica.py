import numpy as np, wave
SR = 44100; BPM = 112; beat = 60 / BPM; DUR = 50.0
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(7)
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(freq, dur, amp):  # Karplus-Strong
    n = int(SR * dur); p = int(SR / freq); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * amp
def add(sig, t):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: mix[i:j] += sig[:j - i]
def kick():
    t = np.arange(int(SR * 0.35)) / SR; f = 110 * np.exp(-t * 18) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def hat():
    t = np.arange(int(SR * 0.05)) / SR; n = rng.standard_normal(len(t)); n = n - np.convolve(n, np.ones(6) / 6, 'same')
    return n * np.exp(-t * 90)
def baixo(freq, dur):
    t = np.arange(int(SR * dur)) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)) * np.minimum(1, t * 30) * np.exp(-t * 1.2)
# progressão misteriosa: Am  F  Dm  E  (1 compasso cada)
acordes = [(57, [69, 72, 76, 72]), (53, [65, 69, 72, 69]), (50, [62, 65, 69, 65]), (52, [64, 68, 71, 68])]
compasso = 4 * beat; t = 0.0; k = 0
while t < DUR:
    raiz, arp = acordes[k % 4]
    for e in range(8):  # baixo pulsando em colcheias
        add(baixo(nota(raiz - 12), beat / 2) * (0.55 if e % 2 == 0 else 0.35), t + e * beat / 2)
    for s in range(8):  # colcheias
        add(pluck(nota(arp[s % 4] + (12 if s in (3, 7) else 0)), 0.6, 0.28), t + s * beat / 2)
        add(hat() * (0.10 if s % 2 else 0.05), t + s * beat / 2)
    for b in (0, 1, 2, 3):
        add(kick() * 0.75, t + b * beat)
    for b in (1, 3):
        add(hat() * 0.35, t + b * beat)
    t += compasso; k += 1
# eco simples
d = int(SR * beat * 0.75); eco = np.zeros(N); eco[d:] = mix[:-d] * 0.25; mix += eco
mix[-SR * 2:] *= np.linspace(1, 0, SR * 2)
mix /= np.abs(mix).max() * 1.12
w = wave.open('public/musica.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32000).astype(np.int16).tobytes()); w.close(); print('ok')
