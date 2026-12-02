import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {T} from './theme';
import mapa from './mapa.json';

type Mapa = {
  paises: Record<string, {d: string; cx: number; cy: number; bounds: number[][]}>;
  fronteiraBolivia: string;
  fronteiraPeru: string;
  fronteiraArgentina: string;
  acre: {x: number; y: number};
};
export const M = mapa as unknown as Mapa;

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- helpers de animação ----------
export const useMola = (delay = 0, cfg = T.mola.pop) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: cfg});
};
export const sec = (s: number) => Math.round(s * T.fps);
/** valor que "respira" (micro-movimento contínuo) */
export const respira = (f: number, amp = 1, vel = 0.12, fase = 0) => Math.sin(f * vel + fase) * amp;

// ---------- fundos ----------
export const Raios: React.FC<{cor1: string; cor2: string; centroY?: number}> = ({cor1, cor2, centroY = 900}) => {
  const f = useCurrentFrame();
  const n = 18;
  const rot = f * 0.25;
  return (
    <AbsoluteFill>
      <svg width={T.w} height={T.h} viewBox={`0 0 ${T.w} ${T.h}`}>
        <defs>
          <radialGradient id="rg" cx="50%" cy={`${(centroY / T.h) * 100}%`} r="70%">
            <stop offset="0%" stopColor={cor1} />
            <stop offset="100%" stopColor={cor2} />
          </radialGradient>
        </defs>
        <rect width={T.w} height={T.h} fill="url(#rg)" />
        <g transform={`translate(${T.w / 2} ${centroY}) rotate(${rot})`} opacity={0.16}>
          {Array.from({length: n}).map((_, i) => {
            const a = (i / n) * Math.PI * 2;
            const b = a + Math.PI / n;
            const R = 2400;
            return <path key={i} d={`M0 0 L${Math.cos(a) * R} ${Math.sin(a) * R} L${Math.cos(b) * R} ${Math.sin(b) * R} Z`} fill="#fff" />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const FundoMar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% ${45 + respira(f, 2, 0.03)}%, ${T.cor.fundo2} 0%, ${T.cor.fundo} 70%)`}}>
      <svg width={T.w} height={T.h}>
        {Array.from({length: 14}).map((_, i) => (
          <line key={'v' + i} x1={i * 90 - 40} y1={0} x2={i * 90 - 40} y2={T.h} stroke={T.cor.grade} strokeWidth={2} />
        ))}
        {Array.from({length: 24}).map((_, i) => (
          <line key={'h' + i} x1={0} y1={i * 90 - 30} x2={T.w} y2={i * 90 - 30} stroke={T.cor.grade} strokeWidth={2} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const FundoPreto: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #2A2D3A 0%, #08090D 60%)'}} />
);

export const Deserto: React.FC<{praia?: number}> = ({praia = 0}) => {
  // praia: 0 = sem praia, 1 = praia visível do lado direito
  return (
    <AbsoluteFill>
      <svg width={T.w} height={T.h}>
        <defs>
          <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3F7A" />
            <stop offset="100%" stopColor="#F2A66B" />
          </linearGradient>
        </defs>
        <rect width={T.w} height={T.h} fill="url(#ceu)" />
        <circle cx={820} cy={430} r={90} fill="#FFD54A" />
        <path d="M-50 1000 L220 640 L430 920 L640 600 L900 950 L1130 700 L1130 1100 L-50 1100Z" fill="#6E5B8E" stroke={T.cor.contorno} strokeWidth={8} />
        <rect y={1040} width={T.w} height={900} fill="#C9935A" />
        <line x1={0} y1={1040} x2={T.w} y2={1040} stroke={T.cor.contorno} strokeWidth={8} />
        {[[180, 1250], [760, 1380], [420, 1600], [900, 1700], [120, 1750]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l40 -20 l30 25 m-30 -25 l10 -40`} stroke="#8A5F33" strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
        <g opacity={praia} transform={`translate(${(1 - praia) * 400} 0)`}>
          <path d={`M720 1040 Q800 1300 760 1920 L1080 1920 L1080 1040Z`} fill="#3FA4E0" stroke={T.cor.contorno} strokeWidth={8} />
          <path d={`M700 1040 Q770 1300 730 1920 L770 1920 Q810 1300 740 1040Z`} fill="#F3E2B0" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- acabamento (vinheta + grão) ----------
export const Acabamento: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={T.w} height={T.h} style={{position: 'absolute', opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 30} />
        </filter>
        <rect width={T.w} height={T.h} filter="url(#grao)" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- rosto ----------
export type Expr = 'feliz' | 'riso' | 'susto' | 'triste' | 'serio' | 'vilao' | 'choro';
export const Rosto: React.FC<{x: number; y: number; s?: number; expr: Expr; olhar?: number}> = ({x, y, s = 1, expr, olhar = 0}) => {
  const f = useCurrentFrame();
  const pisca = (f + Math.round(x)) % 95 < 4 && expr !== 'riso';
  const k = T.cor.contorno;
  const olho = (dx: number) =>
    expr === 'riso' ? (
      <path d={`M${dx - 22} 6 Q${dx} -22 ${dx + 22} 6`} stroke={k} strokeWidth={9} fill="none" strokeLinecap="round" />
    ) : pisca ? (
      <line x1={dx - 22} y1={0} x2={dx + 22} y2={0} stroke={k} strokeWidth={9} strokeLinecap="round" />
    ) : (
      <g>
        <circle cx={dx} cy={0} r={30} fill="#fff" stroke={k} strokeWidth={7} />
        <circle cx={dx + 6 + olhar * 8} cy={expr === 'triste' || expr === 'choro' ? 8 : 2} r={13} fill={k} />
        <circle cx={dx + 11 + olhar * 8} cy={-4} r={4} fill="#fff" />
      </g>
    );
  let boca: React.ReactNode = null;
  if (expr === 'feliz' || expr === 'riso')
    boca = (
      <g>
        <path d="M-40 52 Q0 118 40 52 Z" fill={T.cor.boca} stroke={k} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-20 88 Q0 104 20 88 Q0 80 -20 88Z" fill={T.cor.lingua} />
      </g>
    );
  if (expr === 'susto') boca = <ellipse cx={0} cy={72} rx={18} ry={26} fill={T.cor.boca} stroke={k} strokeWidth={8} />;
  if (expr === 'triste' || expr === 'choro') boca = <path d="M-30 86 Q0 56 30 86" stroke={k} strokeWidth={9} fill="none" strokeLinecap="round" />;
  if (expr === 'serio') boca = <line x1={-24} y1={74} x2={24} y2={74} stroke={k} strokeWidth={9} strokeLinecap="round" />;
  if (expr === 'vilao')
    boca = (
      <g>
        <path d="M-52 52 Q0 110 52 52 Z" fill="#fff" stroke={k} strokeWidth={8} strokeLinejoin="round" />
        {[-26, 0, 26].map((xx) => (
          <line key={xx} x1={xx} y1={56} x2={xx} y2={82} stroke={k} strokeWidth={4} />
        ))}
        <line x1={-46} y1={64} x2={46} y2={64} stroke={k} strokeWidth={4} />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {expr === 'vilao' && (
        <g stroke={k} strokeWidth={10} strokeLinecap="round">
          <line x1={-80} y1={-48} x2={-28} y2={-30} />
          <line x1={80} y1={-48} x2={28} y2={-30} />
        </g>
      )}
      <ellipse cx={-70} cy={42} rx={20} ry={12} fill={T.cor.bochecha} opacity={0.85} />
      <ellipse cx={70} cy={42} rx={20} ry={12} fill={T.cor.bochecha} opacity={0.85} />
      {olho(-44)}
      {olho(44)}
      {expr === 'choro' && (
        <g fill="#5BC0FF" stroke={k} strokeWidth={4}>
          <path d={`M-48 ${36 + ((f * 3) % 40)} q-12 22 0 26 q12 -4 0 -26z`} />
          <path d={`M48 ${36 + ((f * 3 + 20) % 40)} q-12 22 0 26 q12 -4 0 -26z`} />
        </g>
      )}
      {boca}
    </g>
  );
};

// ---------- país ----------
export type Estilo = {tipo: 'solido'; cor: string} | {tipo: 'bandeira'; id: string} | {tipo: 'misterio'} | {tipo: 'apagado'};
export const Pais: React.FC<{id: string; estilo: Estilo; brilho?: boolean; espessura?: number}> = ({id, estilo, brilho, espessura = 6}) => {
  const p = M.paises[id];
  const clip = `clip-${id}`;
  const [[x0, y0], [x1, y1]] = p.bounds;
  let fill: React.ReactNode;
  if (estilo.tipo === 'bandeira') {
    const b = T.bandeira[estilo.id];
    const n = b.cores.length;
    fill = (
      <g clipPath={`url(#${clip})`}>
        {b.cores.map((c, i) =>
          b.dir === 'h' ? (
            <rect key={i} x={x0 - 5} y={y0 + ((y1 - y0) * i) / n - 1} width={x1 - x0 + 10} height={(y1 - y0) / n + 2} fill={c} />
          ) : (
            <rect key={i} x={x0 + ((x1 - x0) * i) / n - 1} y={y0 - 5} width={(x1 - x0) / n + 2} height={y1 - y0 + 10} fill={c} />
          ),
        )}
      </g>
    );
  }
  const cor = estilo.tipo === 'solido' ? estilo.cor : estilo.tipo === 'misterio' ? T.cor.misterio : estilo.tipo === 'apagado' ? '#2A3350' : 'none';
  const traco = estilo.tipo === 'misterio' ? T.cor.ouro2 : brilho ? '#E8F7FF' : estilo.tipo === 'apagado' ? '#3C4770' : T.cor.contorno;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={p.d} />
        </clipPath>
      </defs>
      {brilho && <path d={p.d} fill="none" stroke="#9FE3FF" strokeWidth={22} opacity={0.35} strokeLinejoin="round" />}
      <path d={p.d} fill={cor} />
      {fill}
      <path d={p.d} fill="none" stroke={traco} strokeWidth={espessura} strokeLinejoin="round" />
    </g>
  );
};

export const TODOS = ['brasil', 'bolivia', 'argentina', 'colombia', 'peru', 'venezuela', 'chile', 'paraguai', 'uruguai', 'equador', 'guiana', 'suriname'];

/** Mapa da América do Sul com zoom. `zoom` = [x, y, escala] no espaço do mapa */
export const Mapa: React.FC<{
  estilos?: Record<string, Estilo>;
  brilho?: string[];
  zoom?: [number, number, number];
  children?: React.ReactNode;
  ocultar?: string[];
}> = ({estilos = {}, brilho = [], zoom = [540, 960, 1], children, ocultar = []}) => {
  const [zx, zy, s] = zoom;
  return (
    <svg width={T.w} height={T.h} viewBox={`0 0 ${T.w} ${T.h}`} style={{position: 'absolute'}}>
      <g transform={`translate(${T.w / 2} ${T.h / 2 + 40}) scale(${s}) translate(${-zx} ${-zy})`}>
        {TODOS.filter((id) => !ocultar.includes(id)).map((id, i) => (
          <Pais key={id} id={id} estilo={estilos[id] ?? {tipo: 'solido', cor: id === 'brasil' ? T.cor.brasil : T.cor.vizinhos[i % 8]}} brilho={brilho.includes(id)} espessura={6 / Math.sqrt(s)} />
        ))}
        {children}
      </g>
    </svg>
  );
};

// ---------- textos ----------
export const Titulo: React.FC<{texto: string; cor?: 'ouro' | 'prata' | 'vermelho'; tam?: number; delay?: number; y?: number; linha2?: string; cor2?: 'ouro' | 'prata' | 'vermelho'}> = ({
  texto, cor = 'ouro', tam = 170, delay = 0, y = 190, linha2, cor2 = 'ouro',
}) => {
  const m = useMola(delay, T.mola.pop);
  const f = useCurrentFrame();
  const grad = (c: string) =>
    c === 'ouro'
      ? `linear-gradient(180deg, ${T.cor.ouro1} 0%, ${T.cor.ouro2} 50%, ${T.cor.ouro3} 100%)`
      : c === 'prata'
        ? `linear-gradient(180deg, ${T.cor.prata1} 0%, ${T.cor.prata2} 55%, ${T.cor.prata3} 100%)`
        : 'linear-gradient(180deg, #FF6B6B 0%, #E8283C 55%, #9E1020 100%)';
  const estilo = (c: string, t: number): React.CSSProperties => ({
    fontFamily: T.fonte.titulo,
    fontSize: t,
    lineHeight: 1.18,
    padding: '0 12px',
    backgroundImage: grad(c),
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.85)) drop-shadow(0 0 18px rgba(0,0,0,0.5))',
    textAlign: 'center',
    whiteSpace: 'nowrap',
  });
  return (
    <div
      style={{
        position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
        transform: `scale(${interpolate(m, [0, 1], [1.6, 1])}) translateY(${respira(f, 4, 0.1)}px)`,
        opacity: interpolate(m, [0, 0.4], [0, 1], cl),
      }}
    >
      <div style={estilo(cor, tam)}>{texto}</div>
      {linha2 && <div style={estilo(cor2, tam)}>{linha2}</div>}
    </div>
  );
};

export const Etiqueta: React.FC<{texto: string; y?: number; delay?: number}> = ({texto, y = 110, delay = 0}) => {
  const m = useMola(delay, T.mola.seco);
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: T.cor.laranja, border: `5px solid ${T.cor.contorno}`, borderRadius: 14, padding: '6px 26px',
          fontFamily: T.fonte.legenda, fontWeight: 900, fontSize: 40, color: '#2A1200', letterSpacing: 3,
          transform: `rotate(-3deg) scale(${m}) translateY(${interpolate(m, [0, 1], [-30, 0])}px)`,
          boxShadow: '0 6px 0 rgba(0,0,0,0.6)',
        }}
      >
        {texto}
      </div>
    </div>
  );
};

/** Legenda principal: palavras entre *asteriscos* ficam amarelas */
export const LegendaChunk: React.FC<{texto: string; inicio: number}> = ({texto, inicio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = spring({frame: f - inicio, fps, config: {damping: 12, stiffness: 260, mass: 0.6}});
  const partes = texto.split(/(\*[^*]+\*)/).filter(Boolean);
  const tam = texto.replace(/\*/g, '').length > 13 ? 86 : 100;
  return (
    <div
      style={{
        position: 'absolute', top: 1180, left: 40, right: 40, textAlign: 'center',
        fontFamily: T.fonte.legenda, fontWeight: 900, fontSize: tam, lineHeight: 1.05,
        transform: `scale(${interpolate(m, [0, 1], [0.6, 1])}) translateY(${interpolate(m, [0, 1], [30, 0])}px)`,
        opacity: interpolate(m, [0, 0.3], [0, 1], cl),
      }}
    >
      {partes.map((p, i) => {
        const dest = p.startsWith('*');
        return (
          <span
            key={i}
            style={{
              color: dest ? T.cor.amarelo : '#fff',
              WebkitTextStroke: `16px ${T.cor.contorno}`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 0 rgba(0,0,0,0.9)',
            }}
          >
            {p.replace(/\*/g, '')}
          </span>
        );
      })}
    </div>
  );
};

// ---------- peças gráficas ----------
export const Interrogacao: React.FC<{x: number; y: number; tam?: number; delay?: number; pulo?: boolean}> = ({x, y, tam = 160, delay = 0, pulo = true}) => {
  const m = useMola(delay, T.mola.pop);
  const f = useCurrentFrame();
  const dy = pulo ? respira(f, 10, 0.18, x) : 0;
  return (
    <text
      x={x} y={y + dy} fontFamily={T.fonte.titulo} fontSize={tam} textAnchor="middle" dominantBaseline="central"
      fill={T.cor.amarelo} stroke={T.cor.contorno} strokeWidth={tam / 12} paintOrder="stroke"
      transform={`translate(${x} ${y}) scale(${m}) translate(${-x} ${-y})`}
    >
      ?
    </text>
  );
};

export const XVermelho: React.FC<{x: number; y: number; tam?: number; delay?: number}> = ({x, y, tam = 260, delay = 0}) => {
  const m = useMola(delay, T.mola.seco);
  const s = interpolate(m, [0, 1], [2.2, 1]);
  const h = tam / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={interpolate(m, [0, 0.3], [0, 1], cl)}>
      {[[-h, -h, h, h], [h, -h, -h, h]].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a} y1={b} x2={c} y2={d} stroke={T.cor.contorno} strokeWidth={tam / 4.2} strokeLinecap="round" />
          <line x1={a} y1={b} x2={c} y2={d} stroke={T.cor.vermelho} strokeWidth={tam / 6} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

export const Balao: React.FC<{texto: string; y?: number; delay?: number}> = ({texto, y = 230, delay = 0}) => {
  const m = useMola(delay, T.mola.pop);
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'relative', background: '#F4F4F0', border: `8px solid ${T.cor.contorno}`, borderRadius: 40, padding: '18px 44px', boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
        <div style={{fontFamily: T.fonte.titulo, fontSize: 104, color: '#14141A', whiteSpace: 'nowrap'}}>{texto}</div>
        <div style={{position: 'absolute', bottom: -52, left: '46%', width: 0, height: 0, borderLeft: '34px solid transparent', borderRight: '34px solid transparent', borderTop: `56px solid ${T.cor.contorno}`}} />
        <div style={{position: 'absolute', bottom: -36, left: 'calc(46% + 10px)', width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: '40px solid #F4F4F0'}} />
      </div>
    </div>
  );
};

export const Contador: React.FC<{ate: number; sufixo?: string; dur?: number; delay?: number; y?: number; tam?: number}> = ({ate, sufixo = '', dur = 30, delay = 0, y = 170, tam = 190}) => {
  const f = useCurrentFrame();
  const v = interpolate(f - delay, [0, dur], [0, ate], {...cl, easing: T.ease.out});
  const txt = Math.round(v).toLocaleString('pt-BR') + sufixo;
  return <Titulo texto={txt} tam={tam} y={y} delay={delay} />;
};

export const Carimbo: React.FC<{texto: string; x?: number; y?: number; delay?: number; tam?: number}> = ({texto, x = 540, y = 330, delay = 0, tam = 130}) => {
  const m = useMola(delay, T.mola.seco);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${interpolate(m, [0, 1], [2.4, 1])})`,
        opacity: interpolate(m, [0, 0.25], [0, 1], cl), border: `12px solid ${T.cor.vermelho}`, borderRadius: 22, padding: '6px 50px',
        background: 'rgba(250,240,235,0.95)', boxShadow: `0 0 0 6px rgba(250,240,235,0.95), 0 14px 0 rgba(0,0,0,0.5)`,
        fontFamily: T.fonte.titulo, fontSize: tam, color: T.cor.vermelho, whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  );
};

export const BotaoInscrito: React.FC<{delay?: number; y?: number}> = ({delay = 0, y = 860}) => {
  const f = useCurrentFrame();
  const m = useMola(delay, T.mola.pop);
  const clique = delay + 22;
  const ok = f >= clique;
  const aperta = interpolate(f, [clique - 3, clique, clique + 5], [1, 0.9, 1], cl);
  const cx = interpolate(f, [delay + 4, clique], [900, 700], {...cl, easing: T.ease.out});
  const cy = interpolate(f, [delay + 4, clique], [1150, y + 70], {...cl, easing: T.ease.out});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${m * aperta})`}}>
        <div
          style={{
            background: ok ? '#2B2D38' : T.cor.vermelho, color: '#fff', border: '8px solid #fff', borderRadius: 999, padding: '22px 70px',
            fontFamily: T.fonte.titulo, fontSize: 110, boxShadow: '0 12px 0 rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 26,
          }}
        >
          {ok ? 'INSCRITO' : 'INSCREVER-SE'}
          {ok && <span style={{color: T.cor.amarelo}}>✓</span>}
        </div>
      </div>
      <svg width={T.w} height={T.h} style={{position: 'absolute'}}>
        <path transform={`translate(${cx} ${cy}) scale(2.2)`} d="M0 0 L0 40 L11 30 L19 48 L26 45 L18 27 L33 27 Z" fill="#fff" stroke="#000" strokeWidth={3} />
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
        return <rect key={i} x={x} y={y} width={22} height={13} fill={cores[i % cores.length]} transform={`rotate(${r} ${x + 11} ${y + 6})`} />;
      })}
    </svg>
  );
};

/** Personagem-mistério humano: silhueta preta com "?" amarelo no rosto */
export const Silhueta: React.FC<{x?: number; y?: number; s?: number; quepe?: number}> = ({x = 540, y = 1000, s = 1, quepe = 0}) => {
  const f = useCurrentFrame();
  const k = T.cor.contorno;
  const corpo = '#121319';
  const qy = interpolate(quepe, [0, 1], [-900, 0]);
  return (
    <g transform={`translate(${x} ${y + respira(f, 4, 0.1)}) scale(${s})`}>
      <ellipse cx={0} cy={330} rx={130} ry={22} fill="rgba(0,0,0,0.35)" />
      <rect x={-60} y={150} width={46} height={180} rx={16} fill={corpo} stroke={k} strokeWidth={6} />
      <rect x={14} y={150} width={46} height={180} rx={16} fill={corpo} stroke={k} strokeWidth={6} />
      <rect x={-100} y={-20} width={200} height={200} rx={60} fill={corpo} stroke={k} strokeWidth={6} />
      <rect x={-140} y={0} width={44} height={150} rx={20} fill={corpo} stroke={k} strokeWidth={6} />
      <rect x={96} y={0} width={44} height={150} rx={20} fill={corpo} stroke={k} strokeWidth={6} />
      <circle cx={0} cy={-120} r={118} fill={corpo} stroke={k} strokeWidth={6} />
      <circle cx={-118} cy={-112} r={22} fill={corpo} stroke={k} strokeWidth={6} />
      <circle cx={118} cy={-112} r={22} fill={corpo} stroke={k} strokeWidth={6} />
      <text x={0} y={-112} fontFamily={T.fonte.titulo} fontSize={180} textAnchor="middle" dominantBaseline="central" fill={T.cor.amarelo}>
        ?
      </text>
      {quepe > 0 && (
        <g transform={`translate(0 ${qy}) rotate(${interpolate(quepe, [0, 1], [-25, -4])})`}>
          <Quepe y={-210} />
        </g>
      )}
    </g>
  );
};

export const Quepe: React.FC<{x?: number; y?: number; s?: number}> = ({x = 0, y = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 40 Q0 70 120 40 L110 70 Q0 95 -110 70Z" fill="#16181F" stroke={T.cor.contorno} strokeWidth={7} />
    <path d="M-130 30 Q-120 -70 0 -70 Q120 -70 130 30 Q0 60 -130 30Z" fill="#fff" stroke={T.cor.contorno} strokeWidth={7} />
    <path d="M0 -28 l10 22 l24 2 l-18 15 l6 24 l-22 -13 l-22 13 l6 -24 l-18 -15 l24 -2z" fill={T.cor.ouro2} stroke={T.cor.contorno} strokeWidth={4} />
  </g>
);
