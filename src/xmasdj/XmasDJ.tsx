// Royal Palace Akron — Christmas After Party animated flyer reel (24.3 s, 1080x1920).
// Styled after the user's reference: red festive backdrop, lit wreath badge, gold 3D stars,
// garland, details revealed line by line with light-burst transitions. DJ Kalyan studio cutout.
// Music: user's Tunetank track from 76.75 s so the song's own ending lands on the final poster.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "GreatVibes", url: staticFile("fonts/GreatVibes.woff2"), weight: "400" });
loadFont({ family: "CinzelX", url: staticFile("fonts/CinzelVar.woff2"), weight: "400 900" });

export const FPS = 30;
export const XMASDJ_TOTAL = 729;
const f = (t: number) => Math.round(t * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// scene boundaries (on the music's beats)
const S2 = 5.37;
const S3 = 8.99;
const S4 = 11.27;
const S5a = 14.91;
const S5b = 16.26;
const S5c = 17.63;
const S6 = 19.0;
const FLASHES = [S2, S3, S4, S5a, S5b, S5c, S6];

// ---------------- text styles ----------------
const goldGlow = "0 0 6px #FFE6A8, 0 0 18px #FFB347, 0 0 42px rgba(255,150,40,0.75), 0 4px 14px rgba(70,0,0,0.85)";
const cinzel = (size: number, weight = 700, spacing = 2): React.CSSProperties => ({
  fontFamily: "CinzelX",
  fontWeight: weight,
  fontSize: size,
  letterSpacing: spacing,
  color: "#FFF3D6",
  textShadow: goldGlow,
  lineHeight: 1,
  whiteSpace: "nowrap",
});
const scriptStyle = (size: number): React.CSSProperties => ({
  fontFamily: "GreatVibes",
  fontSize: size,
  color: "#FFF9EE",
  lineHeight: 1,
  whiteSpace: "nowrap",
  textShadow:
    "1px 1px 0 #F2C46A, 2px 2px 0 #D9A040, 3px 3px 0 #B27420, 4px 5px 0 #7A4A10, 0 0 14px #FFE2A0, 0 0 34px #FFAA3C, 0 0 70px rgba(255,140,30,0.7), 0 10px 26px rgba(60,0,0,0.9)",
});
const centred = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, textAlign: "center" });

// reveal helper: fade + rise + de-blur
const rise = (fr: number, at: number, dist = 40) => {
  const d = fr - f(at);
  return {
    opacity: interpolate(d, [0, 7], [0, 1], cl),
    transform: `translateY(${interpolate(d, [0, 9], [dist, 0], { ...cl, easing: ease })}px)`,
    filter: `blur(${interpolate(d, [0, 7], [10, 0], cl)}px)`,
  };
};
// left-to-right light wipe reveal
const wipe = (fr: number, at: number, len = 10): React.CSSProperties => {
  const p = interpolate(fr - f(at), [0, len], [0, 100], { ...cl, easing: ease });
  return { clipPath: `inset(-40% ${100 - p}% -40% 0)` };
};

// ---------------- background ----------------
const Snowflake: React.FC<{ s: number }> = ({ s }) => (
  <g stroke="#FF8A8A" strokeWidth={s * 0.06} strokeLinecap="round" fill="none">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={-s} y1={0} x2={s} y2={0} />
        <line x1={s * 0.55} y1={0} x2={s * 0.8} y2={-s * 0.22} />
        <line x1={s * 0.55} y1={0} x2={s * 0.8} y2={s * 0.22} />
        <line x1={-s * 0.55} y1={0} x2={-s * 0.8} y2={-s * 0.22} />
        <line x1={-s * 0.55} y1={0} x2={-s * 0.8} y2={s * 0.22} />
      </g>
    ))}
  </g>
);

const Background: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, #E0182E 0%, #B50E22 45%, #7A0614 85%, #4A030B 100%)" }} />
    <svg width="1080" height="1920" style={{ position: "absolute", opacity: 0.13 }}>
      {new Array(22).fill(0).map((_, i) => {
        const x = (i % 5) * 240 + (Math.floor(i / 5) % 2) * 120 + 60;
        const y = Math.floor(i / 5) * 420 + 160 + ((fr * 0.4 + i * 37) % 60);
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${fr * 0.3 + i * 20})`}>
            <Snowflake s={44 + (i % 3) * 18} />
          </g>
        );
      })}
    </svg>
    {/* drifting bokeh */}
    {new Array(16).fill(0).map((_, i) => {
      const x = random(`bx${i}`) * 1080;
      const y = ((random(`by${i}`) * 2200 - fr * (0.6 + random(`bs${i}`))) % 2200 + 2200) % 2200 - 140;
      const r = 30 + random(`br${i}`) * 70;
      const gold = random(`bc${i}`) > 0.5;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: gold ? "radial-gradient(circle, rgba(255,210,120,0.55), rgba(255,180,80,0) 70%)" : "radial-gradient(circle, rgba(255,120,120,0.45), rgba(255,80,80,0) 70%)",
            opacity: 0.35 + 0.35 * Math.sin(fr / 20 + i),
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const Sparkles: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(26).fill(0).map((_, i) => {
      const x = random(`sx${i}`) * 1080;
      const y = ((random(`sy${i}`) * 1920 - fr * (0.8 + random(`sv${i}`) * 1.5)) % 1920 + 1920) % 1920;
      const ph = Math.sin(fr / (4 + (i % 4)) + i * 2);
      const s = 10 + random(`ss${i}`) * 16;
      return (
        <svg key={i} width={s} height={s} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x, top: y, opacity: Math.max(0, ph) }}>
          <path d="M0,-10 L1.6,-1.6 L10,0 L1.6,1.6 L0,10 L-1.6,1.6 L-10,0 L-1.6,-1.6Z" fill="#FFF1C8" style={{ filter: "drop-shadow(0 0 3px #FFC45A)" }} />
        </svg>
      );
    })}
  </AbsoluteFill>
);

// ---------------- gold 3D star ----------------
const Star3D: React.FC<{ x: number; y: number; size: number; fr: number; spin?: number; tilt?: number }> = ({ x, y, size, fr, spin = 0.04, tilt = -15 }) => {
  const pts = new Array(10).fill(0).map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.44 : 1;
    return [Math.cos(a) * r * 50, Math.sin(a) * r * 50];
  });
  const flip = Math.cos(fr * spin);
  return (
    <svg
      width={size}
      height={size}
      viewBox="-55 -55 110 110"
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `rotate(${tilt}deg) scaleX(${0.35 + 0.65 * Math.abs(flip)})`, filter: "drop-shadow(0 0 14px rgba(255,190,70,0.9)) drop-shadow(0 8px 10px rgba(70,0,0,0.6))" }}
    >
      {pts.map((p, i) => {
        const q = pts[(i + 1) % 10];
        const light = (i % 2 === 0) === flip > 0;
        return <path key={i} d={`M0,0 L${p[0]},${p[1]} L${q[0]},${q[1]}Z`} fill={light ? "#FFE69A" : "#D08A1C"} stroke="#FFF4C8" strokeWidth={0.6} />;
      })}
    </svg>
  );
};

// ---------------- wreath ----------------
const GREENS = ["#0E4A26", "#145E31", "#1C7038", "#2A8545", "#0A3A1E", "#3E9A55"];
const NEEDLES = new Array(950).fill(0).map((_, i) => {
  const th = random(`wt${i}`) * Math.PI * 2;
  const off = (random(`wo${i}`) - 0.5) * 2; // -1..1 across the band
  const dir = th + Math.PI / 2 + (random(`wd${i}`) - 0.5) * 1.6;
  return { th, off, dir, len: 0.06 + random(`wl${i}`) * 0.06, c: GREENS[Math.floor(random(`wc${i}`) * GREENS.length)], w: 0.018 + random(`ww${i}`) * 0.012 };
});
const LIGHTS = new Array(40).fill(0).map((_, i) => ({ th: (i / 40) * Math.PI * 2 + random(`lt${i}`) * 0.1, off: (random(`lo${i}`) - 0.5) * 1.4, ph: random(`lp${i}`) * 6 }));
const BAUBLES = new Array(12).fill(0).map((_, i) => ({ th: (i / 12) * Math.PI * 2 + 0.25, off: (random(`ao${i}`) - 0.5) * 0.8, red: i % 3 === 0 }));

const Bell: React.FC<{ x: number; y: number; rot: number; s: number }> = ({ x, y, rot, s }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-34 C16,-34 20,-18 22,0 C24,14 30,20 34,24 L-34,24 C-30,20 -24,14 -22,0 C-20,-18 -16,-34 0,-34Z" fill="url(#bellG)" stroke="#FFF0B8" strokeWidth={1.5} />
    <rect x={-34} y={22} width={68} height={6} rx={3} fill="#C88A22" />
    <circle cx={0} cy={32} r={7} fill="url(#bellG)" />
    <circle cx={0} cy={-36} r={5} fill="none" stroke="#E8B44A" strokeWidth={3} />
  </g>
);

const Bow: React.FC = () => (
  <g>
    <path d="M0,0 C-30,-40 -90,-46 -92,-10 C-94,22 -40,18 0,0Z" fill="url(#bowG)" stroke="#FF8A8A" strokeWidth={1.5} />
    <path d="M0,0 C30,-40 90,-46 92,-10 C94,22 40,18 0,0Z" fill="url(#bowG)" stroke="#FF8A8A" strokeWidth={1.5} />
    <path d="M-6,6 L-40,70 L-22,64 L-14,82 L4,10Z" fill="#A50D1E" />
    <path d="M6,6 L40,70 L22,64 L14,82 L-4,10Z" fill="#8E0A19" />
    <ellipse cx={0} cy={0} rx={16} ry={14} fill="#D41B2E" stroke="#FF9A9A" strokeWidth={1.5} />
  </g>
);

// Wreath badge centred at (cx, cy) with outer radius R. children render inside the plaque (HTML layer).
const Wreath: React.FC<{ fr: number; cx: number; cy: number; R: number; plaque?: boolean; bells?: boolean }> = ({ fr, cx, cy, R, plaque = true, bells = true }) => {
  const band = R * 0.16;
  const mid = R - band;
  const pad = R * 1.25;
  return (
    <svg width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`} style={{ position: "absolute", left: cx - pad, top: cy - pad, overflow: "visible" }}>
      <defs>
        <radialGradient id="plq" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#E3223A" />
          <stop offset="70%" stopColor="#A90F22" />
          <stop offset="100%" stopColor="#6E0613" />
        </radialGradient>
        <linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="45%" stopColor="#E9B34A" />
          <stop offset="100%" stopColor="#9A6414" />
        </linearGradient>
        <linearGradient id="bellG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6C8" />
          <stop offset="40%" stopColor="#F2C45A" />
          <stop offset="100%" stopColor="#A86A12" />
        </linearGradient>
        <linearGradient id="bowG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF3B4E" />
          <stop offset="100%" stopColor="#9A0A1A" />
        </linearGradient>
        <pattern id="chev" width="40" height="22" patternUnits="userSpaceOnUse">
          <path d="M0,16 L20,4 L40,16" fill="none" stroke="rgba(120,0,15,0.45)" strokeWidth="5" />
        </pattern>
        <radialGradient id="lightG">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#FFE9A0" />
          <stop offset="100%" stopColor="rgba(255,190,60,0)" />
        </radialGradient>
      </defs>
      {plaque && (
        <>
          <circle r={mid - band * 0.2} fill="url(#plq)" />
          <circle r={mid - band * 0.2} fill="url(#chev)" />
          <circle r={mid - band * 0.35} fill="none" stroke="url(#goldRing)" strokeWidth={R * 0.022} />
          <circle r={mid - band * 0.75} fill="none" stroke="url(#goldRing)" strokeWidth={R * 0.008} opacity={0.8} />
        </>
      )}
      {/* dark fir base + gold rope ring under the needles */}
      <circle r={mid} fill="none" stroke="#0A3519" strokeWidth={band * 1.7} />
      <circle r={mid} fill="none" stroke="url(#goldRing)" strokeWidth={R * 0.03} />
      {NEEDLES.map((n, i) => {
        const r = mid + n.off * band;
        const x = Math.cos(n.th) * r;
        const y = Math.sin(n.th) * r;
        const L = n.len * R;
        return <line key={i} x1={x} y1={y} x2={x + Math.cos(n.dir) * L} y2={y + Math.sin(n.dir) * L} stroke={n.c} strokeWidth={n.w * R} strokeLinecap="round" />;
      })}
      {BAUBLES.map((b, i) => {
        const r = mid + b.off * band;
        return <circle key={i} cx={Math.cos(b.th) * r} cy={Math.sin(b.th) * r} r={R * 0.035} fill={b.red ? "#D8142C" : "url(#bellG)"} stroke="#FFE6A0" strokeWidth={1} />;
      })}
      {LIGHTS.map((l, i) => {
        const r = mid + l.off * band;
        const tw = 0.55 + 0.45 * Math.sin(fr / 5 + l.ph);
        return <circle key={i} cx={Math.cos(l.th) * r} cy={Math.sin(l.th) * r} r={R * 0.05 * (0.7 + tw * 0.5)} fill="url(#lightG)" opacity={tw} />;
      })}
      {bells && (
        <g transform={`translate(0, ${mid + band * 0.3})`}>
          <Bell x={-R * 0.13} y={R * 0.12} rot={18 + 6 * Math.sin(fr / 6)} s={R / 260} />
          <Bell x={R * 0.13} y={R * 0.12} rot={-18 - 6 * Math.sin(fr / 6 + 1)} s={R / 260} />
          <g transform={`scale(${R / 300})`}>
            <Bow />
          </g>
        </g>
      )}
    </svg>
  );
};

// ---------------- garland along the bottom ----------------
const GAR = new Array(1700).fill(0).map((_, i) => {
  const x = random(`gx${i}`) * 1160 - 40;
  return { x, off: (random(`go${i}`) - 0.5) * 2, dir: -Math.PI / 2 + (random(`gd${i}`) - 0.5) * 2.4, len: 38 + random(`gl${i}`) * 40, c: GREENS[Math.floor(random(`gc${i}`) * GREENS.length)] };
});
const gy = (x: number) => 120 + 26 * Math.sin((x / 1080) * Math.PI * 3);
const Garland: React.FC<{ fr: number; y: number }> = ({ fr, y }) => (
  <svg width="1080" height="420" style={{ position: "absolute", left: 0, top: y, overflow: "visible" }}>
    <defs>
      <linearGradient id="satin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8E0A19" />
        <stop offset="100%" stopColor="#3E0208" />
      </linearGradient>
      <linearGradient id="chevG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="rgba(255,140,150,0)" />
        <stop offset="50%" stopColor="rgba(255,170,175,0.9)" />
        <stop offset="100%" stopColor="rgba(255,140,150,0)" />
      </linearGradient>
      <radialGradient id="gLight">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="35%" stopColor="#FFE39A" />
        <stop offset="100%" stopColor="rgba(255,180,60,0)" />
      </radialGradient>
    </defs>
    <path d="M0,150 L1080,150 L1080,420 L0,420Z" fill="url(#satin)" />
    {[0, 50].map((o) => (
      <polyline key={o} points={`-20,${410 + o} 540,${215 + o} 1100,${410 + o}`} fill="none" stroke="url(#chevG)" strokeWidth={14} strokeLinejoin="round" />
    ))}
    <path d={`M-40,${gy(-40)} ${new Array(28).fill(0).map((_, k) => `L${k * 42},${gy(k * 42)}`).join(" ")}`} fill="none" stroke="#0A3519" strokeWidth={120} strokeLinecap="round" />
    {GAR.map((n, i) => {
      const yy = gy(n.x) + n.off * 70;
      return <line key={i} x1={n.x} y1={yy} x2={n.x + Math.cos(n.dir) * n.len} y2={yy + Math.sin(n.dir) * n.len} stroke={n.c} strokeWidth={7} strokeLinecap="round" />;
    })}
    {new Array(22).fill(0).map((_, i) => {
      const x = 20 + i * 50;
      const tw = 0.55 + 0.45 * Math.sin(fr / 4.5 + i * 1.7);
      return <circle key={i} cx={x} cy={gy(x) + ((i % 3) - 1) * 26} r={22 * (0.7 + tw * 0.5)} fill="url(#gLight)" opacity={tw} />;
    })}
  </svg>
);

// ---------------- light burst transition ----------------
const Flash: React.FC<{ fr: number }> = ({ fr }) => {
  const els: React.ReactNode[] = [];
  FLASHES.forEach((T, i) => {
    const d = fr - f(T);
    if (d < -4 || d > 12) return;
    const o = d < 0 ? interpolate(d, [-4, 0], [0, 1], cl) : interpolate(d, [0, 12], [1, 0], cl);
    const big = T === S4 || T === S6;
    els.push(
      <AbsoluteFill key={i} style={{ mixBlendMode: "screen", opacity: o }}>
        <AbsoluteFill style={{ background: big ? "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FFF1C8 40%, #FFB347 75%, rgba(255,120,40,0.4) 100%)" : "radial-gradient(circle at 50% 50%, rgba(255,250,235,1) 0%, rgba(255,210,120,0.8) 35%, rgba(255,140,40,0) 70%)" }} />
        <AbsoluteFill
          style={{
            background: "linear-gradient(100deg, rgba(255,255,255,0) 30%, rgba(255,240,200,0.95) 48%, rgba(255,255,255,0) 66%)",
            transform: `translateX(${interpolate(d, [-4, 12], [-700, 700], cl)}px)`,
          }}
        />
      </AbsoluteFill>,
    );
  });
  return <>{els}</>;
};

// ---------------- DJ cutout ----------------
const DJ: React.FC<{ x: number; y: number; w: number; style?: React.CSSProperties }> = ({ x, y, w, style }) => (
  <Img
    src={staticFile("xmasdj/kalyan.png")}
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y,
      width: w,
      filter: "saturate(1.08) contrast(1.05) drop-shadow(0 0 2px rgba(120,0,10,0.9)) drop-shadow(0 0 26px rgba(255,170,70,0.55)) drop-shadow(0 18px 24px rgba(40,0,0,0.6))",
      ...style,
    }}
  />
);

const Plaque: React.FC<{ text: string; top: number; size?: number; style?: React.CSSProperties }> = ({ text, top, size = 52, style }) => (
  <div style={{ ...centred(top), display: "flex", justifyContent: "center", ...style }}>
    <div
      style={{
        ...cinzel(size, 800, 5),
        padding: `${size * 0.34}px ${size * 0.8}px`,
        border: "3px solid #F3C66B",
        outline: "1px solid rgba(255,230,160,0.6)",
        outlineOffset: 5,
        background: "linear-gradient(180deg, rgba(170,16,34,0.92), rgba(105,6,18,0.92))",
        boxShadow: "0 0 24px rgba(255,180,60,0.65), inset 0 0 18px rgba(255,200,120,0.25)",
      }}
    >
      {text}
    </div>
  </div>
);

const Title: React.FC<{ top: number; scale?: number; style?: React.CSSProperties }> = ({ top, scale = 1, style }) => (
  <div style={{ ...centred(top), transform: `scale(${scale})`, ...style }}>
    <div style={{ ...scriptStyle(160), marginLeft: -160 }}>Merry</div>
    <div style={{ ...scriptStyle(180), marginTop: -40, marginLeft: 90 }}>Christmas</div>
  </div>
);

// ---------------- scenes ----------------
const Scene1: React.FC<{ fr: number }> = ({ fr }) => {
  const d = fr;
  const sc = interpolate(d, [0, 36], [2.4, 1], { ...cl, easing: Easing.out(Easing.exp) }) * interpolate(d, [36, f(S2)], [1, 1.07], cl) * interpolate(fr, [f(S2) - 6, f(S2)], [1, 1.5], cl);
  return (
    <AbsoluteFill style={{ transform: `scale(${sc})`, filter: `blur(${interpolate(d, [0, 18], [18, 0], cl)}px)` }}>
      <Wreath fr={fr} cx={540} cy={930} R={380} />
      <div style={{ ...centred(930 - 175), ...rise(fr, 0.4, 0) }}>
        <div style={{ ...scriptStyle(170), marginLeft: -110 }}>Merry</div>
        <div style={{ ...scriptStyle(150), marginTop: -46, marginLeft: 70 }}>Christmas</div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC<{ fr: number }> = ({ fr }) => {
  const d = fr - f(S2);
  const djY = interpolate(d, [0, 16], [900, 0], { ...cl, easing: Easing.out(Easing.back(1.2)) });
  const push = interpolate(d, [0, f(S3 - S2)], [1.0, 1.06], cl);
  const tIn = fr - f(6.28);
  return (
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 40%" }}>
      <Wreath fr={fr} cx={540} cy={820} R={350} bells={false} />
      <DJ x={540} y={400} w={900} style={{ transform: `translateY(${djY}px)` }} />
      <Title top={1180} scale={interpolate(tIn, [0, 8], [1.5, 1], { ...cl, easing: ease })} style={{ opacity: interpolate(tIn, [0, 5], [0, 1], cl), filter: `blur(${interpolate(tIn, [0, 6], [12, 0], cl)}px)` }} />
      <div style={{ ...centred(1500), ...cinzel(64, 900, 14), ...rise(fr, 7.18) }}>AFTER PARTY</div>
    </AbsoluteFill>
  );
};

// framing used by the detail cards: wreath bottom + bells at the top, garland at the bottom
const DetailFrame: React.FC<{ fr: number; start: number }> = ({ fr, start }) => {
  const d = fr - f(start);
  return (
    <>
      <div style={{ transform: `translateY(${interpolate(d, [0, 14], [-120, 0], { ...cl, easing: ease })}px)` }}>
        <Wreath fr={fr} cx={540} cy={-330} R={560} plaque />
      </div>
      <div style={{ transform: `translateY(${interpolate(d, [0, 14], [160, 0], { ...cl, easing: ease })}px)` }}>
        <Garland fr={fr} y={1520} />
      </div>
    </>
  );
};

const Scene3: React.FC<{ fr: number }> = ({ fr }) => {
  const d = fr - f(S3);
  const starX = interpolate(d, [0, 18], [1400, 900], { ...cl, easing: ease });
  return (
    <AbsoluteFill>
      <DetailFrame fr={fr} start={S3} />
      <div style={{ ...centred(820), ...cinzel(56, 700, 14), ...rise(fr, S3 + 0.25) }}>FRIDAY</div>
      <div style={{ ...centred(900), ...cinzel(104, 900, 4), ...wipe(fr, S3 + 0.5, 12) }}>DEC 25</div>
      <div style={{ ...centred(1035), ...cinzel(44, 700, 10), ...rise(fr, 9.92) }}>CHRISTMAS NIGHT</div>
      <Star3D x={starX} y={760} size={190} fr={fr} />
      <Star3D x={interpolate(d, [0, 22], [-300, 170], { ...cl, easing: ease })} y={1180} size={120} fr={fr + 40} tilt={12} />
    </AbsoluteFill>
  );
};

// full flyer layout (scene 4 and the final poster)
const Poster: React.FC<{ fr: number; start: number; final?: boolean }> = ({ fr, start, final }) => {
  const d = fr - f(start);
  const at = (o: number) => start + o;
  const cam = final
    ? `scale(${interpolate(d, [0, f(24.3 - start)], [1.12, 1.0], { ...cl, easing: Easing.inOut(Easing.quad) })})`
    : `scale(${interpolate(d, [0, 20], [1.1, 1], { ...cl, easing: ease })})`;
  const sheen = interpolate(d, [10, 40], [-30, 130], cl);
  return (
    <AbsoluteFill style={{ transform: cam, transformOrigin: "50% 42%" }}>
      <div style={{ ...centred(120), ...cinzel(46, 800, 9), ...rise(fr, at(0.15), 20) }}>FRIDAY · DECEMBER 25</div>
      <Wreath fr={fr} cx={540} cy={700} R={320} bells={false} />
      <DJ x={540} y={300} w={840} style={rise(fr, at(0.0), 60)} />
      <Star3D x={140} y={420} size={130} fr={fr} />
      <Star3D x={950} y={980} size={150} fr={fr + 30} tilt={14} />
      <Star3D x={110} y={1120} size={90} fr={fr + 70} tilt={-6} />
      <Title top={1010} scale={0.92} style={rise(fr, at(0.2), 30)} />
      <div style={{ ...centred(1318), ...cinzel(58, 900, 14), ...rise(fr, at(0.35)) }}>AFTER PARTY</div>
      <Plaque text="DJ KALYAN" top={1405} size={50} style={rise(fr, at(0.5))} />
      <div style={{ ...centred(1545), ...cinzel(42, 800, 4), ...rise(fr, at(0.65)) }}>8 PM TILL 2 AM</div>
      <div style={{ ...centred(1603), ...cinzel(28, 700, 6), ...rise(fr, at(0.8)) }}>NON-STOP BEATS · DANCE ALL NIGHT</div>
      <div style={{ position: "absolute", left: 540 - 150, top: 1660, width: 300, ...rise(fr, at(0.95)) }}>
        <Img src={staticFile("xmasdj/logo.png")} style={{ width: "100%", filter: "drop-shadow(0 0 16px rgba(255,190,80,0.7))" }} />
        <AbsoluteFill
          style={{
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sheen - 12}%, rgba(255,250,225,0.75) ${sheen}%, rgba(255,255,255,0) ${sheen + 12}%)`,
            mixBlendMode: "overlay",
            WebkitMaskImage: `url(${staticFile("xmasdj/logo.png")})`,
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
      <div style={{ ...centred(1865), ...cinzel(26, 700, 10), ...rise(fr, at(1.05)) }}>AKRON · OHIO</div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC<{ fr: number }> = ({ fr }) => {
  const t = fr / FPS;
  return (
    <AbsoluteFill>
      <DetailFrame fr={fr} start={S5a} />
      {t < S5b && (
        <>
          <div style={{ ...centred(830), ...cinzel(40, 700, 16), ...rise(fr, S5a + 0.15) }}>FEATURING</div>
          <Plaque text="DJ KALYAN" top={900} size={70} style={{ ...wipe(fr, S5a + 0.3, 10) }} />
          <Star3D x={interpolate(fr - f(S5a), [0, 16], [1300, 930], { ...cl, easing: ease })} y={850} size={150} fr={fr} />
        </>
      )}
      {t >= S5b && t < S5c && (
        <>
          <div style={{ ...centred(840), ...cinzel(52, 800, 6), ...wipe(fr, S5b + 0.1, 10) }}>CHRISTMAS AFTER PARTY</div>
          <div style={{ ...centred(930), ...cinzel(92, 900, 3), ...rise(fr, S5b + 0.35) }}>8 PM – 2 AM</div>
          <Star3D x={interpolate(fr - f(S5b), [0, 16], [-250, 140], { ...cl, easing: ease })} y={1110} size={130} fr={fr} tilt={10} />
        </>
      )}
      {t >= S5c && (
        <>
          <div style={{ ...centred(830), ...cinzel(100, 900, 4), ...wipe(fr, S5c + 0.1, 10) }}>ROYAL PALACE</div>
          <div style={{ ...centred(960), ...cinzel(44, 700, 14), ...rise(fr, S5c + 0.35) }}>AKRON · OHIO</div>
          <Star3D x={interpolate(fr - f(S5c), [0, 16], [1300, 960], { ...cl, easing: ease })} y={780} size={140} fr={fr} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const XmasDJ: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const endGlow = interpolate(fr, [XMASDJ_TOTAL - 18, XMASDJ_TOTAL - 1], [0, 1], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "#5A0410", overflow: "hidden" }}>
      <Background fr={fr} />
      {t < S2 && <Scene1 fr={fr} />}
      {t >= S2 && t < S3 && <Scene2 fr={fr} />}
      {t >= S3 && t < S4 && <Scene3 fr={fr} />}
      {t >= S4 && t < S5a && <Poster fr={fr} start={S4} />}
      {t >= S5a && t < S6 && <Scene5 fr={fr} />}
      {t >= S6 && <Poster fr={fr} start={S6} final />}
      <Sparkles fr={fr} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,0,5,0.5) 100%)" }} />
      <Flash fr={fr} />
      <AbsoluteFill style={{ background: "radial-gradient(circle, #FFF8EA 0%, #FFD38A 60%, #FF9A40 100%)", opacity: endGlow }} />
      <Audio src={staticFile("xmasdj/music.wav")} />
    </AbsoluteFill>
  );
};
