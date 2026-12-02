import json
w = json.load(open('src/palavras.json'))
# (id da cena, palavra onde começa, [(legenda, palavra onde começa), ...])
CENAS = [
 ('hook', 0, [('QUAL *PAÍS*',0),('TEM A *MAIOR*',2),('*FRONTEIRA*',5),('COM O *BRASIL?*',6)]),
 ('argentina', 9, [('NÃO É A',9),('*ARGENTINA.*',11)]),
 ('colombia', 12, [('NEM A',12),('*COLÔMBIA.*',14)]),
 ('ninguem', 15, [('É UM *VIZINHO*',15),('QUE QUASE',18),('*NINGUÉM*',20),('*CHUTA.*',21)]),
 ('qual', 22, [('E EU VOU',22),('TE MOSTRAR',25),('*QUAL.*',27)]),
 ('grita', 28, [('A *ARGENTINA*',28),('JÁ *GRITA:*',29),('A MAIOR',31),('*SOU EU!*',33)]),
 ('soque', 35, [('SÓ QUE',35),('A DELA TEM',37),('*1.261*',40),('*QUILÔMETROS.*',42)]),
 ('peru', 43, [('O *PERU*',43),('CHEGA *PERTO:*',45),('*2.995.*',47)]),
 ('naoleva', 49, [('MAS NÃO *LEVA.*',49)]),
 ('cta', 52, [('CHUTA NOS',52),('*COMENTÁRIOS*',54),('QUAL É',55),('E SE *INSCREVE*',57),('PRA VER',60),('SE *ACERTOU.*',62)]),
 ('pista1', 64, [('ESSA *FRONTEIRA*',64),('PASSA DE',66),('*3.400 KM.*',68)]),
 ('pista2', 71, [('O *ACRE*',71),('JÁ FOI *DELE.*',73)]),
 ('ano', 76, [('EM *1903,*',76)]),
 ('troca', 78, [('ELE *TROCOU*',78),('O ACRE',80),('COM O *BRASIL*',82),('POR *2 MILHÕES*',85),('DE *LIBRAS*',88)]),
 ('ferrovia', 90, [('E UMA *FERROVIA.*',90)]),
 ('pista3', 93, [('ELE NÃO TEM',93),('*PRAIA,*',96)]),
 ('marinha', 97, [('MAS TEM',97),('*MARINHA.*',99)]),
 ('denovo', 100, [('ELA *DE NOVO…*',100)]),
 ('bolivia', 103, [('*BOLÍVIA.*',103)]),
]
dur_audio = 44.2
out = []
for i,(cid, wi, leg) in enumerate(CENAS):
    ini = 0.0 if i == 0 else round(w[wi]['s'] - 0.05, 3)
    out.append({'id': cid, 'ini': ini, 'legenda': [{'texto': t, 'ini': round(w[k]['s'], 3)} for t,k in leg]})
for i,c in enumerate(out):
    c['fim'] = out[i+1]['ini'] if i+1 < len(out) else dur_audio
json.dump({'duracao': dur_audio, 'cenas': out}, open('src/tempos.json','w'), ensure_ascii=False, indent=1)
for c in out: print(f"{c['id']:10s} {c['ini']:6.2f} → {c['fim']:6.2f}  ({c['fim']-c['ini']:.1f}s)")
