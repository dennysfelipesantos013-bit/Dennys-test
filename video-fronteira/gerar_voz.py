import json, subprocess, wave, sys, os
TTS = sys.argv[1]  # pasta com o modelo
rot = json.load(open('roteiro.json'))
os.makedirs('tmp_voz', exist_ok=True)
GAP = 0.18
frames_all = b''; t = 0.4; params=None; out=[]
silence = lambda sec, p: b'\x00\x00' * int(p.framerate * sec)
for i, l in enumerate(rot):
    f = f'tmp_voz/{i:02d}.wav'
    subprocess.run(['python3','-m','piper','-m',f'{TTS}/pt_BR-faber-medium.onnx','--length-scale','0.86','-f',f],
                   input=l['fala'].encode(), check=True, capture_output=True)
    w = wave.open(f); p = w.getparams(); data = w.readframes(w.getnframes()); w.close()
    if params is None:
        params = p; frames_all += silence(0.4, p)
    dur = len(data) / 2 / p.framerate
    # legenda: tempo proporcional ao número de letras
    chunks = l['legenda']; n = [len(c.replace('*','')) for c in chunks]; tot = sum(n); acc = 0; leg=[]
    for c, k in zip(chunks, n):
        leg.append({'texto': c, 'ini': round(t + dur*acc/tot, 3)}); acc += k
    out.append({'id': l['id'], 'ini': round(t,3), 'fim': round(t+dur,3), 'legenda': leg})
    frames_all += data + silence(GAP, p); t += dur + GAP
frames_all += silence(0.8, params)
w = wave.open('public/narracao.wav','wb'); w.setparams(params); w.writeframes(frames_all); w.close()
json.dump({'duracao': round(t+0.8,3), 'cenas': out}, open('src/tempos.json','w'), ensure_ascii=False, indent=1)
print('duração total', round(t+0.8,2))
for c in out: print(c['id'], c['ini'], c['fim'])
