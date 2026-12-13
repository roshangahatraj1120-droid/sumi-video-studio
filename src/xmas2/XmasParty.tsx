// Royal Palace Akron — Christmas After Party promo (talk-to-camera, 29.8 s, 1080x1920).
// Her voice drives the timing; music (user's Tunetank track) is pre-mixed and ducked under it
// in public/xmas2/mix.wav. Text style matches the NYE beat reel (Unbounded 900 + orange neon glow).
// Transitions sit only on the footage's own cuts so lip sync never shifts:
//   6.7 s  dissolve  -> gold flash + snow burst + zoom blur
//   12.2 s dissolve  -> light-leak whip pan
//   16.6 s hard cut  -> zoom punch-through (outgoing freeze-frame zooms past camera)
//   22.17 s hard cut -> RGB glitch + shake
//   26.37 s hard cut -> gold star iris reveal
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Unbounded", url: staticFile("fonts/Unbounded900.woff2"), weight: "900" });
loadFont({ family: "Sora", url: staticFile("fonts/SoraVar.woff2"), weight: "100 800" });

export const FPS = 30;
export const XMAS2_TOTAL = 894;
const f = (t: number) => Math.round(t * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ORANGE = "#FF8A1E";
const HOT = "#FF5A00";
const GOLD = "#FFC46B";

// shots: start, end, face focus (for zoom origin)
const SHOTS = [
  { s: 0, e: 6.7, fx: 33, fy: 45 },
  { s: 6.7, e: 12.2, fx: 50, fy: 40 },
  { s: 12.2, e: 16.6, fx: 50, fy: 45 },
  { s: 16.6, e: 22.17, fx: 50, fy: 44 },
  { s: 22.17, e: 26.37, fx: 50, fy: 45 },
  { s: 26.37, e: 29.8, fx: 50, fy: 62 },
];
// punch-in zooms on key words
const PUNCH = [0.58, 7.98, 10.34, 12.68, 16.98, 21.42, 25.68, 28.68];

const shotAt = (t: number) => SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1];

// ---------------- base footage with camera moves ----------------
const Footage: React.FC<{ fr: number }> = ({ fr }) => {
  const t = fr / FPS;
  const sh = shotAt(t);
  const d = fr - f(sh.s);
  const len = f(sh.e) - f(sh.s);
  let scale = interpolate(d, [0, len], [1.04, 1.1], cl); // slow push-in per shot
  for (const p of PUNCH) {
    const pd = fr - f(p);
    if (pd >= 0 && pd < 24) scale += interpolate(pd, [0, 3, 24], [0, 0.09, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  }
  let tx = 0;
  let ty = 0;
  let blur = "";
  // cut-in moves for each transition (incoming shot)
  const din = (T: number) => fr - f(T);
  // 12.2 whip: incoming slides from the right with horizontal blur
  if (din(12.2) >= -5 && din(12.2) < 6) {
    const k = din(12.2);
    tx = k < 0 ? interpolate(k, [-5, 0], [0, -700], cl) : interpolate(k, [0, 6], [700, 0], { ...cl, easing: Easing.out(Easing.cubic) });
    const b = k < 0 ? interpolate(k, [-5, 0], [0, 40], cl) : interpolate(k, [0, 6], [40, 0], cl);
    if (b > 1) blur = ` url(#xhb${Math.min(40, Math.round(b / 5) * 5)})`;
  }
  // 16.6 punch-through: incoming lands from 1.45 zoom
  if (din(16.6) >= 0 && din(16.6) < 9) scale *= interpolate(din(16.6), [0, 9], [1.45, 1], { ...cl, easing: Easing.out(Easing.exp) });
  // 22.17 glitch shake
  if (din(22.17) >= 0 && din(22.17) < 10) {
    const a = interpolate(din(22.17), [0, 10], [30, 0], cl);
    tx += (random(`gx${fr}`) - 0.5) * 2 * a;
    ty += (random(`gy${fr}`) - 0.5) * 2 * a;
  }
  // 6.7 zoom blur
  const z = din(6.7);
  if (z >= -6 && z < 8) scale *= 1 + interpolate(z, [-6, 0, 8], [0, 0.12, 0], cl);

  const glitch = din(22.17) >= -2 && din(22.17) < 6;
  const vid = (extra?: React.CSSProperties) => (
    <OffthreadVideo muted src={staticFile("xmas2/main.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", ...extra }} />
  );
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        transformOrigin: `${sh.fx}% ${sh.fy}%`,
        filter: `contrast(1.06) saturate(1.14) brightness(1.02)${blur}`,
      }}
    >
      {vid()}
      {glitch && (
        <>
          {[0, 1, 2].map((k) => (
            <AbsoluteFill
              key={k}
              style={{
                clipPath: `inset(${random(`gc${k}${fr}`) * 1600}px 0 ${random(`gd${k}${fr}`) * 1200}px 0)`,
                transform: `translateX(${(random(`go${k}${fr}`) - 0.5) * 140}px)`,
                mixBlendMode: "screen",
                opacity: 0.8,
                filter: k === 0 ? "hue-rotate(-50deg) saturate(2.4)" : k === 1 ? "hue-rotate(150deg) saturate(2.4)" : "saturate(1.6)",
              }}
            >
              {vid()}
            </AbsoluteFill>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------------- transition overlays ----------------
const Transitions: React.FC<{ fr: number }> = ({ fr }) => {
  const els: React.ReactNode[] = [];
  // gold flash at 6.7 and 16.6 / white blip at 22.17 / leak at 12.2
  const flash = (T: number, peak: number, len: number, col: string) => {
    const d = fr - f(T);
    if (d >= -3 && d < len) {
      const o = d < 0 ? interpolate(d, [-3, 0], [0, peak], cl) : interpolate(d, [0, len], [peak, 0], cl);
      els.push(<AbsoluteFill key={`fl${T}`} style={{ background: col, opacity: o, mixBlendMode: "screen" }} />);
    }
  };
  flash(6.7, 0.9, 10, "radial-gradient(circle at 50% 45%, #FFF6E0 0%, #FFC46B 55%, #FF8A1E 100%)");
  flash(16.6, 0.85, 8, "#FFF4E6");
  flash(22.17, 0.5, 4, "#FFFFFF");
  flash(26.37, 0.7, 10, "radial-gradient(circle at 50% 50%, #FFF8E8 0%, #FFC46B 60%, rgba(255,138,30,0) 100%)");
  // light leak sweep for the whip at 12.2
  const ld = fr - f(12.2);
  if (ld >= -6 && ld < 16) {
    const x = interpolate(ld, [-6, 16], [120, -40], cl);
    els.push(
      <AbsoluteFill
        key="leak"
        style={{
          background: `radial-gradient(ellipse 55% 80% at ${x}% 45%, rgba(255,150,50,0.95), rgba(255,70,0,0.45) 45%, rgba(0,0,0,0) 72%)`,
          mixBlendMode: "screen",
          opacity: interpolate(ld, [-6, 0, 10, 16], [0, 0.9, 0.6, 0], cl),
        }}
      />,
    );
  }
  // punch-through: outgoing freeze zooms past the camera at 16.6
  const pd = fr - f(16.6);
  if (pd >= 0 && pd < 7) {
    els.push(
      <AbsoluteFill key="pt" style={{ opacity: interpolate(pd, [0, 7], [1, 0], cl), transform: `scale(${interpolate(pd, [0, 7], [1.1, 2.6], { ...cl, easing: Easing.in(Easing.quad) })})`, filter: `blur(${pd * 3}px)` }}>
        <Img src={staticFile("xmas2/last_497.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>,
    );
  }
  // gold star iris at 26.37: outgoing freeze on top, a growing star cut-out reveals the new shot
  const sd = fr - f(26.37);
  if (sd >= 0 && sd < 10) {
    const r = interpolate(sd, [0, 10], [60, 2800], { ...cl, easing: Easing.out(Easing.quad) });
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5 + sd * 0.06;
      const rr = i % 2 ? r * 0.45 : r;
      pts.push(`${540 + Math.cos(a) * rr},${1190 + Math.sin(a) * rr}`);
    }
    const star = `M${pts.join("L")}Z`;
    els.push(
      <AbsoluteFill key="iris">
        <svg width="1080" height="1920" style={{ position: "absolute" }}>
          <defs>
            <clipPath id="outside">
              <path d={`M0,0H1080V1920H0Z ${star}`} clipRule="evenodd" />
            </clipPath>
          </defs>
          <image href={staticFile("xmas2/last_790.jpg")} width="1080" height="1920" preserveAspectRatio="xMidYMid slice" clipPath="url(#outside)" />
          <path d={star} fill="none" stroke={GOLD} strokeWidth={14} style={{ filter: `drop-shadow(0 0 18px ${ORANGE})` }} />
        </svg>
      </AbsoluteFill>,
    );
  }
  return <>{els}</>;
};

// ---------------- atmosphere ----------------
const Snow: React.FC<{ fr: number; n?: number }> = ({ fr, n = 55 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(n).fill(0).map((_, i) => {
      const depth = 0.4 + random(`sd${i}`) * 0.9;
      const sp = 1.2 + depth * 2.6;
      const x = random(`sx${i}`) * 1080 + Math.sin((fr + i * 31) / (40 + i % 9)) * 26 * depth;
      const y = ((((random(`sy${i}`) * 2050 + fr * sp) % 2050) + 2050) % 2050) - 80;
      const s = 3 + depth * 7;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: s,
            height: s,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.92)",
            boxShadow: `0 0 ${s}px rgba(255,255,255,0.8)`,
            filter: depth > 1.1 ? "blur(1.5px)" : undefined,
            opacity: 0.55 + 0.35 * depth / 1.3,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const SnowBurst: React.FC<{ fr: number; at: number; n?: number }> = ({ fr, at, n = 40 }) => {
  const d = fr - f(at);
  if (d < 0 || d > 30) return null;
  return (
    <AbsoluteFill>
      {new Array(n).fill(0).map((_, i) => {
        const a = random(`ba${at}${i}`) * Math.PI * 2;
        const v = 18 + random(`bv${at}${i}`) * 40;
        const x = 540 + Math.cos(a) * v * d * Math.exp(-d / 22);
        const y = 900 + Math.sin(a) * v * d * Math.exp(-d / 22) + d * d * 0.25;
        const s = 5 + random(`bs${at}${i}`) * 10;
        const col = i % 3 === 0 ? GOLD : "#FFFFFF";
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: col, boxShadow: `0 0 ${s * 1.6}px ${col}`, opacity: interpolate(d, [0, 22, 30], [1, 0.8, 0], cl) }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Twinkles: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(14).fill(0).map((_, i) => {
      const x = random(`tx${i}`) * 1000 + 40;
      const y = random(`ty${i}`) < 0.5 ? random(`tz${i}`) * 420 + 60 : 1500 + random(`tz${i}`) * 360;
      const ph = Math.sin((fr + random(`tp${i}`) * 100) / (7 + (i % 5)));
      const s = 16 + random(`ts${i}`) * 18;
      return (
        <svg key={i} width={s} height={s} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x, top: y, opacity: Math.max(0, ph) * 0.85, transform: `rotate(${fr * 2}deg)` }}>
          <path d="M0,-10 L2,-2 L10,0 L2,2 L0,10 L-2,2 L-10,0 L-2,-2Z" fill={GOLD} style={{ filter: `drop-shadow(0 0 3px ${ORANGE})` }} />
        </svg>
      );
    })}
  </AbsoluteFill>
);

const Grain: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay" }}>
    <svg width="1080" height="1920">
      <filter id="xgrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={fr % 50} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter="url(#xgrain)" />
    </svg>
  </AbsoluteFill>
);

// ---------------- text (same style as the NYE beat reel) ----------------
const glowWhite = {
  color: "#FFF7EE",
  textShadow: `0 0 6px #FFD2A0, 0 0 18px ${ORANGE}, 0 0 42px ${HOT}, 0 0 90px rgba(255,90,0,0.7), 0 6px 20px rgba(0,0,0,0.6)`,
};
const glowOrange = {
  color: "#FFA449",
  textShadow: `0 0 4px #FFE2C0, 0 0 16px ${ORANGE}, 0 0 40px ${HOT}, 0 0 80px rgba(255,90,0,0.8), 0 6px 20px rgba(0,0,0,0.6)`,
};
const baseText: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  textAlign: "center",
  fontFamily: "Unbounded",
  fontWeight: 900,
  lineHeight: 1,
  whiteSpace: "nowrap",
};

type T =
  | { k: "stamp"; s: number; e: number; text: string; size: number; y: number; orange?: boolean }
  | { k: "slide"; s: number; e: number; text: string; size: number; y: number; from: -1 | 1; orange?: boolean }
  | { k: "type"; s: number; e: number; text: string; size: number; y: number }
  | { k: "sub"; s: number; e: number; text: string; size: number; y: number };

// y = text centre. Opening and closing tree shots: text up top; other shots: lower third, clear of her face.
const TEXTS: T[] = [
  { k: "stamp", s: 0.05, e: 1.32, text: "HEY AKRON!", size: 130, y: 330 },
  { k: "slide", s: 1.42, e: 3.4, text: "CHRISTMAS", size: 140, y: 290, from: -1 },
  { k: "slide", s: 1.72, e: 3.4, text: "NIGHT", size: 200, y: 450, from: 1, orange: true },
  { k: "sub", s: 3.5, e: 5.2, text: "AFTER THE FAMILY CELEBRATION…", size: 38, y: 330 },
  { k: "stamp", s: 5.3, e: 6.62, text: "SWITCH", size: 170, y: 290 },
  { k: "stamp", s: 5.62, e: 6.62, text: "THE MOOD", size: 130, y: 450, orange: true },
  { k: "slide", s: 7.0, e: 8.5, text: "CHRISTMAS VIBES", size: 82, y: 1460, from: -1 },
  { k: "slide", s: 7.98, e: 9.35, text: "PARTY NIGHTS", size: 112, y: 1590, from: 1, orange: true },
  { k: "sub", s: 9.0, e: 10.25, text: "KEEPING THE ENERGY ALIVE", size: 40, y: 1720 },
  { k: "stamp", s: 10.34, e: 12.12, text: "ROYAL PALACE", size: 100, y: 1460 },
  { k: "stamp", s: 10.8, e: 12.12, text: "CHRISTMAS", size: 104, y: 1600, orange: true },
  { k: "stamp", s: 11.24, e: 12.12, text: "AFTER PARTY", size: 104, y: 1720, orange: true },
  { k: "sub", s: 12.3, e: 14.0, text: "F E A T U R I N G", size: 40, y: 1400 },
  { k: "stamp", s: 12.68, e: 14.3, text: "DJ KALYAN", size: 138, y: 1530 },
  { k: "type", s: 14.06, e: 15.45, text: "NON-STOP BEATS", size: 92, y: 1540 },
  { k: "stamp", s: 15.5, e: 16.55, text: "ALL NIGHT LONG", size: 90, y: 1540, orange: true },
  { k: "stamp", s: 16.62, e: 19.0, text: "DEC 25", size: 220, y: 1440, orange: true },
  { k: "sub", s: 17.8, e: 19.0, text: "8 PM ONWARDS", size: 52, y: 1640 },
  { k: "type", s: 19.08, e: 20.0, text: "GUESS WHAT…", size: 96, y: 1520 },
  { k: "sub", s: 20.06, e: 22.1, text: "WE'RE CELEBRATING", size: 46, y: 1380 },
  { k: "stamp", s: 21.28, e: 22.12, text: "TILL 2 AM", size: 170, y: 1530, orange: true },
  { k: "slide", s: 22.5, e: 23.8, text: "OUTFITS", size: 150, y: 1450, from: -1 },
  { k: "slide", s: 23.16, e: 23.8, text: "READY", size: 150, y: 1610, from: 1, orange: true },
  { k: "stamp", s: 23.84, e: 24.75, text: "SQUAD UP", size: 160, y: 1520 },
  { k: "stamp", s: 24.78, e: 25.66, text: "OWN THE", size: 130, y: 1450 },
  { k: "stamp", s: 25.68, e: 26.34, text: "DANCE FLOOR", size: 108, y: 1590, orange: true },
  { k: "slide", s: 26.45, e: 28.3, text: "CHRISTMAS BY DAY", size: 76, y: 250, from: -1 },
  { k: "slide", s: 27.24, e: 28.3, text: "PARTY ALL NIGHT", size: 82, y: 370, from: 1, orange: true },
];

const Text: React.FC<{ t: T; fr: number }> = ({ t, fr }) => {
  const d = fr - f(t.s);
  const out = interpolate(fr, [f(t.e) - 4, f(t.e)], [1, 0], cl);
  if (t.k === "stamp") {
    const sc = interpolate(d, [0, 5], [1.8, 1], { ...cl, easing: Easing.out(Easing.cubic) });
    const bl = interpolate(d, [0, 5], [20, 0], cl);
    const exitSc = interpolate(fr, [f(t.e) - 4, f(t.e)], [1, 1.2], cl);
    return (
      <div style={{ ...baseText, top: t.y - t.size / 2, fontSize: t.size, letterSpacing: -2, ...(t.orange ? glowOrange : glowWhite), transform: `scale(${sc * exitSc})`, filter: `blur(${bl}px)`, opacity: Math.min(1, d / 2 + 0.3) * out }}>
        {t.text}
      </div>
    );
  }
  if (t.k === "slide") {
    const x = interpolate(d, [0, 7], [t.from * 1100, 0], { ...cl, easing: Easing.out(Easing.exp) });
    const sk = interpolate(d, [0, 7], [t.from * -16, 0], cl);
    return (
      <div style={{ ...baseText, top: t.y - t.size / 2, fontSize: t.size, letterSpacing: -3, ...(t.orange ? glowOrange : glowWhite), transform: `translateX(${x}px) skewX(${sk}deg)`, opacity: out }}>
        {t.text}
      </div>
    );
  }
  if (t.k === "type") {
    const n = Math.min(t.text.length, Math.floor(d / 1.5) + 1);
    return (
      <div style={{ ...baseText, top: t.y - t.size / 2, fontSize: t.size, ...glowWhite, opacity: out }}>
        {t.text.slice(0, n)}
        <span style={{ opacity: d % 6 < 3 ? 1 : 0, color: ORANGE }}>|</span>
      </div>
    );
  }
  const sp = interpolate(d, [0, 12], [26, 10], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ ...baseText, top: t.y - t.size / 2, fontFamily: "Sora", fontWeight: 700, fontSize: t.size, letterSpacing: sp, color: "#FFFFFF", textShadow: `0 0 14px ${ORANGE}, 0 2px 10px rgba(0,0,0,0.9)`, opacity: interpolate(d, [0, 5], [0, 1], cl) * out }}>
      {t.text}
    </div>
  );
};

// ---------------- end card (over her last tree shot, she keeps talking) ----------------
const EndCard: React.FC<{ fr: number }> = ({ fr }) => {
  const s = 28.3;
  const d = fr - f(s);
  if (d < 0) return null;
  const line = (at: number) => {
    const dd = fr - f(at);
    return {
      opacity: interpolate(dd, [0, 5], [0, 1], cl),
      transform: `translateY(${interpolate(dd, [0, 7], [36, 0], { ...cl, easing: Easing.out(Easing.cubic) })}px)`,
    };
  };
  const logoSc = interpolate(d, [0, 7], [1.5, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const sheen = interpolate(d, [6, 20], [-40, 140], cl);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,6,0,0.75) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 66%, rgba(15,4,0,0.85) 100%)", opacity: interpolate(d, [0, 8], [0, 1], cl) }} />
      <div style={{ position: "absolute", left: 540 - 250, top: 90, width: 500, transform: `scale(${logoSc})`, opacity: interpolate(d, [0, 4], [0, 1], cl) }}>
        <Img src={staticFile("nye/logo.png")} style={{ width: "100%", filter: "drop-shadow(0 0 26px rgba(255,140,40,0.8))" }} />
        <AbsoluteFill
          style={{
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sheen - 12}%, rgba(255,245,220,0.6) ${sheen}%, rgba(255,255,255,0) ${sheen + 12}%)`,
            mixBlendMode: "overlay",
            WebkitMaskImage: `url(${staticFile("nye/logo.png")})`,
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
      <div style={{ ...baseText, top: 1565, fontSize: 60, letterSpacing: -2, ...glowOrange, ...line(28.4) }}>CHRISTMAS AFTER PARTY</div>
      <div style={{ ...baseText, top: 1660, fontSize: 50, ...glowWhite, ...line(28.6) }}>DEC 25 · 8 PM – 2 AM</div>
      <div style={{ ...baseText, top: 1740, fontFamily: "Sora", fontWeight: 700, fontSize: 36, letterSpacing: 10, color: "#fff", textShadow: `0 0 14px ${ORANGE}`, ...line(28.8) }}>
        DJ KALYAN · ROYAL PALACE · AKRON
      </div>
    </AbsoluteFill>
  );
};

export const XmasParty: React.FC = () => {
  const fr = useCurrentFrame();
  const live = TEXTS.filter((x) => fr >= f(x.s) && fr < f(x.e));
  const fadeOut = interpolate(fr, [XMAS2_TOTAL - 8, XMAS2_TOTAL - 1], [1, 0], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {[5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
          <filter key={v} id={`xhb${v}`}>
            <feGaussianBlur stdDeviation={`${v} 0`} />
          </filter>
        ))}
      </svg>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Footage fr={fr} />
        <Transitions fr={fr} />
        {/* warm festive grade + vignette */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,140,40,0.10), rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(120,20,0,0.12))", mixBlendMode: "soft-light" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
        <Snow fr={fr} />
        <Twinkles fr={fr} />
        <SnowBurst fr={fr} at={6.7} />
        <SnowBurst fr={fr} at={26.37} n={60} />
        <EndCard fr={fr} />
        {live.map((x, i) => (
          <Text key={i} t={x} fr={fr} />
        ))}
        <Grain fr={fr} />
      </AbsoluteFill>
      <Audio src={staticFile("xmas2/mix.wav")} />
    </AbsoluteFill>
  );
};
