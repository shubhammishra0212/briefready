/*
 * Painted hill country, as SVG layers (design.md §3–4). One generator
 * (landscape.ts), three times of day. Every layer is decorative and hidden
 * from assistive tech; nothing here carries meaning.
 *
 * The art is rasterised once and only moved (transform, opacity), so scrolling
 * never repaints it.
 */
import { H, W, area, curve, meadow, ridge, teaRows, tornEdge, yAt, type Pt } from "./landscape";

type Grad = [top: string, bottom: string];

const svgProps = {
  viewBox: `0 0 ${W} ${H}`,
  preserveAspectRatio: "xMidYMax slice",
  overflow: "visible",
  "aria-hidden": true,
  focusable: false,
} as const;

function LinGrad({ id, c }: { id: string; c: Grad }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={c[0]} />
      <stop offset="0.55" stopColor={c[1]} />
    </linearGradient>
  );
}

/** Soft, slightly ragged edges, like a brush, not a vector. */
function PaintFilter({ id, scale = 7 }: { id: string; scale?: number }) {
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.06" numOctaves="3" seed="7" />
      <feDisplacementMap in="SourceGraphic" scale={scale} />
    </filter>
  );
}

function Hut({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30 0V-26H22V0Z" fill="#efe9de" />
      <path d="M22 0V-26H34V0Z" fill="#cfc6b8" />
      <path d="M-36 -24L-4 -46L28 -24Z" fill="#b4593a" />
      <path d="M28 -24L-4 -46L8 -46L40 -24Z" fill="#8f432b" />
      <path d="M-8 0V-15H2V0Z" fill="#6b4a3a" />
      <path d="M8 -18H17V-11H8Z" fill="#7f8f95" />
    </g>
  );
}

function SilverOak({
  x,
  y,
  s = 1,
  c = "#5f705c",
}: {
  x: number;
  y: number;
  s?: number;
  c?: string;
}) {
  const clumps: [number, number, number, number][] = [
    [6, -168, 22, 14],
    [-14, -148, 20, 12],
    [16, -136, 18, 11],
    [-8, -118, 22, 12],
    [12, -96, 16, 10],
    [-12, -84, 14, 9],
    [2, -186, 12, 9],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2 0C-1 -60 1 -120 1 -190L4 -190C4 -120 4 -60 4 0Z" fill="#5b5249" />
      {clumps.map(([cx, cy, rx, ry], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={c} opacity={0.92} />
      ))}
    </g>
  );
}

/* ---------- The hero, at dawn ---------- */

const DAWN = {
  far1: ["#cdd8dc", "#dfe3e0"] as Grad,
  far2: ["#b3c4c3", "#c8d1cc"] as Grad,
  mid: ["#93a993", "#7a947c"] as Grad,
  mid2: ["#7f987f", "#68846a"] as Grad,
  tea: "#55705a",
};

export function DawnFar({ className, id = "df" }: { className?: string; id?: string }) {
  const a = ridge({ seed: 11, y: 520, amp: 70, hills: 2.2, tilt: -40 });
  const b = ridge({ seed: 23, y: 585, amp: 55, hills: 3.1, tilt: 30 });
  return (
    <svg {...svgProps} className={className} data-art="far">
      <defs>
        <LinGrad id={`${id}a`} c={DAWN.far1} />
        <LinGrad id={`${id}b`} c={DAWN.far2} />
        <PaintFilter id={`${id}p`} scale={5} />
      </defs>
      <g filter={`url(#${id}p)`}>
        <path d={area(a)} fill={`url(#${id}a)`} />
        <path d={area(b)} fill={`url(#${id}b)`} />
      </g>
    </svg>
  );
}

export function DawnMid({ className, id = "dm" }: { className?: string; id?: string }) {
  const m = ridge({ seed: 41, y: 680, amp: 60, hills: 1.7, tilt: 90 });
  const n = ridge({ seed: 57, y: 760, amp: 46, hills: 2.4, tilt: -70 });
  const rowsM = teaRows(m, 5, 9, 15);
  const rowsN = teaRows(n, 9, 9, 17);
  const hutX = 330;
  const oakX = 250;
  return (
    <svg {...svgProps} className={className} data-art="mid">
      <defs>
        <LinGrad id={`${id}a`} c={DAWN.mid} />
        <LinGrad id={`${id}b`} c={DAWN.mid2} />
        <clipPath id={`${id}ca`}>
          <path d={area(m)} />
        </clipPath>
        <clipPath id={`${id}cb`}>
          <path d={area(n)} />
        </clipPath>
        <PaintFilter id={`${id}p`} scale={6} />
      </defs>
      <g filter={`url(#${id}p)`}>
        <path d={area(m)} fill={`url(#${id}a)`} />
        <g clipPath={`url(#${id}ca)`} fill="none" stroke={DAWN.tea} strokeLinecap="round">
          {rowsM.map((d, i) => (
            <path
              key={i}
              d={d}
              strokeWidth={4 + i * 0.6}
              strokeDasharray="10 4"
              opacity={0.28 + i * 0.03}
            />
          ))}
        </g>
        <SilverOak x={oakX} y={yAt(m, oakX) + 6} s={0.9} />
        <Hut x={hutX} y={yAt(m, hutX) + 8} s={0.8} />
        <path d={area(n)} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}cb)`} fill="none" stroke="#4b6650" strokeLinecap="round">
          {rowsN.map((d, i) => (
            <path
              key={i}
              d={d}
              strokeWidth={6 + i * 0.9}
              strokeDasharray="13 5"
              opacity={0.3 + i * 0.03}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function Meadow({
  className,
  id = "mw",
  seed = 3,
  ground = "#4f6a4f",
  blades = ["#4a6449", "#3c5640", "#6b875f"],
}: {
  className?: string;
  id?: string;
  seed?: number;
  ground?: string;
  blades?: string[];
}) {
  const { blades: bl, flowers } = meadow(seed, 260, H - 6, 120);
  const flower = ["#e39456", "#f4efe6", "#9c8bc4"];
  return (
    <svg {...svgProps} className={className} data-art="foreground">
      <defs>
        <filter id={`${id}b`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ground} />
          <stop offset="1" stopColor="#2f4737" />
        </linearGradient>
        <path
          d={`M-320 ${H + 10}Q${W / 2} ${H - 30} ${W + 320} ${H + 10}V${H * 1.7}H-320Z`}
          fill={`url(#${id}g)`}
        />
        {bl.map((d, i) => (
          <path key={i} d={d} fill={blades[i % blades.length]} />
        ))}
        {flowers.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={flower[f.c]} />
        ))}
      </g>
    </svg>
  );
}

/* ---------- Behind the "how it works" window, at sunrise ---------- */

export function SunriseHills({ className, id = "sh" }: { className?: string; id?: string }) {
  const a = ridge({ seed: 71, y: 600, amp: 60, hills: 2.6, tilt: -30 });
  const b = ridge({ seed: 83, y: 700, amp: 60, hills: 1.9, tilt: 60 });
  const c = ridge({ seed: 97, y: 800, amp: 40, hills: 2.2, tilt: -40 });
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <LinGrad id={`${id}a`} c={["#c7d3cf", "#d9ddd6"]} />
        <LinGrad id={`${id}b`} c={["#9db39b", "#87a087"]} />
        <LinGrad id={`${id}c`} c={["#76927a", "#62806a"]} />
        <clipPath id={`${id}cc`}>
          <path d={area(c)} />
        </clipPath>
        <PaintFilter id={`${id}p`} />
      </defs>
      <g filter={`url(#${id}p)`}>
        <path d={area(a)} fill={`url(#${id}a)`} />
        <path d={area(b)} fill={`url(#${id}b)`} />
        <path d={area(c)} fill={`url(#${id}c)`} />
        <g clipPath={`url(#${id}cc)`} fill="none" stroke="#4e6b55" strokeLinecap="round">
          {teaRows(c, 13, 7, 16).map((d, i) => (
            <path key={i} d={d} strokeWidth={5 + i} strokeDasharray="12 5" opacity={0.3} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/* ---------- Clear midday, cropped low ---------- */

export function MiddayHills({ className, id = "md" }: { className?: string; id?: string }) {
  const a = ridge({ seed: 131, y: 650, amp: 70, hills: 2.4, tilt: 40 });
  const b = ridge({ seed: 149, y: 740, amp: 50, hills: 1.6, tilt: -80 });
  const c = ridge({ seed: 163, y: 830, amp: 34, hills: 2.8, tilt: 50 });
  const oak = 1260;
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <LinGrad id={`${id}a`} c={["#9fb7b0", "#b6c6bd"]} />
        <LinGrad id={`${id}b`} c={["#6f9673", "#5f8664"]} />
        <LinGrad id={`${id}c`} c={["#4f7a55", "#456d4b"]} />
        <clipPath id={`${id}cb`}>
          <path d={area(b)} />
        </clipPath>
        <clipPath id={`${id}cc`}>
          <path d={area(c)} />
        </clipPath>
        <PaintFilter id={`${id}p`} />
      </defs>
      <g filter={`url(#${id}p)`}>
        <path d={area(a)} fill={`url(#${id}a)`} />
        <path d={area(b)} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}cb)`} fill="none" stroke="#3e6345" strokeLinecap="round">
          {teaRows(b, 17, 8, 14).map((d, i) => (
            <path key={i} d={d} strokeWidth={4 + i * 0.7} strokeDasharray="10 4" opacity={0.32} />
          ))}
        </g>
        <SilverOak x={oak} y={yAt(b, oak) + 6} s={1} c="#4f6a4f" />
        <path d={area(c)} fill={`url(#${id}c)`} />
        <g clipPath={`url(#${id}cc)`} fill="none" stroke="#365a3d" strokeLinecap="round">
          {teaRows(c, 19, 6, 18).map((d, i) => (
            <path key={i} d={d} strokeWidth={6 + i} strokeDasharray="14 5" opacity={0.34} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** A soft cumulus cloud. */
export function Cloud({ className, seed = 1 }: { className?: string; seed?: number }) {
  const puffs: [number, number, number][] = [
    [60, 62, 34],
    [100, 44, 42],
    [148, 52, 36],
    [182, 66, 26],
    [30, 72, 22],
    [120, 74, 40],
  ].map(([x, y, r], i) => [x + ((seed * 13 + i * 7) % 11) - 5, y, r]) as [number, number, number][];
  return (
    <svg viewBox="0 0 220 110" className={className} aria-hidden="true" focusable="false">
      <g fill="#fff">
        {puffs.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path d="M8 96H212" stroke="#e7ecee" strokeWidth="18" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

/* ---------- The trail, with its cairns ---------- */

export function TrailHill({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 1600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="trg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9eee6" />
          <stop offset="0.12" stopColor="#cfdcc8" />
          <stop offset="1" stopColor="#b9cbb0" />
        </linearGradient>
        <PaintFilter id="trp" scale={10} />
      </defs>
      <path d="M0 120C400 40 900 160 1600 60V1600H0Z" fill="url(#trg)" filter="url(#trp)" />
      <path
        d="M1180 40C1060 260 420 300 360 560S1240 820 1200 1080 380 1340 520 1620"
        fill="none"
        stroke="#e2d5bf"
        strokeWidth="64"
        strokeLinecap="round"
        filter="url(#trp)"
      />
      <path
        d="M1180 40C1060 260 420 300 360 560S1240 820 1200 1080 380 1340 520 1620"
        fill="none"
        stroke="#d2c1a4"
        strokeWidth="26"
        strokeLinecap="round"
        strokeDasharray="2 30"
        opacity="0.6"
      />
    </svg>
  );
}

/** Three, four or five river stones, stacked. */
export function Cairn({ className, stones = 4 }: { className?: string; stones?: number }) {
  const all: [number, number, number, string][] = [
    [60, 138, 48, "#8d918a"],
    [62, 104, 38, "#a3a69d"],
    [58, 76, 30, "#7f847d"],
    [61, 54, 22, "#b1b3aa"],
    [60, 37, 14, "#94988f"],
  ];
  const set = all.slice(0, stones);
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="62" cy="160" rx="58" ry="9" fill="#5d6b55" opacity="0.25" />
      {set.map(([x, y, r, c], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill={c} />
          <ellipse
            cx={x + r * 0.25}
            cy={y - r * 0.16}
            rx={r * 0.55}
            ry={r * 0.14}
            fill="#fff"
            opacity="0.22"
          />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Golden hour, with the freelancer ---------- */

export function GoldenField({ className, id = "gf" }: { className?: string; id?: string }) {
  const a = ridge({ seed: 211, y: 420, amp: 60, hills: 2.2, tilt: -30 });
  const b = ridge({ seed: 223, y: 510, amp: 46, hills: 1.8, tilt: 50 });
  const f: Pt[] = ridge({ seed: 239, y: 600, amp: 24, hills: 1.4, tilt: -20 });
  const rows = teaRows(f, 29, 12, 22);
  const deskX = 980;
  const deskY = yAt(f, deskX) + 170;
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <LinGrad id={`${id}a`} c={["#e8c39a", "#efd3b3"]} />
        <LinGrad id={`${id}b`} c={["#b6a37c", "#a39468"]} />
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f8a4e" />
          <stop offset="0.45" stopColor="#5f6b3c" />
          <stop offset="1" stopColor="#2f4737" />
        </linearGradient>
        <clipPath id={`${id}cf`}>
          <path d={area(f)} />
        </clipPath>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#fff4d8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff4d8" stopOpacity="0" />
        </radialGradient>
        <PaintFilter id={`${id}p`} />
      </defs>
      <g filter={`url(#${id}p)`}>
        <path d={area(a)} fill={`url(#${id}a)`} />
        <path d={area(b)} fill={`url(#${id}b)`} />
        <path d={area(f)} fill={`url(#${id}f)`} />
        <g clipPath={`url(#${id}cf)`} fill="none" stroke="#2c3f27" strokeLinecap="round">
          {rows.map((d, i) => (
            <path
              key={i}
              d={d}
              strokeWidth={6 + i * 1.6}
              strokeDasharray={`${12 + i} 5`}
              opacity={0.22 + i * 0.025}
            />
          ))}
        </g>
      </g>
      {/* The desk, the chair and the freelancer, from behind, sun low on the right. */}
      <g transform={`translate(${deskX} ${deskY})`}>
        <ellipse cx="-150" cy="4" rx="190" ry="10" fill="#1f2c1f" opacity="0.35" />
        <circle cx="30" cy="-118" r="70" fill={`url(#${id}glow)`} />
        <path d="M-70 -64H70V-56H-70Z" fill="#6d4b31" />
        <path d="M-62 -56V0H-55V-56ZM55 -56V0H62V-56Z" fill="#5a3d27" />
        <path d="M-6 -64L6 -98H58L50 -64Z" fill="#c9ccc6" />
        <path d="M2 -95L48 -95L42 -68L-2 -68Z" fill="#fdf3dc" opacity="0.85" />
        <path d="M-58 -36H-14V-30H-58ZM-52 -30V0H-47V-30ZM-24 -30V0H-19V-30Z" fill="#4b3322" />
        <path d="M-56 -36C-60 -70 -52 -98 -36 -104C-20 -98 -12 -70 -16 -36Z" fill="#2f3a46" />
        <circle cx="-36" cy="-116" r="13" fill="#2a2420" />
        <path
          d="M-20 -86C-8 -82 2 -76 10 -70"
          stroke="#2f3a46"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** A torn paper edge, as its own little SVG (top edge of a paper surface). */
export function TornEdge({
  className,
  seed = 1,
  flip = false,
}: {
  className?: string;
  seed?: number;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 14"
      preserveAspectRatio="none"
      className={className}
      style={flip ? { transform: "scaleY(-1)" } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <path d={tornEdge(seed)} fill="currentColor" />
    </svg>
  );
}

/** Film grain over the painting, so the flat fills read as paint. */
export function Grain({ className, id = "gr" }: { className?: string; id?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="2"
          stitchTiles="stitch"
        />
        <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0.55 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

export { curve };
