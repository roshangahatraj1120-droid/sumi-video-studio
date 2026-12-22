// Royal Palace Akron — "3 days to go" Christmas After Party countdown reel (16 s, 1080x1920).
// Music: user's Tunetank track from 23.48 s, cut on its beats (~129 BPM).
// Her lines from the talk-to-camera promo are re-timed onto the beat (pre-mixed in public/xmascd/mix.wav).
// Face shots play main.mp4 at the matching source time, so lip sync is exact.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FPS, Grain, Text, Twinkles, baseText, glowOrange, glowWhite, type T } from "../xmas2/XmasParty";

export const XMASCD_TOTAL = 480;
const f = (t: number) => Math.round(t * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ORANGE = "#FF8A1E";

type Fx = "punch" | "whipL" | "whipR" | "face" | "shake";
type Shot = { s: number; e: number; src: string; from: number; fx: Fx; fy?: number };

const SHOTS: Shot[] = [
  { s: 0.0, e: 0.441, src: "nyebeat/s05.mp4", from: 0, fx: "punch" },
  { s: 0.441, e: 0.906, src: "nyebeat/s06.mp4", from: 0, fx: "whipL" },
  { s: 0.906, e: 1.347, src: "nyebeat/s07.mp4", from: 0, fx: "punch" },
  { s: 1.347, e: 1.811, src: "nyebeat/s00.mp4", from: 0, fx: "whipR" },
  { s: 1.811, e: 3.52, src: "xmas2/main.mp4", from: 6.841, fx: "face", fy: 40 }, // "From Christmas vibes to party nights"
  { s: 3.52, e: 4.087, src: "nyebeat/s08.mp4", from: 0, fx: "punch" },
  { s: 4.087, e: 4.551, src: "nyebeat/s19.mp4", from: 0, fx: "whipL" },
  { s: 4.551, e: 5.457, src: "nyebeat/s31.mp4", from: 0, fx: "punch" }, // DJ Kalyan — "Featuring DJ Kalyan"
  { s: 5.457, e: 6.362, src: "nyebeat/s15.mp4", from: 0, fx: "whipR" }, // DJ Kalyan
  { s: 6.362, e: 6.803, src: "nyebeat/s17.mp4", from: 0, fx: "punch" },
  { s: 6.803, e: 8.823, src: "xmas2/main.mp4", from: 16.6, fx: "face", fy: 44 }, // "December 25th 8pm onwards"
  { s: 8.823, e: 9.543, src: "nyebeat/s22.mp4", from: 0, fx: "punch" },
  { s: 9.543, e: 10.008, src: "nyebeat/s34.mp4", from: 0, fx: "shake" }, // "till 2am"
  { s: 10.008, e: 10.449, src: "nyebeat/s10.mp4", from: 0, fx: "whipL" },
  { s: 10.449, e: 11.057, src: "nyebeat/s01.mp4", from: 0, fx: "punch" },
  { s: 11.057, e: 13.37, src: "xmas2/main.mp4", from: 26.367, fx: "face", fy: 62 }, // "Christmas by day, party all night, only at…"
  { s: 13.37, e: 14.0, src: "nyebeat/s00.mp4", from: 0.5, fx: "punch" }, // "…Royal Palace" on the neon sign
  { s: 14.0, e: 16.0, src: "nyebeat/s39.mp4", from: 0, fx: "punch" }, // end card
];

const ShotView: React.FC<{ sh: Shot; fr: number }> = ({ sh, fr }) => {
  const d = fr - f(sh.s);
  const len = f(sh.e) - f(sh.s);
  let scale = interpolate(d, [0, len], [1.03, 1.09], cl);
  let tx = 0;
  let ty = 0;
  let blur = 0;
  if (sh.fx === "punch") scale *= interpolate(d, [0, 5], [1.18, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  if (sh.fx === "face") scale *= interpolate(d, [0, 8], [1.35, 1], { ...cl, easing: Easing.out(Easing.exp) });
  if (sh.fx === "whipL" || sh.fx === "whipR") {
    const dir = sh.fx === "whipL" ? 1 : -1;
    tx = interpolate(d, [0, 5], [dir * 760, 0], { ...cl, easing: Easing.out(Easing.cubic) });
    blur = interpolate(d, [0, 5], [40, 0], cl);
  }
  if (sh.fx === "shake" && d < 10) {
    const a = interpolate(d, [0, 10], [34, 0], cl);
    tx = (random(`sx${fr}`) - 0.5) * 2 * a;
    ty = (random(`sy${fr}`) - 0.5) * 2 * a;
    scale *= 1.08;
  }
  const hb = blur > 2 ? ` url(#cdhb${Math.min(40, Math.max(5, Math.round(blur / 5) * 5))})` : "";
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        transformOrigin: `50% ${sh.fy ?? 50}%`,
        filter: `contrast(1.07) saturate(1.16) brightness(1.02)${hb}`,
      }}
    >
      <OffthreadVideo muted src={staticFile(sh.src)} trimBefore={f(sh.from)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// flashes on every cut; bigger warm flashes into her face shots and the end card
const Flashes: React.FC<{ fr: number }> = ({ fr }) => {
  const els: React.ReactNode[] = [];
  SHOTS.forEach((sh, i) => {
    if (i === 0) return;
    const d = fr - f(sh.s);
    const big = sh.fx === "face" || sh.s === 14.0;
    const len = big ? 9 : 4;
    if (d >= -2 && d < len) {
      const peak = big ? 0.85 : 0.35;
      const o = d < 0 ? interpolate(d, [-2, 0], [0, peak], cl) : interpolate(d, [0, len], [peak, 0], cl);
      const bg = big ? "radial-gradient(circle at 50% 45%, #FFF6E0 0%, #FFC46B 55%, #FF8A1E 100%)" : "#FFF4E6";
      els.push(<AbsoluteFill key={i} style={{ background: bg, opacity: o, mixBlendMode: "screen" }} />);
    }
  });
  // light leak across the DJ section
  const ld = fr - f(4.551);
  if (ld >= -4 && ld < 18) {
    const x = interpolate(ld, [-4, 18], [120, -40], cl);
    els.push(
      <AbsoluteFill
        key="leak"
        style={{
          background: `radial-gradient(ellipse 55% 80% at ${x}% 45%, rgba(255,150,50,0.9), rgba(255,70,0,0.4) 45%, rgba(0,0,0,0) 72%)`,
          mixBlendMode: "screen",
          opacity: interpolate(ld, [-4, 0, 12, 18], [0, 0.85, 0.5, 0], cl),
        }}
      />,
    );
  }
  return <>{els}</>;
};

// rolling countdown number: (days+2) -> (days+1) -> days on the first three beats
const Countdown: React.FC<{ fr: number; days: number }> = ({ fr, days }) => {
  if (fr >= f(1.33)) return null;
  const steps = [0, 0.441, 0.906];
  let k = 0;
  steps.forEach((s, i) => {
    if (fr >= f(s)) k = i;
  });
  const n = days + 2 - k;
  const d = fr - f(steps[k]);
  const final = k === 2;
  const sc = interpolate(d, [0, 5], [final ? 2.2 : 1.6, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const yIn = final ? 0 : interpolate(d, [0, 4], [-160, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const out = interpolate(fr, [f(1.33) - 4, f(1.33)], [1, 0], cl);
  const size = final ? 600 : 470;
  return (
    <>
      <div style={{ ...baseText, top: 470 - 24, fontFamily: "Sora", fontWeight: 700, fontSize: 48, letterSpacing: 18, color: "#fff", textShadow: `0 0 14px ${ORANGE}, 0 2px 10px rgba(0,0,0,0.9)`, opacity: out }}>
        ONLY
      </div>
      <div style={{ ...baseText, top: 800 - size / 2, fontSize: size, letterSpacing: -10, ...(final ? glowOrange : glowWhite), transform: `translateY(${yIn}px) scale(${sc})`, filter: `blur(${interpolate(d, [0, 4], [14, 0], cl)}px)`, opacity: out }}>
        {n}
      </div>
    </>
  );
};

const texts = (days: number): T[] => [
  { k: "stamp", s: 0.906, e: 1.33, text: days === 1 ? "DAY TO GO" : "DAYS TO GO", size: 110, y: 1150 },
  { k: "stamp", s: 1.36, e: 1.8, text: "CHRISTMAS", size: 136, y: 1450 },
  { k: "stamp", s: 1.5, e: 1.8, text: "AFTER PARTY", size: 112, y: 1600, orange: true },
  { k: "slide", s: 1.97, e: 3.5, text: "CHRISTMAS VIBES", size: 82, y: 1460, from: -1 },
  { k: "slide", s: 2.95, e: 3.5, text: "PARTY NIGHTS", size: 112, y: 1590, from: 1, orange: true },
  { k: "stamp", s: 3.55, e: 4.53, text: "ROYAL PALACE", size: 100, y: 880 },
  { k: "sub", s: 3.7, e: 4.53, text: "AKRON · OHIO", size: 46, y: 1000 },
  { k: "sub", s: 4.58, e: 6.78, text: "F E A T U R I N G", size: 40, y: 1400 },
  { k: "stamp", s: 4.99, e: 6.78, text: "DJ KALYAN", size: 138, y: 1530 },
  { k: "sub", s: 6.9, e: 8.8, text: "FRIDAY", size: 46, y: 1290 },
  { k: "stamp", s: 7.0, e: 8.8, text: "DEC 25", size: 196, y: 1440, orange: true },
  { k: "sub", s: 8.0, e: 8.8, text: "8 PM ONWARDS", size: 52, y: 1640 },
  { k: "type", s: 8.85, e: 9.52, text: "PARTY TILL", size: 100, y: 880 },
  { k: "stamp", s: 9.55, e: 10.43, text: "2 AM", size: 250, y: 900, orange: true },
  { k: "slide", s: 11.06, e: 13.35, text: "CHRISTMAS BY DAY", size: 76, y: 250, from: -1 },
  { k: "slide", s: 11.93, e: 13.35, text: "PARTY ALL NIGHT", size: 82, y: 370, from: 1, orange: true },
];

const EndCard: React.FC<{ fr: number; days: number }> = ({ fr, days }) => {
  const s = 14.0;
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
  const numSc = interpolate(fr - f(14.25), [0, 6], [2, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const pulse = 1 + 0.03 * Math.sin((fr - f(14.25)) / 4.5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(10,3,0,0.55)", opacity: interpolate(d, [0, 8], [0, 1], cl) }} />
      <div style={{ position: "absolute", left: 540 - 250, top: 140, width: 500, transform: `scale(${logoSc})`, opacity: interpolate(d, [0, 4], [0, 1], cl) }}>
        <Img src={staticFile("nye/logo.png")} style={{ width: "100%", filter: "drop-shadow(0 0 26px rgba(255,140,40,0.8))" }} />
      </div>
      {fr >= f(14.25) && (
        <>
          <div style={{ ...baseText, top: 960 - 170, fontSize: 340, letterSpacing: -8, ...glowOrange, transform: `scale(${numSc * pulse})` }}>{days}</div>
          <div style={{ ...baseText, top: 1150, fontSize: 92, ...glowWhite, ...line(14.35) }}>{days === 1 ? "DAY TO GO" : "DAYS TO GO"}</div>
        </>
      )}
      <div style={{ ...baseText, top: 1500, fontSize: 60, letterSpacing: -2, ...glowOrange, ...line(14.5) }}>CHRISTMAS AFTER PARTY</div>
      <div style={{ ...baseText, top: 1600, fontSize: 50, ...glowWhite, ...line(14.65) }}>FRI DEC 25 · 8 PM – 2 AM</div>
      <div style={{ ...baseText, top: 1690, fontFamily: "Sora", fontWeight: 700, fontSize: 36, letterSpacing: 10, color: "#fff", textShadow: `0 0 14px ${ORANGE}`, ...line(14.8) }}>
        DJ KALYAN · ROYAL PALACE · AKRON
      </div>
    </AbsoluteFill>
  );
};

export const XmasCountdown: React.FC<{ days: number }> = ({ days }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const sh = SHOTS.find((x) => t >= x.s && t < x.e) ?? SHOTS[SHOTS.length - 1];
  const live = texts(days).filter((x) => fr >= f(x.s) && fr < f(x.e));
  const fadeOut = interpolate(fr, [XMASCD_TOTAL - 8, XMASCD_TOTAL - 1], [1, 0], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        {[5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
          <filter key={v} id={`cdhb${v}`}>
            <feGaussianBlur stdDeviation={`${v} 0`} />
          </filter>
        ))}
      </svg>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <ShotView key={sh.s} sh={sh} fr={fr} />
        <Flashes fr={fr} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,140,40,0.10), rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(120,20,0,0.12))", mixBlendMode: "soft-light" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
        <Twinkles fr={fr} />
        <EndCard fr={fr} days={days} />
        <Countdown fr={fr} days={days} />
        {live.map((x, i) => (
          <Text key={i} t={x} fr={fr} />
        ))}
        <Grain fr={fr} />
      </AbsoluteFill>
      <Audio src={staticFile("xmascd/mix.wav")} />
    </AbsoluteFill>
  );
};
