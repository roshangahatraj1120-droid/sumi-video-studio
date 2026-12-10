import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

// Royal Palace Akron: New Year's Eve promo (vertical 1080x1920, 30 fps).
// Style: "neon walk-and-talk" (docs/reference-styles/neon-walk-talk-reel): a huge neon word sits BEHIND the
// presenter's head (person matte in public/nye/host_fg.webm), white sub-lines, one-word chest captions, glowing
// photo cards, spin / flash / defocus / bloom-prism transitions. Brand colours: orange + white.

loadFont({
  family: "Unbounded",
  url: staticFile("fonts/Unbounded900.woff2"),
  weight: "900",
});
loadFont({
  family: "Sora",
  url: staticFile("fonts/SoraVar.woff2"),
  weight: "100 900",
});

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const NYE_TOTAL = f(32.6);

const ORANGE = "#FF8A1E";
const HOT = "#FF5A00";

// ---------- timeline ----------
type Seg = {
  k: "A" | "B" | "P" | "E";
  s: number;
  e: number;
  src?: string;
  z?: number;
};
const SEGS: Seg[] = [
  { k: "A", s: 0, e: 5.55 },
  { k: "B", s: 5.55, e: 6.65, src: "b_drone" }, // Royal Palace neon sign
  { k: "B", s: 6.65, e: 7.8, src: "b_hall" }, // packed dance floor
  { k: "A", s: 7.8, e: 11.6 },
  { k: "B", s: 11.6, e: 12.75, src: "b_spark" },
  { k: "B", s: 12.75, e: 13.9, src: "b_crowd1" },
  { k: "B", s: 13.9, e: 14.55, src: "b_dj" }, // DJ Kalyan at the decks
  { k: "B", s: 14.55, e: 15.35, src: "b_perf" },
  { k: "B", s: 15.35, e: 16.05, src: "b_lights" },
  { k: "A", s: 16.05, e: 19.0 },
  { k: "B", s: 19.0, e: 19.95, src: "b_dance1" },
  { k: "B", s: 19.95, e: 20.8, src: "b_lights2" },
  { k: "B", s: 20.8, e: 22.35, src: "b_dance2" },
  { k: "A", s: 22.35, e: 25.9 },
  { k: "P", s: 25.9, e: 29.6 },
  { k: "E", s: 29.6, e: 32.6 },
];

type TrKind = "spin" | "defocus" | "flash" | "bloom" | "punch";
const TRANS: { t: number; k: TrKind }[] = [
  { t: 5.55, k: "spin" },
  { t: 6.65, k: "punch" },
  { t: 7.8, k: "flash" },
  { t: 11.6, k: "defocus" },
  { t: 12.75, k: "punch" },
  { t: 13.9, k: "punch" },
  { t: 14.55, k: "punch" },
  { t: 15.35, k: "punch" },
  { t: 16.05, k: "flash" },
  { t: 19.0, k: "spin" },
  { t: 19.95, k: "punch" },
  { t: 20.8, k: "punch" },
  { t: 22.35, k: "defocus" },
  { t: 25.9, k: "bloom" },
  { t: 29.6, k: "flash" },
];

// ---------- text ----------
type Tone = "orange" | "white";
type Txt =
  | {
      k: "head";
      s: number;
      e: number;
      text: string;
      y: number;
      size: number;
      tone?: Tone;
      behind?: boolean;
    }
  | {
      k: "counter";
      s: number;
      e: number;
      seq: [number, string][];
      y: number;
      size: number;
      tone?: Tone;
      behind?: boolean;
    }
  | {
      k: "sub";
      s: number;
      e: number;
      words: [number, string][];
      y: number;
      size?: number;
      behind?: boolean;
    }
  | { k: "chest"; s: number; e: number; words: [number, string][]; y: number };

const TEXTS: Txt[] = [
  // A1: map wall, head top ~350
  { k: "sub", s: 0.2, e: 1.15, words: [[0.2, "hey"]], y: 215, size: 64 },
  {
    k: "head",
    s: 0.3,
    e: 1.15,
    text: "AKRON",
    y: 350,
    size: 200,
    behind: true,
  },
  {
    k: "sub",
    s: 1.19,
    e: 2.5,
    words: [
      [1.19, "how"],
      [1.43, "are"],
      [1.59, "you"],
      [1.67, "bringing"],
      [2.07, "in"],
      [2.31, "the"],
    ],
    y: 215,
  },
  {
    k: "head",
    s: 1.25,
    e: 2.5,
    text: "NEW YEAR",
    y: 350,
    size: 150,
    behind: true,
  },
  {
    k: "sub",
    s: 2.5,
    e: 3.25,
    words: [
      [2.5, "new"],
      [2.6, "year?"],
    ],
    y: 215,
  },
  {
    k: "counter",
    s: 2.5,
    e: 3.25,
    seq: [
      [2.5, "2"],
      [2.56, "20"],
      [2.62, "202"],
      [2.68, "2026"],
      [2.95, "2027"],
    ],
    y: 360,
    size: 230,
    behind: true,
  },
  {
    k: "sub",
    s: 3.27,
    e: 5.5,
    words: [
      [3.27, "we've"],
      [3.67, "got"],
      [3.99, "a"],
    ],
    y: 215,
  },
  {
    k: "head",
    s: 3.95,
    e: 5.5,
    text: "CELEBRATION",
    y: 350,
    size: 96,
    behind: true,
  },
  {
    k: "chest",
    s: 4.71,
    e: 5.5,
    words: [
      [4.71, "you"],
      [4.87, "don't"],
      [5.11, "want to"],
      [5.3, "miss."],
    ],
    y: 960,
  },
  // B: venue
  {
    k: "sub",
    s: 6.07,
    e: 7.8,
    words: [
      [6.07, "get"],
      [6.31, "ready"],
      [6.63, "for"],
      [6.79, "an"],
    ],
    y: 830,
  },
  { k: "head", s: 7.0, e: 7.8, text: "UNFORGETTABLE", y: 960, size: 82 },
  // A2: couch close-up, head top ~150
  {
    k: "head",
    s: 7.83,
    e: 8.75,
    text: "NEW YEAR'S EVE",
    y: 112,
    size: 72,
    behind: true,
  },
  {
    k: "head",
    s: 8.79,
    e: 9.85,
    text: "ROYAL PALACE",
    y: 112,
    size: 84,
    behind: true,
  },
  {
    k: "chest",
    s: 9.91,
    e: 11.55,
    words: [
      [9.91, "presented"],
      [10.23, "by"],
    ],
    y: 1080,
  },
  {
    k: "head",
    s: 10.39,
    e: 11.6,
    text: "ROYAL ENTERTAINMENT",
    y: 112,
    size: 50,
    behind: true,
  },
  // B: party montage
  {
    k: "sub",
    s: 11.67,
    e: 12.7,
    words: [
      [11.67, "we're"],
      [11.99, "bringing"],
      [12.39, "you"],
    ],
    y: 960,
    size: 64,
  },
  { k: "sub", s: 12.75, e: 13.88, words: [[12.75, "an incredible"]], y: 830 },
  { k: "head", s: 13.2, e: 13.88, text: "NIGHT", y: 960, size: 210 },
  { k: "head", s: 13.91, e: 14.53, text: "MUSIC", y: 960, size: 200 },
  { k: "head", s: 14.55, e: 15.33, text: "ENTERTAINMENT", y: 960, size: 76 },
  { k: "head", s: 15.35, e: 16.03, text: "CELEBRATION", y: 960, size: 96 },
  // A3: plain wall, close (head top ~170) then map wall (head top ~470)
  { k: "chest", s: 16.07, e: 16.55, words: [[16.07, "featuring"]], y: 1040 },
  {
    k: "head",
    s: 16.5,
    e: 17.86,
    text: "DJ KALYAN",
    y: 118,
    size: 100,
    behind: true,
  },
  {
    k: "head",
    s: 17.9,
    e: 19.0,
    text: "GATHER",
    y: 480,
    size: 170,
    behind: true,
  },
  {
    k: "chest",
    s: 18.42,
    e: 19.0,
    words: [
      [18.42, "your"],
      [18.58, "friends"],
    ],
    y: 1180,
  },
  // B: dance
  {
    k: "sub",
    s: 19.06,
    e: 20.8,
    words: [
      [19.06, "bring"],
      [19.38, "your"],
    ],
    y: 830,
  },
  { k: "head", s: 19.5, e: 20.8, text: "ENERGY", y: 960, size: 170 },
  { k: "head", s: 20.82, e: 22.35, text: "DANCE", y: 930, size: 220 },
  {
    k: "sub",
    s: 21.22,
    e: 22.35,
    words: [
      [21.22, "your"],
      [21.38, "way"],
      [21.62, "into"],
      [21.94, "the"],
      [22.1, "new year"],
    ],
    y: 1090,
    size: 52,
  },
  // A4: couch wide, head top ~370
  {
    k: "head",
    s: 22.82,
    e: 25.15,
    text: "DECEMBER",
    y: 178,
    size: 96,
    tone: "white",
    behind: true,
  },
  {
    k: "counter",
    s: 23.3,
    e: 25.15,
    seq: [
      [23.3, "3"],
      [23.4, "31"],
      [23.5, "13"],
      [23.58, "31"],
    ],
    y: 300,
    size: 200,
    behind: true,
  },
  {
    k: "chest",
    s: 24.1,
    e: 25.2,
    words: [
      [24.1, "mark"],
      [24.5, "your"],
      [24.66, "calendars"],
    ],
    y: 1060,
  },
  {
    k: "chest",
    s: 25.22,
    e: 25.9,
    words: [
      [25.22, "this"],
      [25.46, "is"],
      [25.62, "where"],
    ],
    y: 1060,
  },
];

// photo cards (beside the head, in front)
const CARDS: {
  s: number;
  e: number;
  img: string; // .png still or .mp4 clip (plays from the card's start)
  x: number;
  y: number;
  w: number;
  h?: number;
  rot: number;
}[] = [
  { s: 8.85, e: 11.6, img: "nye/logo.png", x: 690, y: 470, w: 360, rot: 7 },
  { s: 16.5, e: 17.86, img: "nye/c_kalyan.mp4", x: 680, y: 330, w: 370, h: 480, rot: 6 },
];

// ---------- helpers ----------
const segAt = (t: number) =>
  SEGS.find((s) => t >= s.s && t < s.e) ?? SEGS[SEGS.length - 1];

const neonFill = (tone: Tone, sheen: number): React.CSSProperties => ({
  backgroundImage:
    `linear-gradient(110deg, rgba(255,255,255,0) ${sheen - 12}%, rgba(255,255,255,0.85) ${sheen}%, rgba(255,255,255,0) ${sheen + 12}%),` +
    (tone === "orange"
      ? "linear-gradient(180deg,#FFF3DC 0%,#FFC070 30%,#FF8A1E 58%,#F25C00 82%,#FFB040 100%)"
      : "linear-gradient(180deg,#FFFFFF 0%,#F4F4F4 42%,#A8A8A8 52%,#E9E9E9 70%,#FFFFFF 100%)"),
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter:
    tone === "orange"
      ? `drop-shadow(0 0 4px ${ORANGE}) drop-shadow(0 0 18px ${HOT}) drop-shadow(0 0 46px rgba(255,90,0,0.65)) drop-shadow(0 6px 6px rgba(0,0,0,0.35))`
      : `drop-shadow(0 0 3px rgba(255,170,80,0.9)) drop-shadow(0 0 20px rgba(255,110,20,0.7)) drop-shadow(0 6px 6px rgba(0,0,0,0.45))`,
});

// in/out envelope: blur smear exit like the reference
const exitStyle = (fr: number, e: number): React.CSSProperties => {
  const out = interpolate(fr, [f(e) - 7, f(e)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  return {
    opacity: 1 - out,
    filter: `blur(${out * 18}px)`,
    transform: `scale(${1 + out * 0.08}, ${1 - out * 0.04})`,
  };
};

const TypeOn: React.FC<{
  text: string;
  start: number;
  fr: number;
  style: React.CSSProperties;
}> = ({ text, start, fr, style }) => {
  const k = Math.floor((fr - f(start)) / 1.6) + 1;
  return (
    <span style={style}>
      {text.split("").map((c, i) => {
        const vis = i < k;
        const newest = i === k - 1;
        return (
          <span
            key={i}
            style={{
              opacity: vis
                ? newest
                  ? 0.55 + 0.45 * random(`${text}${i}${fr}`)
                  : 1
                : 0,
            }}
          >
            {c === " " ? " " : c}
          </span>
        );
      })}
    </span>
  );
};

const Head: React.FC<{
  t: Extract<Txt, { k: "head" | "counter" }>;
  fr: number;
}> = ({ t, fr }) => {
  const tone = t.tone ?? "orange";
  const sheen = interpolate(fr, [f(t.s), f(t.e)], [-20, 130]);
  const pop = spring({
    frame: fr - f(t.s),
    fps: FPS,
    config: { damping: 14, mass: 0.6 },
  });
  let content: React.ReactNode;
  if (t.k === "head") {
    content = (
      <TypeOn text={t.text} start={t.s} fr={fr} style={neonFill(tone, sheen)} />
    );
  } else {
    const cur = [...t.seq].reverse().find(([ts]) => fr >= f(ts)) ?? t.seq[0];
    const glitch = fr - f(cur[0]) < 2;
    content = (
      <span
        style={{
          ...neonFill(tone, sheen),
          display: "inline-block",
          transform: glitch ? "translateX(6px) skewX(-8deg)" : "none",
          opacity: glitch ? 0.8 : 1,
        }}
      >
        {cur[1]}
      </span>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: t.y - t.size * 0.62,
        textAlign: "center",
        fontFamily: "Unbounded",
        fontWeight: 900,
        fontSize: t.size,
        lineHeight: 1.15,
        letterSpacing: t.size > 150 ? -4 : -1,
        whiteSpace: "nowrap",
        ...exitStyle(fr, t.e),
        transform: `${exitStyle(fr, t.e).transform} scale(${0.92 + 0.08 * pop})`,
      }}
    >
      {content}
    </div>
  );
};

const Sub: React.FC<{ t: Extract<Txt, { k: "sub" }>; fr: number }> = ({
  t,
  fr,
}) => (
  <div
    style={{
      position: "absolute",
      left: 40,
      right: 40,
      top: t.y - (t.size ?? 56) * 0.7,
      textAlign: "center",
      fontFamily: "Sora",
      fontWeight: 700,
      fontSize: t.size ?? 56,
      color: "#fff",
      letterSpacing: 1,
      textShadow: "0 0 18px rgba(255,120,20,0.55), 0 3px 10px rgba(0,0,0,0.75)",
      ...exitStyle(fr, t.e),
    }}
  >
    {t.words.map(([ts, w], i) => {
      const a = interpolate(fr, [f(ts), f(ts) + 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <span
          key={i}
          style={{
            opacity: a,
            filter: `blur(${(1 - a) * 6}px)`,
            display: "inline-block",
            marginRight: "0.32em",
          }}
        >
          {w}
        </span>
      );
    })}
  </div>
);

const Chest: React.FC<{ t: Extract<Txt, { k: "chest" }>; fr: number }> = ({
  t,
  fr,
}) => {
  const cur = [...t.words].reverse().find(([ts]) => fr >= f(ts));
  if (!cur) return null;
  const p = spring({
    frame: fr - f(cur[0]),
    fps: FPS,
    config: { damping: 12, mass: 0.4 },
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: t.y - 40,
        textAlign: "center",
        fontFamily: "Sora",
        fontWeight: 800,
        fontSize: 58,
        color: "#fff",
        textShadow:
          "0 0 14px rgba(255,120,20,0.6), 0 4px 12px rgba(0,0,0,0.85)",
        transform: `scale(${0.85 + 0.15 * p})`,
        opacity: interpolate(fr, [f(t.e) - 3, f(t.e)], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {cur[1]}
    </div>
  );
};

const Card: React.FC<{ c: (typeof CARDS)[number]; fr: number }> = ({
  c,
  fr,
}) => {
  const p = spring({
    frame: fr - f(c.s),
    fps: FPS,
    config: { damping: 11, mass: 0.6 },
  });
  const out = interpolate(fr, [f(c.e) - 6, f(c.e)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isLogo = c.img.includes("logo");
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        borderRadius: c.w * 0.08,
        overflow: "hidden",
        background: isLogo
          ? "radial-gradient(circle at 50% 40%, #3a1a06 0%, #120804 75%)"
          : "#000",
        padding: isLogo ? 18 : 0,
        border: "4px solid rgba(255,236,210,0.95)",
        boxShadow: `0 0 22px rgba(255,160,60,0.95), 0 0 70px rgba(255,90,0,0.6), 0 18px 40px rgba(0,0,0,0.6)`,
        transform: `translateY(${(1 - p) * 40}px) scale(${0.6 + 0.4 * p}) rotate(${c.rot + (1 - p) * 10}deg)`,
        opacity: Math.min(1, p * 1.5) * (1 - out),
        filter: `blur(${out * 12}px)`,
      }}
    >
      {c.img.endsWith(".mp4") ? (
        <Sequence from={f(c.s)} layout="none">
          <OffthreadVideo
            muted
            src={staticFile(c.img)}
            style={{
              width: "100%",
              height: c.h ?? "auto",
              objectFit: "cover",
              display: "block",
              filter: "contrast(1.08) saturate(1.12)",
            }}
          />
        </Sequence>
      ) : (
        <Img
          src={staticFile(c.img)}
          style={{ width: "100%", display: "block" }}
        />
      )}
    </div>
  );
};

const Embers: React.FC<{ fr: number; n?: number; o?: number }> = ({
  fr,
  n = 26,
  o = 0.8,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(n).fill(0).map((_, i) => {
      const sp = 2 + random(`sp${i}`) * 5;
      const x = random(`x${i}`) * 1080 + Math.sin((fr + i * 20) / 25) * 20;
      const y =
        ((((random(`y${i}`) * 2200 - fr * sp) % 2200) + 2200) % 2200) - 140;
      const s = 3 + random(`s${i}`) * 7;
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
            opacity:
              o *
              (0.4 + 0.6 * random(`o${i}`)) *
              (0.6 + 0.4 * Math.sin((fr + i * 13) / 6)),
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// transition transform for the whole scene stack
const transStyle = (
  fr: number,
): { style: React.CSSProperties; white: number; prism: number } => {
  let rot = 0,
    blur = 0,
    scale = 1,
    bright = 1,
    white = 0,
    prism = 0;
  for (const tr of TRANS) {
    const d = fr - f(tr.t);
    if (tr.k === "spin" && d >= -5 && d < 6) {
      const a = 1 - Math.abs(d + 0.5) / 5.5;
      const e = a * a;
      rot += (d < 0 ? 1 : -1) * e * 28;
      blur += e * 34;
      scale *= 1 + e * 0.3;
    }
    if (tr.k === "defocus" && d >= -8 && d < 8) {
      const a = 1 - Math.abs(d + 0.5) / 8.5;
      blur += a * 28;
      scale *= 1 + a * 0.14;
      bright *= 1 + a * 0.25;
    }
    if (tr.k === "flash" && d >= -2 && d < 6) {
      white = Math.max(white, d < 0 ? (d + 3) / 3 : 1 - d / 6);
      bright *= 1 + Math.max(0, 1 - Math.abs(d) / 6) * 0.6;
    }
    if (tr.k === "punch" && d >= 0 && d < 7) {
      scale *= 1 + (1 - d / 7) ** 2 * 0.09;
      bright *= 1 + (1 - d / 7) * 0.15;
    }
    if (tr.k === "bloom" && d >= -16 && d < 12) {
      if (d < 0) {
        const a = (d + 16) / 16;
        bright *= 1 + a * a * 1.6;
        blur += a * a * 10;
        white = Math.max(white, a * a * 0.55);
      } else {
        const a = 1 - d / 12;
        bright *= 1 + a * 1.2;
        white = Math.max(white, a * 0.6);
      }
      if (d >= -2 && d < 3) prism = 1 - Math.abs(d) / 3;
    }
  }
  return {
    style: {
      transform: `rotate(${rot}deg) scale(${scale})`,
      filter: `blur(${blur}px) brightness(${bright})`,
    },
    white,
    prism,
  };
};

// ---------- scene ----------
const Broll: React.FC<{ seg: Seg; fr: number }> = ({ seg, fr }) => {
  const z = interpolate(fr, [f(seg.s), f(seg.e)], [1.02, 1.1]);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <OffthreadVideo
        muted
        src={staticFile(`nye/${seg.src}.mp4`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "contrast(1.08) saturate(1.15)",
        }}
      />
    </AbsoluteFill>
  );
};

const PosterScene: React.FC<{ fr: number; seg: Seg }> = ({ fr, seg }) => {
  const z = interpolate(fr, [f(seg.s), f(seg.e)], [1.0, 1.07]);
  const sweep = interpolate(fr, [f(seg.s) + 10, f(seg.s) + 40], [-60, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img
        src={staticFile("nye/poster.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${z})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,200,140,0.35) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`,
          mixBlendMode: "screen",
        }}
      />
      <Embers fr={fr} n={18} o={0.6} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ fr: number; seg: Seg }> = ({ fr, seg }) => {
  const lf = fr - f(seg.s);
  const p = spring({
    frame: lf - 2,
    fps: FPS,
    config: { damping: 10, mass: 0.7 },
  });
  const line = (txt: string, start: number) => {
    const k = Math.max(0, Math.floor((lf - start) / 1.2));
    return txt.slice(0, k);
  };
  const glow = 0.6 + 0.4 * Math.sin(lf / 8);
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 38%, #3b1604 0%, #140703 45%, #050201 80%)",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 36%, rgba(255,120,20,${0.35 * glow}) 0%, rgba(0,0,0,0) 45%)`,
        }}
      />
      <Embers fr={fr} n={30} o={0.9} />
      <Img
        src={staticFile("nye/logo.png")}
        style={{
          position: "absolute",
          left: 90,
          top: 470,
          width: 900,
          transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -18}deg)`,
          opacity: Math.min(1, p * 1.4),
          filter: `drop-shadow(0 0 30px rgba(255,140,40,${0.5 * glow})) drop-shadow(0 20px 30px rgba(0,0,0,0.6))`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 1150,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Unbounded",
          fontWeight: 900,
          fontSize: 64,
          ...neonFill("orange", interpolate(lf, [10, 80], [-20, 130])),
        }}
      >
        {line("NEW YEAR'S EVE", 12) || " "}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1255,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Unbounded",
          fontWeight: 900,
          fontSize: 46,
          ...neonFill("white", 50),
        }}
      >
        {line("DEC 31 · DJ KALYAN", 26) || " "}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1365,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Sora",
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: 10,
          color: "rgba(255,255,255,0.9)",
          opacity: interpolate(lf, [40, 55], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        ROYAL PALACE · AKRON
      </div>
      <div
        style={{
          position: "absolute",
          top: 1420,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Sora",
          fontWeight: 500,
          fontSize: 26,
          letterSpacing: 4,
          color: "rgba(255,200,150,0.85)",
          opacity: interpolate(lf, [50, 65], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        presented by Royal Entertainment
      </div>
    </AbsoluteFill>
  );
};

// the small top logo steps aside in the close-up shots, where the headline needs the top of frame
const CLOSE: [number, number][] = [
  [7.8, 11.6],
  [16.05, 17.9],
];
const Brand: React.FC<{ fr: number }> = ({ fr }) => {
  const o = interpolate(fr, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const hide = Math.max(
    0,
    ...CLOSE.map(([a, b]) =>
      interpolate(fr, [f(a), f(a) + 4, f(b) - 4, f(b)], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Img
        src={staticFile("nye/logo.png")}
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          width: 150,
          opacity: 1 - hide,
          filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.6))",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 52,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Sora",
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 9,
          color: "rgba(255,255,255,0.85)",
          textShadow: "0 2px 6px rgba(0,0,0,0.8)",
        }}
      >
        <span style={{ color: ORANGE }}>●</span>&nbsp;&nbsp;ROYAL PALACE · AKRON
        · NYE&nbsp;&nbsp;<span style={{ color: ORANGE }}>●</span>
      </div>
    </AbsoluteFill>
  );
};

export const NyePromo: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const seg = segAt(t);
  const tr = transStyle(fr);
  const live = TEXTS.filter((x) => fr >= f(x.s) && fr < f(x.e));
  const cards = CARDS.filter((c) => fr >= f(c.s) && fr < f(c.e));
  const renderText = (x: Txt, i: number) =>
    x.k === "head" || x.k === "counter" ? (
      <Head key={i} t={x} fr={fr} />
    ) : x.k === "sub" ? (
      <Sub key={i} t={x} fr={fr} />
    ) : (
      <Chest key={i} t={x} fr={fr} />
    );
  const isA = seg.k === "A";
  const behind = live.filter((x) => isA && "behind" in x && x.behind);
  const front = live.filter((x) => !(isA && "behind" in x && x.behind));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={tr.style}>
        {/* host background plate: the full host video runs underneath for frame-accurate sync */}
        {isA && (
          <>
            <Sequence
              from={f(seg.s)}
              durationInFrames={f(seg.e) - f(seg.s)}
              layout="none"
            >
              <OffthreadVideo
                muted
                src={staticFile("nye/main.mp4")}
                trimBefore={f(seg.s)}
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  filter: "contrast(1.06) saturate(1.08)",
                }}
              />
            </Sequence>
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,8,0,0.45) 0%, rgba(20,8,0,0.12) 22%, rgba(0,0,0,0) 34%)",
              }}
            />
            {behind.map(renderText)}
            <Sequence
              from={f(seg.s)}
              durationInFrames={f(seg.e) - f(seg.s)}
              layout="none"
            >
              <OffthreadVideo
                muted
                transparent
                src={staticFile("nye/host_fg.webm")}
                trimBefore={f(seg.s)}
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  filter: "contrast(1.06) saturate(1.08)",
                }}
              />
            </Sequence>
          </>
        )}
        {seg.k === "B" && (
          <Sequence
            from={f(seg.s)}
            durationInFrames={f(seg.e) - f(seg.s)}
            layout="none"
          >
            <Broll seg={seg} fr={fr} />
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(10,3,0,0.55) 100%)",
              }}
            />
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.45) 62%, rgba(0,0,0,0) 80%)",
                opacity: 0.6,
              }}
            />
            <Embers fr={fr} n={14} o={0.55} />
          </Sequence>
        )}
        {seg.k === "P" && <PosterScene fr={fr} seg={seg} />}
        {seg.k === "E" && <EndCard fr={fr} seg={seg} />}
        {cards.map((c, i) => (
          <Card key={i} c={c} fr={fr} />
        ))}
        {front.map(renderText)}
      </AbsoluteFill>
      {(seg.k === "A" || seg.k === "B") && <Brand fr={fr} />}
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)",
        }}
      />
      {tr.white > 0 && (
        <AbsoluteFill
          style={{ backgroundColor: "#FFF6EC", opacity: Math.min(1, tr.white) }}
        />
      )}
      {tr.prism > 0 && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(125deg, rgba(255,255,255,0) 10%, #ff4d4d 28%, #ffb347 38%, #fff36b 46%, #6bff9a 54%, #5ac8ff 62%, #b46bff 72%, rgba(255,255,255,0) 88%)",
            opacity: tr.prism * 0.85,
            mixBlendMode: "screen",
            filter: "blur(18px)",
          }}
        />
      )}
      <Audio src={staticFile("nye/mix.wav")} />
    </AbsoluteFill>
  );
};
