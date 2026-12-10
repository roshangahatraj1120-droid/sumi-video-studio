// Royal Palace Akron — New Year's Eve beat reel (music-only, 29.5 s, 1080x1920).
// Music: the user's track from 0:40 (public/nyebeat/music.wav, already trimmed).
// Every cut sits on a detected beat (~112 BPM, 0.535 s). Drops at t=3.06 and t=21.34.
// Shots are pre-cut, tone-mapped 1080x1920 clips in public/nyebeat/sNN.mp4.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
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
export const BEAT_TOTAL = Math.round(29.5 * FPS);
const f = (t: number) => Math.round(t * FPS);

const ORANGE = "#FF8A1E";
const HOT = "#FF5A00";
const GOLD = "#FFC46B";

// ---------- shots (video seconds) ----------
type Fx = "punch" | "slideL" | "slideR" | "zoomOut" | "glitch" | "shake";
const SHOT_T: [number, number][] = [
  [0.0, 0.88], [0.88, 1.95], [1.95, 2.53], [2.53, 3.06],
  [3.06, 3.6], [3.6, 4.13], [4.13, 4.71], [4.71, 5.24],
  [5.24, 6.34], [6.34, 6.87], [6.87, 7.43],
  [7.43, 7.96], [7.96, 8.52], [8.52, 9.08], [9.08, 9.61],
  [9.61, 10.7], [10.7, 11.24], [11.24, 11.79],
  [11.79, 12.33], [12.33, 12.88], [12.88, 13.42], [13.42, 13.98],
  [13.98, 15.07], [15.07, 15.6], [15.6, 16.16],
  [16.16, 16.69], [16.69, 17.25], [17.25, 17.95], [17.95, 18.6], [18.6, 19.13],
  [19.13, 20.24], [20.24, 21.34],
  [21.34, 21.87], [21.87, 22.43], [22.43, 22.98], [22.98, 23.52],
  [23.52, 24.08], [24.08, 24.61], [24.61, 25.17],
  [25.17, 29.5],
];
const FX: Fx[] = [
  "zoomOut", "punch", "slideR", "punch",
  "shake", "glitch", "slideL", "punch",
  "zoomOut", "slideR", "glitch",
  "punch", "punch", "punch", "punch",
  "zoomOut", "slideL", "glitch",
  "slideR", "glitch", "slideL", "punch",
  "zoomOut", "glitch", "slideR",
  "punch", "slideL", "glitch", "slideR", "punch",
  "zoomOut", "zoomOut",
  "shake", "glitch", "slideL", "slideR",
  "glitch", "punch", "punch",
  "zoomOut",
];
const SHOTS = SHOT_T.map(([s, e], i) => ({
  s,
  e,
  fx: FX[i],
  src: `nyebeat/s${String(i).padStart(2, "0")}.mp4`,
}));

const BEATS = [
  0.32, 0.88, 1.41, 1.95, 2.53, 3.06, 3.6, 4.13, 4.71, 5.24, 5.78, 6.34, 6.87, 7.43, 7.96, 8.52,
  9.08, 9.61, 10.14, 10.7, 11.24, 11.79, 12.33, 12.88, 13.42, 13.98, 14.51, 15.07, 15.6, 16.16,
  16.69, 17.25, 17.95, 18.6, 19.13, 19.59, 20.24, 20.8, 21.34, 21.87, 22.43, 22.98, 23.52, 24.08,
  24.61, 25.17, 25.7, 26.26, 26.79, 27.35, 27.88, 28.42, 28.95,
];
const DROPS = [3.06, 21.34];
const BARS = [5.24, 7.43, 9.61, 11.79, 13.98, 16.16, 23.52, 25.17];

const lastBeat = (t: number) => {
  let b = -10;
  for (const x of BEATS) if (x <= t + 1e-6) b = x;
  return b;
};

// ---------- shot layer ----------
const Shot: React.FC<{ shot: (typeof SHOTS)[number]; fr: number; i: number }> = ({ shot, fr, i }) => {
  const d = fr - f(shot.s);
  const len = f(shot.e) - f(shot.s);
  const ease = Easing.out(Easing.cubic);
  let scale = 1.06;
  let tx = 0;
  let ty = 0;
  let blurX = 0;
  if (shot.fx === "punch" || shot.fx === "glitch" || shot.fx === "shake") {
    scale = interpolate(d, [0, 5], [1.22, 1.06], { extrapolateRight: "clamp", easing: ease }) +
      interpolate(d, [5, len], [0, 0.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  } else if (shot.fx === "zoomOut") {
    scale = interpolate(d, [0, len], [1.2, 1.04], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  } else {
    const dir = shot.fx === "slideL" ? -1 : 1;
    tx = interpolate(d, [0, 5], [dir * 260, 0], { extrapolateRight: "clamp", easing: ease });
    blurX = interpolate(d, [0, 5], [40, 0], { extrapolateRight: "clamp" });
    scale = 1.1 + interpolate(d, [0, len], [0, 0.04], { extrapolateRight: "clamp" });
  }
  // beat bump inside longer shots
  const t = fr / FPS;
  const lb = lastBeat(t);
  if (lb > shot.s + 0.05) {
    const bd = fr - f(lb);
    scale += interpolate(bd, [0, 2, 7], [0, 0.035, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  // shake on drops / shake shots
  const shaking = shot.fx === "shake" || DROPS.some((x) => Math.abs(x - shot.s) < 0.01);
  if (shaking) {
    const amp = interpolate(d, [0, 12], [26, 0], { extrapolateRight: "clamp" });
    tx += (random(`sx${fr}`) - 0.5) * 2 * amp;
    ty += (random(`sy${fr}`) - 0.5) * 2 * amp;
  }
  const isEnd = i === SHOTS.length - 1;
  const endBlur = isEnd ? interpolate(d, [0, 18], [0, 14], { extrapolateRight: "clamp" }) : 0;
  const endDim = isEnd ? interpolate(d, [0, 18], [1, 0.42], { extrapolateRight: "clamp" }) : 1;
  const filter = `contrast(1.12) saturate(1.25) brightness(${1.04 * endDim})${endBlur ? ` blur(${endBlur}px)` : ""}${
    blurX > 0.5 ? ` url(#hb${Math.round(blurX)})` : ""
  }`;
  const video = (extra?: React.CSSProperties) => (
    <OffthreadVideo
      muted
      src={staticFile(shot.src)}
      style={{ width: "100%", height: "100%", objectFit: "cover", ...extra }}
    />
  );
  const glitchOn = shot.fx === "glitch" && d < 5;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})`, filter }}>
      {video()}
      {glitchOn && (
        <>
          {[0, 1, 2, 3].map((k) => {
            const y0 = random(`gy${i}${k}${Math.floor(d / 2)}`) * 1700;
            const h = 70 + random(`gh${i}${k}`) * 180;
            const off = (random(`go${i}${k}${d}`) - 0.5) * 160;
            return (
              <AbsoluteFill
                key={k}
                style={{
                  clipPath: `inset(${y0}px 0 ${Math.max(0, 1920 - y0 - h)}px 0)`,
                  transform: `translateX(${off}px)`,
                  mixBlendMode: "screen",
                  filter: k % 2 ? "hue-rotate(160deg) saturate(2)" : "hue-rotate(-60deg) saturate(2)",
                  opacity: 0.85,
                }}
              >
                {video()}
              </AbsoluteFill>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
const Flash: React.FC<{ fr: number }> = ({ fr }) => {
  let o = 0;
  for (const x of DROPS) {
    const d = fr - f(x);
    if (d >= 0 && d < 8) o = Math.max(o, interpolate(d, [0, 8], [1, 0]));
  }
  for (const x of BARS) {
    const d = fr - f(x);
    if (d >= 0 && d < 5) o = Math.max(o, interpolate(d, [0, 5], [0.38, 0]));
  }
  // pre-drop strobe on the build (2.53 → 3.06)
  if (fr >= f(2.53) && fr < f(3.06)) o = Math.max(o, (fr - f(2.53)) % 4 < 1 ? 0.35 : 0);
  return o > 0 ? <AbsoluteFill style={{ background: "#FFF4E6", opacity: o, mixBlendMode: "screen" }} /> : null;
};

const Leak: React.FC<{ fr: number }> = ({ fr }) => {
  // warm leak sweeping across on long holds
  const holds = [5.24, 9.61, 13.98, 19.13];
  let el: React.ReactNode = null;
  holds.forEach((h) => {
    const d = fr - f(h);
    if (d >= 0 && d < 30) {
      const x = interpolate(d, [0, 30], [-30, 130]);
      const o = interpolate(d, [0, 6, 22, 30], [0, 0.55, 0.4, 0]);
      el = (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 45% 70% at ${x}% 40%, rgba(255,140,40,0.9), rgba(255,60,0,0.35) 45%, rgba(0,0,0,0) 70%)`,
            mixBlendMode: "screen",
            opacity: o,
          }}
        />
      );
    }
  });
  return <>{el}</>;
};

const Grain: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay" }}>
    <svg width="1080" height="1920">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={fr % 50} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

const Confetti: React.FC<{ fr: number; from: number; n?: number }> = ({ fr, from, n = 70 }) => {
  const d = fr - f(from);
  if (d < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const x0 = random(`cx${i}`) * 1080;
        const vx = (random(`cvx${i}`) - 0.5) * 14;
        const vy = -18 - random(`cvy${i}`) * 26;
        const g = 1.1;
        const tt = d;
        const burst = i < n * 0.55;
        const x = burst ? 540 + vx * tt * 2.4 : x0 + Math.sin((tt + i * 7) / 9) * 30;
        const y = burst ? 980 + vy * tt + 0.5 * g * tt * tt : -60 + ((tt * (5 + (i % 5)) + random(`cy${i}`) * 1900) % 2000);
        const w = 10 + random(`cw${i}`) * 14;
        const rot = tt * (8 + (i % 7) * 3);
        const col = [GOLD, "#FFFFFF", ORANGE, "#FFE3A8"][i % 4];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: w * 0.45,
              background: col,
              borderRadius: 2,
              transform: `rotate(${rot}deg) scaleX(${Math.cos(rot / 20)})`,
              boxShadow: `0 0 10px ${col}`,
              opacity: 0.95,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Embers: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(22).fill(0).map((_, i) => {
      const sp = 2 + random(`es${i}`) * 4;
      const x = random(`ex${i}`) * 1080 + Math.sin((fr + i * 20) / 25) * 20;
      const y = ((((random(`ey${i}`) * 2100 - fr * sp) % 2100) + 2100) % 2100) - 100;
      const s = 3 + random(`ez${i}`) * 6;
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
            background: "#FFC27A",
            boxShadow: `0 0 ${s * 2}px ${ORANGE}, 0 0 ${s * 4}px ${HOT}`,
            opacity: 0.5 + 0.4 * Math.sin((fr + i * 13) / 6),
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// ---------- text ----------
const glowWhite = {
  color: "#FFF7EE",
  textShadow: `0 0 6px #FFD2A0, 0 0 18px ${ORANGE}, 0 0 42px ${HOT}, 0 0 90px rgba(255,90,0,0.7), 0 6px 20px rgba(0,0,0,0.6)`,
};
const glowOrange = {
  color: "#FFA449",
  textShadow: `0 0 4px #FFE2C0, 0 0 16px ${ORANGE}, 0 0 40px ${HOT}, 0 0 80px rgba(255,90,0,0.8), 0 6px 20px rgba(0,0,0,0.6)`,
};

type T =
  | { k: "stamp"; s: number; e: number; text: string; size: number; y: number; orange?: boolean; track?: number }
  | { k: "slide"; s: number; e: number; text: string; size: number; y: number; from: -1 | 1; orange?: boolean }
  | { k: "type"; s: number; e: number; text: string; size: number; y: number }
  | { k: "sub"; s: number; e: number; text: string; size: number; y: number }
  | { k: "count"; s: number; e: number; text: string; size: number; y: number };

const TEXTS: T[] = [
  { k: "sub", s: 0.08, e: 0.88, text: "AKRON · OHIO", size: 40, y: 1380 },
  { k: "type", s: 0.88, e: 1.95, text: "ARE YOU", size: 120, y: 1330 },
  { k: "stamp", s: 1.95, e: 3.06, text: "READY?", size: 190, y: 880 },
  { k: "slide", s: 3.06, e: 4.71, text: "NEW YEAR'S", size: 112, y: 650, from: -1 },
  { k: "slide", s: 3.6, e: 4.71, text: "EVE", size: 320, y: 880, from: 1, orange: true },
  { k: "stamp", s: 5.24, e: 6.34, text: "ROYAL", size: 200, y: 760 },
  { k: "stamp", s: 5.78, e: 6.34, text: "PALACE", size: 168, y: 980, orange: true },
  { k: "stamp", s: 7.43, e: 7.96, text: "DANCE", size: 210, y: 880 },
  { k: "stamp", s: 7.96, e: 8.52, text: "MUSIC", size: 210, y: 880, orange: true },
  { k: "stamp", s: 8.52, e: 9.08, text: "LIGHTS", size: 196, y: 880 },
  { k: "stamp", s: 9.08, e: 9.61, text: "VIBES", size: 220, y: 880, orange: true },
  { k: "stamp", s: 9.61, e: 11.24, text: "DJ KALYAN", size: 128, y: 1300 },
  { k: "sub", s: 9.85, e: 11.24, text: "LIVE  ON  THE  DECKS", size: 40, y: 1470 },
  { k: "stamp", s: 13.98, e: 15.07, text: "DEC 31", size: 230, y: 860, orange: true },
  { k: "sub", s: 14.1, e: 15.07, text: "THIS NEW YEAR'S EVE", size: 42, y: 1100 },
  { k: "stamp", s: 15.07, e: 16.69, text: "LAST NIGHT", size: 132, y: 800 },
  { k: "stamp", s: 15.6, e: 16.69, text: "OF 2026", size: 170, y: 990, orange: true },
  { k: "stamp", s: 18.6, e: 19.13, text: "GET READY", size: 140, y: 880 },
  { k: "sub", s: 19.13, e: 21.34, text: "THE  COUNTDOWN", size: 46, y: 520 },
  { k: "count", s: 19.59, e: 20.24, text: "3", size: 560, y: 860 },
  { k: "count", s: 20.24, e: 20.8, text: "2", size: 560, y: 860 },
  { k: "count", s: 20.8, e: 21.34, text: "1", size: 560, y: 860 },
  { k: "stamp", s: 21.34, e: 22.43, text: "2027", size: 280, y: 860, orange: true },
  { k: "stamp", s: 22.43, e: 23.52, text: "HAPPY", size: 190, y: 740 },
  { k: "stamp", s: 22.7, e: 23.52, text: "NEW YEAR", size: 128, y: 990, orange: true },
  { k: "stamp", s: 24.08, e: 25.17, text: "BE THERE", size: 150, y: 880 },
];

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

const Text: React.FC<{ t: T; fr: number }> = ({ t, fr }) => {
  const d = fr - f(t.s);
  const len = f(t.e) - f(t.s);
  const out = interpolate(fr, [f(t.e) - 3, f(t.e)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lb = lastBeat(fr / FPS);
  const bump = lb >= t.s ? interpolate(fr - f(lb), [0, 2, 6], [0, 0.05, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  if (t.k === "stamp") {
    const sc = interpolate(d, [0, 4], [1.9, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const bl = interpolate(d, [0, 4], [22, 0], { extrapolateRight: "clamp" });
    const exitSc = interpolate(fr, [f(t.e) - 3, f(t.e)], [1, 1.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div
        style={{
          ...baseText,
          top: t.y - t.size / 2,
          fontSize: t.size,
          letterSpacing: t.track ?? -2,
          ...(t.orange ? glowOrange : glowWhite),
          transform: `scale(${(sc + bump) * exitSc})`,
          filter: `blur(${bl}px)`,
          opacity: Math.min(1, d / 2 + 0.3) * out,
        }}
      >
        {t.text}
      </div>
    );
  }
  if (t.k === "slide") {
    const x = interpolate(d, [0, 6], [t.from * 1100, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.exp) });
    const sk = interpolate(d, [0, 6], [t.from * -18, 0], { extrapolateRight: "clamp" });
    return (
      <div
        style={{
          ...baseText,
          top: t.y - t.size / 2,
          fontSize: t.size,
          letterSpacing: -3,
          ...(t.orange ? glowOrange : glowWhite),
          transform: `translateX(${x}px) skewX(${sk}deg) scale(${1 + bump})`,
          opacity: out,
        }}
      >
        {t.text}
      </div>
    );
  }
  if (t.k === "type") {
    const n = Math.min(t.text.length, Math.floor(d / 2) + 1);
    return (
      <div style={{ ...baseText, top: t.y - t.size / 2, fontSize: t.size, ...glowWhite, opacity: out, transform: `scale(${1 + bump})` }}>
        {t.text.slice(0, n)}
        <span style={{ opacity: d % 6 < 3 ? 1 : 0, color: ORANGE }}>|</span>
      </div>
    );
  }
  if (t.k === "sub") {
    const sp = interpolate(d, [0, 12], [30, 12], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    return (
      <div
        style={{
          ...baseText,
          top: t.y - t.size / 2,
          fontFamily: "Sora",
          fontWeight: 700,
          fontSize: t.size,
          letterSpacing: sp,
          color: "#FFFFFF",
          textShadow: `0 0 14px ${ORANGE}, 0 2px 10px rgba(0,0,0,0.9)`,
          opacity: interpolate(d, [0, 5], [0, 1], { extrapolateRight: "clamp" }) * out,
        }}
      >
        {t.text}
      </div>
    );
  }
  // countdown number: outlined, ring pulse
  const sc = interpolate(d, [0, len], [1.25, 0.95], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const ring = interpolate(d, [0, len], [0.4, 1.5], { extrapolateRight: "clamp" });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 540 - 330,
          top: t.y - 330,
          width: 660,
          height: 660,
          borderRadius: "50%",
          border: `10px solid ${ORANGE}`,
          boxShadow: `0 0 40px ${ORANGE}, inset 0 0 40px ${HOT}`,
          transform: `scale(${ring})`,
          opacity: interpolate(d, [0, len], [0.9, 0]),
        }}
      />
      <div
        style={{
          ...baseText,
          top: t.y - t.size * 0.52,
          fontSize: t.size,
          color: "rgba(255,255,255,0.08)",
          WebkitTextStroke: `10px #FFF3E4`,
          filter: `drop-shadow(0 0 16px ${ORANGE}) drop-shadow(0 0 40px ${HOT})`,
          transform: `scale(${sc})`,
          opacity: out,
        }}
      >
        {t.text}
      </div>
    </>
  );
};

// ---------- end card ----------
const EndCard: React.FC<{ fr: number }> = ({ fr }) => {
  const s = 25.17;
  const d = fr - f(s);
  if (d < 0) return null;
  const logoSc = interpolate(d, [0, 7], [1.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const logoO = interpolate(d, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  const line = (at: number) => {
    const dd = fr - f(at);
    return {
      opacity: interpolate(dd, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      transform: `translateY(${interpolate(dd, [0, 7], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })}px)`,
    };
  };
  const sheen = interpolate(d, [8, 30], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(fr, [f(28.9), f(29.5)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(60,22,4,0.55) 0%, rgba(0,0,0,0.6) 70%)" }} />
      <div style={{ position: "absolute", left: 540 - 330, top: 430, width: 660, transform: `scale(${logoSc})`, opacity: logoO }}>
        <Img src={staticFile("nye/logo.png")} style={{ width: "100%", filter: `drop-shadow(0 0 30px rgba(255,140,40,0.75))` }} />
        <AbsoluteFill
          style={{
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sheen - 12}%, rgba(255,245,220,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 12}%)`,
            mixBlendMode: "overlay",
            WebkitMaskImage: `url(${staticFile("nye/logo.png")})`,
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
      <div style={{ ...baseText, top: 965, fontSize: 84, letterSpacing: -2, ...glowOrange, ...line(25.7) }}>NEW YEAR'S EVE</div>
      <div style={{ ...baseText, top: 1105, fontSize: 64, ...glowWhite, ...line(26.26) }}>DEC 31 · DJ KALYAN</div>
      <div
        style={{
          ...baseText,
          top: 1230,
          fontFamily: "Sora",
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 12,
          color: "#fff",
          textShadow: `0 0 14px ${ORANGE}`,
          ...line(26.79),
        }}
      >
        ROYAL PALACE · AKRON
      </div>
      <div
        style={{
          ...baseText,
          top: 1300,
          fontFamily: "Sora",
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: 6,
          color: "rgba(255,210,160,0.9)",
          ...line(27.35),
        }}
      >
        PRESENTED BY ROYAL ENTERTAINMENT
      </div>
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const NyeBeat: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const idx = SHOTS.findIndex((s) => t >= s.s && t < s.e);
  const live = TEXTS.filter((x) => fr >= f(x.s) && fr < f(x.e));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {[5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
          <filter key={v} id={`hb${v}`}>
            <feGaussianBlur stdDeviation={`${v} 0`} />
          </filter>
        ))}
      </svg>
      {SHOTS.map((s, i) =>
        i === idx || (i === idx - 1 && fr - f(SHOTS[idx].s) < 0) ? (
          <Sequence key={i} from={f(s.s)} durationInFrames={f(s.e) - f(s.s)} layout="none">
            <Shot shot={s} fr={fr} i={i} />
          </Sequence>
        ) : null,
      )}
      {/* grade + vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%), linear-gradient(180deg, rgba(30,8,0,0.35) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 70%, rgba(20,5,0,0.5) 100%)",
        }}
      />
      <Leak fr={fr} />
      <Embers fr={fr} />
      {fr >= f(21.34) && fr < f(25.17) && <Confetti fr={fr} from={21.34} />}
      {fr >= f(25.17) && <Confetti fr={fr} from={25.17} n={50} />}
      <EndCard fr={fr} />
      {live.map((x, i) => (
        <Text key={i} t={x} fr={fr} />
      ))}
      <Flash fr={fr} />
      <Grain fr={fr} />
      <Audio src={staticFile("nyebeat/music.wav")} />
    </AbsoluteFill>
  );
};
