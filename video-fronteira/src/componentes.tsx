import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {T} from './theme';
import mapa from './mapa.json';
import estados from './estados.json';
import mundo from './mundo.json';
export const ESTADOS = estados as {transform: string; estados: {id: string; d: string}[]};
const MUNDO = mundo as string[];

type Mapa = {
  paises: Record<string, {d: string; cx: number; cy: number; bounds: number[][]}>;
  fronteiraBolivia: string;
  fronteiraPeru: string;
  fronteiraArgentina: string;
  acre: {x: number; y: number};
};
export const M = mapa as unknown as Mapa;
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ───────────────────────── helpers ─────────────────────────
export const useMola = (delay = 0, cfg = T.mola.pop) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: cfg});
};
export const sec = (s: number) => Math.round(s * T.fps);
export const respira = (f: number, amp = 1, vel = 0.12, fase = 0) => Math.sin(f * vel + fase) * amp;

// ───────────────────────── fundos ─────────────────────────
export const Raios: React.FC<{cor1: string; cor2: string; centroY?: number; n?: number}> = ({cor1, cor2, centroY = 900, n = 20}) => {
  const f = useCurrentFrame();
  const rot = f * 0.3;
  return (
    <AbsoluteFill>
      <svg width={T.w} height={T.h}>
        <defs>
          <radialGradient id="rg" cx="50%" cy={`${(centroY / T.h) * 100}%`} r="75%">
            <stop offset="0%" stopColor={cor1} />
            <stop offset="100%" stopColor={cor2} />
          </radialGradient>
          <radialGradient id="rgRaios" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={T.w} height={T.h} fill="url(#rg)" />
        <g transform={`translate(${T.w / 2} ${centroY}) rotate(${rot})`}>
          {Array.from({length: n}).map((_, i) => {
            const a = (i / n) * Math.PI * 2;
            const b = a + Math.PI / n;
            const R = 2300;
            return <path key={i} d={`M0 0 L${Math.cos(a) * R} ${Math.sin(a) * R} L${Math.cos(b) * R} ${Math.sin(b) * R} Z`} fill="url(#rgRaios)" transform="scale(1)" style={{transformOrigin: '0 0'}} opacity={0.9} />;
          })}
        </g>
        <circle cx={T.w / 2} cy={centroY} r={420} fill={cor1} opacity={0.35} style={{filter: 'blur(60px)'}} />
      </svg>
      <Poeira />
    </AbsoluteFill>
  );
};

/** partículas de poeira/brilho flutuando (dá profundidade) */
export const Poeira: React.FC<{n?: number; cor?: string}> = ({n = 34, cor = '#ffffff'}) => {
  const f = useCurrentFrame();
  return (
    <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = (random('px' + i) * T.w + f * (0.4 + random('pv' + i))) % T.w;
        const y = (random('py' + i) * T.h - f * (0.8 + random('pu' + i) * 1.4) + T.h * 4) % T.h;
        const r = 2 + random('pr' + i) * 5;
        return <circle key={i} cx={x} cy={y} r={r} fill={cor} opacity={0.12 + 0.25 * Math.abs(Math.sin(f * 0.05 + i))} />;
      })}
    </svg>
  );
};

/** oceano com globo 3D gigante, grade de meridianos e brilho de borda */
export const FundoMar: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #183166 0%, #0E2050 50%, #071331 100%)'}}>
    <Poeira n={18} cor="#9CC8FF" />
  </AbsoluteFill>
);

export const FundoPreto: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #2A2D3A 0%, #08090D 62%)'}}>
    <Poeira n={20} />
  </AbsoluteFill>
);

export const Deserto: React.FC<{praia?: number}> = ({praia = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={T.w} height={T.h}>
        <defs>
          <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E2F66" />
            <stop offset="60%" stopColor="#C9677A" />
            <stop offset="100%" stopColor="#F6B26B" />
          </linearGradient>
          <linearGradient id="areia" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9A066" />
            <stop offset="100%" stopColor="#A8703E" />
          </linearGradient>
        </defs>
        <rect width={T.w} height={T.h} fill="url(#ceu)" />
        <circle cx={800} cy={470} r={110} fill="#FFE08A" opacity={0.35} style={{filter: 'blur(30px)'}} />
        <circle cx={800} cy={470} r={86} fill="#FFD54A" stroke={T.cor.contorno} strokeWidth={8} />
        <path d="M-50 1000 L230 650 L440 920 L650 590 L920 960 L1130 720 L1130 1100 L-50 1100Z" fill="#5E4C84" stroke={T.cor.contorno} strokeWidth={9} strokeLinejoin="round" />
        <path d="M230 650 L300 740 L260 760 L200 700Z M650 590 L720 690 L670 700 L610 650Z" fill="#fff" opacity={0.25} />
        <rect y={1040} width={T.w} height={900} fill="url(#areia)" />
        <line x1={0} y1={1040} x2={T.w} y2={1040} stroke={T.cor.contorno} strokeWidth={9} />
        {[[160, 1250], [760, 1390], [420, 1620], [900, 1720], [110, 1760]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l40 -20 l30 25 m-30 -25 l10 -40`} stroke="#7A5128" strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
        <g opacity={praia} transform={`translate(${(1 - praia) * 500} 0)`}>
          <path d="M700 1040 Q790 1300 750 1920 L1080 1920 L1080 1040Z" fill="#3FA4E0" stroke={T.cor.contorno} strokeWidth={9} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${800 + i * 90} ${1200 + i * 160 + respira(f, 8, 0.15, i)} q30 -14 60 0`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
          ))}
          <path d="M680 1040 Q760 1300 720 1920 L765 1920 Q805 1300 728 1040Z" fill="#F3E2B0" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ───────────────────────── acabamento ─────────────────────────
export const Acabamento: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)'}} />
      <svg width={T.w} height={T.h} style={{position: 'absolute', opacity: 0.06, mixBlendMode: 'overlay'}}>
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 30} />
        </filter>
        <rect width={T.w} height={T.h} filter="url(#grao)" />
      </svg>
    </AbsoluteFill>
  );
};

/** flash + leve zoom no início de cada cena (transição "punch") */
export const Entrada: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 7], [1.09, 1], {...cl, easing: T.ease.out});
  const flash = interpolate(f, [0, 5], [0.45, 0], cl);
  const blur = interpolate(f, [0, 5], [8, 0], cl);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

// ───────────────────────── rosto ─────────────────────────
export type Expr = 'feliz' | 'riso' | 'susto' | 'triste' | 'serio' | 'vilao' | 'choro' | 'bravo';
export const Rosto: React.FC<{x: number; y: number; s?: number; expr: Expr; olhar?: number}> = ({x, y, s = 1, expr, olhar = 0}) => {
  const f = useCurrentFrame();
  const pisca = (f + Math.round(x * 7)) % 85 < 4 && expr !== 'riso' && expr !== 'choro';
  const k = T.cor.contorno;
  const oy = expr === 'susto' ? -6 : 0;
  const olho = (dx: number) =>
    expr === 'riso' ? (
      <path d={`M${dx - 24} 8 Q${dx} -24 ${dx + 24} 8`} stroke={k} strokeWidth={11} fill="none" strokeLinecap="round" />
    ) : pisca ? (
      <line x1={dx - 24} y1={0} x2={dx + 24} y2={0} stroke={k} strokeWidth={10} strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={dx} cy={oy} rx={expr === 'susto' ? 34 : 31} ry={expr === 'susto' ? 38 : 34} fill="#fff" stroke={k} strokeWidth={8} />
        <circle cx={dx + 5 + olhar * 9} cy={oy + (expr === 'triste' || expr === 'choro' ? 9 : 3)} r={expr === 'susto' ? 11 : 15} fill={k} />
        <circle cx={dx + 11 + olhar * 9} cy={oy - 5} r={5} fill="#fff" />
      </g>
    );
  const sob = (a: number, b: number) => (
    <g stroke={k} strokeWidth={10} strokeLinecap="round">
      <line x1={-78} y1={-52 + a} x2={-24} y2={-52 + b} />
      <line x1={78} y1={-52 + a} x2={24} y2={-52 + b} />
    </g>
  );
  let boca: React.ReactNode = null;
  if (expr === 'feliz' || expr === 'riso')
    boca = (
      <g>
        <path d="M-44 54 Q0 124 44 54 Z" fill={T.cor.boca} stroke={k} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-22 94 Q0 110 22 94 Q0 84 -22 94Z" fill={T.cor.lingua} />
        <path d="M-34 58 L34 58 L30 66 L-30 66Z" fill="#fff" />
      </g>
    );
  if (expr === 'susto') boca = <ellipse cx={0} cy={78} rx={20} ry={28} fill={T.cor.boca} stroke={k} strokeWidth={9} />;
  if (expr === 'triste' || expr === 'choro') boca = <path d="M-32 92 Q0 58 32 92" stroke={k} strokeWidth={10} fill="none" strokeLinecap="round" />;
  if (expr === 'serio') boca = <line x1={-26} y1={78} x2={26} y2={78} stroke={k} strokeWidth={10} strokeLinecap="round" />;
  if (expr === 'vilao' || expr === 'bravo')
    boca = (
      <g>
        <path d="M-56 52 Q0 116 56 52 Z" fill="#fff" stroke={k} strokeWidth={9} strokeLinejoin="round" />
        {[-28, 0, 28].map((xx) => (
          <line key={xx} x1={xx} y1={56} x2={xx} y2={84} stroke={k} strokeWidth={4} />
        ))}
        <line x1={-50} y1={66} x2={50} y2={66} stroke={k} strokeWidth={4} />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {(expr === 'vilao' || expr === 'bravo') && sob(-8, 14)}
      {(expr === 'triste' || expr === 'choro') && sob(12, -6)}
      {expr === 'susto' && sob(-18, -22)}
      <ellipse cx={-74} cy={44} rx={22} ry={13} fill={T.cor.bochecha} opacity={0.9} />
      <ellipse cx={74} cy={44} rx={22} ry={13} fill={T.cor.bochecha} opacity={0.9} />
      {olho(-46)}
      {olho(46)}
      {expr === 'choro' && (
        <g fill="#5BC0FF" stroke={k} strokeWidth={5}>
          <path d={`M-52 ${40 + ((f * 3) % 46)} q-14 24 0 30 q14 -6 0 -30z`} />
          <path d={`M52 ${40 + ((f * 3 + 23) % 46)} q-14 24 0 30 q14 -6 0 -30z`} />
        </g>
      )}
      {boca}
    </g>
  );
};

/** bracinhos de palito com mão de bolinha (pose: 'cima' | 'lado' | 'baixo') */
export const Bracos: React.FC<{x: number; y: number; abertura: number; s?: number; pose?: 'cima' | 'lado' | 'baixo'; cor?: string}> = ({x, y, abertura, s = 1, pose = 'cima', cor = T.cor.contorno}) => {
  const f = useCurrentFrame();
  const ang = pose === 'cima' ? -55 : pose === 'lado' ? -10 : 40;
  const balanco = respira(f, pose === 'cima' ? 14 : 6, 0.35);
  const braco = (lado: 1 | -1) => {
    const a = ((ang + balanco * lado) * Math.PI) / 180;
    const ox = lado * abertura;
    const L = 190;
    const ex = ox + lado * Math.cos(a) * L;
    const ey = Math.sin(a) * L;
    return (
      <g key={lado}>
        <path d={`M${ox} 0 Q${ox + lado * 60} ${ey * 0.2 - 20} ${ex} ${ey}`} stroke={cor} strokeWidth={16} fill="none" strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={26} fill="#fff" stroke={cor} strokeWidth={9} />
      </g>
    );
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{[braco(-1), braco(1)]}</g>;
};

// ───────────────────────── país ─────────────────────────
export type Estilo = {tipo: 'solido'; cor: string} | {tipo: 'bandeira'; id: string} | {tipo: 'misterio'} | {tipo: 'apagado'};
let uid = 0;
/**
 * modo 'mapa'  → estilo dos originais: cor fosca, borda fina clara, textura de linhas, brilho branco no foco
 * modo 'personagem' → país grande com contorno preto grosso, luz e sombra
 */
export const Pais: React.FC<{id: string; estilo: Estilo; brilho?: boolean; espessura?: number; modo?: 'mapa' | 'personagem'; escala?: number}> = ({
  id, estilo, brilho, espessura = 6, modo = 'personagem', escala = 1,
}) => {
  const p = M.paises[id];
  const [ref] = React.useState(() => `${id}-${uid++}`);
  const clip = `clip-${ref}`;
  const [[x0, y0], [x1, y1]] = p.bounds;
  const bw = x1 - x0, bh = y1 - y0;
  let fill: React.ReactNode = null;
  if (estilo.tipo === 'bandeira') {
    const b = T.bandeira[estilo.id];
    const n = b.cores.length;
    fill = b.cores.map((c, i) =>
      b.dir === 'h' ? (
        <rect key={i} x={x0 - 5} y={y0 + (bh * i) / n - 1} width={bw + 10} height={bh / n + 2} fill={c} />
      ) : (
        <rect key={i} x={x0 + (bw * i) / n - 1} y={y0 - 5} width={bw / n + 2} height={bh + 10} fill={c} />
      ),
    );
  }
  const mapa = modo === 'mapa';
  const cor =
    estilo.tipo === 'solido' ? estilo.cor : estilo.tipo === 'misterio' ? '#0E111C' : estilo.tipo === 'apagado' ? '#22366A' : 'none';
  const k = 1 / escala; // compensa o zoom para linhas manterem a espessura na tela
  const passo = 5 * k;
  const estados = id === 'brasil' && estilo.tipo !== 'apagado';
  const brasilEscuro = id === 'brasil' && estilo.tipo === 'misterio';
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={p.d} />
        </clipPath>
        <linearGradient id={`luz-${ref}`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={mapa ? 0.14 : 0.3} />
          <stop offset="50%" stopColor="#fff" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={mapa ? 0.18 : 0.3} />
        </linearGradient>
        <pattern id={`lin-${ref}`} width={passo * 4} height={passo} patternUnits="userSpaceOnUse">
          <rect width={passo * 4} height={passo * 0.45} fill="#000" opacity={0.1} />
        </pattern>
        <filter id={`glow-${ref}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={6 * k} />
        </filter>
      </defs>
      {!mapa && <path d={p.d} fill="rgba(0,0,0,0.45)" transform={`translate(${espessura * 1.2} ${espessura * 1.6})`} />}
      {brilho && <path d={p.d} fill="none" stroke="#fff" strokeWidth={14 * k} opacity={0.75} filter={`url(#glow-${ref})`} strokeLinejoin="round" />}
      {estilo.tipo === 'misterio' && <path d={p.d} fill="none" stroke={T.cor.ouro2} strokeWidth={16 * k} opacity={0.55} filter={`url(#glow-${ref})`} />}
      <path d={p.d} fill={cor} />
      <g clipPath={`url(#${clip})`}>
        {fill}
        {estilo.tipo !== 'apagado' && <rect x={x0 - 10} y={y0 - 10} width={bw + 20} height={bh + 20} fill={`url(#luz-${ref})`} />}
        {mapa && estilo.tipo !== 'apagado' && <rect x={x0 - 10} y={y0 - 10} width={bw + 20} height={bh + 20} fill={`url(#lin-${ref})`} />}
        {estados && (
          <g transform={ESTADOS.transform}>
            {ESTADOS.estados.map((e) => (
              <path key={e.id} d={e.d} fill="none" stroke={brasilEscuro ? '#C9A45A' : '#fff'} strokeOpacity={brasilEscuro ? 0.45 : 0.28}
                strokeWidth={(1.6 * k) / 0.826} strokeDasharray={brasilEscuro ? `${4 * k} ${4 * k}` : undefined} />
            ))}
          </g>
        )}
        {!mapa && <path d={p.d} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={espessura * 1.6} transform={`translate(${espessura * 0.6} ${espessura * 0.8})`} />}
      </g>
      {mapa ? (
        <path d={p.d} fill="none" stroke={brilho ? '#FFFFFF' : estilo.tipo === 'misterio' ? T.cor.ouro2 : estilo.tipo === 'apagado' ? '#33508C' : 'rgba(235,245,255,0.6)'}
          strokeWidth={(brilho ? 4 : estilo.tipo === 'misterio' ? 3.5 : 1.8) * k} strokeLinejoin="round"
          strokeDasharray={brasilEscuro ? `${7 * k} ${5 * k}` : undefined} />
      ) : (
        <path d={p.d} fill="none" stroke={estilo.tipo === 'misterio' ? T.cor.ouro2 : T.cor.contorno} strokeWidth={espessura} strokeLinejoin="round" />
      )}
    </g>
  );
};

export const TODOS = ['brasil', 'bolivia', 'argentina', 'colombia', 'peru', 'venezuela', 'chile', 'paraguai', 'uruguai', 'equador', 'guiana', 'suriname'];
export const COR_PADRAO: Record<string, string> = {
  bolivia: '#C98A2E', argentina: '#7FA8D8', colombia: '#C9A43A', peru: '#B5474B', venezuela: '#9C5B36', chile: '#B8566E',
  paraguai: '#8E6CC4', uruguai: '#5C82C9', equador: '#D4A23A', guiana: '#6E9E6A', suriname: '#4D8F86', brasil: '#3E9B57',
};

export const Mapa: React.FC<{
  estilos?: Record<string, Estilo>;
  brilho?: string[];
  zoom?: [number, number, number];
  children?: React.ReactNode;
  ocultar?: string[];
  soFilhos?: boolean;
}> = ({estilos = {}, brilho = [], zoom = [540, 960, 1], children, ocultar = [], soFilhos = false}) => {
  const [zx, zy, s] = zoom;
  const ordem = [...TODOS.filter((t) => !brilho.includes(t)), ...brilho];
  return (
    <svg width={T.w} height={T.h} viewBox={`0 0 ${T.w} ${T.h}`} style={{position: 'absolute'}}>
      <g transform={`translate(${T.w / 2} ${T.h / 2 + 40}) scale(${s}) translate(${-zx} ${-zy})`}>
        {!soFilhos && <g fill="#1F3366" stroke="#2F4A85" strokeWidth={1.4 / s}>
          {MUNDO.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>}
        {!soFilhos && ordem.filter((id) => !ocultar.includes(id)).map((id) => (
          <Pais key={id} id={id} modo="mapa" escala={s} estilo={estilos[id] ?? {tipo: 'solido', cor: COR_PADRAO[id]}} brilho={brilho.includes(id)} />
        ))}
        {children}
      </g>
    </svg>
  );
};

// ───────────────────────── textos ─────────────────────────
const grad = (c: string) =>
  c === 'ouro'
    ? `linear-gradient(180deg, ${T.cor.ouro1} 0%, ${T.cor.ouro2} 48%, ${T.cor.ouro3} 100%)`
    : c === 'prata'
      ? `linear-gradient(180deg, ${T.cor.prata1} 0%, ${T.cor.prata2} 55%, ${T.cor.prata3} 100%)`
      : 'linear-gradient(180deg, #FF7A7A 0%, #E8283C 55%, #9E1020 100%)';

export const Titulo: React.FC<{texto: string; cor?: 'ouro' | 'prata' | 'vermelho'; tam?: number; delay?: number; y?: number; linha2?: string; cor2?: 'ouro' | 'prata' | 'vermelho'}> = ({
  texto, cor = 'ouro', tam = 170, delay = 0, y = 190, linha2, cor2 = 'ouro',
}) => {
  const m = useMola(delay, T.mola.pop);
  const f = useCurrentFrame();
  const estilo = (c: string, t: number): React.CSSProperties => ({
    fontFamily: T.fonte.titulo, fontSize: t, lineHeight: 1.16, padding: '0 14px',
    backgroundImage: grad(c), WebkitBackgroundClip: 'text', color: 'transparent',
    filter: 'drop-shadow(0 3px 0 #000) drop-shadow(0 -3px 0 #000) drop-shadow(3px 0 0 #000) drop-shadow(-3px 0 0 #000) drop-shadow(0 10px 0 rgba(0,0,0,0.8))',
    textAlign: 'center', whiteSpace: 'nowrap',
  });
  if (f < delay) return null;
  return (
    <div
      style={{
        position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
        transform: `scale(${interpolate(m, [0, 1], [1.7, 1])}) translateY(${respira(f, 4, 0.1)}px) rotate(${interpolate(m, [0, 1], [-4, 0])}deg)`,
        opacity: interpolate(m, [0, 0.35], [0, 1], cl),
      }}
    >
      <div style={estilo(cor, tam)}>{texto}</div>
      {linha2 && <div style={{...estilo(cor2, tam), marginTop: -tam * 0.12}}>{linha2}</div>}
    </div>
  );
};

export const Etiqueta: React.FC<{texto: string; y?: number; delay?: number}> = ({texto, y = 92, delay = 0}) => {
  const m = useMola(delay, T.mola.seco);
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: `linear-gradient(180deg, #FF9A3C, ${T.cor.laranja})`, border: `5px solid ${T.cor.contorno}`, borderRadius: 14, padding: '4px 26px',
          fontFamily: T.fonte.legenda, fontWeight: 900, fontSize: 38, color: '#2A1200', letterSpacing: 3,
          transform: `rotate(-3deg) scale(${m}) translateY(${interpolate(m, [0, 1], [-30, 0])}px)`, boxShadow: '0 6px 0 rgba(0,0,0,0.6)',
        }}
      >
        {texto}
      </div>
    </div>
  );
};

export const LegendaChunk: React.FC<{texto: string}> = ({texto}) => {
  const f = useCurrentFrame();
  const esc = interpolate(f, [0, 3, 7], [0.45, 1.14, 1], {...cl, easing: T.ease.out});
  const partes = texto.split(/(\*[^*]+\*)/).filter(Boolean);
  const n = texto.replace(/\*/g, '').length;
  const tam = n > 14 ? 84 : n > 10 ? 96 : 112;
  return (
    <div
      style={{
        position: 'absolute', top: 1190, left: 30, right: 30, textAlign: 'center',
        fontFamily: T.fonte.legenda, fontWeight: 900, fontSize: tam, lineHeight: 1.05, letterSpacing: -1,
        transform: `scale(${esc})`,
        opacity: interpolate(f, [0, 2], [0, 1], cl),
      }}
    >
      {partes.map((p, i) => {
        const dest = p.startsWith('*');
        return (
          <span key={i} style={{color: dest ? T.cor.amarelo : '#fff', WebkitTextStroke: `11px ${T.cor.contorno}`, paintOrder: 'stroke fill', textShadow: '0 8px 0 #000, 0 0 18px rgba(0,0,0,0.45)'}}>
            {p.replace(/\*/g, '')}
          </span>
        );
      })}
    </div>
  );
};

// ───────────────────────── peças gráficas ─────────────────────────
export const Interrogacao: React.FC<{x: number; y: number; tam?: number; delay?: number; pulo?: boolean; badge?: boolean}> = ({x, y, tam = 160, delay = 0, pulo = true, badge = false}) => {
  const m = useMola(delay, T.mola.pop);
  const f = useCurrentFrame();
  const dy = pulo ? respira(f, tam * 0.06, 0.2, x * 0.1) : 0;
  return (
    <g transform={`translate(${x} ${y + dy}) scale(${m}) rotate(${respira(f, 6, 0.15, x)})`}>
      {badge && <circle r={tam * 0.55} fill="#1B1D26" stroke={T.cor.ouro2} strokeWidth={tam * 0.06} />}
      <text x={0} y={tam * 0.04} fontFamily={T.fonte.titulo} fontSize={tam} textAnchor="middle" dominantBaseline="central" fill={T.cor.amarelo} stroke={T.cor.contorno} strokeWidth={tam / 11} paintOrder="stroke">
        ?
      </text>
    </g>
  );
};

export const XVermelho: React.FC<{x: number; y: number; tam?: number; delay?: number}> = ({x, y, tam = 260, delay = 0}) => {
  const m = useMola(delay, T.mola.seco);
  const f = useCurrentFrame();
  if (f < delay) return null;
  const s = interpolate(m, [0, 1], [2.6, 1]);
  const h = tam / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${interpolate(m, [0, 1], [-20, 0])})`} opacity={interpolate(m, [0, 0.25], [0, 1], cl)}>
      {[[-h, -h, h, h], [h, -h, -h, h]].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a} y1={b + tam * 0.05} x2={c} y2={d + tam * 0.05} stroke="rgba(0,0,0,0.5)" strokeWidth={tam / 4} strokeLinecap="round" />
          <line x1={a} y1={b} x2={c} y2={d} stroke={T.cor.contorno} strokeWidth={tam / 4} strokeLinecap="round" />
          <line x1={a} y1={b} x2={c} y2={d} stroke={T.cor.vermelho} strokeWidth={tam / 6.2} strokeLinecap="round" />
          <line x1={a * 0.9} y1={b * 0.9 - tam * 0.02} x2={c * 0.3} y2={d * 0.3 - tam * 0.02} stroke="#FF8A96" strokeWidth={tam / 22} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
    </g>
  );
};

export const Balao: React.FC<{texto: string; y?: number; delay?: number}> = ({texto, y = 230, delay = 0}) => {
  const m = useMola(delay, T.mola.pop);
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m}) rotate(${respira(f, 1.5, 0.2)}deg)`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'relative', background: 'linear-gradient(180deg,#FFFFFF,#E4E6EE)', border: `9px solid ${T.cor.contorno}`, borderRadius: 44, padding: '14px 48px', boxShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>
        <div style={{fontFamily: T.fonte.titulo, fontSize: 108, color: '#14141A', whiteSpace: 'nowrap', lineHeight: 1.15}}>{texto}</div>
        <div style={{position: 'absolute', bottom: -56, left: '44%', width: 0, height: 0, borderLeft: '36px solid transparent', borderRight: '36px solid transparent', borderTop: `58px solid ${T.cor.contorno}`}} />
        <div style={{position: 'absolute', bottom: -38, left: 'calc(44% + 11px)', width: 0, height: 0, borderLeft: '25px solid transparent', borderRight: '25px solid transparent', borderTop: '42px solid #E4E6EE'}} />
      </div>
    </div>
  );
};

export const Contador: React.FC<{ate: number; sufixo?: string; dur?: number; delay?: number; y?: number; tam?: number}> = ({ate, sufixo = '', dur = 30, delay = 0, y = 170, tam = 190}) => {
  const f = useCurrentFrame();
  const v = interpolate(f - delay, [0, dur], [0, ate], {...cl, easing: T.ease.out});
  const fim = f - delay >= dur;
  const bump = interpolate(f - delay - dur, [0, 4, 10], [1, 1.12, 1], cl);
  return (
    <div style={{transform: `scale(${fim ? bump : 1})`, transformOrigin: `50% ${y + tam / 2}px`, position: 'absolute', inset: 0}}>
      <Titulo texto={Math.round(v).toLocaleString('pt-BR') + sufixo} tam={tam} y={y} delay={delay} />
    </div>
  );
};

export const Carimbo: React.FC<{texto: string; x?: number; y?: number; delay?: number; tam?: number}> = ({texto, x = 540, y = 330, delay = 0, tam = 130}) => {
  const m = useMola(delay, T.mola.seco);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${interpolate(m, [0, 1], [2.6, 1])})`,
        opacity: interpolate(m, [0, 0.25], [0, 1], cl), border: `14px solid ${T.cor.vermelho}`, borderRadius: 24, padding: '0 56px',
        background: 'rgba(250,240,232,0.96)', boxShadow: `0 0 0 8px rgba(250,240,232,0.96), 0 16px 0 rgba(0,0,0,0.5)`,
        fontFamily: T.fonte.titulo, fontSize: tam, lineHeight: 1.2, color: T.cor.vermelho, whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  );
};

export const BotaoInscrito: React.FC<{delay?: number; y?: number; clique?: number}> = ({delay = 0, y = 860, clique = 22}) => {
  const f = useCurrentFrame();
  const m = useMola(delay, T.mola.pop);
  const c = delay + clique;
  const ok = f >= c;
  const aperta = interpolate(f, [c - 3, c, c + 6], [1, 0.88, 1], cl);
  const cx = interpolate(f, [delay + 2, c], [960, 690], {...cl, easing: T.ease.out});
  const cy = interpolate(f, [delay + 2, c], [1180, y + 80], {...cl, easing: T.ease.out});
  const onda = interpolate(f, [c, c + 14], [0, 1], cl);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m * aperta})`}}>
        <div
          style={{
            background: ok ? 'linear-gradient(180deg,#3A3D4C,#23252F)' : 'linear-gradient(180deg,#FF4B5C,#D8192C)', color: '#fff', border: '9px solid #fff', borderRadius: 999, padding: '10px 74px',
            fontFamily: T.fonte.titulo, fontSize: 112, lineHeight: 1.2, boxShadow: `0 14px 0 rgba(0,0,0,0.6), 0 0 ${ok ? 50 : 0}px rgba(255,210,60,0.6)`, display: 'flex', alignItems: 'center', gap: 26,
          }}
        >
          {ok ? 'INSCRITO' : 'INSCREVER-SE'}
          {ok && <span style={{color: T.cor.amarelo}}>✓</span>}
        </div>
      </div>
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        {ok && <circle cx={cx} cy={cy} r={20 + onda * 120} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - onda} />}
        <path transform={`translate(${cx} ${cy}) scale(2.4)`} d="M0 0 L0 40 L11 30 L19 48 L26 45 L18 27 L33 27 Z" fill="#fff" stroke="#000" strokeWidth={3} />
      </svg>
    </AbsoluteFill>
  );
};

export const Confete: React.FC<{n?: number; delay?: number}> = ({n = 70, delay = 0}) => {
  const f = useCurrentFrame() - delay;
  if (f < 0) return null;
  const cores = ['#FFD12E', '#FF5D73', '#5BC0FF', '#7CE38B', '#C38BFF', '#FF9F43'];
  return (
    <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = random('cx' + i) * T.w + Math.sin(f * 0.08 + i) * 30;
        const y = -60 + ((random('cy' + i) * T.h * 1.2 + f * (9 + random('v' + i) * 8)) % (T.h + 120));
        const r = f * (4 + random('r' + i) * 6) + i * 30;
        return <rect key={i} x={x} y={y} width={24} height={14} rx={3} fill={cores[i % cores.length]} transform={`rotate(${r} ${x + 12} ${y + 7})`} />;
      })}
    </svg>
  );
};

/** explosão de brilhos (no momento de impacto) */
export const Estouro: React.FC<{x: number; y: number; delay?: number; cor?: string; raio?: number}> = ({x, y, delay = 0, cor = T.cor.amarelo, raio = 260}) => {
  const f = useCurrentFrame() - delay;
  if (f < 0 || f > 18) return null;
  const t = interpolate(f, [0, 18], [0, 1], {...cl, easing: T.ease.out});
  return (
    <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
      <circle cx={x} cy={y} r={raio * 0.3 + t * raio} fill="none" stroke="#fff" strokeWidth={14 * (1 - t)} opacity={1 - t} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = raio * (0.4 + t * 0.9), r2 = raio * (0.55 + t * 1.05);
        return <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} stroke={cor} strokeWidth={12 * (1 - t)} strokeLinecap="round" />;
      })}
    </svg>
  );
};

export const Silhueta: React.FC<{x?: number; y?: number; s?: number; quepe?: number}> = ({x = 540, y = 1000, s = 1, quepe = 0}) => {
  const f = useCurrentFrame();
  const k = T.cor.contorno;
  const corpo = '#15161D';
  const qy = interpolate(quepe, [0, 1], [-900, 0]);
  return (
    <g transform={`translate(${x} ${y + respira(f, 4, 0.1)}) scale(${s})`}>
      <ellipse cx={0} cy={335} rx={150} ry={26} fill="rgba(0,0,0,0.35)" />
      <rect x={-62} y={150} width={50} height={185} rx={18} fill={corpo} stroke={k} strokeWidth={7} />
      <rect x={12} y={150} width={50} height={185} rx={18} fill={corpo} stroke={k} strokeWidth={7} />
      <rect x={-104} y={-24} width={208} height={204} rx={64} fill={corpo} stroke={k} strokeWidth={7} />
      <rect x={-146} y={0} width={46} height={150} rx={22} fill={corpo} stroke={k} strokeWidth={7} />
      <rect x={100} y={0} width={46} height={150} rx={22} fill={corpo} stroke={k} strokeWidth={7} />
      <circle cx={0} cy={-122} r={122} fill={corpo} stroke={k} strokeWidth={7} />
      <circle cx={-122} cy={-114} r={24} fill={corpo} stroke={k} strokeWidth={7} />
      <circle cx={122} cy={-114} r={24} fill={corpo} stroke={k} strokeWidth={7} />
      <path d="M-70 -200 Q-20 -232 40 -214" stroke="#fff" strokeOpacity={0.12} strokeWidth={14} fill="none" strokeLinecap="round" />
      <text x={0} y={-112} fontFamily={T.fonte.titulo} fontSize={190} textAnchor="middle" dominantBaseline="central" fill={T.cor.amarelo}>
        ?
      </text>
      {quepe > 0 && (
        <g transform={`translate(0 ${qy}) rotate(${interpolate(quepe, [0, 1], [-25, -4])})`}>
          <Quepe y={-214} />
        </g>
      )}
    </g>
  );
};

export const Quepe: React.FC<{x?: number; y?: number; s?: number}> = ({x = 0, y = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-124 40 Q0 72 124 40 L112 74 Q0 100 -112 74Z" fill="#16181F" stroke={T.cor.contorno} strokeWidth={8} />
    <path d="M-134 30 Q-124 -74 0 -74 Q124 -74 134 30 Q0 62 -134 30Z" fill="#fff" stroke={T.cor.contorno} strokeWidth={8} />
    <path d="M-100 -20 Q-60 -60 0 -60" stroke="#D6DCE6" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M0 -30 l11 23 l25 2 l-19 16 l6 25 l-23 -14 l-23 14 l6 -25 l-19 -16 l25 -2z" fill={T.cor.ouro2} stroke={T.cor.contorno} strokeWidth={4} />
  </g>
);
