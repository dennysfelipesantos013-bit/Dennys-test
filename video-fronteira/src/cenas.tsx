import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, random} from 'remotion';
import {T} from './theme';
import {
  M, Mapa, Pais, Rosto, Bracos, Titulo, Etiqueta, Interrogacao, XVermelho, Balao, Contador, Carimbo, BotaoInscrito,
  Confete, Estouro, Silhueta, Quepe, Raios, FundoMar, FundoPreto, Deserto, Poeira, useMola, respira, Estilo, Expr, TODOS, cl,
} from './componentes';

type P = {dur: number};
const ap: Estilo = {tipo: 'apagado'};
const apagaTodos = (exceto: string[]) => Object.fromEntries(TODOS.filter((t) => !exceto.includes(t)).map((t) => [t, ap]));

const useZoom = (de: [number, number, number], para: [number, number, number], dur: number, delay = 0): [number, number, number] => {
  const f = useCurrentFrame();
  const t = interpolate(f - delay, [0, dur], [0, 1], {...cl, easing: T.ease.inOut});
  return [0, 1, 2].map((i) => de[i] + (para[i] - de[i]) * t) as [number, number, number];
};

/** tremida de câmera curta (impactos) */
const useTreme = (em: number, forca = 14) => {
  const f = useCurrentFrame();
  const t = f - em;
  if (t < 0 || t > 10) return '';
  const a = forca * (1 - t / 10);
  return `translate(${(random('tx' + f) - 0.5) * a * 2}px, ${(random('ty' + f) - 0.5) * a * 2}px)`;
};

/** país isolado, grande, centralizado, com rosto e braços */
const PaisGrande: React.FC<{
  id: string; estilo: Estilo; escala: number; cy?: number; expr?: Expr; rostoS?: number;
  bracos?: 'cima' | 'lado' | 'baixo'; abertura?: number; bracoY?: number; delay?: number; children?: React.ReactNode;
}> = ({id, estilo, escala, cy = 860, expr, rostoS = 1, bracos, abertura = 120, bracoY = 60, delay = 0, children}) => {
  const f = useCurrentFrame();
  const m = useMola(delay);
  const p = M.paises[id];
  const [[x0, y0], [x1, y1]] = p.bounds;
  const bx = (x0 + x1) / 2, by = (y0 + y1) / 2;
  const s = escala * interpolate(m, [0, 1], [0.3, 1]);
  const pulo = Math.abs(respira(f, 22, 0.3));
  const estica = 1 + respira(f, 0.045, 0.6);
  return (
    <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
      <ellipse cx={540} cy={cy + (y1 - by) * escala + 30} rx={(x1 - x0) * escala * 0.45} ry={28} fill="rgba(0,0,0,0.35)" />
      <g transform={`translate(540 ${cy - pulo}) rotate(${respira(f, 6, 0.3)}) scale(${s * (2 - estica)} ${s * estica}) translate(${-bx} ${-by})`} opacity={interpolate(m, [0, 0.25], [0, 1], cl)}>
        {bracos && <Bracos x={p.cx} y={p.cy + bracoY / escala} abertura={abertura / escala} s={1.25 / escala} pose={bracos} />}
        <Pais id={id} estilo={estilo} espessura={8 / escala} />
        {expr && <Rosto x={p.cx} y={p.cy - 8 / escala} s={rostoS / escala} expr={expr} />}
        {children}
      </g>
    </svg>
  );
};

/** bola-bandeira com carinha */
const BolaBandeira: React.FC<{id?: string; x: number; y: number; r?: number; expr?: Expr; misterio?: boolean}> = ({id, x, y, r = 80, expr = 'feliz', misterio}) => {
  const cid = `bb-${id ?? 'm'}-${x}-${y}`;
  const b = id ? T.bandeira[id] : undefined;
  return (
    <g>
      <defs>
        <clipPath id={cid}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
        <radialGradient id={cid + 'g'} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="60%" stopColor="#fff" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.3} />
        </radialGradient>
      </defs>
      <circle cx={x + 6} cy={y + 10} r={r} fill="rgba(0,0,0,0.4)" />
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
        <circle cx={x} cy={y} r={r} fill={`url(#${cid}g)`} />
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={misterio ? T.cor.ouro2 : T.cor.contorno} strokeWidth={9} />
      {misterio ? (
        <text x={x} y={y + 6} fontFamily={T.fonte.titulo} fontSize={r * 1.45} textAnchor="middle" dominantBaseline="central" fill={T.cor.amarelo}>
          ?
        </text>
      ) : (
        <Rosto x={x} y={y - r * 0.18} s={r / 135} expr={expr} />
      )}
    </g>
  );
};

/** linha de fronteira que se desenha brilhando */
const LinhaFronteira: React.FC<{d: string; delay?: number; dur?: number; esp?: number}> = ({d, delay = 0, dur = 30, esp = 10}) => {
  const f = useCurrentFrame();
  const t = interpolate(f - delay, [0, dur], [0, 1], {...cl, easing: T.ease.inOut});
  const pulso = 1 + 0.25 * Math.abs(Math.sin(f * 0.25));
  return (
    <g>
      <path d={d} fill="none" stroke={T.cor.amarelo} strokeWidth={esp * 4 * pulso} opacity={0.25} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" />
      <path d={d} fill="none" stroke={T.cor.contorno} strokeWidth={esp * 1.8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={T.cor.amarelo} strokeWidth={esp} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Holofote: React.FC = () => (
  <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,230,150,0.0)" />
        <stop offset="100%" stopColor="rgba(255,230,150,0.3)" />
      </linearGradient>
    </defs>
    <path d="M430 0 L650 0 L1000 1280 L80 1280Z" fill="url(#spot)" />
    <ellipse cx={540} cy={1280} rx={460} ry={64} fill="rgba(255,230,150,0.28)" />
  </svg>
);

// ═════════════════════════ CENAS ═════════════════════════

// "Qual país tem a maior fronteira com o Brasil?"
export const Hook: React.FC<P> = ({dur}) => {
  const z = useZoom([783, 770, 1.9], [600, 975, 0.84], dur * 0.75);
  const f = useCurrentFrame();
  const vizinhos = TODOS.filter((t) => t !== 'brasil');
  const anel = (f % 30) / 30;
  const b = M.paises.brasil;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} brilho={['brasil']}>
        <circle cx={b.cx} cy={b.cy} r={200 + anel * 320} fill="none" stroke="#BFF0FF" strokeWidth={6} opacity={(1 - anel) * 0.6} />
        <Rosto x={b.cx} y={b.cy} s={1.3} expr="susto" olhar={-1} />
        {vizinhos.map((id, i) => (
          <Interrogacao key={id} x={M.paises[id].cx} y={M.paises[id].cy} tam={78} delay={10 + i * 2} />
        ))}
      </Mapa>
      <Etiqueta texto="FATO REAL" delay={2} />
      <Titulo texto="MAIOR" linha2="FRONTEIRA?" cor="prata" cor2="ouro" tam={150} y={150} delay={3} />
    </AbsoluteFill>
  );
};

// "Não é a Argentina." / "Nem a Colômbia."
export const Nega: React.FC<P & {id: 'argentina' | 'colombia'; nome: string}> = ({dur, id, nome}) => {
  const p = M.paises[id];
  const arg = id === 'argentina';
  const z = useZoom([600, 975, 0.84], [p.cx + (arg ? 30 : 0), p.cy + (arg ? 20 : 30), arg ? 1.4 : 2.8], Math.round(dur * 0.4));
  const f = useCurrentFrame();
  const xEm = Math.round(dur * 0.32);
  const depois = f >= xEm;
  const cinza = interpolate(f, [xEm, xEm + 6], [0, 0.85], cl);
  return (
    <AbsoluteFill style={{transform: useTreme(xEm, 18)}}>
      <FundoMar />
      <AbsoluteFill style={{filter: `grayscale(${cinza})`}}>
        <Mapa zoom={z} estilos={{...apagaTodos([id, 'brasil']), [id]: {tipo: 'bandeira', id}}}>
          <Rosto x={p.cx} y={p.cy - (arg ? 0 : 6)} s={arg ? 0.85 : 0.42} expr={depois ? 'susto' : 'riso'} />
        </Mapa>
      </AbsoluteFill>
      <Mapa zoom={z} soFilhos>
        <XVermelho x={p.cx} y={p.cy + 10} tam={arg ? 240 : 95} delay={xEm} />
      </Mapa>
      <Estouro x={540} y={1000} delay={xEm} cor={T.cor.vermelho} />
      <Titulo texto={nome + '?'} cor="prata" tam={170} y={150} />
    </AbsoluteFill>
  );
};

// "É um vizinho que quase ninguém chuta."
export const Ninguem: React.FC<P> = ({dur}) => {
  const z = useZoom([640, 975, 0.98], [600, 975, 0.86], dur);
  const viz = TODOS.filter((t) => t !== 'brasil');
  const est = Object.fromEntries(viz.map((v) => [v, {tipo: 'misterio'} as Estilo]));
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={est}>
        <Rosto x={M.paises.brasil.cx} y={M.paises.brasil.cy} s={1.3} expr="serio" olhar={-1} />
        {viz.map((id, i) => (
          <Interrogacao key={id} x={M.paises[id].cx} y={M.paises[id].cy} tam={88} delay={i * 3} />
        ))}
      </Mapa>
      <Titulo texto="NINGUÉM" linha2="CHUTA" cor="prata" cor2="ouro" tam={150} y={150} delay={Math.round(dur * 0.45)} />
    </AbsoluteFill>
  );
};

// "E eu vou te mostrar qual."
export const Qual: React.FC<P> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FundoPreto />
      <Holofote />
      <PaisGrande id="bolivia" estilo={{tipo: 'misterio'}} escala={3.3} cy={880}>
        <Interrogacao x={M.paises.bolivia.cx} y={M.paises.bolivia.cy} tam={95} />
      </PaisGrande>
      <Titulo texto="QUAL?" cor="ouro" tam={230} y={140} />
      <AbsoluteFill style={{background: `rgba(0,0,0,${0.12 + respira(f, 0.06, 0.4)})`}} />
    </AbsoluteFill>
  );
};

// "Argentina já grita: a maior sou eu!"
export const Grita: React.FC<P> = ({dur}) => (
  <AbsoluteFill>
    <Raios cor1="#5AA2F0" cor2="#0A1C46" centroY={940} />
    <PaisGrande id="argentina" estilo={{tipo: 'bandeira', id: 'argentina'}} escala={1.85} cy={960} expr="riso" rostoS={0.95} bracos="cima" abertura={150} bracoY={-150} />
    <Balao texto="A MAIOR SOU EU!" y={190} delay={Math.round(dur * 0.35)} />
  </AbsoluteFill>
);

// "Só que a dela tem 1.261 quilômetros."
export const SoQue: React.FC<P> = ({dur}) => {
  const z = useZoom([640, 1060, 1.3], [720, 1010, 2.1], dur);
  const a = M.paises.argentina;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'argentina', 'uruguai', 'paraguai']), argentina: {tipo: 'bandeira', id: 'argentina'}}}>
        <LinhaFronteira d={M.fronteiraArgentina} delay={6} dur={Math.round(dur * 0.55)} esp={6} />
        <Rosto x={a.cx + 40} y={a.cy - 60} s={0.7} expr="triste" />
      </Mapa>
      <Contador ate={1261} sufixo=" KM" delay={Math.round(dur * 0.22)} dur={Math.round(dur * 0.45)} tam={200} y={150} />
    </AbsoluteFill>
  );
};

// "O Peru chega perto: 2.995."
export const Peru: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const larg = 640;
  const tPeru = interpolate(f, [12, dur * 0.55], [0, 1], {...cl, easing: T.ease.out});
  const mA = useMola(0), mB = useMola(8);
  const treme = f > dur * 0.6 ? Math.sin(f * 1.7) * 4 : 0;
  const barra = (y: number, m: number, cor: string, t: number, txt: string, dx = 0) => (
    <g transform={`translate(${dx} ${interpolate(m, [0, 1], [80, 0])})`} opacity={interpolate(m, [0, 0.3], [0, 1], cl)}>
      <rect x={290} y={y - 72} width={larg} height={144} rx={34} fill="rgba(0,0,0,0.4)" stroke={T.cor.contorno} strokeWidth={9} />
      <rect x={290} y={y - 72} width={Math.max(70, larg * t)} height={144} rx={34} fill={cor} stroke={T.cor.contorno} strokeWidth={9} />
      <rect x={306} y={y - 60} width={Math.max(40, larg * t - 32)} height={30} rx={14} fill="#fff" opacity={0.25} />
      <text x={290 + Math.max(70, larg * t) - 26} y={y + 6} fontFamily={T.fonte.titulo} fontSize={94} textAnchor="end" dominantBaseline="central" fill="#fff" stroke={T.cor.contorno} strokeWidth={12} paintOrder="stroke">
        {txt}
      </text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Raios cor1="#4A35A0" cor2="#0E0B24" centroY={780} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        {barra(620, mA, '#D91023', tPeru * (2995 / 3423), Math.round(2995 * tPeru).toLocaleString('pt-BR') + ' KM')}
        <BolaBandeira id="peru" x={180} y={620} r={100} expr={f > dur * 0.6 ? 'susto' : 'riso'} />
        {barra(900, mB, '#2E3140', 1, '??? KM', treme)}
        <BolaBandeira x={180} y={900} r={100} misterio />
      </svg>
      <Titulo texto="CHEGA PERTO…" cor="prata" tam={150} y={170} />
    </AbsoluteFill>
  );
};

// "Mas não leva."
export const NaoLeva: React.FC<P> = () => (
  <AbsoluteFill style={{transform: useTreme(2, 16)}}>
    <Raios cor1="#8A2232" cor2="#1A0509" centroY={900} />
    <PaisGrande id="peru" estilo={{tipo: 'bandeira', id: 'peru'}} escala={2.4} cy={900} expr="choro" rostoS={0.95} bracos="baixo" abertura={190} bracoY={60} />
    <Titulo texto="NÃO LEVA" cor="vermelho" tam={200} y={150} />
  </AbsoluteFill>
);

// "Chuta nos comentários qual é, e se inscreve pra ver se acertou."
export const Cta: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const cards: [string, string | undefined, boolean][] = [
    ['ARGENTINA', 'argentina', true], ['PARAGUAI', 'paraguai', false], ['COLÔMBIA', 'colombia', true],
    ['VENEZUELA', 'venezuela', false], ['PERU', 'peru', true], ['BOLÍVIA', 'bolivia', false],
  ];
  const botaoEm = Math.round(dur * 0.5);
  return (
    <AbsoluteFill>
      <Raios cor1="#6A45C2" cor2="#160A33" centroY={760} />
      <div style={{position: 'absolute', top: 380, left: 60, right: 60, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26}}>
        {cards.map(([nome, id, riscado], i) => {
          const m = useMola(i * 2);
          const b = id ? T.bandeira[id] : undefined;
          return (
            <div
              key={nome}
              style={{
                position: 'relative', height: 120, borderRadius: 28, border: `8px solid ${T.cor.contorno}`, boxShadow: '0 9px 0 rgba(0,0,0,0.55)', overflow: 'hidden',
                background: b ? `linear-gradient(${b.dir === 'h' ? 180 : 90}deg, ${b.cores.map((c, k) => `${c} ${(k * 100) / b.cores.length}%, ${c} ${((k + 1) * 100) / b.cores.length}%`).join(', ')})` : '#333',
                transform: `scale(${m}) rotate(${respira(f, 1.4, 0.15, i)}deg)`, filter: riscado ? 'grayscale(0.85) brightness(0.6)' : undefined,
              }}
            >
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.fonte.titulo, fontSize: 66, color: '#fff', WebkitTextStroke: `12px ${T.cor.contorno}`, paintOrder: 'stroke fill'}}>{nome}</div>
              {riscado && (
                <svg width={440} height={120} style={{position: 'absolute', left: 0, top: -8}}>
                  <line x1={30} y1={22} x2={410} y2={98} stroke={T.cor.vermelho} strokeWidth={16} strokeLinecap="round" />
                  <line x1={410} y1={22} x2={30} y2={98} stroke={T.cor.vermelho} strokeWidth={16} strokeLinecap="round" />
                </svg>
              )}
            </div>
          );
        })}
      </div>
      {f >= botaoEm && <BotaoInscrito delay={botaoEm} y={810} clique={16} />}
      <Titulo texto="QUAL PAÍS?" cor="ouro" tam={170} y={150} />
    </AbsoluteFill>
  );
};

// "Essa fronteira passa de 3.400 quilômetros."
export const Pista1: React.FC<P> = ({dur}) => {
  const b = M.paises.bolivia;
  const z = useZoom([640, 900, 1.3], [700, 830, 2.2], dur * 0.8);
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'bolivia']), bolivia: {tipo: 'misterio'}}}>
        <LinhaFronteira d={M.fronteiraBolivia} delay={8} dur={Math.round(dur * 0.55)} esp={6} />
        <Interrogacao x={b.cx - 10} y={b.cy} tam={120} />
        <Rosto x={M.paises.brasil.cx - 20} y={M.paises.brasil.cy - 50} s={0.8} expr="susto" olhar={-1} />
      </Mapa>
      <Etiqueta texto="PISTA" />
      <Contador ate={3423} sufixo=" KM" delay={10} dur={Math.round(dur * 0.55)} tam={200} y={160} />
    </AbsoluteFill>
  );
};

// "O Acre já foi dele."
export const Pista2: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const {x, y} = M.acre;
  const z = useZoom([700, 830, 2.2], [x + 60, y + 60, 3.4], dur * 0.7);
  const b = M.paises.bolivia;
  return (
    <AbsoluteFill>
      <FundoMar />
      <Mapa zoom={z} estilos={{...apagaTodos(['brasil', 'bolivia']), bolivia: {tipo: 'misterio'}}}>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 12) % 36) / 36;
          return <circle key={i} cx={x} cy={y} r={8 + t * 60} fill="none" stroke={T.cor.amarelo} strokeWidth={3} opacity={1 - t} />;
        })}
        <circle cx={x} cy={y} r={34} fill={T.cor.amarelo} opacity={0.3} />
        <g transform={`translate(${x} ${y - 10 + respira(f, 3, 0.25)})`}>
          <path d="M0 0 C-14 -18 -18 -26 -18 -34 A18 18 0 1 1 18 -34 C18 -26 14 -18 0 0Z" fill={T.cor.vermelho} stroke={T.cor.contorno} strokeWidth={3.5} />
          <circle cx={0} cy={-34} r={7} fill="#fff" />
        </g>
        <Interrogacao x={b.cx - 20} y={b.cy - 20} tam={70} />
      </Mapa>
      <Etiqueta texto="PISTA" />
      <Titulo texto="ACRE" cor="ouro" tam={220} y={150} />
    </AbsoluteFill>
  );
};

// "Em 1903,"
export const Ano: React.FC<P> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{transform: useTreme(3, 14)}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #F3DFB0 0%, #C99B5B 70%, #7A5426 100%)'}} />
      <svg width={T.w} height={T.h} style={{position: 'absolute', opacity: 0.35}}>
        <g transform={`translate(${540 - 783 * 1.1} ${980 - 800 * 1.1}) scale(1.1)`}>
          {TODOS.map((id) => (
            <path key={id} d={M.paises[id].d} fill="none" stroke="#5A3A16" strokeWidth={3} />
          ))}
        </g>
      </svg>
      <Carimbo texto="1903" y={760 + respira(f, 4, 0.2)} tam={260} delay={2} />
      <Estouro x={540} y={760} delay={3} cor={T.cor.vermelho} raio={340} />
    </AbsoluteFill>
  );
};

// "ele trocou o Acre com o Brasil por 2 milhões de libras"
export const Troca: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const moedasEm = Math.round(dur * 0.55);
  return (
    <AbsoluteFill>
      <Raios cor1="#F0B04A" cor2="#4A1F06" centroY={820} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <BolaBandeira x={230} y={720} r={130} misterio />
        <BolaBandeira id="brasil" x={850} y={720} r={130} expr="riso" />
        {/* setas de troca */}
        {[0, 1].map((i) => {
          const t = interpolate(f, [6 + i * 6, 20 + i * 6], [0, 1], {...cl, easing: T.ease.out});
          const yy = 660 + i * 120;
          const dir = i === 0 ? 1 : -1;
          return (
            <g key={i} opacity={t}>
              <path d={`M${540 - dir * 120} ${yy} L${540 - dir * 120 + dir * 240 * t} ${yy}`} stroke={T.cor.contorno} strokeWidth={30} strokeLinecap="round" />
              <path d={`M${540 - dir * 120} ${yy} L${540 - dir * 120 + dir * 240 * t} ${yy}`} stroke={i === 0 ? T.cor.amarelo : '#7CE38B'} strokeWidth={16} strokeLinecap="round" />
              <path d={`M${540 - dir * 120 + dir * 240 * t - dir * 40} ${yy - 36} L${540 - dir * 120 + dir * 240 * t + dir * 6} ${yy} L${540 - dir * 120 + dir * 240 * t - dir * 40} ${yy + 36}`} fill="none" stroke={T.cor.contorno} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M${540 - dir * 120 + dir * 240 * t - dir * 40} ${yy - 36} L${540 - dir * 120 + dir * 240 * t + dir * 6} ${yy} L${540 - dir * 120 + dir * 240 * t - dir * 40} ${yy + 36}`} fill="none" stroke={i === 0 ? T.cor.amarelo : '#7CE38B'} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
        {Array.from({length: 30}).map((_, i) => {
          const d = moedasEm + i * 1.5;
          if (f < d) return null;
          const xx = 140 + random('m' + i) * 800;
          const alvo = 1060 - (i % 6) * 24 - Math.floor(i / 6) * 8;
          const yy = interpolate(f, [d, d + 14], [-120, alvo], {...cl, easing: T.ease.in});
          return (
            <g key={i} transform={`rotate(${(random('mr' + i) - 0.5) * 30} ${xx} ${yy})`}>
              <ellipse cx={xx} cy={yy + 8} rx={58} ry={23} fill="#A8770A" stroke={T.cor.contorno} strokeWidth={5} />
              <ellipse cx={xx} cy={yy} rx={58} ry={23} fill={T.cor.ouro2} stroke={T.cor.contorno} strokeWidth={5} />
              <text x={xx} y={yy + 2} fontFamily={T.fonte.titulo} fontSize={32} textAnchor="middle" dominantBaseline="central" fill="#8A5A00">£</text>
            </g>
          );
        })}
      </svg>
      {f < moedasEm ? <Titulo texto="TROCOU" cor="prata" tam={180} y={150} /> : <Titulo texto="£ 2 MILHÕES" cor="ouro" tam={180} y={150} />}
    </AbsoluteFill>
  );
};

const Trem: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const k = T.cor.contorno;
  const roda = (cx: number) => (
    <g key={cx} transform={`rotate(${f * 14} ${cx} 72)`}>
      <circle cx={cx} cy={72} r={32} fill="#2B2D38" stroke={k} strokeWidth={7} />
      <circle cx={cx} cy={72} r={10} fill="#C9C9D4" />
      <line x1={cx - 24} y1={72} x2={cx + 24} y2={72} stroke="#888" strokeWidth={5} />
    </g>
  );
  const vagao = (vx: number, cor: string) => (
    <g key={vx}>
      <rect x={vx} y={-62} width={230} height={124} rx={18} fill={cor} stroke={k} strokeWidth={8} />
      <rect x={vx + 12} y={-50} width={206} height={22} rx={10} fill="#fff" opacity={0.25} />
      <rect x={vx + 30} y={-34} width={70} height={50} rx={8} fill="#BFE3FF" stroke={k} strokeWidth={6} />
      <rect x={vx + 130} y={-34} width={70} height={50} rx={8} fill="#BFE3FF" stroke={k} strokeWidth={6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + Math.abs(respira(f, 3, 0.7))})`}>
      {vagao(-600, '#3E8E7E')}
      {vagao(-350, '#C24E4E')}
      {vagao(-100, '#8E63CF')}
      <rect x={150} y={-96} width={250} height={158} rx={24} fill={T.cor.laranja} stroke={k} strokeWidth={8} />
      <rect x={164} y={-82} width={222} height={24} rx={10} fill="#fff" opacity={0.3} />
      <rect x={340} y={-160} width={44} height={70} fill="#2B2D38" stroke={k} strokeWidth={7} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={362 - i * 34 + respira(f, 10, 0.2, i)} cy={-190 - i * 52 - ((f * 3) % 52)} r={24 + i * 10} fill="#EDEDF3" stroke={k} strokeWidth={5} opacity={0.85 - i * 0.2} />
      ))}
      {[-560, -420, -310, -170, -60, 80, 200, 340].map(roda)}
      <Rosto x={270} y={-28} s={0.44} expr="riso" />
    </g>
  );
};

// "e uma ferrovia."
export const Ferrovia: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const tx = interpolate(f, [0, dur], [1700, 420], {...cl, easing: T.ease.out});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #7CC8F0 0%, #CDEBFA 55%, #5DAA4A 55%, #3E8233 100%)'}} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        {Array.from({length: 9}).map((_, i) => {
          const x = ((i * 160 - f * 4) % 1400 + 1400) % 1400 - 160;
          return (
            <g key={i} transform={`translate(${x} ${1010 - (i % 3) * 20})`}>
              <rect x={-14} y={-20} width={28} height={90} fill="#7A4A22" stroke={T.cor.contorno} strokeWidth={6} />
              <circle cx={0} cy={-80} r={78} fill="#2F9E44" stroke={T.cor.contorno} strokeWidth={7} />
              <circle cx={-22} cy={-102} r={26} fill="#5BC96D" />
            </g>
          );
        })}
        <rect x={0} y={1176} width={T.w} height={22} fill="#6B4A2B" stroke={T.cor.contorno} strokeWidth={6} />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={((i * 90 - f * 10) % 1260 + 1260) % 1260 - 90} y={1170} width={40} height={36} fill="#8A5E36" stroke={T.cor.contorno} strokeWidth={5} />
        ))}
        <Trem x={tx} y={1070} />
      </svg>
      <Titulo texto="FERROVIA" cor="ouro" tam={190} y={170} />
    </AbsoluteFill>
  );
};

// "Ele não tem praia,"
export const Pista3: React.FC<P> = ({dur}) => {
  const f = useCurrentFrame();
  const praia = interpolate(f, [dur * 0.35, dur * 0.85], [1, 0], {...cl, easing: T.ease.in});
  return (
    <AbsoluteFill>
      <Deserto praia={praia} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <Silhueta x={400} y={760} s={1.05} />
      </svg>
      <Etiqueta texto="PISTA" />
      <Titulo texto="SEM PRAIA" cor="ouro" tam={180} y={160} />
    </AbsoluteFill>
  );
};

// "mas tem marinha."
export const Marinha: React.FC<P> = () => {
  const q = useMola(4, T.mola.pop);
  return (
    <AbsoluteFill>
      <Raios cor1="#77B2F0" cor2="#1B2F5E" centroY={700} />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <rect y={1040} width={T.w} height={900} fill="#C9935A" />
        <line x1={0} y1={1040} x2={T.w} y2={1040} stroke={T.cor.contorno} strokeWidth={9} />
        <Silhueta x={540} y={760} s={1.1} quepe={q} />
      </svg>
      <Estouro x={540} y={530} delay={14} cor="#fff" raio={240} />
      <Titulo texto="MARINHA" cor="prata" tam={210} y={140} delay={2} />
    </AbsoluteFill>
  );
};

// "Ela de novo,"
export const DeNovo: React.FC<P> = () => {
  const m = useMola(0, T.mola.suave);
  return (
    <AbsoluteFill>
      <FundoPreto />
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="16" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#glow)" opacity={m} transform={`translate(540 760) scale(${interpolate(m, [0, 1], [0.6, 1])}) translate(-540 -760)`}>
          <Rosto x={540} y={700} s={2.7} expr="vilao" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// "Bolívia."
export const Bolivia: React.FC<P> = () => {
  const p = M.paises.bolivia;
  return (
    <AbsoluteFill>
      <Raios cor1="#FFD25E" cor2="#C2185B" centroY={900} />
      <Estouro x={540} y={900} delay={0} cor="#fff" raio={420} />
      <PaisGrande id="bolivia" estilo={{tipo: 'bandeira', id: 'bolivia'}} escala={3.9} cy={930} expr="riso" rostoS={1.05} bracos="cima" abertura={330} bracoY={-40}>
        <g transform={`translate(${p.cx + 4} ${p.cy - 62}) scale(0.15) rotate(-8)`}>
          <Quepe />
        </g>
      </PaisGrande>
      <Confete n={90} />
      <Poeira n={30} cor="#FFF4C2" />
      <Titulo texto="BOLÍVIA" cor="ouro" tam={240} y={130} />
    </AbsoluteFill>
  );
};
