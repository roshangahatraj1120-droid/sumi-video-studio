// Royal Palace Akron — Christmas After Party animated flyer reel (24.3 s, 1080x1920).
// Styled after the user's reference: red festive backdrop, lit wreath badge, gold 3D stars,
// garland, details revealed line by line with light-burst transitions. DJ Kalyan studio cutout.
// Music: user's Tunetank track from 76.75 s so the song's own ending lands on the final poster.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "BerkshireSwash", url: staticFile("fonts/BerkshireSwash.woff2"), weight: "400" });
loadFont({ family: "FrauncesX", url: staticFile("fonts/FrauncesVar.woff2"), weight: "100 900" });

export const FPS = 30;
export const XMASDJ_TOTAL = 729;
const f = (t: number) => Math.round(t * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// edit timeline, mirroring the reference's structure, snapped to the music's beats
const T_WHIP = 1.95; // badge -> whip pan down
const T_CU1 = 2.4; // burst into DJ close-up
const T_LEAK1 = 3.9; // light leak -> date card
const T_FLASH1 = 6.6; // white flash -> full flyer
const T_LEAK2 = 8.9; // -> DJ plaque card
const T_LEAK3 = 11.15; // -> time card
const T_LEAK4 = 13.55; // -> venue card
const T_BURST = 16.4; // white burst -> DJ close-up 2
const T_FLASH2 = 19.83; // -> flyer zoom-out
const T_FLASH3 = 21.05; // -> final flyer
const LEAKS = [T_LEAK1, T_LEAK2, T_LEAK3, T_LEAK4];
const WHITES = [T_FLASH1, T_BURST, T_FLASH2, T_FLASH3];

// ---------------- text styles ----------------
// reference lettering: bold soft serif caps, tight tracking, cream with a warm glow
const goldGlow = "0 1px 0 #E9B96A, 0 0 5px rgba(255,236,196,0.9), 0 0 16px rgba(255,176,80,0.75), 0 0 34px rgba(255,120,40,0.45), 0 4px 8px rgba(90,0,8,0.7)";
const cinzel = (size: number, weight = 700, spacing = 2): React.CSSProperties => ({
  fontFamily: "FrauncesX",
  fontWeight: Math.max(800, weight),
  fontVariationSettings: '"opsz" 144',
  fontSize: size * 1.05,
  letterSpacing: Math.min(spacing, 4) * 0.35,
  color: "#FFF1D4",
  textShadow: goldGlow,
  lineHeight: 1,
  whiteSpace: "nowrap",
});
// bold swash display title (white first word, gold second, as in the reference)
const scriptStyle = (size: number, gold = false): React.CSSProperties => ({
  fontFamily: "BerkshireSwash",
  fontSize: size,
  lineHeight: 1.0,
  whiteSpace: "nowrap",
  color: "transparent",
  WebkitTextStroke: `${Math.max(1.5, size / 90)}px ${gold ? "#FFF3D0" : "#F6D58E"}`,
  backgroundImage: gold
    ? "linear-gradient(180deg, #FFF8E4 0%, #FBE3A8 35%, #E9B865 60%, #FFF0C8 80%, #D89A42 100%)"
    : "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 55%, #FFF3DC 80%, #F3D9A6 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  filter: "drop-shadow(1px 2px 0 #B77A22) drop-shadow(0 0 8px rgba(255,220,150,0.9)) drop-shadow(0 0 26px rgba(255,150,40,0.85)) drop-shadow(0 10px 16px rgba(60,0,0,0.8))",
});
const centred = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, textAlign: "center" });

// ---------------- photoreal plates (AI-generated artwork) ----------------
const Plate: React.FC<{ src: string; fr: number; from: number; zoom?: [number, number]; y?: [number, number] }> = ({ src, fr, from, zoom = [1.04, 1.1], y = [0, 0] }) => {
  const d = fr - f(from);
  const sc = interpolate(d, [0, 150], zoom, cl);
  const ty = interpolate(d, [0, 150], y, cl);
  return (
    <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(${sc})` }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// wreath image: plaque centre at (1023,1003) of a 2048px square, plaque half-width 585
const WreathImg: React.FC<{ fr: number; cx: number; cy: number; pr: number; style?: React.CSSProperties }> = ({ fr, cx, cy, pr, style }) => {
  const k = pr / 585;
  return (
    <div style={{ position: "absolute", left: cx - 1023 * k, top: cy - 1003 * k, width: 2048 * k, height: 2048 * k, ...style }}>
      <Img src={staticFile("xmasdj/wreath.png")} style={{ width: "100%", height: "100%", filter: "drop-shadow(0 30px 40px rgba(40,0,6,0.55))" }} />
      {/* twinkling glints on the fairy lights */}
      {new Array(34).fill(0).map((_, i) => {
        const th = random(`wg${i}`) * Math.PI * 2;
        const r = (640 + random(`wr${i}`) * 230) * k;
        const x = 1011 * k + Math.cos(th) * r;
        const y = 1010 * k + Math.sin(th) * r;
        const tw = Math.max(0, Math.sin(fr / (3 + (i % 4)) + i * 1.9));
        const s = (40 + random(`ws${i}`) * 50) * k * 1.6;
        return (
          <svg key={i} width={s} height={s} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: tw, mixBlendMode: "screen" }}>
            <path d="M0,-10 L1.1,-1.1 L10,0 L1.1,1.1 L0,10 L-1.1,1.1 L-10,0 L-1.1,-1.1Z" fill="#FFF6D8" />
            <circle r={2.6} fill="#FFF8E6" />
          </svg>
        );
      })}
    </div>
  );
};

const Sparkles: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(30).fill(0).map((_, i) => {
      const x = random(`sx${i}`) * 1080;
      const y = ((random(`sy${i}`) * 1920 - fr * (0.8 + random(`sv${i}`) * 1.5)) % 1920 + 1920) % 1920;
      const ph = Math.sin(fr / (4 + (i % 4)) + i * 2);
      const s = 12 + random(`ss${i}`) * 20;
      return (
        <svg key={i} width={s} height={s} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x, top: y, opacity: Math.max(0, ph) }}>
          <path d="M0,-10 L1.4,-1.4 L10,0 L1.4,1.4 L0,10 L-1.4,1.4 L-10,0 L-1.4,-1.4Z" fill="#FFF1C8" style={{ filter: "drop-shadow(0 0 3px #FFC45A)" }} />
        </svg>
      );
    })}
  </AbsoluteFill>
);

// ---------------- polished gold 3D star ----------------
const Star3D: React.FC<{ x: number; y: number; size: number; fr: number; spin?: number; tilt?: number; blur?: number }> = ({ x, y, size, fr, spin = 0.035, tilt = -15, blur = 0 }) => {
  const pts = new Array(10).fill(0).map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.46 : 1;
    return [Math.cos(a) * r * 50, Math.sin(a) * r * 50];
  });
  const ang = fr * spin;
  const flip = Math.cos(ang);
  const id = `st${Math.round(x)}${Math.round(y)}${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-56 -56 112 112"
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        transform: `rotate(${tilt + 8 * Math.sin(fr / 30)}deg) scaleX(${0.4 + 0.6 * Math.abs(flip)})`,
        filter: `${blur ? `blur(${blur}px) ` : ""}drop-shadow(0 0 18px rgba(255,190,80,0.85)) drop-shadow(0 10px 14px rgba(60,0,0,0.55))`,
      }}
    >
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFBE6" />
          <stop offset="35%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#D9961F" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2B640" />
          <stop offset="60%" stopColor="#A9670F" />
          <stop offset="100%" stopColor="#6E3E05" />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      {pts.map((p, i) => {
        const q = pts[(i + 1) % 10];
        const light = (i % 2 === 0) === flip > 0;
        return <path key={i} d={`M0,0 L${p[0]},${p[1]} L${q[0]},${q[1]}Z`} fill={`url(#${id}${light ? "a" : "b"})`} stroke="rgba(255,248,215,0.85)" strokeWidth={0.7} strokeLinejoin="round" />;
      })}
      <circle cx={-14 + 10 * Math.sin(ang)} cy={-18} r={10} fill={`url(#${id}g)`} opacity={0.7} />
      <path d="M0,-30 L1.5,-1.5 L30,0 L1.5,1.5 L0,30 L-1.5,1.5 L-30,0 L-1.5,-1.5Z" transform={`translate(${-6 + 20 * Math.sin(ang * 1.3)},-34) scale(${0.5 + 0.5 * Math.abs(Math.sin(fr / 9))})`} fill="#FFFFFF" opacity={0.9} />
    </svg>
  );
};

// ---------------- DJ cutout ----------------
const DJ: React.FC<{ x: number; y: number; w: number; style?: React.CSSProperties }> = ({ x, y, w, style }) => (
  <Img
    src={staticFile("xmasdj/kalyan2x.png")}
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
    <div style={{ ...scriptStyle(150), marginLeft: -120 }}>Merry</div>
    <div style={{ ...scriptStyle(160, true), marginTop: -26, marginLeft: 20 }}>Christmas</div>
  </div>
);

// ---------------- transitions (match the reference) ----------------
// light leak: warm organic light rising from the bottom; scenes switch under its peak
const LightLeaks: React.FC<{ fr: number }> = ({ fr }) => {
  const els: React.ReactNode[] = [];
  LEAKS.forEach((T, i) => {
    const d = fr - f(T);
    if (d < -2 || d > 20) return;
    const o = interpolate(d, [-2, 6, 20], [0, 1, 0], cl);
    const rise = interpolate(d, [-2, 20], [700, -500], { ...cl, easing: Easing.out(Easing.quad) });
    els.push(
      <AbsoluteFill key={i} style={{ mixBlendMode: "screen", opacity: o }}>
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(255,214,120,0.95) 0%, rgba(255,150,50,0.75) 35%, rgba(255,90,30,0.25) 65%, rgba(0,0,0,0) 90%)", transform: `translateY(${rise}px)` }} />
        {new Array(7).fill(0).map((_, k) => {
          const x = random(`lk${i}${k}`) * 1080;
          const y = 1500 + random(`ly${i}${k}`) * 500 - d * (40 + random(`lv${i}${k}`) * 40);
          const r = 260 + random(`lr${i}${k}`) * 280;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: x - r,
                top: y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                background: k % 3 === 0 ? "radial-gradient(circle, rgba(255,255,245,1) 0%, rgba(255,230,160,0.8) 30%, rgba(255,170,70,0) 70%)" : "radial-gradient(circle, rgba(255,200,110,0.9) 0%, rgba(255,120,40,0.5) 40%, rgba(255,80,20,0) 72%)",
              }}
            />
          );
        })}
      </AbsoluteFill>,
    );
  });
  return <>{els}</>;
};

// white flash: blows out to white, incoming scene glows down from overexposure
const WhiteFlashes: React.FC<{ fr: number }> = ({ fr }) => {
  const els: React.ReactNode[] = [];
  WHITES.forEach((T, i) => {
    const d = fr - f(T);
    if (d < -4 || d > 16) return;
    const o = d < 0 ? interpolate(d, [-4, 0], [0, 1], { ...cl, easing: Easing.in(Easing.quad) }) : interpolate(d, [0, 4, 16], [1, 0.95, 0], cl);
    els.push(<AbsoluteFill key={i} style={{ background: "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FFFDF6 45%, #FFE7B8 80%, #FFC27A 100%)", opacity: o }} />);
  });
  // opening gold flash
  if (fr < 10) els.push(<AbsoluteFill key="open" style={{ background: "radial-gradient(circle, #FFF6DA 0%, #FFD27A 50%, #F2A040 100%)", opacity: interpolate(fr, [0, 10], [1, 0], cl) }} />);
  // gold burst into the first close-up
  const bd = fr - f(T_CU1);
  if (bd >= -3 && bd < 12)
    els.push(
      <AbsoluteFill key="burst" style={{ mixBlendMode: "screen", opacity: interpolate(bd, [-3, 0, 12], [0, 1, 0], cl), background: "radial-gradient(ellipse 70% 55% at 50% 90%, #FFFFFF 0%, #FFE4A0 35%, #FF9A3C 65%, rgba(255,80,20,0) 100%)" }} />,
    );
  return <>{els}</>;
};

// overexposed glow-down for a scene that enters on a flash
const glowDown = (fr: number, at: number, len = 16): React.CSSProperties => {
  const d = fr - f(at);
  return { filter: `brightness(${interpolate(d, [0, len], [2.1, 1], cl)}) blur(${interpolate(d, [0, len * 0.7], [10, 0], cl)}px)` };
};
// text glowing in (soft bloom)
const glowIn = (fr: number, at: number): React.CSSProperties => {
  const d = fr - f(at);
  return { opacity: interpolate(d, [0, 8], [0, 1], cl), filter: `brightness(${interpolate(d, [0, 12], [2.2, 1], cl)}) blur(${interpolate(d, [0, 9], [12, 0], cl)}px)` };
};

// ---------------- shared layers ----------------
// garland plate, scaled so the garland sits low in the frame (as in the reference cards)
const CardBG: React.FC<{ fr: number; start: number; bells?: boolean }> = ({ fr, start, bells = true }) => {
  const d = fr - f(start);
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${interpolate(d, [0, 70], [1.34, 1.3], cl)}) translateY(${interpolate(d, [0, 70], [10, 0], cl)}px)`, transformOrigin: "50% 0%" }}>
        <Img src={staticFile("xmasdj/garland.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {bells && <WreathImg fr={fr} cx={540} cy={-250 + interpolate(d, [0, 70], [0, 14], cl)} pr={410} />}
    </>
  );
};

// soft blurred garland along the bottom of the close-ups
const BottomGarland: React.FC = () => (
  <AbsoluteFill style={{ transform: "translateY(520px)", WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 52%, #000 64%)", filter: "blur(5px)" }}>
    <Img src={staticFile("xmasdj/garland.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

// ---------------- scenes ----------------
// A: badge — slams in from a huge zoom, sits upper-middle, then whip-pans away
const SceneBadge: React.FC<{ fr: number }> = ({ fr }) => {
  const sc = interpolate(fr, [0, 11], [3.2, 1], { ...cl, easing: Easing.out(Easing.exp) }) * interpolate(fr, [11, f(T_WHIP)], [1, 1.05], cl);
  const w = fr - f(T_WHIP);
  const whipY = interpolate(w, [0, 7], [0, -1700], { ...cl, easing: Easing.in(Easing.cubic) });
  const wb = interpolate(w, [0, 7], [0, 40], cl);
  const vb = wb > 2 ? ` url(#vb${Math.min(40, Math.max(5, Math.round(wb / 5) * 5))})` : "";
  return (
    <AbsoluteFill style={{ transform: `translateY(${whipY}px)`, filter: `blur(${interpolate(fr, [0, 8], [14, 0], cl)}px)${vb}` }}>
      <Plate src="xmasdj/bg.jpg" fr={fr} from={0} zoom={[1.12, 1.05]} />
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 42%" }}>
        <WreathImg fr={fr} cx={540} cy={800} pr={250} />
        <div style={{ ...centred(800 - 128) }}>
          <div style={{ ...scriptStyle(120), marginLeft: -40 }}>Merry</div>
          <div style={{ ...scriptStyle(92, true), marginTop: -14, marginLeft: 10 }}>Christmas</div>
        </div>
      </AbsoluteFill>
      <Star3D x={900} y={260} size={170} fr={fr} />
      <Star3D x={1010} y={520} size={90} fr={fr + 40} tilt={10} />
      <Star3D x={110} y={1260} size={110} fr={fr + 80} tilt={-8} />
    </AbsoluteFill>
  );
};

// B: big close-up of DJ Kalyan with the title over him
const CloseUp: React.FC<{ fr: number; start: number; end: number; push?: boolean }> = ({ fr, start, end, push }) => {
  const d = fr - f(start);
  const len = f(end) - f(start);
  const cam = push ? interpolate(d, [0, len], [1.0, 1.08], cl) : interpolate(d, [0, len], [1.14, 1.0], { ...cl, easing: Easing.out(Easing.quad) });
  const djY = interpolate(d, [0, len], [push ? 0 : 40, push ? -20 : 0], cl);
  return (
    <AbsoluteFill style={glowDown(fr, start, 14)}>
      <Plate src="xmasdj/bg.jpg" fr={fr} from={start} zoom={[1.1, 1.15]} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 35%" }}>
        <WreathImg fr={fr} cx={540} cy={690} pr={500} />
        <DJ x={540} y={215 + djY} w={1300} />
        <BottomGarland />
        <div style={{ ...centred(1170) }}>
          <div style={{ ...scriptStyle(200), marginLeft: -170 }}>Merry</div>
          <div style={{ ...scriptStyle(190, true), marginTop: -36, marginLeft: 20 }}>Christmas</div>
        </div>
        <div style={{ ...centred(1610), ...cinzel(72, 900, 16) }}>AFTER PARTY</div>
      </AbsoluteFill>
      <Star3D x={95} y={420} size={140} fr={fr} />
      <Star3D x={985} y={980} size={150} fr={fr + 30} tilt={14} />
    </AbsoluteFill>
  );
};

// C: date card — garland low, big gold star half off the right edge
const DateCard: React.FC<{ fr: number; start: number }> = ({ fr, start }) => {
  const d = fr - f(start);
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(d, [0, 70], [1.0, 1.05], cl)})` }}>
      <CardBG fr={fr} start={start} bells={false} />
      <div style={{ ...centred(640), ...cinzel(52, 800, 18), ...glowIn(fr, start + 0.1) }}>FRIDAY</div>
      <div style={{ ...centred(716), ...cinzel(88, 900, 4), ...glowIn(fr, start + 0.25) }}>DECEMBER 25</div>
      <div style={{ ...centred(840), ...cinzel(42, 700, 14), ...glowIn(fr, start + 0.5) }}>CHRISTMAS NIGHT</div>
      <Star3D x={interpolate(d, [0, 60], [1080, 1040], cl)} y={1000} size={330} fr={fr} tilt={-20} />
      <Star3D x={110} y={460} size={110} fr={fr + 60} tilt={10} />
    </AbsoluteFill>
  );
};

// D: full flyer
const Poster: React.FC<{ fr: number; start: number; mode: "zoomOut" | "hold" }> = ({ fr, start, mode }) => {
  const d = fr - f(start);
  const cam = mode === "zoomOut" ? interpolate(d, [0, 26], [1.55, 1.0], { ...cl, easing: Easing.out(Easing.exp) }) * interpolate(d, [26, 70], [1, 1.02], cl) : interpolate(d, [0, f(24.3 - start)], [1.0, 1.05], cl);
  const sheen = interpolate(d, [12, 42], [-30, 130], cl);
  return (
    <AbsoluteFill style={glowDown(fr, start, 16)}>
      <Plate src="xmasdj/bg.jpg" fr={fr} from={start} zoom={[1.08, 1.03]} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 38%" }}>
        <div style={{ ...centred(104), ...cinzel(46, 800, 9) }}>FRIDAY · DECEMBER 25</div>
        <WreathImg fr={fr} cx={540} cy={690} pr={275} />
        <DJ x={540} y={418} w={545} />
        <Star3D x={110} y={400} size={140} fr={fr} />
        <Star3D x={975} y={960} size={160} fr={fr + 30} tilt={14} />
        <Star3D x={95} y={1150} size={95} fr={fr + 70} tilt={-6} />
        <Title top={990} scale={0.9} />
        <div style={{ ...centred(1322), ...cinzel(58, 900, 14) }}>AFTER PARTY</div>
        <Plaque text="DJ KALYAN" top={1404} size={50} />
        <div style={{ ...centred(1542), ...cinzel(42, 800, 4) }}>8 PM TILL 2 AM</div>
        <div style={{ ...centred(1600), ...cinzel(28, 700, 6) }}>NON-STOP BEATS · DANCE ALL NIGHT</div>
        <div style={{ position: "absolute", left: 540 - 150, top: 1657, width: 300 }}>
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
        <div style={{ ...centred(1862), ...cinzel(26, 700, 10) }}>AKRON · OHIO</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// E: info cards — bells hanging in at the top, garland low, one line of detail each
const InfoCard: React.FC<{ fr: number; start: number; kind: "dj" | "time" | "venue" }> = ({ fr, start, kind }) => {
  const d = fr - f(start);
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(d, [0, 70], [1.0, 1.04], cl)})` }}>
      <CardBG fr={fr} start={start} />
      {kind === "dj" && (
        <>
          <div style={{ ...centred(1150), ...cinzel(40, 700, 18), ...glowIn(fr, start + 0.1) }}>FEATURING</div>
          <Plaque text="DJ KALYAN" top={1215} size={74} style={glowIn(fr, start + 0.25)} />
          <Star3D x={1010} y={1190} size={170} fr={fr} />
        </>
      )}
      {kind === "time" && (
        <>
          <div style={{ ...centred(840), ...cinzel(54, 800, 6), ...glowIn(fr, start + 0.1) }}>CHRISTMAS AFTER PARTY</div>
          <div style={{ ...centred(930), ...cinzel(104, 900, 3), ...glowIn(fr, start + 0.3) }}>8 PM – 2 AM</div>
          <Star3D x={1015} y={800} size={160} fr={fr} />
        </>
      )}
      {kind === "venue" && (
        <>
          <div style={{ ...centred(830), ...cinzel(104, 900, 4), ...glowIn(fr, start + 0.1) }}>ROYAL PALACE</div>
          <div style={{ ...centred(965), ...cinzel(46, 700, 16), ...glowIn(fr, start + 0.3) }}>AKRON · OHIO</div>
          <div style={{ ...centred(1040), ...cinzel(30, 700, 6), ...glowIn(fr, start + 0.5) }}>NON-STOP BEATS · DANCE ALL NIGHT</div>
          <Star3D x={1015} y={780} size={160} fr={fr} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const XmasDJ: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const L = (T: number) => T + 0.2; // switch under a light leak's peak
  const W = (T: number) => T + 0.05; // switch under a white flash
  let scene: React.ReactNode;
  if (t < T_CU1) scene = <SceneBadge fr={fr} />;
  else if (t < L(T_LEAK1)) scene = <CloseUp fr={fr} start={T_CU1} end={L(T_LEAK1)} />;
  else if (t < W(T_FLASH1)) scene = <DateCard fr={fr} start={L(T_LEAK1)} />;
  else if (t < L(T_LEAK2)) scene = <Poster fr={fr} start={W(T_FLASH1)} mode="zoomOut" />;
  else if (t < L(T_LEAK3)) scene = <InfoCard fr={fr} start={L(T_LEAK2)} kind="dj" />;
  else if (t < L(T_LEAK4)) scene = <InfoCard fr={fr} start={L(T_LEAK3)} kind="time" />;
  else if (t < W(T_BURST)) scene = <InfoCard fr={fr} start={L(T_LEAK4)} kind="venue" />;
  else if (t < W(T_FLASH2)) scene = <CloseUp fr={fr} start={W(T_BURST)} end={W(T_FLASH2)} push />;
  else if (t < W(T_FLASH3)) scene = <Poster fr={fr} start={W(T_FLASH2)} mode="zoomOut" />;
  else scene = <Poster fr={fr} start={W(T_FLASH3)} mode="hold" />;
  const endGlow = interpolate(fr, [XMASDJ_TOTAL - 18, XMASDJ_TOTAL - 1], [0, 1], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "#5A0410", overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {[5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
          <filter key={v} id={`vb${v}`}>
            <feGaussianBlur stdDeviation={`0 ${v}`} />
          </filter>
        ))}
      </svg>
      {scene}
      <Sparkles fr={fr} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,0,5,0.42) 100%)" }} />
      <LightLeaks fr={fr} />
      <WhiteFlashes fr={fr} />
      <AbsoluteFill style={{ background: "radial-gradient(circle, #FFF8EA 0%, #FFD38A 60%, #FF9A40 100%)", opacity: endGlow }} />
      <Audio src={staticFile("xmasdj/refsong.wav")} />
    </AbsoluteFill>
  );
};
