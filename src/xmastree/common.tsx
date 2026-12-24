// Shared pieces for the three Royal Palace Akron "Christmas tree" reels (1080x1920, 30 fps).
// One photoreal AI plate (public/xmastree/tree.jpg: gold-decorated tree in a dark ballroom, gifts below),
// real event clips cropped clear of their burned-in captions (public/xmastree/clips/*.mp4, 1080x1080).
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "BerkshireSwash", url: staticFile("fonts/BerkshireSwash.woff2"), weight: "400" });
loadFont({ family: "FrauncesX", url: staticFile("fonts/FrauncesVar.woff2"), weight: "100 900" });

export const FPS = 30;
export const f = (t: number) => Math.round(t * FPS);
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const W = 1080;
export const H = 1920;

// tree geometry on the plate
export const STAR = { x: 505, y: 100 };
export const APEX = { x: 512, y: 178 };
export const BASE_Y = 1450;
export const TREE_CX = 515;
export const halfWidth = (y: number) => Math.max(0, (470 * (y - APEX.y)) / (BASE_Y - APEX.y));

// ---------- type ----------
const warmGlow =
  "0 1px 0 #E9B96A, 0 0 6px rgba(255,236,196,0.85), 0 0 18px rgba(255,176,80,0.7), 0 0 38px rgba(255,120,40,0.4), 0 4px 10px rgba(0,0,0,0.85)";
export const serif = (size: number, spacing = 6, color = "#FFF1D4"): React.CSSProperties => ({
  fontFamily: "FrauncesX",
  fontWeight: 800,
  fontVariationSettings: '"opsz" 144',
  fontSize: size,
  letterSpacing: spacing,
  color,
  textShadow: warmGlow,
  lineHeight: 1.05,
  whiteSpace: "nowrap",
  textTransform: "uppercase",
});
export const script = (size: number, white = false): React.CSSProperties => ({
  fontFamily: "BerkshireSwash",
  fontSize: size,
  lineHeight: 1.0,
  whiteSpace: "nowrap",
  color: "transparent",
  WebkitTextStroke: `${Math.max(1.5, size / 90)}px ${white ? "#F6D58E" : "#FFF3D0"}`,
  backgroundImage: white
    ? "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 55%, #FFF3DC 80%, #F3D9A6 100%)"
    : "linear-gradient(180deg, #FFF8E4 0%, #FBE3A8 35%, #E9B865 60%, #FFF0C8 80%, #D89A42 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  filter:
    "drop-shadow(1px 2px 0 #9A6416) drop-shadow(0 0 8px rgba(255,220,150,0.85)) drop-shadow(0 0 26px rgba(255,150,40,0.7)) drop-shadow(0 10px 16px rgba(0,0,0,0.85))",
});
export const centred = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, textAlign: "center" });

// animated title: letters rise + unblur one by one
export const RiseText: React.FC<{ text: string; d: number; style: React.CSSProperties; stagger?: number; dur?: number }> = ({
  text,
  d,
  style,
  stagger = 1.2,
  dur = 12,
}) => (
  <span style={{ display: "inline-block" }}>
    {text.split("").map((ch, i) => {
      const k = interpolate(d - i * stagger, [0, dur], [0, 1], cl);
      const e = 1 - Math.pow(1 - k, 3);
      return (
        <span
          key={i}
          style={{
            ...style,
            display: "inline-block",
            opacity: e,
            transform: `translateY(${(1 - e) * 40}px) scale(${0.85 + 0.15 * e})`,
            filter: `${style.filter ?? ""} blur(${(1 - e) * 8}px)`,
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      );
    })}
  </span>
);

// ---------- plate with camera ----------
// cam: scale + the plate point that sits at screen (sx, sy)
export type Cam = { s: number; px: number; py: number; sx?: number; sy?: number };
export const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({
  s: a.s + (b.s - a.s) * k,
  px: a.px + (b.px - a.px) * k,
  py: a.py + (b.py - a.py) * k,
  sx: (a.sx ?? 540) + ((b.sx ?? 540) - (a.sx ?? 540)) * k,
  sy: (a.sy ?? 960) + ((b.sy ?? 960) - (a.sy ?? 960)) * k,
});
export const camTransform = (c: Cam) => {
  const sx = c.sx ?? 540;
  const sy = c.sy ?? 960;
  return `translate(${sx - c.px * c.s}px, ${sy - c.py * c.s}px) scale(${c.s})`;
};
// map a plate point to screen under a camera
export const toScreen = (c: Cam, x: number, y: number) => ({ x: (c.sx ?? 540) + (x - c.px) * c.s, y: (c.sy ?? 960) + (y - c.py) * c.s });

export const PlateLayer: React.FC<{ cam: Cam; filter?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  cam,
  filter,
  children,
  style,
}) => (
  <AbsoluteFill style={{ overflow: "hidden", ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: camTransform(cam) }}>
      <Img src={staticFile("xmastree/tree.jpg")} style={{ width: W, height: H, filter }} />
      {children}
    </div>
  </AbsoluteFill>
);

// twinkling fairy lights scattered inside the tree silhouette (plate coordinates)
const LIGHTS = Array.from({ length: 150 }, (_, i) => {
  const y = APEX.y + 40 + random(`ly${i}`) * (BASE_Y - APEX.y - 60);
  const hw = halfWidth(y) * 0.92;
  return { x: TREE_CX + (random(`lx${i}`) * 2 - 1) * hw, y, ph: random(`lp${i}`) * 100, sp: 0.08 + random(`ls${i}`) * 0.12, r: 5 + random(`lr${i}`) * 9 };
});
export const Twinkles: React.FC<{ fr: number; amount?: number; maxY?: number; minY?: number }> = ({ fr, amount = 1, maxY = 9999, minY = 0 }) => (
  <>
    {LIGHTS.filter((l) => l.y <= maxY && l.y >= minY).map((l, i) => {
      const tw = Math.pow(0.5 + 0.5 * Math.sin(fr * l.sp + l.ph), 6);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: l.x - l.r * 3,
            top: l.y - l.r * 3,
            width: l.r * 6,
            height: l.r * 6,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,250,225,1) 0%, rgba(255,214,130,0.75) 18%, rgba(255,170,60,0.25) 40%, rgba(255,150,40,0) 70%)",
            opacity: tw * amount,
            mixBlendMode: "screen",
          }}
        />
      );
    })}
  </>
);

// drifting golden dust (screen space)
export const GoldDust: React.FC<{ fr: number; n?: number; opacity?: number }> = ({ fr, n = 40, opacity = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const sp = 0.6 + random(`ds${i}`) * 1.4;
      const y = (((random(`dy${i}`) * H - fr * sp) % H) + H) % H;
      const x = random(`dx${i}`) * W + Math.sin(fr * 0.03 + i) * 18;
      const r = 1.5 + random(`dr${i}`) * 3.5;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(fr * 0.07 + i * 1.7));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: "#FFE7AE",
            boxShadow: `0 0 ${r * 4}px ${r}px rgba(255,200,110,0.8)`,
            opacity: opacity * tw,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// sparkle burst (screen space) around a point
export const Burst: React.FC<{ d: number; x: number; y: number; n?: number; spread?: number; dur?: number; seed?: string }> = ({
  d,
  x,
  y,
  n = 26,
  spread = 420,
  dur = 26,
  seed = "b",
}) => {
  if (d < 0 || d > dur) return null;
  const k = d / dur;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const dist = (0.35 + 0.65 * random(`${seed}d${i}`)) * spread * (1 - Math.pow(1 - k, 3));
        const r = 3 + random(`${seed}r${i}`) * 6;
        const o = interpolate(k, [0, 0.15, 1], [0, 1, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * dist - r,
              top: y + Math.sin(a) * dist - r + k * k * 60,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: "#FFF6D8",
              boxShadow: `0 0 ${r * 3}px ${r * 1.2}px rgba(255,205,120,0.9)`,
              opacity: o,
            }}
          />
        );
      })}
    </>
  );
};

// soft radial flare (screen space)
export const Flare: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = "255,214,140" }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, rgba(255,255,245,${o}) 0%, rgba(${color},${o * 0.75}) 18%, rgba(${color},${o * 0.25}) 45%, rgba(${color},0) 70%)`,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

export const Vignette: React.FC<{ o?: number }> = ({ o = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${o}) 100%)`, pointerEvents: "none" }} />
);

// light rays fanning out from a point (screen space)
export const Rays: React.FC<{ x: number; y: number; o: number; rot?: number; size?: number }> = ({ x, y, o, rot = 0, size = 1400 }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      opacity: o,
      transform: `rotate(${rot}deg)`,
      background:
        "repeating-conic-gradient(from 0deg, rgba(255,226,160,0.55) 0deg 4deg, rgba(255,226,160,0) 4deg 15deg)",
      WebkitMaskImage: "radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 25%, rgba(0,0,0,0) 62%)",
      maskImage: "radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 25%, rgba(0,0,0,0) 62%)",
      mixBlendMode: "screen",
    }}
  />
);

// ---------- end card (shared) ----------
export const EndCard: React.FC<{ d: number; line1: string; line2: string }> = ({ d, line1, line2 }) => {
  const logoK = interpolate(d, [0, 16], [0, 1], cl);
  const e = 1 - Math.pow(1 - logoK, 3);
  const fade = (a: number) => interpolate(d, [a, a + 12], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Img
        src={staticFile("xmastree/logo.png")}
        style={{
          position: "absolute",
          left: 540 - 330,
          top: 300,
          width: 660,
          opacity: e,
          transform: `scale(${0.8 + 0.2 * e})`,
          filter: `drop-shadow(0 0 30px rgba(255,190,100,${0.6 * e})) drop-shadow(0 10px 20px rgba(0,0,0,0.8))`,
        }}
      />
      <div style={centred(800)}>
        <RiseText text="Merry" d={d - 8} style={script(150, true)} />
      </div>
      <div style={centred(950)}>
        <RiseText text="Christmas" d={d - 14} style={script(170)} />
      </div>
      <div style={{ ...centred(1170), opacity: fade(26) }}>
        <span style={serif(33, 4)}>{line1}</span>
      </div>
      <div style={{ ...centred(1232), opacity: fade(32) }}>
        <span style={serif(25, 3, "#F3D9A6")}>{line2}</span>
      </div>
      <div style={{ ...centred(1600), opacity: fade(40) }}>
        <span style={serif(34, 6)}>134 E Tallmadge Ave · Akron</span>
      </div>
      <div style={{ ...centred(1660), opacity: fade(46) }}>
        <span style={serif(28, 8, "#F3D9A6")}>Now booking 2027 celebrations</span>
      </div>
    </AbsoluteFill>
  );
};
