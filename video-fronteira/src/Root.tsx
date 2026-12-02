import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {T} from './theme';
import tempos from './tempos.json';
import palavras from './palavras.json';
import {Acabamento, Entrada, LegendaChunk, sec} from './componentes';
import * as C from './cenas';

type Cena = {id: string; ini: number; fim: number; legenda: {texto: string; ini: number}[]};
const CENAS = tempos.cenas as Cena[];
const PAL = palavras as {w: string; s: number; e: number}[];
const FIM_EXTRA = 1.6; // segura a revelação depois da última palavra
const DURACAO = sec(tempos.duracao + FIM_EXTRA);
const ANTECIPA = 2; // corte de cena 2 frames antes da palavra

const fontes = `
@font-face { font-family: 'Anton'; src: url(${staticFile('fonts/anton.woff2')}) format('woff2'); }
@font-face { font-family: 'Montserrat'; font-weight: 900; src: url(${staticFile('fonts/montserrat900.woff2')}) format('woff2'); }`;

const useFontes = () => {
  const [h] = React.useState(() => delayRender('fontes'));
  React.useEffect(() => {
    Promise.all([document.fonts.load("170px 'Anton'"), document.fonts.load("900 100px 'Montserrat'")]).then(() => continueRender(h));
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
  ano: C.Ano,
  troca: C.Troca,
  ferrovia: C.Ferrovia,
  pista3: C.Pista3,
  marinha: C.Marinha,
  denovo: C.DeNovo,
  bolivia: C.Bolivia,
};

// efeitos sonoros por cena: [arquivo, segundos após o início da cena, volume]
const SFX: Record<string, [string, number, number][]> = {
  hook: [['pop', 0.35, 0.35], ['pop', 0.45, 0.3], ['pop', 0.55, 0.3]],
  argentina: [['impacto', 0.55, 0.8]],
  colombia: [['impacto', 0.4, 0.8]],
  ninguem: [['pop', 0.0, 0.35], ['pop', 0.1, 0.3], ['pop', 0.2, 0.3], ['pop', 0.3, 0.3]],
  qual: [['impacto', 0.0, 0.45]],
  grita: [['pop', 1.0, 0.6]],
  soque: [['moeda', 2.6, 0.3]],
  naoleva: [['impacto', 0.05, 0.7]],
  cta: [['clique', 2.15, 0.9], ['ding', 2.2, 0.35]],
  pista2: [['pop', 0.1, 0.5]],
  ano: [['impacto', 0.1, 0.9]],
  troca: [['moeda', 2.0, 0.4], ['moeda', 2.15, 0.35], ['moeda', 2.3, 0.35], ['moeda', 2.45, 0.3], ['moeda', 2.6, 0.3]],
  ferrovia: [['whoosh', 0.0, 0.6]],
  marinha: [['pop', 0.3, 0.7]],
  denovo: [['whoosh', 0.0, 0.4]],
  bolivia: [['impacto', 0.0, 0.8], ['ding', 0.05, 0.8]],
};

/** início de cada legenda (em frames) → "soco" de câmera */
const BATIDAS = CENAS.flatMap((c) => c.legenda.map((l) => sec(l.ini)));

const Camera: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  let soco = 0;
  for (const b of BATIDAS) {
    const d = f - b;
    if (d >= 0 && d < 12) soco = Math.max(soco, 0.03 * Math.exp(-d / 3.5));
  }
  const deriva = 1 + 0.015 * Math.sin(f * 0.02);
  return <AbsoluteFill style={{transform: `scale(${(1 + soco) * deriva})`}}>{children}</AbsoluteFill>;
};

/** volume da música: abaixa quando tem voz */
const volMusica = (f: number) => {
  const t = f / T.fps;
  const falando = PAL.some((p) => t >= p.s - 0.15 && t <= p.e + 0.25);
  const base = falando ? 0.11 : 0.2;
  return base * interpolate(f, [0, 10, DURACAO - 20, DURACAO], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

export const Video: React.FC = () => {
  useFontes();
  return (
    <AbsoluteFill style={{background: T.cor.fundo}}>
      <style>{fontes}</style>
      <Camera>
        {CENAS.map((c, i) => {
          const de = i === 0 ? 0 : sec(c.ini) - ANTECIPA;
          const ate = i === CENAS.length - 1 ? DURACAO : sec(CENAS[i + 1].ini) - ANTECIPA;
          const Comp = MAPA_CENAS[c.id];
          return (
            <Sequence key={c.id} from={de} durationInFrames={ate - de} name={c.id}>
              <Entrada>
                <Comp dur={ate - de} />
              </Entrada>
            </Sequence>
          );
        })}
      </Camera>
      {CENAS.flatMap((c, i) =>
        c.legenda.map((l, k) => {
          const de = sec(l.ini);
          const prox = k < c.legenda.length - 1 ? sec(c.legenda[k + 1].ini) : i < CENAS.length - 1 ? sec(CENAS[i + 1].ini) - ANTECIPA : DURACAO;
          return (
            <Sequence key={c.id + k} from={de} durationInFrames={Math.max(1, prox - de)} name={'leg ' + l.texto}>
              <LegendaChunk texto={l.texto} />
            </Sequence>
          );
        }),
      )}
      <Acabamento />
      {/* áudio */}
      <Audio src={staticFile('voz-elevenlabs.mp3')} />
      <Audio src={staticFile('musica.wav')} volume={volMusica} />
      {CENAS.map((c, i) => {
        const de = i === 0 ? 0 : sec(c.ini) - ANTECIPA;
        return (
          <Sequence key={'sfx' + c.id} from={de}>
            {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />}
            {(SFX[c.id] ?? []).map(([s, t, v], k) => (
              <Sequence key={k} from={sec(t)}>
                <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => <Composition id="Fronteira" component={Video} durationInFrames={DURACAO} fps={T.fps} width={T.w} height={T.h} />;
