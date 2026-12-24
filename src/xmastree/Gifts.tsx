// Reel 3, "A Gift for Every Celebration": the camera tilts from the star down to the presents under the tree.
// One by one each gift bursts with light, and a wrapped card rises out of it, unwraps itself (the paper splits
// along the ribbon) and reveals a real Royal Palace event. The last gift opens to the end card.
// Music: AI-generated Christmas track (ElevenLabs, ~118 BPM), from 1.0 s, so its big ending lands on the end card.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Burst, Cam, centred, cl, EndCard, f, Flare, GoldDust, lerpCam, PlateLayer, Rays, RiseText, script, serif, STAR, toScreen, Twinkles, Vignette } from "./common";

const MUSIC_FROM = 1.0;
const INTRO = 2.0;
const GIFT = 3.0;
const FINAL_T = INTRO + 6 * GIFT; // 20.0
const END_T = FINAL_T + 2.0; // 22.0
export const GIFTS_TOTAL = f(26.5);

const GIFTS = [
  { clip: "g_wed", title: "Weddings", sub: "traditions, dhol & a grand entrance", x: 305, y: 1585 },
  { clip: "g_ban", title: "Banquets", sub: "chandeliers, linens & fine dining", x: 790, y: 1630 },
  { clip: "g_bir", title: "Birthdays", sub: "the party you'll talk about all year", x: 135, y: 1610 },
  { clip: "g_par", title: "Party Nights", sub: "lasers, DJs & a packed dance floor", x: 960, y: 1575 },
  { clip: "g_fig", title: "Live Events", sub: "wrestling, shows & big crowds", x: 625, y: 1615 },
  { clip: "g_poo", title: "Pool Nights", sub: "tables, drinks & the crew", x: 430, y: 1645 },
];

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const gifts: Cam = { s: 1.12, px: 540, py: 1060, sx: 540, sy: 960 };
const CARD_CX = 540;
const CARD_CY = 690;
const CARD = 760;

const paper =
  "repeating-linear-gradient(45deg, rgba(255,240,200,0.22) 0px, rgba(255,240,200,0.22) 6px, rgba(0,0,0,0) 6px, rgba(0,0,0,0) 26px), radial-gradient(circle at 30% 25%, #F7DE9C 0%, #D7A54C 45%, #9C6A1E 100%)";
const RIB = "linear-gradient(90deg, #6E0A10, #C8202A 30%, #F0505A 50%, #C8202A 70%, #6E0A10)";
const RIBH = "linear-gradient(180deg, #6E0A10, #C8202A 30%, #F0505A 50%, #C8202A 70%, #6E0A10)";

// a wrapped card that unwraps to reveal a clip (or warm light if no clip)
const GiftCard: React.FC<{ clip?: string; unwrap: number; fr: number; from: number }> = ({ clip, unwrap, fr, from }) => {
  const u = easeOut(unwrap);
  const bowO = interpolate(unwrap, [0, 0.25], [1, 0], cl);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 34,
          overflow: "hidden",
          background: "radial-gradient(circle, #FFF4D6 0%, #F2C46E 45%, #6A3A08 100%)",
          boxShadow: "0 0 0 7px #E9C67E, 0 0 0 11px rgba(110,70,15,0.95), 0 0 40px 8px rgba(255,190,90,0.55), 0 30px 60px rgba(0,0,0,0.8)",
        }}
      >
        {clip && (
          <Sequence from={from} layout="none">
            <Loop durationInFrames={84} layout="none">
              <OffthreadVideo
                muted
                src={staticFile(`xmastree/clips/${clip}.mp4`)}
                style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 - 0.12 * u})` }}
              />
            </Loop>
          </Sequence>
        )}
        {/* light spilling out as it opens */}
        <AbsoluteFill style={{ background: "radial-gradient(circle, rgba(255,246,220,1) 0%, rgba(255,210,130,0.6) 35%, rgba(255,190,90,0) 70%)", opacity: interpolate(unwrap, [0, 0.3, 1], [0, 0.9, 0], cl), mixBlendMode: "screen" }} />
        {/* the two halves of wrapping paper */}
        {[-1, 1].map((side) => (
          <div
            key={side}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: "50%",
              left: side < 0 ? 0 : "50%",
              background: paper,
              transform: `translateX(${side * u * 125}%) rotate(${side * u * 8}deg)`,
              boxShadow: side < 0 ? "inset -10px 0 20px rgba(0,0,0,0.35)" : "inset 10px 0 20px rgba(0,0,0,0.35)",
            }}
          >
            {/* vertical ribbon half on the inner edge */}
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 46, [side < 0 ? "right" : "left"]: 0, background: RIB }} />
            {/* horizontal ribbon */}
            <div style={{ position: "absolute", left: 0, right: 0, top: "calc(50% - 46px)", height: 92, background: RIBH }} />
          </div>
        ))}
      </div>
      {/* bow */}
      <div style={{ position: "absolute", left: "50%", top: "50%", opacity: bowO, transform: `translate(-50%, -50%) scale(${1 + unwrap * 0.6})` }}>
        {[-1, 1].map((s) => (
          <div
            key={s}
            style={{
              position: "absolute",
              left: s < 0 ? -150 : 10,
              top: -70,
              width: 140,
              height: 120,
              borderRadius: s < 0 ? "70% 20% 20% 70%" : "20% 70% 70% 20%",
              background: "radial-gradient(circle at 50% 40%, #FF6A70 0%, #C8202A 55%, #5A0610 100%)",
              boxShadow: "0 8px 16px rgba(0,0,0,0.5)",
              transform: `rotate(${s * 12}deg)`,
            }}
          />
        ))}
        <div style={{ position: "absolute", left: -38, top: -38, width: 76, height: 76, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #FF8A8E, #B01822 70%)", boxShadow: "0 6px 12px rgba(0,0,0,0.6)" }} />
      </div>
      <Flare x={CARD * 0.25} y={CARD * 0.18} r={120} o={0.25 + 0.1 * Math.sin(fr * 0.2)} />
    </div>
  );
};

export const Gifts: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;

  // camera: star -> tilt down the tree -> the gifts
  let cam: Cam = gifts;
  if (t < INTRO) {
    const k = ease(interpolate(t, [0.25, INTRO], [0, 1], cl));
    cam = lerpCam({ s: 1.7, px: STAR.x, py: STAR.y + 160, sx: 540, sy: 700 }, gifts, k);
  }
  const item = t >= INTRO && t < FINAL_T ? Math.floor((t - INTRO) / GIFT) : -1;
  const u = item >= 0 ? fr - f(INTRO + item * GIFT) : 0;
  const L = f(GIFT);
  const g = item >= 0 ? GIFTS[item] : null;
  if (g) {
    // lean toward the gift being opened
    const lean = interpolate(u, [0, 14, L - 12, L], [0, 1, 1, 0], { ...cl, easing: ease });
    cam = { ...gifts, px: 540 + (g.x - 540) * 0.18 * lean, s: gifts.s * (1 + 0.04 * lean) };
  }
  const finD = fr - f(FINAL_T);
  const endD = fr - f(END_T);
  if (finD >= 0) {
    const k = ease(interpolate(finD, [0, 24], [0, 1], cl));
    cam = lerpCam(gifts, { s: 1.3, px: 540, py: 1180, sx: 540, sy: 960 }, k);
  }

  // card motion for the current gift
  const rise = easeOut(interpolate(u, [4, 22], [0, 1], cl));
  const unwrap = interpolate(u, [22, 38], [0, 1], cl);
  const leave = interpolate(u, [L - 14, L - 2], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const gs = g ? toScreen(cam, g.x, g.y) : { x: 540, y: 1560 };
  const cx = gs.x + (CARD_CX - gs.x) * rise;
  const cy = gs.y + (CARD_CY - gs.y) * rise - leave * 240;
  const sc = (0.12 + 0.88 * rise) * (1 - 0.25 * leave);
  const cardO = interpolate(u, [4, 8], [0, 1], cl) * (1 - leave);

  const dim = g ? interpolate(u, [8, 24, L - 12, L], [0, 1, 1, 0.2], cl) : 0;
  const endDim = interpolate(finD, [26, 40], [0, 1], cl);
  const D = Math.max(dim * 0.55, endDim * 0.65);

  // final gift
  const fRise = easeOut(interpolate(finD, [2, 20], [0, 1], cl));
  const fUnwrap = interpolate(finD, [20, 34], [0, 1], cl);
  const fs = toScreen(cam, 540, 1640);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PlateLayer cam={cam} filter={`brightness(${1 - D}) blur(${D * 7}px)`}>
        <Twinkles fr={fr} amount={1 - D} />
      </PlateLayer>
      <GoldDust fr={fr} n={36} opacity={0.55} />
      <Vignette o={0.65} />

      {/* intro title */}
      {t < INTRO + 0.4 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [INTRO - 0.2, INTRO + 0.3], [1, 0], cl) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, background: "linear-gradient(180deg, rgba(0,0,0,0.75), rgba(0,0,0,0))" }} />
          <div style={centred(170)}>
            <RiseText text="Under our tree" d={fr - 4} style={script(118, true)} />
          </div>
          <div style={centred(310)}>
            <RiseText text="a gift for every" d={fr - 12} style={script(104)} />
          </div>
          <div style={centred(440)}>
            <RiseText text="celebration" d={fr - 20} style={script(130)} />
          </div>
        </AbsoluteFill>
      )}

      {/* gift opening: beam + burst at the gift, then the card */}
      {g && (
        <>
          <div
            style={{
              position: "absolute",
              left: gs.x - 90,
              top: gs.y - 1400,
              width: 180,
              height: 1400,
              background: "linear-gradient(0deg, rgba(255,236,190,0.9) 0%, rgba(255,210,130,0.35) 40%, rgba(255,200,120,0) 100%)",
              filter: "blur(18px)",
              opacity: interpolate(u, [0, 4, 20, 34], [0, 1, 0.6, 0], cl),
              mixBlendMode: "screen",
            }}
          />
          <Flare x={gs.x} y={gs.y} r={interpolate(u, [0, 8], [60, 300], cl)} o={interpolate(u, [0, 4, 24], [0, 1, 0], cl)} />
          <Burst d={u} x={gs.x} y={gs.y - 20} spread={380} n={30} dur={24} seed={`g${item}`} />
          <div
            style={{
              position: "absolute",
              left: cx - CARD / 2,
              top: cy - CARD / 2,
              width: CARD,
              height: CARD,
              opacity: cardO,
              transform: `scale(${sc}) rotate(${(1 - rise) * (item % 2 ? 10 : -10)}deg)`,
            }}
          >
            <GiftCard clip={g.clip} unwrap={unwrap} fr={fr} from={f(INTRO + item * GIFT) + 4} />
          </div>
          <Burst d={u - 24} x={CARD_CX} y={CARD_CY} spread={560} n={34} dur={26} seed={`u${item}`} />
          <AbsoluteFill style={{ opacity: 1 - leave }}>
            <div style={{ ...centred(CARD_CY - CARD / 2 - 92), opacity: interpolate(u, [24, 32], [0, 1], cl) }}>
              <span style={serif(28, 11, "#F3D9A6")}>{`Gift ${item + 1} of 6`}</span>
            </div>
            <div style={centred(CARD_CY + CARD / 2 + 40)}>
              <RiseText text={g.title} d={u - 28} style={script(132)} stagger={1} />
            </div>
            <div style={{ ...centred(CARD_CY + CARD / 2 + 200), opacity: interpolate(u, [40, 50], [0, 1], cl) }}>
              <span style={serif(30, 4)}>{g.sub}</span>
            </div>
          </AbsoluteFill>
        </>
      )}

      {/* the last, biggest gift */}
      {finD >= 0 && endD < 14 && (
        <>
          <Rays x={540} y={CARD_CY + 60} o={interpolate(finD, [18, 30, 44], [0, 0.7, 0], cl)} rot={fr * 0.4} size={1500} />
          <div
            style={{
              position: "absolute",
              left: fs.x + (540 - fs.x) * fRise - 450,
              top: fs.y + (CARD_CY + 60 - fs.y) * fRise - 450,
              width: 900,
              height: 900,
              opacity: interpolate(finD, [2, 6], [0, 1], cl) * interpolate(endD, [0, 12], [1, 0], cl),
              transform: `scale(${(0.15 + 0.85 * fRise) * (1 + 0.15 * interpolate(endD, [0, 12], [0, 1], cl))})`,
            }}
          >
            <GiftCard unwrap={fUnwrap} fr={fr} from={0} />
          </div>
          <div style={{ ...centred(CARD_CY + 560), opacity: interpolate(finD, [6, 14], [0, 1], cl) * interpolate(finD, [20, 28], [1, 0], cl) }}>
            <span style={serif(38, 8)}>And the best gift of all…</span>
          </div>
          <AbsoluteFill style={{ background: "#FFF3D6", opacity: interpolate(finD, [30, 36, 52], [0, 0.9, 0], cl), mixBlendMode: "screen" }} />
          <Burst d={finD - 32} x={540} y={700} spread={900} n={60} dur={40} seed="fin" />
        </>
      )}
      {endD >= 0 && <EndCard d={endD} line1="Your celebration is our gift" line2="Weddings · Banquets · Birthdays · Parties · Shows" />}

      <Audio
        src={staticFile("xmastree/ai_xmas.mp3")}
        trimBefore={f(MUSIC_FROM)}
        volume={(fx) => interpolate(fx, [GIFTS_TOTAL - 20, GIFTS_TOTAL - 1], [1, 0], cl)}
      />
    </AbsoluteFill>
  );
};
