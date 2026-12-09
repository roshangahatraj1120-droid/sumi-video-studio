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

// Sumees Beauty Salon: Christmas 10% OFF promo (vertical 1080x1920, 30 fps).
// Style: "kinetic colour talking head" (docs/reference-styles/kinetic-color-agent-reel), recoloured BLACK + GOLD:
//  - top-zone hero words sit BEHIND her head (matte public/sumees/host_fg.webm): black fill, gold rim + glow
//  - chest-zone hero words sit in FRONT of her black jacket: metallic gold
//  - thin italic connectors on every spoken word; cards, service pills, gold check button
//  - Christmas: fairy-light garland + hanging baubles, two-layer snow (behind/in front of her), sparkle bursts.

loadFont({
  family: "InterTight",
  url: staticFile("fonts/InterTight900.woff2"),
  weight: "900",
});
loadFont({
  family: "InterTightLI",
  url: staticFile("fonts/InterTight300Italic.woff2"),
  weight: "300",
  style: "italic",
});
loadFont({
  family: "Cinzel",
  url: staticFile("fonts/Cinzel.woff2"),
  weight: "400 900",
});
loadFont({
  family: "PlayfairItalic",
  url: staticFile("fonts/PlayfairDisplay-Italic.woff2"),
  weight: "400 900",
  style: "italic",
});

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const END_AT = 30.3;
export const SUMEES_TOTAL = f(END_AT + 3.6);

const GOLD = "#D4AF37";
const GOLD_L = "#F3D98B";
const INK = "#0B0906";

// ---------- end-card details (filled in from the owner) ----------
export const END_LINES: string[] = [
  "CALL (234) 288-2373",
  "926 E Tallmadge Ave, Akron, OH 44310",
];

// ---------- timeline ----------
type Seg = {
  k: "A" | "B" | "E";
  s: number;
  e: number;
  src?: string;
  from?: number;
};
const SEGS: Seg[] = [
  { k: "A", s: 0, e: 11.55 },
  { k: "B", s: 11.55, e: 12.36, src: "b_hair1" },
  { k: "B", s: 12.36, e: 13.12, src: "b_hair2" },
  { k: "B", s: 13.12, e: 13.62, src: "b_nails1" },
  { k: "B", s: 13.62, e: 14.12, src: "b_nails2" },
  { k: "B", s: 14.12, e: 15.06, src: "b_lashes" },
  { k: "B", s: 15.06, e: 15.86, src: "b_wax" },
  { k: "B", s: 15.86, e: 16.32, src: "b_thread" },
  { k: "B", s: 16.32, e: 17.5, src: "b_brows" },
  { k: "A", s: 17.5, e: END_AT },
  { k: "E", s: END_AT, e: 99 },
];

type TrKind = "whip" | "punch" | "leak" | "silhouette";
const TRANS: { t: number; k: TrKind; dir?: 1 | -1 }[] = [
  { t: 0.034, k: "silhouette" },
  { t: 11.55, k: "whip", dir: 1 },
  { t: 12.36, k: "punch" },
  { t: 13.12, k: "punch" },
  { t: 13.62, k: "punch" },
  { t: 14.12, k: "punch" },
  { t: 15.06, k: "punch" },
  { t: 15.86, k: "punch" },
  { t: 16.32, k: "punch" },
  { t: 17.5, k: "whip", dir: -1 },
  { t: END_AT, k: "leak" },
];

// ---------- words ----------
// zone T: behind the head (black + gold rim); zone C: in front of the jacket (metallic gold)
type Hero = {
  s: number;
  e: number;
  text: string;
  zone: "T" | "C";
  size: number;
  roll?: [number, string][];
  strike?: number;
  sparkle?: boolean;
  dy?: number;
};
type Conn = {
  s: number;
  e: number;
  words: [number, string][];
  zone: "T" | "C" | "B";
};

const HEROES: Hero[] = [
  { s: 0.73, e: 1.6, text: "AKRON", zone: "T", size: 200, sparkle: true },
  { s: 1.85, e: 2.95, text: "ready", zone: "C", size: 190 },
  { s: 2.17, e: 2.95, text: "CHRISTMAS?", zone: "T", size: 140, sparkle: true },
  { s: 4.33, e: 5.8, text: "something", zone: "T", size: 150 },
  { s: 4.65, e: 5.8, text: "SPECIAL", zone: "C", size: 170, sparkle: true },
  {
    s: 6.49,
    e: 7.65,
    text: "SUMEES",
    zone: "T",
    size: 190,
    sparkle: true,
    dy: -55,
  },
  { s: 8.25, e: 10.62, text: "EXCLUSIVE", zone: "T", size: 150 },
  {
    s: 8.73,
    e: 10.62,
    text: "10% OFF",
    zone: "C",
    size: 190,
    sparkle: true,
    roll: [
      [8.73, "1% OFF"],
      [8.8, "4% OFF"],
      [8.87, "7% OFF"],
      [8.94, "10% OFF"],
    ],
  },
  // B-roll montage (over footage, lower third)
  { s: 12.52, e: 13.12, text: "HAIRSTYLE", zone: "C", size: 150 },
  { s: 13.64, e: 14.12, text: "NAILS", zone: "C", size: 200 },
  { s: 14.52, e: 15.06, text: "LASHES", zone: "C", size: 190 },
  { s: 15.48, e: 15.86, text: "WAXING", zone: "C", size: 180 },
  { s: 15.88, e: 16.32, text: "THREADING", zone: "C", size: 140 },
  { s: 16.36, e: 17.5, text: "EYEBROWS", zone: "C", size: 150 },
  // A2
  { s: 18.12, e: 18.9, text: "COVERED", zone: "T", size: 170, sparkle: true },
  { s: 19.8, e: 21.3, text: "BEST", zone: "C", size: 220, sparkle: true },
  { s: 20.44, e: 21.3, text: "HOLIDAY", zone: "T", size: 180 },
  { s: 21.8, e: 22.62, text: "WAIT", zone: "C", size: 220 },
  {
    s: 23.37,
    e: 24.05,
    text: "LAST MINUTE",
    zone: "T",
    size: 130,
    strike: 23.75,
  },
  { s: 24.09, e: 25.35, text: "TREAT", zone: "C", size: 210, sparkle: true },
  { s: 25.37, e: 25.75, text: "CHRISTMAS", zone: "T", size: 150 },
  {
    s: 26.17,
    e: 27.72,
    text: "SUMEES",
    zone: "T",
    size: 190,
    sparkle: true,
    dy: -55,
  },
  { s: 27.37, e: 27.75, text: "NOW", zone: "C", size: 220 },
  { s: 27.77, e: 29.0, text: "MERRY", zone: "C", size: 210, sparkle: true },
  { s: 28.01, e: 29.0, text: "CHRISTMAS", zone: "T", size: 150, sparkle: true },
];

const CONNS: Conn[] = [
  { s: 0.49, e: 1.6, zone: "T", words: [[0.49, "hey"]] },
  {
    s: 1.37,
    e: 2.95,
    zone: "C",
    words: [
      [1.37, "are"],
      [1.53, "you"],
      [1.61, "guys"],
    ],
  },
  { s: 2.09, e: 2.95, zone: "T", words: [[2.09, "for"]] },
  {
    s: 2.97,
    e: 4.6,
    zone: "C",
    words: [
      [2.97, "because"],
      [3.29, "we've"],
      [3.69, "got"],
      [3.85, "a"],
      [4.01, "little"],
    ],
  },
  {
    s: 5.05,
    e: 5.8,
    zone: "B",
    words: [
      [5.05, "for"],
      [5.21, "you"],
      [5.37, "all"],
    ],
  },
  {
    s: 5.85,
    e: 6.45,
    zone: "T",
    words: [
      [5.85, "this"],
      [6.01, "Christmas,"],
    ],
  },
  {
    s: 6.97,
    e: 7.65,
    zone: "C",
    words: [
      [6.97, "beauty"],
      [7.29, "salon"],
    ],
  },
  {
    s: 7.69,
    e: 8.7,
    zone: "C",
    words: [
      [7.69, "is"],
      [7.77, "bringing"],
      [8.01, "you"],
    ],
  },
  {
    s: 9.45,
    e: 10.62,
    zone: "B",
    words: [
      [9.45, "on"],
      [9.69, "beauty"],
      [10.09, "services"],
    ],
  },
  {
    s: 11.08,
    e: 11.55,
    zone: "C",
    words: [
      [11.08, "whether"],
      [11.4, "you're"],
      [11.64, "planning"],
    ],
  },
  {
    s: 11.96,
    e: 13.12,
    zone: "B",
    words: [
      [11.96, "a"],
      [12.04, "fresh"],
      [12.36, "new"],
    ],
  },
  { s: 13.16, e: 14.12, zone: "B", words: [[13.16, "gorgeous"]] },
  { s: 14.12, e: 15.06, zone: "B", words: [[14.12, "beautiful"]] },
  {
    s: 15.08,
    e: 15.86,
    zone: "B",
    words: [
      [15.08, "or"],
      [15.24, "need"],
    ],
  },
  {
    s: 16.28,
    e: 17.5,
    zone: "B",
    words: [
      [16.28, "and"],
      [16.84, "services"],
    ],
  },
  {
    s: 17.56,
    e: 18.9,
    zone: "T",
    words: [
      [17.56, "we've"],
      [17.8, "got"],
      [17.96, "you"],
    ],
  },
  {
    s: 18.92,
    e: 19.78,
    zone: "C",
    words: [
      [18.92, "because"],
      [19.24, "looking"],
      [19.56, "your"],
    ],
  },
  { s: 20.2, e: 21.3, zone: "T", words: [[20.2, "this"]] },
  { s: 20.92, e: 21.3, zone: "C", words: [[20.92, "season"]] },
  {
    s: 21.32,
    e: 22.62,
    zone: "T",
    words: [
      [21.32, "does"],
      [21.48, "not"],
      [21.64, "have to"],
    ],
  },
  {
    s: 22.65,
    e: 24.05,
    zone: "C",
    words: [
      [22.65, "don't"],
      [22.89, "wait"],
      [23.13, "till"],
      [23.37, "the"],
    ],
  },
  {
    s: 24.49,
    e: 25.35,
    zone: "B",
    words: [
      [24.49, "yourself"],
      [24.81, "the best"],
    ],
  },
  { s: 25.21, e: 25.75, zone: "C", words: [[25.21, "this"]] },
  {
    s: 25.77,
    e: 26.6,
    zone: "C",
    words: [
      [25.77, "and"],
      [25.93, "visit"],
    ],
  },
  {
    s: 26.65,
    e: 27.35,
    zone: "C",
    words: [
      [26.65, "beauty"],
      [26.97, "salon"],
    ],
  },
  { s: 28.49, e: 29.0, zone: "B", words: [[28.49, "everyone!"]] },
  {
    s: 29.05,
    e: END_AT,
    zone: "C",
    words: [
      [29.05, "can't"],
      [29.29, "wait"],
      [29.45, "to"],
      [29.61, "see"],
      [29.77, "you!"],
    ],
  },
];

// cards: photo/logo/gift; x,y top-left
type CardT = {
  s: number;
  e: number;
  kind: "photo" | "logo" | "gift" | "tag";
  img?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
};
const CARDS: CardT[] = [
  { s: 4.6, e: 5.8, kind: "gift", x: 700, y: 760, w: 300, h: 300, rot: 6 },
  { s: 6.49, e: 7.65, kind: "logo", x: 650, y: 700, w: 360, h: 410, rot: 5 },
  { s: 9.29, e: 10.62, kind: "tag", x: 60, y: 760, w: 330, h: 200, rot: -8 },
  {
    s: 19.8,
    e: 21.3,
    kind: "photo",
    img: "sumees/card_hair.jpg",
    x: 700,
    y: 720,
    w: 320,
    h: 430,
    rot: 5,
  },
  {
    s: 24.09,
    e: 25.75,
    kind: "photo",
    img: "sumees/card_nails.jpg",
    x: 60,
    y: 720,
    w: 320,
    h: 430,
    rot: -5,
  },
];

const PILLS = ["Hair", "Nails", "Lashes", "Waxing", "Threading", "Brows"];
const PILL_T0 = 17.52;
const PILL_STEP = 0.095;
const CHECK_T = 18.12;
const PILL_END = 18.95;

// sparkle bursts (also on hero entries with sparkle:true)
const BURSTS: { t: number; x: number; y: number; n: number }[] = [
  { t: 9.29, x: 540, y: 1300, n: 26 },
  { t: 27.77, x: 540, y: 1250, n: 36 },
  { t: CHECK_T, x: 540, y: 1300, n: 22 },
];

// ---------- helpers ----------
const segAt = (t: number) =>
  SEGS.find((s) => t >= s.s && t < s.e) ?? SEGS[SEGS.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const goldFill = (sheen: number): React.CSSProperties => ({
  backgroundImage:
    `linear-gradient(105deg, rgba(255,255,255,0) ${sheen - 10}%, rgba(255,252,235,0.95) ${sheen}%, rgba(255,255,255,0) ${sheen + 10}%),` +
    "linear-gradient(180deg,#FFF4CC 0%,#F6D982 22%,#D9AE45 46%,#9C6F17 60%,#C9973A 72%,#F7DD8E 88%,#FFF1C4 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter:
    "drop-shadow(0 0 2px rgba(255,236,170,0.9)) drop-shadow(0 0 16px rgba(212,175,55,0.75)) drop-shadow(0 8px 10px rgba(0,0,0,0.75))",
});
const inkFill = (sheen: number): React.CSSProperties => ({
  backgroundImage:
    `linear-gradient(105deg, rgba(0,0,0,0) ${sheen - 8}%, rgba(212,175,55,0.75) ${sheen}%, rgba(0,0,0,0) ${sheen + 8}%),` +
    "linear-gradient(180deg,#2a2418 0%,#0b0906 45%,#000 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter:
    "drop-shadow(0 0 0.8px #F3D98B) drop-shadow(0 0 0.8px #E2BE5E) drop-shadow(0 0 1.2px #D4AF37) drop-shadow(0 0 2px rgba(212,175,55,0.95)) drop-shadow(0 0 16px rgba(212,175,55,0.8)) drop-shadow(0 0 40px rgba(212,175,55,0.4))",
});

const inOut = (fr: number, s: number, e: number, dir = 1) => {
  const a = interpolate(fr, [f(s) - 1, f(s) + 4], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const o = interpolate(fr, [f(e) - 4, f(e)], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  return {
    opacity: a * (1 - o),
    blur: (1 - a) * 18 + o * 14,
    scale: 1.08 - 0.08 * a,
    dx: o * 80 * dir,
  };
};

// zone y-centres: T behind head (head top ~620-700), C on the jacket, B lower body / B-roll lower third
const zoneY = (zone: "T" | "C" | "B", isB: boolean) =>
  isB
    ? zone === "T"
      ? 520
      : zone === "C"
        ? 1330
        : 1180
    : zone === "T"
      ? 625
      : zone === "C"
        ? 1270
        : 1470;

const HeroEl: React.FC<{ h: Hero; fr: number; isB: boolean }> = ({
  h,
  fr,
  isB,
}) => {
  const io = inOut(fr, h.s, h.e, h.zone === "T" ? -1 : 1);
  const sheen = interpolate(fr, [f(h.s), f(h.e)], [-15, 125]);
  let txt = h.text;
  if (h.roll) {
    const cur = [...h.roll].reverse().find(([ts]) => fr >= f(ts));
    if (cur) txt = cur[1];
  }
  const cy = zoneY(h.zone, isB) + (h.dy ?? 0);
  const strikeP =
    h.strike !== undefined
      ? interpolate(fr, [f(h.strike), f(h.strike) + 5], [0, 1], clamp)
      : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: -100,
        right: -100,
        top: cy - h.size * 0.6,
        textAlign: "center",
        fontFamily: "InterTight",
        fontWeight: 900,
        fontSize: h.size,
        lineHeight: 1.2,
        letterSpacing: -h.size * 0.04,
        whiteSpace: "nowrap",
        opacity: io.opacity,
        filter: `blur(${io.blur}px)`,
        transform: `translateX(${io.dx}px) scale(${io.scale})`,
      }}
    >
      <span
        style={{
          position: "relative",
          display: "inline-block",
          padding: "0 0.06em",
        }}
      >
        <span style={h.zone === "T" && !isB ? inkFill(sheen) : goldFill(sheen)}>
          {txt}
        </span>
        {h.strike !== undefined && strikeP > 0 && (
          <span
            style={{
              position: "absolute",
              left: "-2%",
              top: "50%",
              height: Math.max(8, h.size * 0.07),
              width: `${104 * strikeP}%`,
              background: `linear-gradient(90deg, ${GOLD_L}, ${GOLD})`,
              transform: "rotate(-4deg)",
              boxShadow: "0 0 14px rgba(212,175,55,0.9)",
              borderRadius: 6,
            }}
          />
        )}
      </span>
    </div>
  );
};

const ConnEl: React.FC<{ c: Conn; fr: number; isB: boolean }> = ({
  c,
  fr,
  isB,
}) => {
  const cy =
    zoneY(c.zone, isB) + (c.zone === "T" ? -150 : c.zone === "C" ? -150 : 0);
  const out = interpolate(fr, [f(c.e) - 4, f(c.e)], [0, 1], clamp);
  const light = isB || c.zone !== "T";
  // show only the last 3 words, like the reference's slot-swapping
  const vis = c.words.filter(([ts]) => fr >= f(ts) - 1).slice(-3);
  return (
    <div
      style={{
        position: "absolute",
        left: 30,
        right: 30,
        top: cy - 36,
        textAlign: "center",
        fontFamily: "InterTightLI",
        fontStyle: "italic",
        fontWeight: 300,
        fontSize: 64,
        letterSpacing: -1,
        color: light ? "#FFF6E0" : INK,
        textShadow: light
          ? "0 0 12px rgba(212,175,55,0.65), 0 3px 10px rgba(0,0,0,0.85)"
          : "0 0 10px rgba(255,244,214,0.95), 0 0 22px rgba(255,236,190,0.8)",
        opacity: 1 - out,
        filter: `blur(${out * 10}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {vis.map(([ts, w]) => {
        const a = interpolate(fr, [f(ts) - 1, f(ts) + 3], [0, 1], clamp);
        return (
          <span
            key={ts}
            style={{
              display: "inline-block",
              margin: "0 0.4em",
              opacity: a,
              filter: `blur(${(1 - a) * 8}px)`,
              transform: `translateY(${(1 - a) * 14}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// 4-point star sparkle
const Star: React.FC<{
  x: number;
  y: number;
  s: number;
  o: number;
  rot?: number;
}> = ({ x, y, s, o, rot = 0 }) => (
  <svg
    width={s}
    height={s}
    viewBox="-10 -10 20 20"
    style={{
      position: "absolute",
      left: x - s / 2,
      top: y - s / 2,
      opacity: o,
      transform: `rotate(${rot}deg)`,
      filter: `drop-shadow(0 0 ${s * 0.15}px ${GOLD_L}) drop-shadow(0 0 ${s * 0.35}px ${GOLD})`,
      overflow: "visible",
    }}
  >
    <path
      d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z"
      fill="#FFF6D6"
    />
  </svg>
);

const Burst: React.FC<{
  t: number;
  x: number;
  y: number;
  n: number;
  fr: number;
}> = ({ t, x, y, n, fr }) => {
  const d = fr - f(t);
  if (d < 0 || d > 28) return null;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const ang = random(`ba${t}${i}`) * Math.PI * 2;
        const sp = 9 + random(`bs${t}${i}`) * 22;
        const k = d / 28;
        const dist = sp * d * (1 - k * 0.45);
        const px = x + Math.cos(ang) * dist * 1.25;
        const py = y + Math.sin(ang) * dist * 0.8 + d * d * 0.18;
        const s = 14 + random(`bz${t}${i}`) * 34;
        const tw = 0.6 + 0.4 * Math.sin(d * 1.3 + i);
        return (
          <Star
            key={i}
            x={px}
            y={py}
            s={s * (1 - k * 0.5)}
            o={(1 - k) * tw}
            rot={d * 6 + i * 20}
          />
        );
      })}
    </>
  );
};

const HeroSparkles: React.FC<{ h: Hero; fr: number; isB: boolean }> = ({
  h,
  fr,
  isB,
}) => {
  const d = fr - f(h.s);
  if (d < 0 || d > 20) return null;
  const cy = zoneY(h.zone, isB);
  const halfW = Math.min(520, h.text.length * h.size * 0.33);
  return (
    <>
      {new Array(7).fill(0).map((_, i) => {
        const px = 540 + (random(`hx${h.s}${i}`) * 2 - 1) * halfW;
        const py = cy + (random(`hy${h.s}${i}`) * 2 - 1) * h.size * 0.55;
        const delay = random(`hd${h.s}${i}`) * 8;
        const k = (d - delay) / 12;
        if (k < 0 || k > 1) return null;
        const s = (30 + random(`hs${h.s}${i}`) * 50) * Math.sin(k * Math.PI);
        return <Star key={i} x={px} y={py} s={s} o={1} rot={k * 90} />;
      })}
    </>
  );
};

// snow: layer "back" sits behind her (between plate and matte), "front" in front of everything
const Snow: React.FC<{ fr: number; layer: "back" | "front"; n: number }> = ({
  fr,
  layer,
  n,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(n).fill(0).map((_, i) => {
      const key = `${layer}${i}`;
      const big = layer === "front";
      const sp = (big ? 2.6 : 1.4) + random(`sp${key}`) * (big ? 3.2 : 1.6);
      const s = big ? 7 + random(`s${key}`) * 16 : 3 + random(`s${key}`) * 7;
      const x =
        random(`x${key}`) * 1140 -
        30 +
        Math.sin((fr + i * 37) / (28 + random(`w${key}`) * 20)) *
          (big ? 40 : 20);
      const y =
        ((((random(`y${key}`) * 2100 + fr * sp) % 2100) + 2100) % 2100) - 90;
      const gold = random(`g${key}`) < 0.3;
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
            background: gold
              ? "radial-gradient(circle, #FFF3C8 0%, #E2BE5E 55%, rgba(212,175,55,0) 100%)"
              : "radial-gradient(circle, #FFFFFF 0%, rgba(255,255,255,0.85) 45%, rgba(255,255,255,0) 100%)",
            opacity: (big ? 0.75 : 0.85) * (0.55 + 0.45 * random(`o${key}`)),
            filter: big && s > 16 ? `blur(${(s - 14) * 0.25}px)` : undefined,
            boxShadow: gold
              ? "0 0 10px rgba(212,175,55,0.8)"
              : "0 0 6px rgba(255,255,255,0.6)",
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// owner-supplied Christmas elements: pine branch with baubles (top-right) + ribbon & pinecones (bottom-left)
const BRANCH = { w: 969, h: 1920, show: 480 };
const BRANCH_GLINTS: [number, number][] = [
  [470, 180],
  [755, 450],
  [700, 800],
  [520, 1330],
  [815, 1245],
  [565, 1580],
];
const XmasFrame: React.FC<{
  fr: number;
  endCard: boolean;
  part: "branch" | "ribbon";
}> = ({ fr, endCard, part }) => {
  const enter = spring({
    frame: fr - 1,
    fps: FPS,
    config: { damping: 14, mass: 0.9 },
  });
  const enterR = spring({
    frame: fr - 5,
    fps: FPS,
    config: { damping: 14, mass: 0.9 },
  });
  const sb = BRANCH.show / BRANCH.w;
  const bh = BRANCH.h * sb;
  const sway = Math.sin(fr / 42) * 1.3 + Math.sin(fr / 17) * 0.35;
  const breathe = 1 + Math.sin(fr / 55) * 0.012;
  const endShift = endCard
    ? interpolate(fr, [f(END_AT), f(END_AT) + 12], [0, 1], clamp)
    : 0;
  const rw = 480;
  const rs = rw / 668;
  const rsway = Math.sin(fr / 48 + 1.2) * 1.1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {part === "branch" && (
        <div
          style={{
            position: "absolute",
            right: -70 - endShift * 150,
            top: -34,
            width: BRANCH.show,
            height: bh,
            transformOrigin: "100% 0%",
            transform: `translate(${(1 - enter) * 340}px, ${(1 - enter) * -220}px) rotate(${(1 - enter) * 14 + sway}deg) scale(${breathe})`,
            filter: "drop-shadow(-10px 16px 22px rgba(0,0,0,0.45))",
          }}
        >
          <Img
            src={staticFile("sumees/branch.png")}
            style={{ width: "100%", height: "100%" }}
          />
          {BRANCH_GLINTS.map(([x, y], i) => {
            const tw = Math.max(0, Math.sin(fr / 11 + i * 2.3));
            return (
              <Star
                key={i}
                x={x * sb}
                y={y * sb}
                s={14 + 26 * tw * tw}
                o={tw}
                rot={fr * 3 + i * 30}
              />
            );
          })}
        </div>
      )}
      {part === "ribbon" && (
        <div
          style={{
            position: "absolute",
            left: -70,
            bottom: -30,
            width: rw,
            height: 632 * rs,
            transformOrigin: "0% 100%",
            transform: `translate(${(1 - enterR) * -160 - endShift * 20}px, ${(1 - enterR) * 420 + endShift * 70}px) rotate(${(1 - enterR) * -10 + rsway}deg) scale(${1 + Math.sin(fr / 60 + 2) * 0.01})`,
            filter: "drop-shadow(8px -6px 20px rgba(0,0,0,0.45))",
          }}
        >
          <Img
            src={staticFile("sumees/ribbon.png")}
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const GiftBox: React.FC = () => (
  <svg viewBox="0 0 200 200" width="100%" height="100%">
    <defs>
      <linearGradient id="gg" x1="0" x2="1">
        <stop offset="0" stopColor="#8C6A1E" />
        <stop offset="0.5" stopColor="#F7E3A0" />
        <stop offset="1" stopColor="#9C7624" />
      </linearGradient>
    </defs>
    <rect
      x="30"
      y="80"
      width="140"
      height="105"
      rx="8"
      fill="#0b0906"
      stroke="url(#gg)"
      strokeWidth="3"
    />
    <rect
      x="22"
      y="58"
      width="156"
      height="32"
      rx="6"
      fill="#16120c"
      stroke="url(#gg)"
      strokeWidth="3"
    />
    <rect x="90" y="58" width="20" height="127" fill="url(#gg)" />
    <path
      d="M100 58 C70 20 40 35 62 56 Z"
      fill="none"
      stroke="url(#gg)"
      strokeWidth="9"
      strokeLinejoin="round"
    />
    <path
      d="M100 58 C130 20 160 35 138 56 Z"
      fill="none"
      stroke="url(#gg)"
      strokeWidth="9"
      strokeLinejoin="round"
    />
  </svg>
);

const Card: React.FC<{ c: CardT; fr: number }> = ({ c, fr }) => {
  const d = fr - f(c.s);
  const p = spring({
    frame: d - 1,
    fps: FPS,
    config: { damping: 12, mass: 0.6 },
  });
  const out = interpolate(fr, [f(c.e) - 5, f(c.e)], [0, 1], clamp);
  const flashFrame = d === 0;
  const dashed = c.kind === "photo";
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        transform: `scale(${0.85 + 0.15 * p}) rotate(${(c.rot ?? 0) * p}deg) translateY(${out * -30}px)`,
        opacity: (flashFrame ? 1 : Math.min(1, p * 1.6)) * (1 - out),
        filter: `blur(${out * 12}px)`,
      }}
    >
      {flashFrame ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 22,
            background: "#FFF3D6",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 22,
            overflow: "hidden",
            background:
              c.kind === "photo"
                ? "#000"
                : "radial-gradient(circle at 50% 35%, #2a2115 0%, #0d0a06 70%, #050403 100%)",
            boxShadow:
              "0 0 0 3px rgba(212,175,55,0.9), 0 0 34px rgba(212,175,55,0.55), 0 24px 46px rgba(0,0,0,0.55)",
            padding: c.kind === "photo" ? 0 : c.kind === "logo" ? 22 : 24,
          }}
        >
          {c.kind === "photo" && (
            <Img
              src={staticFile(c.img!)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
          {c.kind === "logo" && (
            <Img
              src={staticFile("sumees/logo.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          )}
          {c.kind === "gift" && <GiftBox />}
          {c.kind === "tag" && (
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "InterTight",
                  fontWeight: 900,
                  fontSize: 96,
                  lineHeight: 1,
                  ...goldFill(interpolate(d, [0, 30], [-10, 120])),
                }}
              >
                10%
              </div>
              <div
                style={{
                  fontFamily: "Cinzel",
                  fontWeight: 700,
                  fontSize: 30,
                  letterSpacing: 8,
                  color: GOLD_L,
                  marginTop: 6,
                }}
              >
                OFF
              </div>
            </div>
          )}
        </div>
      )}
      {dashed && !flashFrame && (
        <div
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: 16,
            border: `3px dashed rgba(255,240,200,0.95)`,
          }}
        />
      )}
    </div>
  );
};

const Pills: React.FC<{ fr: number }> = ({ fr }) => {
  if (fr < f(PILL_T0) || fr >= f(PILL_END)) return null;
  const push = interpolate(fr, [f(CHECK_T), f(CHECK_T) + 6], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const bp = spring({
    frame: fr - f(CHECK_T),
    fps: FPS,
    config: { damping: 9, mass: 0.6 },
  });
  const bOut = interpolate(fr, [f(PILL_END) - 5, f(PILL_END)], [0, 1], clamp);
  return (
    <>
      {PILLS.map((p, i) => {
        const t = PILL_T0 + i * PILL_STEP;
        const a = interpolate(fr, [f(t), f(t) + 3], [0, 1], clamp);
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <div
            key={p}
            style={{
              position: "absolute",
              left: (col === 0 ? 140 : 560) + push * 900,
              top: 1150 + row * 104,
              width: 380,
              height: 84,
              borderRadius: 18,
              background:
                "linear-gradient(180deg, rgba(40,34,24,0.92), rgba(10,8,5,0.92))",
              boxShadow:
                "0 0 0 2px rgba(212,175,55,0.85), 0 10px 24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,240,200,0.35)",
              display: "flex",
              alignItems: "center",
              gap: 18,
              paddingLeft: 18,
              opacity: a * (1 - push * 0.6),
              filter: `blur(${(1 - a) * 8 + push * 14}px)`,
              transform: `translateY(${(1 - a) * 30}px)`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background:
                  "linear-gradient(135deg,#FFF0B8,#D4AF37 55%,#8C6A1E)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                fontWeight: 900,
                color: INK,
                fontFamily: "InterTight",
              }}
            >
              ✓
            </div>
            <div
              style={{
                fontFamily: "InterTight",
                fontWeight: 900,
                fontSize: 44,
                color: "#FFF3D6",
                letterSpacing: -0.5,
              }}
            >
              {p}
            </div>
          </div>
        );
      })}
      {fr >= f(CHECK_T) && (
        <div
          style={{
            position: "absolute",
            left: interpolate(bp, [0, 1], [-260, 410]),
            top: 1200,
            width: 260,
            height: 260,
            borderRadius: 60,
            background:
              "linear-gradient(145deg,#FFF4C8 0%,#F0CF6C 30%,#C4952F 65%,#7A5410 100%)",
            boxShadow:
              "inset 0 6px 0 rgba(255,255,240,0.65), inset 0 -10px 0 rgba(90,60,10,0.55), 0 24px 50px rgba(0,0,0,0.55), 0 0 50px rgba(212,175,55,0.6)",
            transform: `rotate(${(1 - bp) * -40}deg) scale(${1 - bOut * 0.3})`,
            opacity: 1 - bOut,
            filter: `blur(${bOut * 10}px)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg viewBox="0 0 100 100" width="62%" height="62%">
            <path
              d="M18 54 L40 76 L84 28"
              fill="none"
              stroke={INK}
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </>
  );
};

// ---------- transitions ----------
const transStyle = (fr: number) => {
  let dx = 0,
    hblur = 0,
    blur = 0,
    scale = 1,
    bright = 1,
    leak = 0,
    cream = 0,
    sil = 0;
  for (const tr of TRANS) {
    const d = fr - f(tr.t);
    if (tr.k === "whip" && d >= -5 && d < 5) {
      const a = 1 - Math.abs(d + 0.5) / 5.5;
      const e = a * a;
      dx += (d < 0 ? -1 : 1) * (tr.dir ?? 1) * -e * 260;
      hblur += e * 70;
      scale *= 1 + e * 0.06;
    }
    if (tr.k === "punch" && d >= 0 && d < 7) {
      scale *= 1 + (1 - d / 7) ** 2 * 0.08;
      bright *= 1 + (1 - d / 7) * 0.12;
    }
    if (tr.k === "leak" && d >= -10 && d < 10) {
      leak = Math.max(leak, d < 0 ? (d + 10) / 10 : 1 - d / 10);
      if (d >= -2 && d < 2) cream = d < 0 ? (d + 3) / 3 : 1 - d / 2.5;
      if (d < 0) blur += ((d + 10) / 10) * 6;
    }
    if (tr.k === "silhouette" && d >= 0 && d < 3) sil = 1;
  }
  return { dx, hblur, blur, scale, bright, leak, cream, sil };
};

// ---------- scenes ----------
const Broll: React.FC<{ seg: Seg; fr: number }> = ({ seg, fr }) => {
  const z = interpolate(fr, [f(seg.s), f(seg.e)], [1.03, 1.11]);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <OffthreadVideo
        muted
        src={staticFile(`sumees/${seg.src}.mp4`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "contrast(1.05) saturate(1.08)",
        }}
      />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ fr: number; seg: Seg }> = ({ fr, seg }) => {
  const lf = fr - f(seg.s);
  const p = spring({
    frame: lf - 2,
    fps: FPS,
    config: { damping: 11, mass: 0.8 },
  });
  const glow = 0.6 + 0.4 * Math.sin(lf / 9);
  const fade = (a: number) => interpolate(lf, [a, a + 10], [0, 1], clamp);
  const rise = (a: number) =>
    interpolate(lf, [a, a + 12], [24, 0], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 34%, #2b2213 0%, #0f0c07 46%, #040302 85%)",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 30%, rgba(212,175,55,${0.22 * glow}) 0%, rgba(0,0,0,0) 42%)`,
        }}
      />
      <Snow fr={fr} layer="back" n={70} />
      <Img
        src={staticFile("sumees/logo.png")}
        style={{
          position: "absolute",
          left: 250,
          top: 250,
          width: 580,
          transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -10}deg)`,
          opacity: Math.min(1, p * 1.4),
          filter: `drop-shadow(0 0 ${26 * glow}px rgba(212,175,55,0.55))`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 975,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "PlayfairItalic",
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 92,
          opacity: fade(10),
          transform: `translateY(${rise(10)}px)`,
          ...goldFill(interpolate(lf, [10, 90], [-10, 120])),
        }}
      >
        Merry Christmas
      </div>
      <div
        style={{
          position: "absolute",
          top: 1120,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "InterTight",
          fontWeight: 900,
          fontSize: 150,
          letterSpacing: -5,
          lineHeight: 1,
          opacity: fade(18),
          transform: `translateY(${rise(18)}px) scale(${0.9 + 0.1 * fade(18)})`,
          ...goldFill(interpolate(lf, [18, 80], [-10, 120])),
        }}
      >
        10% OFF
      </div>
      <div
        style={{
          position: "absolute",
          top: 1290,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "Cinzel",
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 10,
          color: GOLD_L,
          opacity: fade(26),
          transform: `translateY(${rise(26)}px)`,
        }}
      >
        BEAUTY SERVICES
      </div>
      <div
        style={{
          position: "absolute",
          top: 1372,
          left: 300,
          right: 300,
          height: 2,
          background: `linear-gradient(90deg, rgba(212,175,55,0), ${GOLD}, rgba(212,175,55,0))`,
          opacity: fade(30),
        }}
      />
      {END_LINES.map((ln, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 1410 + i * 62,
            left: 40,
            right: 40,
            textAlign: "center",
            fontFamily: "InterTight",
            fontWeight: 900,
            fontSize: i === 0 ? 46 : 36,
            letterSpacing: 1,
            color: i === 0 ? "#FFF3D6" : "rgba(255,243,214,0.85)",
            opacity: fade(34 + i * 5),
            transform: `translateY(${rise(34 + i * 5)}px)`,
          }}
        >
          {ln}
        </div>
      ))}
      <Burst t={END_AT + 0.25} x={540} y={560} n={30} fr={fr} />
    </AbsoluteFill>
  );
};

export const SumeesXmas: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const seg = segAt(t);
  const isA = seg.k === "A";
  const isB = seg.k === "B";
  const tr = transStyle(fr);
  const heroes = HEROES.filter((h) => fr >= f(h.s) - 1 && fr < f(h.e));
  const conns = CONNS.filter((c) => fr >= f(c.words[0][0]) - 1 && fr < f(c.e));
  const cards = CARDS.filter((c) => fr >= f(c.s) && fr < f(c.e));
  const behind = heroes.filter((h) => isA && h.zone === "T");
  const front = heroes.filter((h) => !(isA && h.zone === "T"));
  const push = interpolate(
    fr,
    [f(seg.s), f(Math.min(seg.e, END_AT + 4))],
    [1.0, 1.06],
  );
  const hostFilter = "contrast(1.04) saturate(1.06) brightness(1.02)";
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="hblur" x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur stdDeviation={`${tr.hblur} 0`} />
        </filter>
        <filter id="goldsil">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.85  0 0 0 0 0.64  0 0 0 0 0.22  0 0 0 1 0"
          />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translateX(${tr.dx}px) scale(${tr.scale})`,
          filter: `${tr.hblur > 0.5 ? "url(#hblur) " : ""}blur(${tr.blur}px) brightness(${tr.bright})`,
        }}
      >
        {isA && (
          <AbsoluteFill style={{ transform: `scale(${push})` }}>
            <Sequence
              from={f(seg.s)}
              durationInFrames={f(seg.e) - f(seg.s)}
              layout="none"
            >
              <OffthreadVideo
                muted
                src={staticFile("sumees/main.mp4")}
                trimBefore={f(seg.s)}
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  filter: hostFilter,
                }}
              />
            </Sequence>
            {/* warm glow behind her + soft light frame so black text reads on the grid wall */}
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(ellipse 80% 22% at 50% 30%, rgba(255,246,226,0.55) 0%, rgba(255,246,226,0) 100%)",
              }}
            />
            <Snow fr={fr} layer="back" n={60} />
            <XmasFrame fr={fr} endCard={false} part="branch" />
            {behind.map((h) => (
              <HeroEl key={h.s + h.text} h={h} fr={fr} isB={false} />
            ))}
            <Sequence
              from={f(seg.s)}
              durationInFrames={f(seg.e) - f(seg.s)}
              layout="none"
            >
              <OffthreadVideo
                muted
                transparent
                src={staticFile("sumees/host_fg.webm")}
                trimBefore={f(seg.s)}
                style={{
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  filter: tr.sil
                    ? "url(#goldsil) drop-shadow(0 0 30px rgba(243,217,139,0.9))"
                    : hostFilter,
                }}
              />
            </Sequence>
          </AbsoluteFill>
        )}
        {isB && (
          <Sequence
            from={f(seg.s)}
            durationInFrames={f(seg.e) - f(seg.s)}
            layout="none"
          >
            <Broll seg={seg} fr={fr} />
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(8,5,0,0.7) 100%)",
              }}
            />
          </Sequence>
        )}
        {seg.k === "E" && <EndCard fr={fr} seg={seg} />}
        {!isA && <XmasFrame fr={fr} endCard={seg.k === "E"} part="branch" />}
        <XmasFrame fr={fr} endCard={seg.k === "E"} part="ribbon" />
        {seg.k !== "E" && (
          <>
            {cards.map((c) => (
              <Card key={c.s} c={c} fr={fr} />
            ))}
            {front.map((h) => (
              <HeroEl key={h.s + h.text} h={h} fr={fr} isB={isB} />
            ))}
            {conns.map((c) => (
              <ConnEl key={c.s} c={c} fr={fr} isB={isB} />
            ))}
            {heroes
              .filter((h) => h.sparkle)
              .map((h) => (
                <HeroSparkles key={`sp${h.s}`} h={h} fr={fr} isB={isB} />
              ))}
            <Pills fr={fr} />
          </>
        )}
      </AbsoluteFill>
      {/* Christmas overlays */}
      <Snow fr={fr} layer="front" n={seg.k === "E" ? 26 : 22} />
      {BURSTS.map((b) => (
        <Burst key={b.t} {...b} fr={fr} />
      ))}
      {/* gentle vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.32) 100%)",
        }}
      />
      {tr.leak > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 70% 55% at ${20 + tr.leak * 50}% 40%, rgba(255,190,90,${0.85 * tr.leak}) 0%, rgba(255,120,90,${0.5 * tr.leak}) 40%, rgba(0,0,0,0) 75%)`,
            mixBlendMode: "screen",
          }}
        />
      )}
      {tr.cream > 0 && (
        <AbsoluteFill
          style={{ backgroundColor: "#FFF3DC", opacity: Math.min(1, tr.cream) }}
        />
      )}
      <Audio src={staticFile("sumees/mix.wav")} />
    </AbsoluteFill>
  );
};
