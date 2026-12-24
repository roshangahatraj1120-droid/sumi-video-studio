// Reel 1, "Ornament Memories": the camera climbs a gold Christmas tree, and each glowing bauble opens into a
// memory, a real Royal Palace event clip, framed as a hanging glass ornament. The star becomes the end card.
// Music: the user's Tunetank Christmas track (129 BPM). Every ornament lasts 6 beats.
import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import {
  Burst,
  Cam,
  cl,
  EndCard,
  f,
  Flare,
  GoldDust,
  lerpCam,
  PlateLayer,
  RiseText,
  script,
  serif,
  centred,
  STAR,
  toScreen,
  Twinkles,
  Vignette,
} from "./common";

const BEAT = 0.4644;
const PHASE = 0.07;
const beat = (n: number) => PHASE + n * BEAT;
const SEG_LEN = 6 * BEAT;
const SEG0 = beat(4);
export const ORN_TOTAL = f(22.6);

const ITEMS = [
  { clip: "o_wed", title: "Weddings", sub: "Say “I do” like royalty", x: 440, y: 1333, r: 48 },
  { clip: "o_ban", title: "Banquets", sub: "Elegant dinners & receptions", x: 766, y: 1343, r: 38 },
  { clip: "o_bir", title: "Birthdays", sub: "Celebrations worth remembering", x: 570, y: 1185, r: 45 },
  { clip: "o_par", title: "Party Nights", sub: "DJs, lights & a packed floor", x: 352, y: 963, r: 40 },
  { clip: "o_liv", title: "Live Shows", sub: "Concerts, bands & big nights", x: 485, y: 752, r: 42 },
  { clip: "o_poo", title: "Pool Nights", sub: "Rack 'em up with the crew", x: 642, y: 690, r: 34 },
];
const FINALE = SEG0 + ITEMS.length * SEG_LEN;

const WIN_CX = 540;
const WIN_CY = 850;
const WIN_R = 430;
const ZOOM = 1.65;
const wide: Cam = { s: 1.06, px: 540, py: 1010 };
const camFor = (i: number): Cam => ({ s: ZOOM, px: ITEMS[i].x, py: ITEMS[i].y, sx: 540, sy: 900 });
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

const Ornament: React.FC<{ cx: number; cy: number; r: number; clip: string; open: number; fr: number; closing: boolean }> = ({ cx, cy, r, clip, open, fr, closing }) => {
  const rim = Math.max(3, r * 0.03);
  const capW = r * 0.3;
  const capH = r * 0.17;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: closing ? Math.min(1, open * 1.6) : 1 }}>
      {/* hanging string to the top of the frame */}
      <div
        style={{
          position: "absolute",
          left: cx - 1.5,
          top: 0,
          width: 3,
          height: Math.max(0, cy - r - capH * 1.6),
          background: "linear-gradient(180deg, rgba(255,226,160,0) 0%, rgba(255,226,160,0.9) 60%)",
          opacity: open,
        }}
      />
      {/* loop + cap */}
      <div
        style={{
          position: "absolute",
          left: cx - capW * 0.22,
          top: cy - r - capH * 1.75,
          width: capW * 0.44,
          height: capW * 0.44,
          borderRadius: "50%",
          border: `${Math.max(2, r * 0.012)}px solid #F2D18A`,
          opacity: open,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cx - capW / 2,
          top: cy - r - capH * 0.85,
          width: capW,
          height: capH,
          borderRadius: `${capH * 0.25}px ${capH * 0.25}px ${capH * 0.15}px ${capH * 0.15}px`,
          background: "repeating-linear-gradient(90deg, #8A5A14 0px, #F7DD9C 6px, #C08A32 12px, #FFF0C4 16px, #8A5A14 22px)",
          boxShadow: "0 4px 10px rgba(0,0,0,0.6)",
          opacity: open,
        }}
      />
      {/* the glass ball with the memory inside */}
      <div
        style={{
          position: "absolute",
          left: cx - r,
          top: cy - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow: `0 0 0 ${rim}px #E9C67E, 0 0 0 ${rim * 1.8}px rgba(120,78,20,0.9), 0 0 ${r * 0.25}px ${r * 0.06}px rgba(255,200,110,0.65), 0 ${r * 0.08}px ${r * 0.2}px rgba(0,0,0,0.7)`,
          background: "#120c05",
        }}
      >
        <Sequence from={0} layout="none">
          <OffthreadVideo
            src={staticFile(`xmastree/clips/${clip}.mp4`)}
            muted
            style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 - 0.06 * open})` }}
          />
        </Sequence>
        {/* glass: spherical shading + specular highlight */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(40,20,0,0.35) 82%, rgba(20,10,0,0.75) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "14%",
            top: "8%",
            width: "40%",
            height: "26%",
            borderRadius: "50%",
            background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0) 72%)",
            transform: "rotate(-28deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "16%",
            bottom: "12%",
            width: "16%",
            height: "8%",
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(255,230,180,0.35) 0%, rgba(255,230,180,0) 70%)",
          }}
        />
        {/* initial warm glow while it opens */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 40% 35%, rgba(255,250,230,1) 0%, rgba(255,214,140,0.85) 40%, rgba(200,140,50,0.5) 100%)", opacity: closing ? 0 : interpolate(open, [0, 0.5, 1], [0.9, 0.25, 0]) }} />
      </div>
      <Flare x={cx - r * 0.35} y={cy - r * 0.55} r={r * 0.35} o={0.35 + 0.15 * Math.sin(fr * 0.2)} />
    </div>
  );
};

export const Ornaments: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;

  // ---------- camera ----------
  let cam: Cam = wide;
  let open = 0;
  let item = -1;
  let u = 0;
  if (t < SEG0) {
    const k = interpolate(t, [0, SEG0], [0, 1], cl);
    cam = lerpCam({ s: 1.0, px: 540, py: 960 }, wide, ease(k));
  } else if (t < FINALE) {
    item = Math.min(ITEMS.length - 1, Math.floor((t - SEG0) / SEG_LEN));
    u = fr - f(SEG0 + item * SEG_LEN);
    const prev = item === 0 ? wide : camFor(item - 1);
    const k = interpolate(u, [0, 15], [0, 1], cl);
    cam = lerpCam(prev, camFor(item), ease(k));
    // slow drift while held
    cam = { ...cam, s: cam.s * (1 + 0.0009 * Math.max(0, u - 15)) };
    const L = f(SEG_LEN);
    open = interpolate(u, [9, 25, L - 16, L - 3], [0, 1, 1, 0], { ...cl, easing: easeOut });
  } else {
    const d = fr - f(FINALE);
    const k1 = interpolate(d, [0, 22], [0, 1], cl);
    cam = lerpCam(camFor(ITEMS.length - 1), { s: 2.1, px: STAR.x, py: STAR.y + 30, sx: 540, sy: 640 }, ease(k1));
    const k2 = interpolate(d, [30, 50], [0, 1], cl);
    if (d > 30) cam = lerpCam(cam, { s: 1.1, px: 540, py: 900 }, ease(k2));
  }

  // background treatment
  const lightsOn = interpolate(t, [0.05, 1.3], [0.18, 1], cl);
  const finD = fr - f(FINALE);
  const endDim = interpolate(finD, [30, 46], [0, 1], cl);
  const dim = Math.max(open * 0.6, endDim * 0.62);
  const blur = Math.max(open * 6, endDim * 7);

  const it = item >= 0 ? ITEMS[item] : null;
  const scr = it ? toScreen(cam, it.x, it.y) : { x: 0, y: 0 };
  const rNow = it ? it.r * cam.s : 0;
  const oc = { x: scr.x + (WIN_CX - scr.x) * open, y: scr.y + (WIN_CY - scr.y) * open, r: rNow + (WIN_R - rNow) * open };

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PlateLayer cam={cam} filter={`brightness(${lightsOn * (1 - dim)}) saturate(${1.05 - dim * 0.3}) blur(${blur}px)`}>
        <Twinkles fr={fr} amount={lightsOn * (1 - dim)} />
      </PlateLayer>
      <GoldDust fr={fr} n={34} opacity={0.55} />
      <Vignette o={0.7} />

      {/* intro title */}
      {t < SEG0 + 0.2 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [SEG0 - 0.35, SEG0], [1, 0], cl) }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.78) 70%)" }} />
          <div style={centred(1400)}>
            <RiseText text="Every ornament" d={fr - 6} style={script(118, true)} />
          </div>
          <div style={centred(1545)}>
            <RiseText text="holds a memory" d={fr - 16} style={script(118)} />
          </div>
          <div style={{ ...centred(1710), opacity: interpolate(fr, [26, 38], [0, 1], cl) }}>
            <span style={serif(30, 9, "#F3D9A6")}>Royal Palace Akron · Christmas 2026</span>
          </div>
        </AbsoluteFill>
      )}

      {/* the opened memory */}
      {it && (
        <Sequence from={f(SEG0 + item * SEG_LEN) + 6} durationInFrames={f(SEG_LEN)} layout="none">
          <Ornament cx={oc.x} cy={oc.y} r={oc.r} clip={it.clip} open={open} fr={fr} closing={u > f(SEG_LEN) / 2} />
        </Sequence>
      )}
      {it && <Burst d={u - 12} x={WIN_CX} y={WIN_CY} spread={560} n={30} seed={`o${item}`} />}
      {it && (
        <AbsoluteFill style={{ opacity: interpolate(u, [f(SEG_LEN) - 20, f(SEG_LEN) - 8], [1, 0], cl) }}>
          <div style={{ ...centred(WIN_CY - WIN_R - 150), opacity: interpolate(u, [16, 26], [0, 1], cl) }}>
            <span style={serif(30, 12, "#F3D9A6")}>{`Ornament ${item + 1} of ${ITEMS.length}`}</span>
          </div>
          <div style={centred(WIN_CY + WIN_R + 46)}>
            <RiseText text={it.title} d={u - 18} style={script(136)} />
          </div>
          <div style={{ ...centred(WIN_CY + WIN_R + 205), opacity: interpolate(u, [30, 40], [0, 1], cl) }}>
            <span style={serif(34, 5)}>{it.sub}</span>
          </div>
        </AbsoluteFill>
      )}

      {/* finale: star flare -> end card */}
      {finD >= 0 && (
        <>
          <Flare x={toScreen(cam, STAR.x, STAR.y).x} y={toScreen(cam, STAR.x, STAR.y).y} r={interpolate(finD, [10, 30, 44], [120, 900, 1400], cl)} o={interpolate(finD, [10, 30, 46], [0.3, 1, 0], cl)} />
          <AbsoluteFill style={{ background: "#FFF3D6", opacity: interpolate(finD, [26, 31, 44], [0, 0.85, 0], cl), mixBlendMode: "screen" }} />
          <Burst d={finD - 28} x={540} y={640} spread={900} n={60} dur={40} seed="fin" />
          {finD > 34 && <EndCard d={finD - 34} line1="Every celebration, all under one roof" line2="Weddings · Banquets · Birthdays · Parties · Shows" />}
        </>
      )}

      <Audio src={staticFile("xmastree/tunetank.wav")} volume={(fx) => interpolate(fx, [ORN_TOTAL - 40, ORN_TOTAL - 2], [1, 0], cl)} />
    </AbsoluteFill>
  );
};
