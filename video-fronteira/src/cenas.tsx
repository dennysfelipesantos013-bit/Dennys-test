import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {T} from './theme';
import {
  M, Mapa, Pais, Rosto, Titulo, Etiqueta, Interrogacao, XVermelho, Balao, Contador, Carimbo, BotaoInscrito,
  Confete, Silhueta, Quepe, Raios, FundoMar, FundoPreto, Deserto, useMola, respira, Estilo, TODOS,
} from './componentes';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ap: Estilo = {tipo: 'apagado'};
const apagaTodos = (exceto: string[]) => Object.fromEntries(TODOS.filter((t) => !exceto.includes(t)).map((t) => [t, ap]));

/** zoom animado entre dois enquadramentos */
const useZoom = (de: [number, number, number], para: [number, number, number], dur: number): [number, number, number] => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], {...cl, easing: T.ease.out});
  return [0, 1, 2].map((i) => de[i] + (para[i] - de[i]) * t) as [number, number, number];
};

/** país isolado, centralizado e ampliado, com rosto */
const PaisGrande: React.FC<{id: string; estilo: Estilo; escala: number; cy?: number; expr?: Parameters<typeof Rosto>[0]['expr']; rostoS?: number; delay?: number; children?: React.ReactNode}> = ({
  id, estilo, escala, cy = 820, expr, rostoS = 0.55, delay = 0, children,
}) => {
  const f = useCurrentFrame();
  const m = useMola(delay);
  const p = M.paises[id];
  const [[x0, y0], [x1, y1]] = p.bounds;
  const bx = (x0 + x1) / 2, by = (y0 + y1) / 2;
  const s = escala * interpolate(m, [0, 1], [0.4, 1]);
  return (
    <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
      <g transform={`translate(540 ${cy + respira(f, 8, 0.12)}) rotate(${respira(f, 2.5, 0.1)}) scale(${s}) translate(${-bx} ${-by})`} opacity={interpolate(m, [0, 0.3], [0, 1], cl)}>
        <Pais id={id} estilo={estilo} espessura={7 / escala} />
        {expr && <Rosto x={p.cx} y={p.cy - 10 / escala} s={rostoS / escala * 2.2} expr={expr} />}
        {children}
      </g>
    </svg>
  );
};

// 1 ─ Qual país tem a maior fronteira com o Brasil?
export const Hook: React.FC<{dur: number}> = ({dur}) => {
  const z = useZoom([783, 758, 1.7], [600, 975, 0.84], dur * 0.7);
  const vizinhos = TODOS.filter((t) => t !== 'brasil');
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} brilho={['brasil']}>
        <Rosto x={M.paises.brasil.cx} y={M.paises.brasil.cy} s={0.95} expr="susto" />
        {vizinhos.map((id, i) => (
          <Interrogacao key={id} x={M.paises[id].cx} y={M.paises[id].cy} tam={70} delay={8 + i * 3} />
        ))}
      </Mapa>
      <Etiqueta texto="FATO REAL" y={120} delay={2} />
      <Titulo texto="MAIOR" linha2="FRONTEIRA?" cor="prata" cor2="ouro" tam={150} y={200} delay={4} />
    </AbsoluteFill>
  );
};

// 2/3 ─ Não é a Argentina. / Nem a Colômbia.
export const Nega: React.FC<{dur: number; id: 'argentina' | 'colombia'; nome: string}> = ({dur, id, nome}) => {
  const p = M.paises[id];
  const z = useZoom([600, 975, 0.84], [p.cx, p.cy + (id === 'argentina' ? 40 : 60), id === 'argentina' ? 1.45 : 2.9], dur * 0.5);
  const f = useCurrentFrame();
  const triste = f > dur * 0.45;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos([id, 'brasil']), [id]: {tipo: 'bandeira', id}}}>
        <Rosto x={p.cx} y={p.cy} s={id === 'argentina' ? 0.6 : 0.28} expr={triste ? 'susto' : 'riso'} />
        <XVermelho x={p.cx} y={p.cy + 20} tam={id === 'argentina' ? 230 : 75} delay={Math.round(dur * 0.42)} />
      </Mapa>
      <Titulo texto={nome + '?'} cor="prata" tam={170} y={180} />
    </AbsoluteFill>
  );
};

// 4 ─ É um vizinho que você vê no mapa todo dia, e nem percebe.
export const Ninguem: React.FC<{dur: number}> = ({dur}) => {
  const z = useZoom([610, 975, 0.92], [600, 975, 0.84], dur);
  const viz = TODOS.filter((t) => t !== 'brasil');
  const est = Object.fromEntries(viz.map((v) => [v, {tipo: 'misterio'} as Estilo]));
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={est}>
        <Rosto x={M.paises.brasil.cx} y={M.paises.brasil.cy} s={0.85} expr="serio" olhar={-1} />
        {viz.map((id, i) => (
          <Interrogacao key={id} x={M.paises[id].cx} y={M.paises[id].cy} tam={85} delay={i * 4} />
        ))}
      </Mapa>
      <Titulo texto="NINGUÉM" linha2="PERCEBE" cor="prata" cor2="ouro" tam={150} y={170} />
    </AbsoluteFill>
  );
};

// 5 ─ E eu vou te mostrar qual.
export const Qual: React.FC<{dur: number}> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FundoPreto />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,230,150,0.0)" />
            <stop offset="100%" stopColor="rgba(255,230,150,0.28)" />
          </linearGradient>
        </defs>
        <path d="M440 0 L640 0 L980 1250 L100 1250Z" fill="url(#spot)" />
        <ellipse cx={540} cy={1250} rx={440} ry={60} fill="rgba(255,230,150,0.25)" />
      </svg>
      <PaisGrande id="bolivia" estilo={{tipo: 'misterio'}} escala={3.4} cy={860}>
        <Interrogacao x={M.paises.bolivia.cx} y={M.paises.bolivia.cy} tam={110} />
      </PaisGrande>
      <Titulo texto="QUAL?" cor="ouro" tam={220} y={170} />
      <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.15 + respira(f, 0.05, 0.3)})`}} />
    </AbsoluteFill>
  );
};

// 6 ─ A Argentina grita: a maior sou eu!
export const Grita: React.FC<{dur: number}> = () => (
  <AbsoluteFill>
    <Raios cor1="#4E93E6" cor2="#0B1E48" centroY={900} />
    <PaisGrande id="argentina" estilo={{tipo: 'bandeira', id: 'argentina'}} escala={1.95} cy={930} expr="riso" rostoS={0.62} />
    <Balao texto="A MAIOR SOU EU!" y={210} delay={6} />
  </AbsoluteFill>
);

/** linha de fronteira que se desenha */
const LinhaFronteira: React.FC<{d: string; delay?: number; dur?: number; esp?: number}> = ({d, delay = 0, dur = 30, esp = 10}) => {
  const f = useCurrentFrame();
  const t = interpolate(f - delay, [0, dur], [0, 1], {...cl, easing: T.ease.inOut});
  return (
    <g>
      <path d={d} fill="none" stroke={T.cor.amarelo} strokeWidth={esp * 3} opacity={0.3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" />
      <path d={d} fill="none" stroke={T.cor.amarelo} strokeWidth={esp} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// 7 ─ Só que a dela tem só 1.261 km.
export const SoQue: React.FC<{dur: number}> = ({dur}) => {
  const z = useZoom([640, 1060, 1.3], [700, 1010, 2.0], dur);
  const a = M.paises.argentina;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'argentina', 'uruguai', 'paraguai']), argentina: {tipo: 'bandeira', id: 'argentina'}}}>
        <LinhaFronteira d={M.fronteiraArgentina} delay={8} dur={Math.round(dur * 0.5)} esp={7} />
        <Rosto x={a.cx + 40} y={a.cy - 40} s={0.5} expr="triste" />
      </Mapa>
      <Contador ate={1261} sufixo=" KM" delay={Math.round(dur * 0.35)} dur={Math.round(dur * 0.4)} tam={200} y={170} />
    </AbsoluteFill>
  );
};

/** bola-bandeira (círculo com bandeira e carinha) */
const BolaBandeira: React.FC<{id?: string; x: number; y: number; r?: number; expr?: Parameters<typeof Rosto>[0]['expr']; misterio?: boolean}> = ({id, x, y, r = 80, expr = 'feliz', misterio}) => {
  const cid = `bb-${id ?? 'm'}-${x}-${y}`;
  const b = id ? T.bandeira[id] : undefined;
  return (
    <g>
      <defs>
        <clipPath id={cid}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${cid})`}>
        {misterio || !b ? (
          <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={T.cor.misterio} />
        ) : (
          b.cores.map((c, i) =>
            b.dir === 'h' ? (
              <rect key={i} x={x - r} y={y - r + (2 * r * i) / b.cores.length} width={2 * r} height={(2 * r) / b.cores.length + 1} fill={c} />
            ) : (
              <rect key={i} x={x - r + (2 * r * i) / b.cores.length} y={y - r} width={(2 * r) / b.cores.length + 1} height={2 * r} fill={c} />
            ),
          )
        )}
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={misterio ? T.cor.ouro2 : T.cor.contorno} strokeWidth={8} />
      {misterio ? (
        <text x={x} y={y + 4} fontFamily={T.fonte.titulo} fontSize={r * 1.4} textAnchor="middle" dominantBaseline="central" fill={T.cor.amarelo}>
          ?
        </text>
      ) : (
        <Rosto x={x} y={y - r * 0.15} s={r / 150} expr={expr} />
      )}
    </g>
  );
};

// 8 ─ O Peru chega perto: 2.995.
export const Peru: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const max = 3423;
  const larg = 620;
  const tPeru = interpolate(f, [6, dur * 0.75], [0, 1], {...cl, easing: T.ease.out});
  const linha = (y: number, cor: string, t: number, valor: string, delay: number) => {
    const m = useMola(delay);
    return (
      <g transform={`translate(0 ${interpolate(m, [0, 1], [60, 0])})`} opacity={interpolate(m, [0, 0.3], [0, 1], cl)}>
        <rect x={300} y={y - 70} width={larg} height={140} rx={30} fill="rgba(0,0,0,0.35)" stroke={T.cor.contorno} strokeWidth={8} />
        <rect x={300} y={y - 70} width={Math.max(60, larg * t)} height={140} rx={30} fill={cor} stroke={T.cor.contorno} strokeWidth={8} />
        <text x={300 + Math.max(60, larg * t) - 24} y={y + 4} fontFamily={T.fonte.titulo} fontSize={92} textAnchor="end" dominantBaseline="central" fill="#fff" stroke={T.cor.contorno} strokeWidth={10} paintOrder="stroke">
          {valor}
        </text>
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Raios cor1="#3A2C6E" cor2="#0E0B24" centroY={800} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        {linha(640, '#D91023', tPeru * (2995 / max), Math.round(2995 * tPeru).toLocaleString('pt-BR') + ' KM', 0)}
        <BolaBandeira id="peru" x={190} y={640} r={95} expr="riso" />
        {linha(900, '#2B2D38', 1, '??? KM', 10)}
        <BolaBandeira x={190} y={900} r={95} misterio />
      </svg>
      <Titulo texto="CHEGA PERTO" cor="prata" tam={150} y={190} />
    </AbsoluteFill>
  );
};

// 9 ─ Mas não leva.
export const NaoLeva: React.FC<{dur: number}> = () => (
  <AbsoluteFill>
    <Raios cor1="#7A1F2B" cor2="#1A0509" centroY={900} />
    <PaisGrande id="peru" estilo={{tipo: 'bandeira', id: 'peru'}} escala={2.6} cy={900} expr="choro" rostoS={0.6} />
    <Titulo texto="NÃO LEVA" cor="vermelho" tam={190} y={180} />
  </AbsoluteFill>
);

// 10 ─ Chuta nos comentários qual é. E se inscreve pra ver se acertou.
export const Cta: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const cards: [string, string, boolean][] = [
    ['ARGENTINA', '#74ACDF', true], ['PARAGUAI', '#8A5CC8', false], ['COLÔMBIA', '#E0B814', true],
    ['VENEZUELA', '#D77A2E', false], ['PERU', '#C24E4E', true], ['BOLÍVIA', '#3E8E7E', false],
  ];
  const botaoEm = Math.round(dur * 0.45);
  return (
    <AbsoluteFill>
      <Raios cor1="#5B3AA8" cor2="#160A33" centroY={760} />
      <div style={{position: 'absolute', top: 400, left: 70, right: 70, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28}}>
        {cards.map(([nome, cor, riscado], i) => {
          const m = useMola(i * 3);
          return (
            <div
              key={nome}
              style={{
                position: 'relative', height: 118, borderRadius: 26, background: cor, border: `7px solid ${T.cor.contorno}`, boxShadow: '0 8px 0 rgba(0,0,0,0.55)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.fonte.titulo, fontSize: 64, color: '#fff',
                WebkitTextStroke: `10px ${T.cor.contorno}`, paintOrder: 'stroke fill',
                transform: `scale(${m}) rotate(${respira(f, 1.2, 0.15, i)}deg)`, filter: riscado ? 'grayscale(0.7) brightness(0.7)' : undefined,
              }}
            >
              {nome}
              {riscado && (
                <svg width={420} height={118} style={{position: 'absolute', left: 0, top: -7}}>
                  <line x1={30} y1={20} x2={390} y2={98} stroke={T.cor.vermelho} strokeWidth={16} strokeLinecap="round" />
                  <line x1={390} y1={20} x2={30} y2={98} stroke={T.cor.vermelho} strokeWidth={16} strokeLinecap="round" />
                </svg>
              )}
            </div>
          );
        })}
      </div>
      {f >= botaoEm - 2 && <BotaoInscrito delay={botaoEm} y={900} />}
      <Titulo texto="QUAL PAÍS?" cor="ouro" tam={170} y={170} />
    </AbsoluteFill>
  );
};

// 11 ─ Pista um: a fronteira passa de 3.400 km.
export const Pista1: React.FC<{dur: number}> = ({dur}) => {
  const b = M.paises.bolivia;
  const z = useZoom([640, 880, 1.4], [700, 830, 2.2], dur);
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'bolivia']), bolivia: {tipo: 'misterio'}}}>
        <LinhaFronteira d={M.fronteiraBolivia} delay={10} dur={Math.round(dur * 0.65)} esp={6} />
        <Interrogacao x={b.cx - 10} y={b.cy} tam={120} />
        <Rosto x={M.paises.brasil.cx - 60} y={M.paises.brasil.cy - 40} s={0.55} expr="susto" olhar={-1} />
      </Mapa>
      <Etiqueta texto="PISTA 1" y={92} />
      <Contador ate={3423} sufixo=" KM" delay={12} dur={Math.round(dur * 0.65)} tam={200} y={170} />
    </AbsoluteFill>
  );
};

// 12 ─ Pista dois: esse país já foi dono do Acre.
export const Pista2: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {x, y} = M.acre;
  const z = useZoom([640, 830, 1.8], [x + 30, y + 40, 3.2], dur * 0.8);
  const b = M.paises.bolivia;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'bolivia']), bolivia: {tipo: 'misterio'}}}>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 15) % 45) / 45;
          return <circle key={i} cx={x} cy={y} r={8 + t * 55} fill="none" stroke={T.cor.amarelo} strokeWidth={3} opacity={1 - t} />;
        })}
        <circle cx={x} cy={y} r={30} fill={T.cor.amarelo} opacity={0.35} />
        <g transform={`translate(${x} ${y - 12 + respira(f, 3, 0.2)})`}>
          <path d="M0 0 C-14 -18 -18 -26 -18 -34 A18 18 0 1 1 18 -34 C18 -26 14 -18 0 0Z" fill={T.cor.vermelho} stroke={T.cor.contorno} strokeWidth={3} />
          <circle cx={0} cy={-34} r={7} fill="#fff" />
        </g>
        <Interrogacao x={b.cx} y={b.cy} tam={70} />
      </Mapa>
      <Etiqueta texto="PISTA 2" y={92} />
      <Titulo texto="ACRE" cor="ouro" tam={210} y={180} delay={Math.round(dur * 0.55)} />
    </AbsoluteFill>
  );
};

const Trem: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const k = T.cor.contorno;
  const roda = (cx: number) => (
    <g key={cx} transform={`rotate(${f * 12} ${cx} 70)`}>
      <circle cx={cx} cy={70} r={30} fill="#2B2D38" stroke={k} strokeWidth={6} />
      <line x1={cx - 22} y1={70} x2={cx + 22} y2={70} stroke="#888" strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + Math.abs(respira(f, 3, 0.6))})`}>
      <rect x={-330} y={-60} width={230} height={120} rx={16} fill="#3E8E7E" stroke={k} strokeWidth={7} />
      <rect x={-90} y={-60} width={230} height={120} rx={16} fill="#C24E4E" stroke={k} strokeWidth={7} />
      <rect x={150} y={-90} width={230} height={150} rx={20} fill={T.cor.laranja} stroke={k} strokeWidth={7} />
      <rect x={330} y={-150} width={40} height={70} fill="#2B2D38" stroke={k} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={350 + respira(f, 10, 0.2, i) - i * 25} cy={-180 - i * 50 - ((f * 3) % 50)} r={22 + i * 8} fill="#E8E8EE" opacity={0.75 - i * 0.2} />
      ))}
      {[-280, -150, -40, 90, 200, 320].map(roda)}
      <Rosto x={265} y={-30} s={0.42} expr="feliz" />
      <line x1={-400} y1={102} x2={500} y2={102} stroke={k} strokeWidth={8} />
    </g>
  );
};

// 13 ─ Em 1903, trocou com o Brasil por 2 milhões de libras, e uma ferrovia.
export const Acordo: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const meio = Math.round(dur * 0.3);
  const tremEm = Math.round(dur * 0.66);
  const tx = interpolate(f, [tremEm, tremEm + 26], [1600, 560], {...cl, easing: T.ease.out}) + (f > tremEm + 26 ? respira(f, 6, 0.2) : 0);
  return (
    <AbsoluteFill>
      <Raios cor1="#E9A23B" cor2="#4A1F06" centroY={820} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        {Array.from({length: 26}).map((_, i) => {
          const d = meio + i * 2;
          const yy = interpolate(f, [d, d + 18], [-100, 860 + (i % 5) * 26 - Math.floor(i / 5) * 30], {...cl, easing: T.ease.out});
          const xx = 200 + (random('m' + i) * 680);
          if (f < d) return null;
          return (
            <g key={i}>
              <ellipse cx={xx} cy={yy} rx={56} ry={22} fill="#B8860B" stroke={T.cor.contorno} strokeWidth={5} />
              <ellipse cx={xx} cy={yy - 8} rx={56} ry={22} fill={T.cor.ouro2} stroke={T.cor.contorno} strokeWidth={5} />
              <text x={xx} y={yy - 6} fontFamily={T.fonte.titulo} fontSize={30} textAnchor="middle" dominantBaseline="central" fill="#8A5A00">
                £
              </text>
            </g>
          );
        })}
        {f >= tremEm && <Trem x={tx} y={1030} />}
      </svg>
      {f < meio + 6 ? <Carimbo texto="1903" y={420} tam={170} /> : <Titulo texto="£ 2 MILHÕES" cor="ouro" tam={170} y={180} />}
    </AbsoluteFill>
  );
};

// 14 ─ Pista três: ele não tem praia.
export const Pista3: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const praia = interpolate(f, [dur * 0.45, dur * 0.8], [1, 0], {...cl, easing: T.ease.in});
  return (
    <AbsoluteFill>
      <Deserto praia={praia} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <Silhueta x={420} y={760} s={1.05} />
      </svg>
      <Etiqueta texto="PISTA 3" y={92} />
      <Titulo texto="SEM PRAIA" cor="ouro" tam={170} y={190} delay={Math.round(dur * 0.5)} />
    </AbsoluteFill>
  );
};

// 15 ─ Mas tem marinha.
export const Marinha: React.FC<{dur: number}> = () => {
  const q = useMola(0, T.mola.pop);
  return (
    <AbsoluteFill>
      <Raios cor1="#6FA8E8" cor2="#1B2F5E" centroY={700} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <rect y={1040} width={T.w} height={900} fill="#C9935A" />
        <line x1={0} y1={1040} x2={T.w} y2={1040} stroke={T.cor.contorno} strokeWidth={8} />
        <Silhueta x={540} y={760} s={1.1} quepe={q} />
      </svg>
      <Titulo texto="MARINHA" cor="prata" tam={200} y={170} delay={4} />
    </AbsoluteFill>
  );
};

// 16 ─ Ela de novo…
export const DeNovo: React.FC<{dur: number}> = () => {
  const m = useMola(0, T.mola.suave);
  return (
    <AbsoluteFill>
      <FundoPreto />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="14" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#glow)" opacity={m} transform={`translate(540 760) scale(${interpolate(m, [0, 1], [0.7, 1])}) translate(-540 -760)`}>
          <Rosto x={540} y={700} s={2.6} expr="vilao" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 17 ─ Bolívia.
export const Bolivia: React.FC<{dur: number}> = () => {
  const p = M.paises.bolivia;
  return (
    <AbsoluteFill>
      <Raios cor1="#FFD25E" cor2="#C2185B" centroY={880} />
      <PaisGrande id="bolivia" estilo={{tipo: 'bandeira', id: 'bolivia'}} escala={4.1} cy={930} expr="riso" rostoS={0.5}>
        <g transform={`translate(${p.cx + 6} ${p.cy - 55}) scale(0.16) rotate(-8)`}>
          <Quepe />
        </g>
      </PaisGrande>
      <Confete n={80} />
      <Titulo texto="BOLÍVIA" cor="ouro" tam={230} y={160} />
    </AbsoluteFill>
  );
};
