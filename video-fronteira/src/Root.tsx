import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile} from 'remotion';
import {T} from './theme';
import tempos from './tempos.json';
import {Acabamento, LegendaChunk, sec} from './componentes';
import * as C from './cenas';

type Cena = {id: string; ini: number; fim: number; legenda: {texto: string; ini: number}[]};
const CENAS = tempos.cenas as Cena[];
const FIM_EXTRA = 1.2; // segura a revelação um pouco depois da última fala
const DURACAO = sec(tempos.duracao + FIM_EXTRA);
const ANTECIPA = 3; // o corte vem 3 frames antes da fala

const fontes = `
@font-face { font-family: 'Anton'; src: url(${staticFile('fonts/anton.woff2')}) format('woff2'); }
@font-face { font-family: 'Montserrat'; font-weight: 900; src: url(${staticFile('fonts/montserrat900.woff2')}) format('woff2'); }
@font-face { font-family: 'Montserrat'; font-weight: 800; src: url(${staticFile('fonts/montserrat800.woff2')}) format('woff2'); }`;

const useFontes = () => {
  const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load("170px 'Anton'"),
      document.fonts.load("900 100px 'Montserrat'"),
    ]).then(() => continueRender(h));
  }, [h]);
};

const MAPA_CENAS: Record<string, React.FC<{dur: number}>> = {
  hook: C.Hook,
  argentina: (p) => <C.Nega {...p} id="argentina" nome="ARGENTINA" />,
  colombia: (p) => <C.Nega {...p} id="colombia" nome="COLÔMBIA" />,
  ninguem: C.Ninguem,
  qual: C.Qual,
  grita: C.Grita,
  soque: C.SoQue,
  peru: C.Peru,
  naoleva: C.NaoLeva,
  cta: C.Cta,
  pista1: C.Pista1,
  pista2: C.Pista2,
  acordo: C.Acordo,
  pista3: C.Pista3,
  marinha: C.Marinha,
  denovo: C.DeNovo,
  bolivia: C.Bolivia,
};

// efeitos sonoros extras, em segundos relativos ao início da cena
const SFX_CENA: Record<string, [string, number, number][]> = {
  argentina: [['impacto', 0.55, 0.7]],
  colombia: [['impacto', 0.5, 0.7]],
  ninguem: [['pop', 0.05, 0.4], ['pop', 0.3, 0.35], ['pop', 0.55, 0.35]],
  cta: [['clique', 2.0, 0.8]],
  acordo: [['impacto', 0.05, 0.7], ['moeda', 1.4, 0.4], ['moeda', 1.6, 0.35], ['moeda', 1.8, 0.35], ['whoosh', 3.0, 0.5]],
  pista2: [['pop', 1.3, 0.5]],
  marinha: [['pop', 0.25, 0.6]],
  bolivia: [['ding', 0.0, 0.7]],
};

export const Video: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{background: T.cor.fundo}}>
      <style>{fontes}</style>
      {CENAS.map((c, i) => {
        const de = i === 0 ? 0 : sec(c.ini) - ANTECIPA;
        const ate = i === CENAS.length - 1 ? DURACAO : sec(CENAS[i + 1].ini) - ANTECIPA;
        const Comp = MAPA_CENAS[c.id];
        return (
          <Sequence key={c.id} from={de} durationInFrames={ate - de} name={c.id}>
            <Comp dur={ate - de} />
            {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />}
            {(SFX_CENA[c.id] ?? []).map(([s, t, v], k) => (
              <Sequence key={k} from={sec(t)}>
                <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      {CENAS.flatMap((c, i) =>
        c.legenda.map((l, k) => {
          const de = sec(l.ini);
          const prox = k < c.legenda.length - 1 ? sec(c.legenda[k + 1].ini) : i < CENAS.length - 1 ? sec(CENAS[i + 1].ini) - ANTECIPA : DURACAO;
          return (
            <Sequence key={c.id + k} from={de} durationInFrames={Math.max(1, prox - de)} name={'leg ' + l.texto}>
              <LegendaChunk texto={l.texto} inicio={0} />
            </Sequence>
          );
        }),
      )}
      <Acabamento />
      <Audio src={staticFile('narracao.wav')} />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="Fronteira" component={Video} durationInFrames={DURACAO} fps={T.fps} width={T.w} height={T.h} />
);
