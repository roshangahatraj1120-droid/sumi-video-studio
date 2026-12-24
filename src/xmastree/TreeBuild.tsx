// Reel 2, "A Tree Built from Celebrations": a Christmas tree is built tier by tier from the base up. Each new tier
// first fills the whole tree with a real Royal Palace event clip, then settles into its band. The photoreal star
// lands on top, the lights come on, and the end card follows.
// Music: the user's jazz "We Wish You a Merry Christmas" (92 BPM), from 130.96 s so its own ending closes the reel.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Burst, centred, cl, EndCard, f, Flare, GoldDust, Rays, RiseText, script, serif, Vignette } from "./common";

const BEAT = 0.6517;
const MUSIC_FROM = 130.96;
const INTRO = 4 * BEAT; // 2.61 s
const TIER = 4 * BEAT; // 2.61 s each
const TIERS_END = INTRO + 6 * TIER; // 18.25 s
const STAR_T = TIERS_END;
const END_T = STAR_T + 2 * BEAT;
export const BUILD_TOTAL = f(23.6);

const APX = 540;
const APY = 330;
const BY = 1530;
const HW = 470;
const hw = (y: number) => (HW * (y - APY)) / (BY - APY);
const TH = (BY - APY) / 6;
const GAP = 5;

const TIER_DATA = [
  { clip: "t_wed", title: "Weddings", sub: "where forever begins" },
  { clip: "t_ban", title: "Banquets", sub: "galas, dinners & receptions" },
  { clip: "t_bir", title: "Birthdays", sub: "every age, every milestone" },
  { clip: "t_par", title: "Party Nights", sub: "DJs, lights & a packed floor" },
  { clip: "t_liv", title: "Live Shows", sub: "concerts & stage nights" },
  { clip: "t_poo", title: "Pool Nights", sub: "rack 'em up with the crew" },
];

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const poly = (y0: number, y1: number) => {
  const a = hw(y0);
  const b = hw(y1);
  return `polygon(${APX - a}px ${y0}px, ${APX + a}px ${y0}px, ${APX + b}px ${y1}px, ${APX - b}px ${y1}px)`;
};
const band = (i: number) => ({ top: BY - (i + 1) * TH + (i === 5 ? 0 : GAP), bot: BY - i * TH - GAP });

// a tier: the clip inside the tree shape, collapsing from the full tree to its band
const Tier: React.FC<{ i: number; fr: number }> = ({ i, fr }) => {
  const start = f(INTRO + i * TIER);
  const d = fr - start;
  if (d < 0) return null;
  const k = ease(interpolate(d, [f(1.25), f(1.95)], [0, 1], cl));
  const { top, bot } = band(i);
  const y0 = APY + (top - APY) * k;
  const y1 = BY + (bot - BY) * k;
  const inO = interpolate(d, [0, 6], [0, 1], cl);
  const sc = interpolate(d, [0, 10], [1.08, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const mid = (top + bot) / 2;
  const ty = (mid - (APY + BY) / 2) * k;
  const lit = fr >= f(STAR_T) + 4;
  const flash = interpolate(d, [0, 3, 12], [0.9, 0.6, 0], cl);
  const size = 1240;
  return (
    <>
      <AbsoluteFill style={{ clipPath: poly(y0, y1), opacity: inO }}>
        <div style={{ position: "absolute", left: APX - size / 2, top: (APY + BY) / 2 - size / 2 + ty, width: size, height: size, transform: `scale(${sc})` }}>
          <Sequence from={start} layout="none">
            <Loop durationInFrames={84} layout="none">
              <OffthreadVideo muted src={staticFile(`xmastree/clips/${TIER_DATA[i].clip}.mp4`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${1 + 0.25 * k}) saturate(1.1)` }} />
            </Loop>
          </Sequence>
        </div>
        {/* warm grade so the clips read as one tree */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,190,90,0.10), rgba(120,60,0,0.22))", mixBlendMode: "soft-light" }} />
        <AbsoluteFill style={{ background: "#FFF0CC", opacity: flash }} />
        {lit && <AbsoluteFill style={{ background: "rgba(255,200,120,1)", opacity: 0.12 + 0.06 * Math.sin(fr * 0.15 + i), mixBlendMode: "screen" }} />}
      </AbsoluteFill>
      {/* gold rim of the tier */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: inO, filter: "drop-shadow(0 0 6px rgba(255,200,110,0.9)) drop-shadow(0 0 18px rgba(255,150,40,0.5))" }}>
        <defs>
          <linearGradient id={`g${i}`} x1="0" x2="1">
            <stop offset="0" stopColor="#9A6416" />
            <stop offset="0.3" stopColor="#FFF0C4" />
            <stop offset="0.55" stopColor="#E3B35C" />
            <stop offset="0.8" stopColor="#FFF6DA" />
            <stop offset="1" stopColor="#9A6416" />
          </linearGradient>
        </defs>
        <polygon
          points={`${APX - hw(y0)},${y0} ${APX + hw(y0)},${y0} ${APX + hw(y1)},${y1} ${APX - hw(y1)},${y1}`}
          fill="none"
          stroke={`url(#g${i})`}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </svg>
      {/* bulbs along the bottom edge once settled */}
      {k > 0.98 &&
        Array.from({ length: 9 + (5 - i) * 2 }, (_, j) => {
          const n = 9 + (5 - i) * 2;
          const x = APX - hw(bot) + ((j + 0.5) / n) * 2 * hw(bot);
          const on = interpolate(fr - (start + f(1.95)) - j * 1.2, [0, 6], [0, 1], cl);
          const tw = lit ? 0.6 + 0.4 * Math.sin(fr * 0.25 + j * 1.9 + i) : 0.75;
          return (
            <div
              key={j}
              style={{
                position: "absolute",
                left: x - 7,
                top: bot - 7,
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: j % 3 === 0 ? "#FF5A4A" : "#FFF2C8",
                boxShadow: `0 0 12px 4px ${j % 3 === 0 ? "rgba(255,80,60,0.75)" : "rgba(255,210,120,0.85)"}`,
                opacity: on * tw,
              }}
            />
          );
        })}
      {/* small label inside the settled tier */}
      <div style={{ ...centred(mid - 18), opacity: interpolate(d, [f(1.9), f(2.2)], [0, 1], cl) * (fr >= f(END_T) ? 0 : 1) }}>
        <span style={{ ...serif(i === 5 ? 22 : 28, 6), textShadow: "0 0 10px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.95), 0 0 20px rgba(255,170,60,0.6)" }}>
          {TIER_DATA[i].title}
        </span>
      </div>
    </>
  );
};

// the photoreal star, cut from the plate
const Star: React.FC<{ fr: number }> = ({ fr }) => {
  const d = fr - f(STAR_T);
  if (d < -2) return null;
  const k = interpolate(d, [0, 12], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const y = APY - 40 - (1 - k) * 260;
  const R = 175;
  return (
    <div
      style={{
        position: "absolute",
        left: APX - R,
        top: y - R,
        width: R * 2,
        height: R * 2,
        opacity: interpolate(d, [0, 4], [0, 1], cl),
        transform: `rotate(${(1 - k) * -40}deg) scale(${0.6 + 0.4 * k})`,
        WebkitMaskImage: "radial-gradient(circle, #000 38%, rgba(0,0,0,0) 68%)",
        maskImage: "radial-gradient(circle, #000 38%, rgba(0,0,0,0) 68%)",
      }}
    >
      <Img
        src={staticFile("xmastree/tree.jpg")}
        style={{ position: "absolute", left: R - 505 * 1.25, top: R - 100 * 1.25, width: 1080 * 1.25, height: 1920 * 1.25, filter: "brightness(1.35) saturate(1.1)" }}
      />
    </div>
  );
};

export const TreeBuild: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const endD = fr - f(END_T);
  const starD = fr - f(STAR_T);
  const endDim = interpolate(endD, [0, 14], [0, 1], cl);
  const active = t >= INTRO && t < TIERS_END ? Math.floor((t - INTRO) / TIER) : -1;
  const ad = active >= 0 ? fr - f(INTRO + active * TIER) : 0;

  // outline of the empty tree, drawn during the intro
  const draw = interpolate(fr, [6, f(INTRO) - 6], [0, 1], { ...cl, easing: ease });
  const perim = 2 * Math.hypot(HW, BY - APY) + 2 * HW;

  return (
    <AbsoluteFill style={{ background: "#050302" }}>
      {/* ballroom bokeh backdrop */}
      <AbsoluteFill style={{ transform: `scale(${1.25 + t * 0.004})` }}>
        <Img src={staticFile("xmastree/tree.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(22px) brightness(${0.42 - endDim * 0.12}) saturate(1.1)` }} />
      </AbsoluteFill>
      <GoldDust fr={fr} n={46} opacity={0.6} />

      <AbsoluteFill style={{ filter: `blur(${endDim * 8}px) brightness(${1 - endDim * 0.55})`, transform: `scale(${1 - endDim * 0.04})` }}>
        {/* faint empty-tree outline */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 8px rgba(255,200,110,0.9))" }}>
          <polygon
            points={`${APX},${APY} ${APX + HW},${BY} ${APX - HW},${BY}`}
            fill="none"
            stroke="#F2D18A"
            strokeWidth={3}
            strokeDasharray={`${perim * draw} ${perim}`}
            opacity={interpolate(fr, [f(INTRO + 6 * TIER) - 10, f(INTRO + 6 * TIER)], [0.85, 0], cl)}
          />
        </svg>
        {/* trunk */}
        <div
          style={{
            position: "absolute",
            left: APX - 55,
            top: BY,
            width: 110,
            height: 120,
            borderRadius: "0 0 10px 10px",
            background: "linear-gradient(90deg, #3A2410, #8A5A2C 45%, #5A3818)",
            boxShadow: "0 0 0 4px #E3B35C, 0 0 18px rgba(255,190,90,0.6)",
            opacity: interpolate(fr, [f(INTRO) - 10, f(INTRO)], [0, 1], cl),
          }}
        />
        {TIER_DATA.map((_, i) => (
          <Tier key={i} i={i} fr={fr} />
        ))}
        {starD > 0 && <Rays x={APX} y={APY - 40} o={interpolate(starD, [6, 20], [0, 0.55], cl)} rot={fr * 0.25} size={1300} />}
        <Star fr={fr} />
        {starD >= 0 && <Flare x={APX} y={APY - 40} r={interpolate(starD, [8, 20, 40], [80, 520, 260], cl)} o={interpolate(starD, [8, 14, 40], [0, 1, 0.45], cl)} />}
        {active >= 0 && <Burst d={ad} x={APX} y={(APY + BY) / 2} spread={620} n={34} dur={22} seed={`t${active}`} />}
        {starD >= 0 && <Burst d={starD - 8} x={APX} y={APY - 40} spread={700} n={50} dur={34} seed="star" />}
      </AbsoluteFill>

      {/* header */}
      <div style={{ ...centred(92), opacity: interpolate(fr, [f(INTRO) - 6, f(INTRO) + 8], [0, 1], cl) * interpolate(starD, [-8, 2], [1, 0], cl) }}>
        <span style={serif(26, 10, "#F3D9A6")}>Royal Palace Akron presents</span>
      </div>
      <div style={{ ...centred(132), opacity: interpolate(starD, [-8, 2], [1, 0], cl) }}>
        {fr >= f(INTRO) - 6 && <RiseText text="Our Christmas Tree" d={fr - f(INTRO) + 6} style={script(92)} stagger={0.8} />}
      </div>

      {/* intro */}
      {t < INTRO + 0.3 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [INTRO - 0.4, INTRO], [1, 0], cl) }}>
          <div style={centred(760)}>
            <RiseText text="Every celebration" d={fr - 4} style={script(112, true)} />
          </div>
          <div style={centred(900)}>
            <RiseText text="adds a branch" d={fr - 14} style={script(118)} />
          </div>
        </AbsoluteFill>
      )}

      {/* active tier title under the tree */}
      {active >= 0 && (
        <AbsoluteFill style={{ opacity: interpolate(ad, [f(TIER) - 8, f(TIER)], [1, 0], cl) }}>
          <div style={centred(1676)}>
            <RiseText text={TIER_DATA[active].title} d={ad - 3} style={script(112)} stagger={1} />
          </div>
          <div style={{ ...centred(1806), opacity: interpolate(ad, [14, 24], [0, 1], cl) }}>
            <span style={serif(30, 5)}>{TIER_DATA[active].sub}</span>
          </div>
        </AbsoluteFill>
      )}
      {/* star moment caption */}
      {starD >= 0 && endD < 0 && (
        <div style={{ ...centred(1690), opacity: interpolate(starD, [10, 20], [0, 1], cl) }}>
          <span style={serif(40, 8)}>All under one roof</span>
        </div>
      )}

      {endD >= 0 && <EndCard d={endD} line1="Thank you for celebrating with us" line2="Weddings · Banquets · Birthdays · Parties · Shows" />}
      <Vignette o={0.55} />
      <Audio
        src={staticFile("xmastree/jazz.mp3")}
        trimBefore={f(MUSIC_FROM)}
        volume={(fx) => interpolate(fx, [0, 8, BUILD_TOTAL - 30, BUILD_TOTAL - 1], [0, 1, 1, 0], cl)}
      />
    </AbsoluteFill>
  );
};

