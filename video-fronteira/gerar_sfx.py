import numpy as np, wave
SR=44100
def salva(nome, x):
    x = np.clip(x, -1, 1); w = wave.open(f'public/sfx/{nome}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32000).astype(np.int16).tobytes()); w.close()
t = lambda d: np.linspace(0, d, int(SR*d), False)
rng = np.random.default_rng(1)
# whoosh: ruído filtrado com envelope
d=0.35; n=rng.standard_normal(len(t(d))); k=np.convolve(n, np.ones(30)/30, 'same'); env=np.sin(np.pi*t(d)/d)**2
salva('whoosh', k*env*1.6)
# pop: seno com queda de tom
d=0.12; tt=t(d); f=900*np.exp(-tt*30)+200; salva('pop', np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*28)*0.9)
# impacto (X / carimbo): kick + ruído curto
d=0.4; tt=t(d); f=140*np.exp(-tt*12)+40; kick=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
salva('impacto', kick*0.95 + rng.standard_normal(len(tt))*np.exp(-tt*40)*0.35)
# ding (revelação): dois senos
d=1.2; tt=t(d); salva('ding', (np.sin(2*np.pi*1318*tt)+0.6*np.sin(2*np.pi*1975*tt))*np.exp(-tt*3.5)*0.45)
# clique
d=0.05; tt=t(d); salva('clique', rng.standard_normal(len(tt))*np.exp(-tt*120)*0.7)
# moeda
d=0.25; tt=t(d); salva('moeda', (np.sin(2*np.pi*2600*tt)+np.sin(2*np.pi*3900*tt))*np.exp(-tt*18)*0.35)
print('ok')
# apito subindo / descendo (slide whistle)
d=0.45; tt=t(d); f=np.linspace(700,1900,len(tt)); vib=1+0.02*np.sin(2*np.pi*9*tt)
salva('apito_sobe', np.sin(2*np.pi*np.cumsum(f*vib)/SR)*np.sin(np.pi*tt/d)*0.5)
f=np.linspace(1700,500,len(tt)); salva('apito_desce', np.sin(2*np.pi*np.cumsum(f*vib)/SR)*np.sin(np.pi*tt/d)*0.5)
# pancada grave (boom) com cauda
d=1.4; tt=t(d); f=70*np.exp(-tt*4)+32
salva('boom', np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*2.6))*0.95 + rng.standard_normal(len(tt))*np.exp(-tt*30)*0.25)
# brilho (sininhos)
d=1.0; tt=t(d); x=np.zeros(len(tt))
for i,fr in enumerate([2093,2637,3136,4186]):
    o=int(i*0.06*SR); x[o:]+= np.sin(2*np.pi*fr*tt[:len(tt)-o])*np.exp(-tt[:len(tt)-o]*5)*0.25
salva('brilho', x)
# tique (legenda)
d=0.04; tt=t(d); salva('tique', np.sin(2*np.pi*1800*tt)*np.exp(-tt*150)*0.5)
print('ok2')
