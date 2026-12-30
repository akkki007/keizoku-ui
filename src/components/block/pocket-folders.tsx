"use client";

import * as React from "react";
import { draw, hop, pocket } from "@/lib/pocket";

/* Twenty-four folders, each made of what is in it. An archive is a zip, photos
 * are a camera, money is held with a strap.
 *
 * Every one is a component of its own and takes the same few props. The folder
 * itself, and the rule for when a story plays, are in `lib/pocket`. What is
 * here is the drawings and what happens to them. */

export type { PocketFolderProps } from "@/lib/pocket";

const HAND = 'var(--font-caveat, "Caveat"), "Segoe Print", "Bradley Hand", cursive';
const MARKER = 'var(--font-permanent-marker, "Permanent Marker"), "Marker Felt", cursive';
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/* ── Archive ───────────────────────────────────────────────────────────── */

const TEETH = range(42).map((index) => ({ x: 25 + index * 4.85, top: index % 2 === 0 }));

/** The zip runs open, and shut again. */
export const ArchiveFolder = pocket({
  name: "Archive",
  detail: "42 files · 1.2 GB",
  tone: { back: ["#a28cf5", "#9984ed"], pane: ["#b8a8f2", "#a896f0", "#9789ed"], glow: "#8f97fb", base: "#7a62cf" },
  front: (id) => (
    <>
      <pattern id={`${id}weave`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0H5M0 0V5" stroke="#fff" strokeOpacity=".09" />
      </pattern>
      <path d="M0 90H268V221H0Z" fill={`url(#${id}weave)`} />
      <rect x="12" y="64" width="244" height="17" rx="8.5" fill="#7d68cb" />
      <rect x="12.5" y="64.5" width="243" height="16" rx="8" fill="none" stroke="#5f4bab" strokeOpacity=".5" />
      <rect x="15.5" y="68.5" width="3.4" height="8" rx="1.4" fill="#fff" />
      <rect x="249" y="68.5" width="3.4" height="8" rx="1.4" fill="#fff" />
      {TEETH.map(({ x, top }) => (
        <rect key={x} data-k="tooth" data-x={x} data-up={top ? -1 : 1} x={x - 1.6} y={top ? 67.4 : 71.6} width="3.2" height="6" rx="1.1" fill="#fff" />
      ))}
      <path d="M20 88.5H248" stroke="#fff" strokeOpacity=".85" strokeDasharray="3 2.2" />
      <g data-k="tag">
        <path d="M24 89H46V104.5Q46 106 44.5 106H25.5Q24 106 24 104.5Z" fill="#f3f0fd" />
        <text x="35" y="100.4" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#5a489e" letterSpacing=".3">
          ZIP
        </text>
      </g>
    </>
  ),
  over: () => (
    <g data-k="pull">
      <g data-k="tab">
        <path d="M233.4 78H241.6L240.8 97C240.6 104.6 231 104 231.4 96.6Z" fill="#f4f1fe" stroke="#a594dd" strokeWidth=".6" />
        <ellipse cx="236" cy="96" rx="2" ry="3.4" fill="#8f7cd4" transform="rotate(6 236 96)" />
      </g>
      <path d="M229 68Q229 63 234 63H241.5Q246.5 63 246.5 68V74Q246.5 81.5 238 81.5T229 74Z" fill="#fff" stroke="#b3a4e4" strokeWidth=".6" />
      <rect x="234" y="66.5" width="7.5" height="8" rx="3" fill="#e6e0fa" />
    </g>
  ),
  story: (tl, k) => {
    const zip = { x: 0 };
    const teeth = k("tooth") as SVGRectElement[];
    // Shut behind the pull, and open ahead of it.
    const part = () =>
      teeth.forEach((tooth) => {
        const past = (Number(tooth.dataset.x) - (238 + zip.x)) / 16;
        const open = Math.min(1, Math.max(0, past)) * 2.6;
        tooth.setAttribute("transform", `translate(0 ${(open * Number(tooth.dataset.up)).toFixed(2)})`);
      });
    tl.to(zip, { x: -196, duration: 0.95, ease: "power2.inOut", onUpdate: part }, 0)
      .to(k("pull"), { x: -196, duration: 0.95, ease: "power2.inOut" }, 0)
      .to(k("tab"), { rotation: -24, transformOrigin: "50% 0%", duration: 0.5 }, 0.05)
      .to(k("tab"), { rotation: 0, duration: 0.5, ease: "back.out(3)" }, 0.75)
      .to(zip, { x: 0, duration: 1.05, ease: "power2.inOut", onUpdate: part }, 1.3)
      .to(k("pull"), { x: 0, duration: 1.05, ease: "power2.inOut" }, 1.3)
      .to(k("tab"), { rotation: 26, duration: 0.5 }, 1.4)
      .to(k("tab"), { rotation: 0, duration: 0.8, ease: "elastic.out(1,.4)" }, 2.25)
      .to(k("tag"), { rotation: 7, transformOrigin: "50% 0%", duration: 0.12, yoyo: true, repeat: 3 }, 2.25);
  },
});

/* ── Photos ────────────────────────────────────────────────────────────── */

/** The iris shuts, the flash goes, and a print comes up. */
export const PhotosFolder = pocket({
  name: "Photos",
  detail: "2,418 photos",
  tone: { back: ["#f1ba3e", "#eab038"], pane: ["#f3dc98", "#fbd667", "#f3b83f"], glow: "#f4b23f", base: "#c98a22" },
  inside: () => (
    <>
      <g transform="rotate(-9 115 58)">
        <rect x="98" y="42" width="38" height="34" fill="#fff" />
        <path d="M101 45H133V74H101Z" fill="#f2a63d" />
        <circle cx="121" cy="55" r="4" fill="#fff0b8" />
        <path d="M101 58L109 51 117 59 125 53 133 60V74H101Z" fill="#5b3320" />
      </g>
      <g transform="rotate(9 232 58)">
        <rect x="211" y="42" width="38" height="34" fill="#fff" />
        <path d="M214 45H246V74H214Z" fill="#2f6b3c" />
        <path d="M224 48Q231 44 237 49 241 57 230 62 220 57 224 48Z" fill="#d63a44" />
        <path d="M230 47Q227 53 230 60" stroke="#f3a0a0" fill="none" />
      </g>
      <g data-k="print">
        <g transform="rotate(-2 173 56)">
          <rect x="132" y="31" width="82" height="60" fill="#fff" />
          <path d="M136 35H210V88H136Z" fill="#6f9a4a" />
          <path d="M147 60Q145 38 160 36H186Q201 38 199 60L194 88H152Z" fill="#e0b06c" />
          <path d="M149 40Q140 44 141 66 146 76 151 62ZM197 40Q206 44 205 66 200 76 195 62Z" fill="#c08a47" />
          <path d="M173 36Q166 58 164 80H182Q180 58 173 36Z" fill="#f5dcae" />
          <circle cx="162" cy="52" r="2.8" fill="#2c1b12" />
          <circle cx="184" cy="52" r="2.8" fill="#2c1b12" />
          <circle cx="161.2" cy="51.2" r=".8" fill="#fff" />
          <circle cx="183.2" cy="51.2" r=".8" fill="#fff" />
        </g>
      </g>
    </>
  ),
  front: (id) => (
    <>
      <radialGradient id={`${id}burst`}>
        <stop stopColor="#fff" />
        <stop offset=".35" stopColor="#fffbe8" stopOpacity=".85" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}glass`} cx=".45" cy=".35">
        <stop stopColor="#4a6fa8" />
        <stop offset=".5" stopColor="#25355f" />
        <stop offset="1" stopColor="#0c0f1c" />
      </radialGradient>
      <path d="M0 95.5H268" stroke="#c9942f" strokeOpacity=".5" />
      <path d="M0 96.5H268" stroke="#fff" strokeOpacity=".35" />
      <rect x="19.5" y="66" width="40.5" height="19.5" rx="4" fill="#fff" />
      <rect x="22" y="68.5" width="35.5" height="14.5" rx="2" fill="#e3e8ee" />
      <path d={range(11).map((i) => `M${25 + i * 3} 69V82.5`).join("")} stroke="#fff" />
      <circle cx="74" cy="76" r="6" fill="#fff" />
      <circle cx="74" cy="76" r="4.2" fill="#1e2740" />
      <rect x="88" y="66" width="31" height="19.5" rx="4" fill="#fff" />
      <rect x="90" y="68" width="27" height="15.5" rx="2.5" fill="#1b2338" />
      <rect x="95" y="72" width="17" height="7.5" rx="1" fill="none" stroke="#54648c" strokeWidth=".8" />
      <circle cx="194" cy="141" r="47" fill="#7a5310" opacity=".28" />
      <circle cx="192.5" cy="138" r="47" fill="#232427" />
      <circle cx="192.5" cy="138" r="44.5" fill="none" stroke="#3d3e43" strokeWidth="4.5" strokeDasharray="1.2 1.6" />
      <circle cx="192.5" cy="138" r="40.5" fill="#0f1012" stroke="#d9dade" strokeWidth="1.6" />
      <path id={`${id}ring`} d="M157.5 138A35 35 0 1 1 227.5 138A35 35 0 1 1 157.5 138" fill="none" />
      <text fontSize="4.6" fill="#d8d8dc" letterSpacing=".7" fontWeight="600">
        <textPath href={`#${id}ring`} startOffset="28%">
          LENS 1:2.8 35mm · Ø40 · No. 2418 · FOCUS FREE
        </textPath>
      </text>
      <circle cx="192.5" cy="138" r="30" fill="#17181b" stroke="#2f3035" />
      <circle cx="192.5" cy="138" r="25" fill={`url(#${id}glass)`} />
      <path d="M176 126A21 21 0 0 1 203 120" stroke="#7fd3c9" strokeOpacity=".55" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M209 146A20 20 0 0 1 192 158" stroke="#9c6bd6" strokeOpacity=".6" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle data-k="iris" cx="192.5" cy="138" r="10" fill="#05060a" />
      <circle cx="184" cy="125" r="2.6" fill="#fff" opacity=".9" />
      <circle data-k="burst" cx="40" cy="76" r="60" fill={`url(#${id}burst)`} opacity="0" />
      <path data-k="white" d="M0 56H268V221H0Z" fill="#fff" opacity="0" />
    </>
  ),
  story: (tl, k) => {
    tl.to(k("iris"), { scale: 2.3, transformOrigin: "50% 50%", duration: 0.3, ease: "power2.in" }, 0.1)
      .to(k("burst"), { opacity: 1, scale: 1.9, transformOrigin: "50% 50%", duration: 0.07, ease: "none" }, 0.42)
      .to(k("white"), { opacity: 0.72, duration: 0.07, ease: "none" }, 0.44)
      .to(k("white"), { opacity: 0, duration: 0.55, ease: "power2.out" }, 0.54)
      .to(k("burst"), { opacity: 0, scale: 1, duration: 0.7, ease: "power2.out" }, 0.54)
      .to(k("iris"), { scale: 1, duration: 0.5 }, 0.6);
    hop(tl, k("print"), 0.7, { y: -13, hold: 0.8 });
  },
});

/* ── Mail ──────────────────────────────────────────────────────────────── */

/** The seal gives, and a letter looks out. */
export const MailFolder = pocket({
  name: "Mail",
  detail: "3 unread",
  tone: { back: ["#a8db4a", "#9ed140"], pane: ["#c3e487", "#addb5c", "#98d549"], glow: "#7ed762", base: "#76a823" },
  inside: () => (
    <g data-k="letter">
      <rect x="42" y="58" width="184" height="80" rx="3" fill="#fff" />
      <rect x="42" y="58" width="184" height="80" rx="3" fill="none" stroke="#dfe6d2" />
      <path d="M56 70H120M56 77H168" stroke="#c9d3b9" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="200" y="65" width="16" height="16" rx="1.5" fill="#e85a4f" />
      <path d="M204 73H212M208 69V77" stroke="#fff" strokeOpacity=".8" />
    </g>
  ),
  front: () => (
    <>
      <path d="M134 152L82 180M134 152L186 180" stroke="#7fae2f" strokeOpacity=".35" />
      <g data-k="flap">
        <path d="M0 61L122 131Q134 138 146 131L268 61V56H0Z" fill="#6f9d22" opacity=".2" transform="translate(0 3)" />
        <path d="M0 61L122 131Q134 138 146 131L268 61V50H0Z" fill="#bfe37f" />
        <path d="M0 61L122 131Q134 138 146 131L268 61" fill="none" stroke="#e3f3c2" strokeOpacity=".8" />
      </g>
    </>
  ),
  over: () => (
    <g data-k="seal">
      <path d="M134 107C146 105 158 116 156.5 129 158 138 151 143 147 147 141 156 130 157 126 152 122 146 111 142 111 131 109 118 121 107 134 107Z" fill="#8e1420" opacity=".35" transform="translate(1 3)" />
      <path d="M134 107C146 105 158 116 156.5 129 158 138 151 143 147 147 141 156 130 157 126 152 122 146 111 142 111 131 109 118 121 107 134 107Z" fill="#d3303b" />
      <path d="M117 121Q123 110 135 110.5" stroke="#f3888c" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="134" cy="130" r="14.5" fill="#bb2430" stroke="#e35a60" strokeWidth=".9" />
      <text x="134" y="134.8" textAnchor="middle" fontSize="14.5" fill="#ee8d90" fontStyle="italic">
        @
      </text>
    </g>
  ),
  story: (tl, k) => {
    tl.to(k("seal"), { rotation: -9, transformOrigin: "50% 50%", duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0)
      .to(k("seal"), { y: -20, scale: 0.92, duration: 0.5 }, 0.5)
      .to(k("flap"), { scaleY: 0.72, transformOrigin: "50% 0%", duration: 0.5 }, 0.5)
      .to(k("letter"), { y: -33, duration: 0.65, ease: "back.out(1.3)" }, 0.65)
      .to(k("letter"), { y: 0, duration: 0.5 }, 1.9)
      .to(k("flap"), { scaleY: 1, duration: 0.45 }, 2.15)
      .to(k("seal"), { y: 0, duration: 0.45 }, 2.15)
      .to(k("seal"), { scale: 0.88, duration: 0.1 }, 2.58)
      .to(k("seal"), { scale: 1, duration: 0.45, ease: "back.out(3)" }, 2.68);
  },
});

/* ── Games ─────────────────────────────────────────────────────────────── */

const PAD = [
  { x: 208, y: 98, mark: "M208 94.2L211.8 100.7H204.2Z" },
  { x: 226, y: 115.5, mark: "M222.7 115.5A3.3 3.3 0 1 1 229.3 115.5A3.3 3.3 0 1 1 222.7 115.5" },
  { x: 208, y: 133, mark: "M205 130L211 136M211 130L205 136" },
  { x: 191, y: 115.5, mark: "M187.9 112.4H194.1V118.6H187.9Z" },
];

/** A combination: two on the cross, then all four buttons round. */
export const GamesFolder = pocket({
  name: "Games",
  detail: "12 saves",
  tone: { back: ["#4dcddb", "#42c1cf"], pane: ["#7fdde5", "#5bcddb", "#47c3dc"], glow: "#3fb6df", base: "#1f93a8" },
  front: (id) => (
    <>
      <pattern id={`${id}grip`} width="5" height="8.6" patternUnits="userSpaceOnUse">
        <path d="M2.5 .8A1.4 1.4 0 1 1 2.4 .8M0 5A1.4 1.4 0 1 1 -.1 5M5 5A1.4 1.4 0 1 1 4.9 5" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth=".6" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}grip)`} />
      <circle cx="58.5" cy="115" r="25.5" fill="#3aa7b8" />
      <circle cx="58.5" cy="115" r="25" fill="none" stroke="#fff" strokeOpacity=".18" />
      <g data-k="cross">
        <path d="M53 96.5H64Q65.5 96.5 65.5 98V108H76.5Q78 108 78 109.5V120.5Q78 122 76.5 122H65.5V133Q65.5 134.5 64 134.5H53Q51.5 134.5 51.5 133V122H40.5Q39 122 39 120.5V109.5Q39 108 40.5 108H51.5V98Q51.5 96.5 53 96.5Z" fill="#12798c" />
        <path d="M58.5 100L61.5 104H55.5ZM58.5 131L55.5 127H61.5ZM43 115L47 112V118ZM74 115L70 112V118Z" fill="#0b5a69" />
      </g>
      <g fill="#15808f">
        <rect data-k="lamp" x="112" y="113" width="11" height="5" rx="1.5" />
        <circle data-k="lamp" cx="133" cy="115.5" r="3.9" />
        <path data-k="lamp" d="M143 111.3L152.5 115.5 143 119.7Z" />
      </g>
      {PAD.map(({ x, y, mark }) => (
        <g key={mark}>
          <circle cx={x} cy={y + 1} r="10" fill="#1a8496" opacity=".55" />
          <g data-k="key">
            <circle cx={x} cy={y} r="8.6" fill="#fff" />
            <path d={mark} fill="none" stroke="#14788a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        </g>
      ))}
      <path d={range(5).map((i) => `M${220 + i * 6.6} 202L${228 + i * 6.6} 183`).join("")} stroke="#1c8fa3" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  story: (tl, k) => {
    const cross = k("cross");
    tl.to(cross, { x: 1.6, skewY: 2.5, transformOrigin: "50% 50%", duration: 0.1, yoyo: true, repeat: 3 }, 0)
      .to(cross, { y: -1.6, skewX: 2.5, duration: 0.1, yoyo: true, repeat: 1 }, 0.5)
      .to(k("lamp"), { fill: "#fff", duration: 0.12, stagger: 0.14, yoyo: true, repeat: 1 }, 0.55)
      .to(k("key"), { scale: 0.82, transformOrigin: "50% 50%", duration: 0.11, stagger: 0.17, yoyo: true, repeat: 1 }, 0.9)
      .to(k("lamp"), { fill: "#fff", duration: 0.12, yoyo: true, repeat: 3 }, 1.75);
  },
});

/* ── Design ────────────────────────────────────────────────────────────── */

const FINE = { stroke: "#fff", fill: "none" } as const;

/** A shape is drawn, and an angle measured. */
export const DesignFolder = pocket({
  name: "Design",
  detail: "216 files",
  tone: { back: ["#e58ee2", "#d68cd5"], pane: ["#ebabe7", "#e196e0", "#dc92e0"], glow: "#cb7fe2", base: "#a95fb0" },
  front: () => (
    <>
      <path d={range(11).map((i) => `M${23 + i * 22.4} 56V221`).join("") + range(7).map((i) => `M0 ${78 + i * 22.4}H268`).join("")} stroke="#a94fb0" strokeOpacity=".26" />
      <path d={range(56).map((i) => `M${(23 + i * 4.48).toFixed(1)} 67.5V${i % 5 ? 65.5 : 62}`).join("")} stroke="#fff" strokeOpacity=".5" strokeWidth=".7" />
      <g fontSize="6" fill="#fff" fillOpacity=".9" fontWeight="600">
        {range(11).map((i) => (
          <text key={i} x={24.5 + i * 22.4} y="65">
            {i}
          </text>
        ))}
        {range(4).map((i) => (
          <text key={i} x="3" y={76.5 + i * 22.4}>
            {i + 1}
          </text>
        ))}
        <text x="161" y="173" fontSize="4.5">30°</text>
        <text x="174" y="155" fontSize="4.5">45°</text>
        <text x="191" y="141" fontSize="4.5">60°</text>
      </g>
      <rect data-k="shape" pathLength={1} x="68" y="90" width="43" height="43" rx="11" {...FINE} strokeOpacity=".5" />
      <rect data-k="fill" x="68" y="90" width="43" height="43" rx="11" fill="#fff" opacity="0" />
      <g data-k="corner" fill="#fff" opacity="0">
        {[[68, 90], [111, 90], [68, 133], [111, 133]].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x - 2} y={y - 2} width="4" height="4" />
        ))}
      </g>
      <path d="M245.5 210L169 176M245.5 210L184 157M245.5 210L205 141M212 210A33.5 33.5 0 0 1 245.5 176.5M212 210H245.5" {...FINE} strokeOpacity=".5" strokeWidth=".9" />
      <path data-k="hand" d="M245.5 210L169 176" {...FINE} strokeWidth="1.3" opacity="0" />
      <path data-k="mark" d="M23 67.5L20 61H26Z" fill="#fff" opacity="0" />
    </>
  ),
  story: (tl, k) => {
    draw(tl, k("shape"), 0, 0.8);
    tl.to(k("mark"), { opacity: 1, duration: 0.15 }, 0)
      .to(k("mark"), { x: 88, duration: 0.8 }, 0.05)
      .to(k("corner"), { opacity: 1, duration: 0.15 }, 0.75)
      .to(k("fill"), { opacity: 0.32, duration: 0.3 }, 0.8)
      .to(k("hand"), { opacity: 1, duration: 0.15 }, 0.9)
      .to(k("hand"), { rotation: 17, svgOrigin: "245.5 210", duration: 0.5 }, 1)
      .to(k("hand"), { rotation: 35, duration: 0.5 }, 1.55)
      .to([...k("fill"), ...k("corner"), ...k("mark"), ...k("hand")], { opacity: 0, duration: 0.35 }, 2.3);
  },
});

/* ── Figma ─────────────────────────────────────────────────────────────── */

/** The missing piece is dragged home. */
export const FigmaFolder = pocket({
  name: "Figma",
  detail: "28 files",
  tone: { back: ["#7669d3", "#6d60c9"], pane: ["#9488da", "#7a6fd0", "#6c67cd"], glow: "#5f6fd2", base: "#463c96" },
  front: (id) => (
    <>
      <pattern id={`${id}dots`} x="4" y="60" width="11.2" height="11.2" patternUnits="userSpaceOnUse">
        <circle cx="5.6" cy="5.6" r=".8" fill="#fff" fillOpacity=".25" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}dots)`} />
      <g stroke="#fff" strokeWidth="1.4">
        <path d="M200 65.5H181.5A18.4 18.4 0 0 0 181.5 102.3H200Z" fill="#f24e1e" />
        <path d="M200 65.5H218.5A18.4 18.4 0 0 1 218.5 102.3H200Z" fill="#ff7262" />
        <path d="M200 102.3H181.5A18.4 18.4 0 0 0 181.5 139.1H200Z" fill="#a259ff" />
        <path d="M200 139.1H181.5A18.4 18.4 0 1 0 200 157.5Z" fill="#0acf83" />
        <circle cx="218.5" cy="120.7" r="18.4" fill="#4d479f" />
      </g>
    </>
  ),
  over: () => (
    <>
      <g data-k="piece">
        <circle cx="90" cy="109" r="18.4" fill="#1abcfe" />
        <g data-k="box">
          <rect x="70" y="89" width="40" height="40" fill="none" stroke="#fff" />
          <path d="M68.3 87.3H71.7V90.7H68.3ZM108.3 87.3H111.7V90.7H108.3ZM68.3 127.3H71.7V130.7H68.3ZM108.3 127.3H111.7V130.7H108.3Z" fill="#fff" />
        </g>
      </g>
      <g data-k="hand">
        <path d="M98.5 115L99.5 128.5 102.6 125.3 106.8 125.2Z" fill="#17171c" stroke="#fff" strokeWidth=".8" strokeLinejoin="round" />
        <rect x="106" y="128" width="21" height="8.5" rx="4.2" fill="#17171c" />
        <text x="116.5" y="134" textAnchor="middle" fontSize="5" fontWeight="600" fill="#fff">
          You
        </text>
      </g>
    </>
  ),
  story: (tl, k) => {
    const both = [...k("piece"), ...k("hand")];
    tl.to(k("hand"), { scale: 0.88, transformOrigin: "0% 0%", duration: 0.12 }, 0)
      .to(both, { x: 128.5, y: 11.7, duration: 0.9 }, 0.15)
      .to(k("box"), { opacity: 0, duration: 0.15 }, 1.05)
      .to(k("hand"), { scale: 1, duration: 0.12 }, 1.05)
      .to(k("hand"), { x: 142, y: 30, duration: 0.4 }, 1.15)
      .to(k("hand"), { x: 128.5, y: 11.7, duration: 0.35 }, 2)
      .to(k("box"), { opacity: 1, duration: 0.12 }, 2.3)
      .to(both, { x: 0, y: 0, duration: 0.8 }, 2.4);
  },
});

/* ── Voice memos ───────────────────────────────────────────────────────── */

const WAVE = [14, 30, 40, 38, 15, 3, 15, 25, 47, 47, 31, 31, 13, 3, 11, 22, 22, 21, 29, 15, 3, 30, 30, 23, 3, 18, 31, 58, 37, 19, 3, 12, 34, 32];

/** It is recording. */
export const VoiceMemosFolder = pocket({
  name: "Voice memos",
  detail: "24 recordings",
  tone: { back: ["#f8954c", "#ec8a46"], pane: ["#f4b58a", "#f0a064", "#f18f4d"], glow: "#f58a55", base: "#bf6325" },
  front: () => (
    <>
      <g fill="#d17a3c">
        {WAVE.map((height, index) => (
          <rect key={index} data-k="bar" x={21.5 + index * 6.7} y={108.5 - height / 2} width="3.4" height={height} rx="1.7" />
        ))}
      </g>
      <circle cx="238.5" cy="177.5" r="10" fill="#b5521f" opacity=".5" />
      <circle data-k="ring" cx="238.5" cy="177.5" r="9" fill="none" stroke="#ff4b45" strokeWidth="1.5" opacity="0" />
      <circle cx="238.5" cy="177.5" r="8.6" fill="#e2403d" />
      <circle data-k="rec" cx="238.5" cy="177.5" r="5" fill="#ff6e66" stroke="#b52a2b" strokeWidth=".6" />
    </>
  ),
  story: (tl, k) => {
    k("bar").forEach((bar, index) => {
      const loud = [0.45, 1.5, 0.7, 1.35, 0.6][index % 5] * (WAVE[index] < 6 ? 2.4 : 1);
      tl.to(bar, { scaleY: loud, transformOrigin: "50% 50%", duration: 0.24, repeat: 7, yoyo: true, ease: "sine.inOut" }, index * 0.018);
    });
    tl.to(k("rec"), { fill: "#fff", duration: 0.35, repeat: 5, yoyo: true, ease: "sine.inOut" }, 0)
      .to(k("ring"), { opacity: 0.8, duration: 0.05, repeat: 1, repeatDelay: 1 }, 0)
      .to(k("ring"), { scale: 1.9, opacity: 0, transformOrigin: "50% 50%", duration: 0.95, repeat: 1, repeatDelay: 0.1, ease: "power2.out" }, 0.05)
      .set(k("ring"), { scale: 1 }, 2.2);
  },
});

/* ── Fonts ─────────────────────────────────────────────────────────────── */

const NODES = [[89.5, 69.5], [100.5, 69.5], [135.5, 157], [122.5, 157], [113, 132], [77.5, 132], [67.5, 157], [54.5, 157], [95, 87], [108.5, 121.5], [81.5, 121.5], [176, 92.5], [143.5, 125], [154.5, 125], [176, 103.5], [197.5, 125], [176, 146.5], [209, 94.5], [209, 157], [197, 157]];

/** Both letters are drawn, a point at a time. */
export const FontsFolder = pocket({
  name: "Fonts",
  detail: "38 families",
  tone: { back: ["#ff8c7d", "#f48273"], pane: ["#fbb8b0", "#f5988e", "#f98479"], glow: "#fb7a86", base: "#c5564e" },
  front: (id) => (
    <>
      <pattern id={`${id}grid`} width="6.2" height="6.2" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".45" fill="#fff" fillOpacity=".4" />
      </pattern>
      <path d="M0 56H268V160H0Z" fill={`url(#${id}grid)`} />
      <path d="M0 69.5H268M0 94.5H268M0 157H268M44 62V163M129 62V163M208 62V163" stroke="#fff" strokeOpacity=".38" strokeWidth=".8" />
      <g fontSize="3.8" fontWeight="600" fill="#fff" fillOpacity=".85" letterSpacing=".3">
        <text x="11" y="74.5">CAP HEIGHT</text>
        <text x="11" y="99.5">X-HEIGHT</text>
        <text x="11" y="162">BASELINE</text>
        <text x="234" y="74.5">700</text>
        <text x="234" y="99.5">500</text>
        <text x="238" y="162">0</text>
      </g>
      <g data-k="ink" fill="#fff" fillOpacity=".34" fillRule="evenodd">
        <path d="M89.5 69.5H100.5L135.5 157H122.5L113 132H77.5L67.5 157H54.5ZM95 87L108.5 121.5H81.5Z" />
        <path d="M176 92.5A32.5 32.5 0 1 1 176 157.5A32.5 32.5 0 1 1 176 92.5ZM176 103.5A21.5 21.5 0 1 0 176 146.5A21.5 21.5 0 1 0 176 103.5Z" />
        <path d="M197 94.5H209V157H197Z" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round">
        <path data-k="line" pathLength={1} d="M89.5 69.5H100.5L135.5 157H122.5L113 132H77.5L67.5 157H54.5Z" />
        <path data-k="line" pathLength={1} d="M95 87L108.5 121.5H81.5Z" />
        <path data-k="line" pathLength={1} d="M176 92.5A32.5 32.5 0 1 1 176 157.5A32.5 32.5 0 1 1 176 92.5Z" />
        <path data-k="line" pathLength={1} d="M176 103.5A21.5 21.5 0 1 0 176 146.5A21.5 21.5 0 1 0 176 103.5Z" />
        <path data-k="line" pathLength={1} d="M197 94.5H209V157H197Z" />
      </g>
      {NODES.map(([x, y]) => (
        <circle key={`${x} ${y}`} data-k="node" cx={x} cy={y} r="1.5" fill="#fff" stroke="#e0685f" strokeWidth=".5" />
      ))}
    </>
  ),
  over: () => (
    <g data-k="tip">
      <path d="M176 159.5L179 163.5H173Z" fill="#221a20" />
      <rect x="154.5" y="163" width="43" height="10.5" rx="2.5" fill="#221a20" />
      <circle cx="176" cy="157.5" r="1.8" fill="#221a20" stroke="#fff" strokeWidth=".7" />
      <text x="176" y="170" textAnchor="middle" fontSize="4.8" fontWeight="600" fill="#fff">
        x 306 · y −10
      </text>
    </g>
  ),
  story: (tl, k) => {
    tl.to(k("ink"), { opacity: 0, duration: 0.2 }, 0)
      .to(k("node"), { scale: 0, transformOrigin: "50% 50%", duration: 0.2 }, 0)
      .to(k("tip"), { opacity: 0, y: 4, duration: 0.2 }, 0);
    draw(tl, k("line"), 0.2, 0.9, 0.1);
    tl.to(k("node"), { scale: 1, duration: 0.3, stagger: 0.035, ease: "back.out(3)" }, 0.5)
      .to(k("ink"), { opacity: 1, duration: 0.5 }, 1.5)
      .to(k("tip"), { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, 1.6);
  },
});

/* ── Screenshots ───────────────────────────────────────────────────────── */

const HANDLES = [[64.5, 75.5], [143, 75.5], [221.5, 75.5], [64.5, 111], [221.5, 111], [64.5, 147], [143, 147], [221.5, 147]];

/** Cut along the line, and lifted out. */
export const ScreenshotsFolder = pocket({
  name: "Screenshots",
  detail: "312 shots",
  tone: { back: ["#60a5f4", "#579ae8"], pane: ["#7ba3d6", "#558ccd", "#478acf"], glow: "#4390d2", base: "#2c62a3" },
  front: () => (
    <>
      <path d="M64.5 75.5H221.5V147H64.5Z" fill="#3d78bb" />
      <g data-k="shot">
        <path d="M64.5 75.5H221.5V147H64.5Z" fill="#69a9f0" />
        <path data-k="flash" d="M64.5 75.5H221.5V147H64.5Z" fill="#fff" opacity="0" />
      </g>
      <path d="M64.5 75.5H221.5V147H64.5Z" fill="none" stroke="#fff" strokeWidth="1.3" />
      <path data-k="ants" d="M64.5 75.5H221.5V147H64.5Z" fill="none" stroke="#1c3350" strokeWidth="1.3" strokeDasharray="4 4" />
      {HANDLES.map(([x, y]) => (
        <rect key={`${x} ${y}`} x={x - 1.7} y={y - 1.7} width="3.4" height="3.4" fill="#fff" />
      ))}
    </>
  ),
  over: () => (
    <>
      <path d="M143 149.5L147 154H139Z" fill="#1a1c22" />
      <rect x="117" y="153" width="52" height="11.5" rx="2.5" fill="#1a1c22" />
      <text x="143" y="161.2" textAnchor="middle" fontSize="6.6" fontWeight="600" fill="#fff">
        1280 × 720
      </text>
      <g data-k="scissors" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
        <g data-k="blade-a">
          <circle cx="86" cy="66.5" r="5" />
          <path d="M90 70L101 76" />
          <path d="M100 74.3L121 78.5 101 77Z" fill="#fff" strokeWidth=".8" />
        </g>
        <g data-k="blade-b">
          <circle cx="86" cy="84.5" r="5" />
          <path d="M90 81L101 75" />
          <path d="M100 76.7L121 72 101 74Z" fill="#fff" strokeWidth=".8" />
        </g>
      </g>
    </>
  ),
  story: (tl, k) => {
    const pivot = { svgOrigin: "100 75.5", yoyo: true, repeat: 7, duration: 0.13, ease: "sine.inOut" };
    tl.to(k("scissors"), { x: 106, duration: 1.05, ease: "none" }, 0)
      .to(k("blade-a"), { rotation: 13, ...pivot }, 0)
      .to(k("blade-b"), { rotation: -13, ...pivot }, 0)
      .to(k("ants"), { strokeDashoffset: -32, duration: 1.1, ease: "none" }, 0)
      .to(k("scissors"), { opacity: 0, duration: 0.2 }, 1.05)
      .to(k("flash"), { opacity: 0.85, duration: 0.06, ease: "none" }, 1.15)
      .to(k("flash"), { opacity: 0, duration: 0.5, ease: "power2.out" }, 1.21)
      .to(k("shot"), { y: -5, rotation: -2.5, scale: 1.03, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2)" }, 1.2)
      .to(k("shot"), { y: 0, rotation: 0, scale: 1, duration: 0.45 }, 2.1)
      .set(k("scissors"), { x: 0 }, 2.2)
      .to(k("scissors"), { opacity: 1, duration: 0.3 }, 2.3)
      .set(k("ants"), { strokeDashoffset: 0 }, 2.6);
  },
});

/* ── Recipes ───────────────────────────────────────────────────────────── */

const CARDS = [
  { x: 39, y: 27.5, width: 58, label: "Soups", tab: "#fbd9ac", card: "#fdebcf" },
  { x: 104, y: 31, width: 60, label: "Mains", tab: "#fcebcd", card: "#fef3e0" },
  { x: 170, y: 34.5, width: 60, label: "Sweets", tab: "#fffaee", card: "#fffcf5" },
];

/** Something is being whisked, and the cards are gone through. */
export const RecipesFolder = pocket({
  name: "Recipes",
  detail: "42 recipes",
  tone: { back: ["#46d092", "#3bc587"], pane: ["#4fcb97", "#3cc48b", "#2fbb82"], glow: "#28b483", base: "#14885a" },
  inside: () =>
    CARDS.map(({ x, y, width, label, tab, card }, index) => (
      <g key={label} data-k="card">
        <path d={`M${28 + index} 90V${44 + index * 2}Q${28 + index} ${42 + index * 2} ${31 + index} ${42 + index * 2}H${x - 2}Q${x + 2} ${42 + index * 2} ${x + 3} ${y + 5}Q${x + 4} ${y} ${x + 9} ${y}H${x + width - 9}Q${x + width - 4} ${y} ${x + width - 3} ${y + 5}Q${x + width - 2} ${42 + index * 2} ${x + width + 2} ${42 + index * 2}H237Q240 ${42 + index * 2} 240 ${45 + index * 2}V90Z`} fill={index === 2 ? card : tab} stroke="#c99a5b" strokeOpacity=".3" strokeWidth=".6" />
        <text x={x + width / 2} y={y + 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2c4a8c" transform={`rotate(-4 ${x + width / 2} ${y + 10})`} style={{ fontFamily: HAND }}>
          {label}
        </text>
      </g>
    )),
  front: (id) => (
    <>
      <pattern id={`${id}check`} width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 0H11V22H0Z" fill="#0f8a57" fillOpacity=".24" />
        <path d="M0 0H22V11H0Z" fill="#0f8a57" fillOpacity=".24" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}check)`} />
      <path d="M0 77H268" stroke="#fff" strokeOpacity=".28" />
    </>
  ),
  over: () => (
    <>
      <rect x="122" y="60.5" width="25" height="9" rx="2" fill="#dcdcd6" stroke="#a9aaa3" strokeWidth=".5" />
      <circle cx="126.5" cy="65" r="1.3" fill="#96978f" />
      <circle cx="142.5" cy="65" r="1.3" fill="#96978f" />
      <g data-k="clasp">
        <path d="M131 66H138V78A4.8 4.8 0 1 1 131 78Z" fill="#eceae4" stroke="#a9aaa3" strokeWidth=".5" />
        <circle cx="134.5" cy="81" r="2" fill="#a2a39b" />
      </g>
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <g data-k="spoon">
          <path d="M208 151L232 114" strokeWidth="3.2" />
          <ellipse cx="237.5" cy="105.5" rx="7.2" ry="9.8" transform="rotate(32 237.5 105.5)" fill="#d6f3e6" strokeWidth="2" />
        </g>
        <g data-k="whisk">
          <path d="M215 131L231 152" strokeWidth="4" />
          <path d="M215 131C196 128 184 112 189 100 194 93 212 97 220 112 222 120 219 128 215 131ZM215 131C202 122 194 108 189 100M215 131C210 120 202 106 194 97M215 131C216 118 210 104 200 97" strokeWidth="1.3" />
        </g>
      </g>
    </>
  ),
  story: (tl, k) => {
    hop(tl, k("card"), 0, { y: -9, hold: 0.55, stagger: 0.16 });
    tl.to(k("whisk"), { rotation: 9, svgOrigin: "219 136", duration: 0.13, yoyo: true, repeat: 11, ease: "sine.inOut" }, 0.1)
      .to(k("spoon"), { rotation: -7, svgOrigin: "219 136", duration: 0.26, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.1)
      .to(k("clasp"), { rotation: 16, svgOrigin: "134.5 66", duration: 0.25, yoyo: true, repeat: 1 }, 0);
  },
});

/* ── Travel ────────────────────────────────────────────────────────────── */

/** Leaves of the wreath: one side, turned about the globe. */
const LEAVES = [-118, -98, -78, -58, -38, -18].map((turn) => turn);

/** Lisbon, by air: the plane crosses the pass while the globe goes round. */
export const TravelFolder = pocket({
  name: "Travel",
  detail: "Lisbon · 6 files",
  tone: { back: ["#02aea6", "#00a29a"], pane: ["#52c5bd", "#1fb3aa", "#10a7a5"], glow: "#16a6ae", base: "#00736f" },
  inside: () => (
    <>
      <rect x="9.5" y="48" width="249" height="40" rx="3" fill="#e9e6df" />
      <rect x="11" y="50.5" width="246" height="40" rx="3" fill="#fff" />
      <g data-k="pass">
        <g transform="rotate(-1.2 178 50)">
          <path d="M113 32H242Q245 32 245 35V90H110V35Q110 32 113 32Z" fill="#fff" />
          <path d="M113 32H242Q245 32 245 35V41H110V35Q110 32 113 32Z" fill="#087f7a" />
          <text x="116" y="38.5" fontSize="4.2" fontWeight="700" letterSpacing=".5" fill="#c9efec">BOARDING PASS</text>
          <text x="116" y="54" fontSize="12" fontWeight="700" fill="#1d2424">LHR</text>
          <text x="164" y="54" fontSize="12" fontWeight="700" fill="#1d2424">LIS</text>
          <text x="216" y="47" fontSize="3.6" fill="#809090">SEAT</text>
          <text x="216" y="55" fontSize="8.4" fontWeight="700" fill="#1d2424">14A</text>
          <path d="M209 43V60" stroke="#b9c5c5" strokeDasharray="1.5 1.5" />
          <path data-k="plane" d="M160.5 49.8C160.5 48.9 159 48.5 157.5 48.5H154.5L151 44H149.3L151 48.5H147.7L146.3 46.7H145L146 49.8 145 52.9H146.3L147.7 51.1H151L149.3 55.6H151L154.5 51.1H157.5C159 51.1 160.5 50.7 160.5 49.8Z" fill="#0a9a93" />
        </g>
      </g>
    </>
  ),
  front: () => (
    <>
      <g fill="none" stroke="#f3dd83" strokeWidth="1.2">
        <circle cx="134" cy="91" r="12.5" />
        <path d="M121.5 91H146.5M123.5 84.5H144.5M123.5 97.5H144.5" />
        <ellipse data-k="meridian" cx="134" cy="91" rx="5" ry="12.5" />
        <ellipse data-k="meridian" cx="134" cy="91" rx="9.8" ry="12.5" />
        <path d="M134 78.5V103.5M128 112A21 21 0 0 1 119 77M140 112A21 21 0 0 0 149 77" />
      </g>
      <g fill="#f3dd83">
        {LEAVES.flatMap((turn) =>
          [1, -1].map((side) => (
            <g key={`${turn}${side}`} transform={`translate(134 91) scale(${side} 1) rotate(${turn - 60})`}>
              <ellipse cx="21" cy="3.2" rx="1.9" ry="4.4" transform="rotate(-28 21 3.2)" />
              <ellipse cx="17.5" cy="2.6" rx="1.5" ry="3.5" transform="rotate(30 17.5 2.6)" />
            </g>
          )),
        )}
        <text x="135.5" y="127.5" textAnchor="middle" fontSize="9.8" fontWeight="700" letterSpacing="2.6">PASSPORT</text>
        <text x="134.5" y="135.5" textAnchor="middle" fontSize="3.9" fontWeight="600" letterSpacing="1">PASSEPORT · PASAPORTE</text>
      </g>
      <g fill="none" stroke="#f3c95b" strokeWidth="1.3">
        <rect x="125.5" y="140" width="17" height="11.5" rx="1.5" />
        <circle cx="134" cy="145.75" r="3" />
        <path d="M125.5 145.75H131M137 145.75H142.5" />
      </g>
    </>
  ),
  over: () => (
    <g transform="rotate(-4 228 178)">
      <g data-k="tag">
        <rect x="207" y="168.5" width="42" height="19" rx="2" fill="#fff" />
        <path d="M211 172V180M213 172V180M214.5 172V180M217.5 172V180M219 172V180M222 172V180M223.5 172V180M226 172V180" stroke="#1b1f20" strokeWidth="1.1" />
        <text x="233" y="182" fontSize="8.6" fontWeight="700" fill="#1b1f20">LIS</text>
        <text x="211" y="184.5" fontSize="2.8" fill="#6d7777">0117 418203</text>
      </g>
    </g>
  ),
  story: (tl, k) => {
    hop(tl, k("pass"), 0, { y: -9, hold: 1.4 });
    const [inner, outer] = k("meridian");
    tl.to(k("plane"), { x: 25, opacity: 0, duration: 0.7, ease: "power1.in" }, 0.45)
      .set(k("plane"), { x: -34 }, 1.2)
      .to(k("plane"), { x: 0, opacity: 1, duration: 0.7, ease: "power2.out" }, 1.25)
      .to(inner, { attr: { rx: 9.8 }, duration: 0.55, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.1)
      .to(outer, { attr: { rx: 12.5 }, duration: 0.55, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.1)
      .to(k("tag"), { rotation: 7, transformOrigin: "0% 50%", duration: 0.2, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.3);
  },
});

/* ── Money ─────────────────────────────────────────────────────────────── */

const ROSETTE = range(18).map((index) => index * 10);

/** The notes are counted. */
export const MoneyFolder = pocket({
  name: "Money",
  detail: "14 statements",
  tone: { back: ["#49c3f4", "#40b6ea"], pane: ["#86d1f0", "#5cc0f0", "#48b6f2"], glow: "#5ab2f4", base: "#1c80b8" },
  inside: () => (
    <>
      <g transform="rotate(-2 140 50)">
        <path d="M121 30H160V90H121Z" fill="#fbfbf8" />
        <text x="140" y="38" textAnchor="middle" fontSize="4.8" fontWeight="700" fill="#333" style={{ fontFamily: MONO }}>
          LUCA&apos;S PIZZA
        </text>
        <path d="M125 43H155M125 47H143M150 47H155M125 51H140M150 51H155" stroke="#a5a7a5" strokeWidth="1.1" strokeDasharray="4 1" />
      </g>
      {[9, 6, 3].map((turn, index) => (
        <g key={turn} data-k="note">
          <g transform={`rotate(${turn} 190 70)`}>
            <rect x="172" y={29 + index * 6} width="74" height="46" fill="#dfe9da" stroke="#7d9c80" strokeWidth=".7" />
            <rect x="175" y={32 + index * 6} width="68" height="40" fill="none" stroke="#6f9a78" strokeWidth="1.6" strokeDasharray="1 .8" />
            <text x="209" y={41 + index * 6} textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#4f7c5a">
              ONE HUNDRED
            </text>
            <text x="236" y={42 + index * 6} textAnchor="middle" fontSize="7" fontWeight="700" fill="#4f7c5a">
              100
            </text>
          </g>
        </g>
      ))}
    </>
  ),
  front: (id) => (
    <>
      <pattern id={`${id}waves`} width="24" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 4Q6 0 12 4T24 4M0 7Q6 3 12 7T24 7" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth=".7" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}waves)`} />
      <g data-k="rosette" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth=".6">
        {ROSETTE.map((turn) => (
          <ellipse key={turn} cx="229" cy="175.5" rx="32" ry="24" transform={`rotate(${turn} 229 175.5)`} />
        ))}
        <circle cx="229" cy="175.5" r="17" strokeWidth="3" />
        <circle cx="229" cy="175.5" r="10" />
      </g>
    </>
  ),
  over: (id) => (
    <>
      <linearGradient id={`${id}paper`} x2="0" y2="1">
        <stop stopColor="#fafaf7" />
        <stop offset=".34" stopColor="#f1f1ed" />
        <stop offset=".36" stopColor="#dcdcd8" />
        <stop offset=".42" stopColor="#f5f5f1" />
        <stop offset="1" stopColor="#e9e9e5" />
      </linearGradient>
      <clipPath id={`${id}strap`}>
        <path d="M157.5 25H190.5V226H157.5Z" />
      </clipPath>
      <path d="M157.5 25H190.5V226H157.5Z" fill={`url(#${id}paper)`} />
      <path d="M162 25V226M186 25V226" stroke="#3a62c9" strokeWidth="2.6" />
      <circle cx="174" cy="70.5" r="8" fill="none" stroke="#5a78c9" strokeWidth=".9" />
      <text x="174" y="70" textAnchor="middle" fontSize="3.4" fontWeight="700" fill="#4f6fc4">NOV 13</text>
      <text x="174" y="74.5" textAnchor="middle" fontSize="3.4" fill="#4f6fc4">2026</text>
      <text x="166" y="93" fontSize="9" fill="#2f51ad" style={{ fontFamily: MARKER }}>JR</text>
      <g fill="#2f56bd" fontWeight="700" textAnchor="middle">
        <text transform="translate(178.5 122) rotate(-90)" fontSize="12.5">$100</text>
        <text transform="translate(176 157) rotate(-90)" fontSize="4" letterSpacing=".5">ONE HUNDRED</text>
        <text transform="translate(178.5 191) rotate(-90)" fontSize="12.5">$100</text>
      </g>
      <g clipPath={`url(#${id}strap)`}>
        <path data-k="shine" d="M150 -10L200 -30V0L150 20Z" fill="#fff" opacity=".75" />
      </g>
    </>
  ),
  story: (tl, k) => {
    hop(tl, k("note"), 0, { y: -10, hold: 0.5, stagger: 0.14 });
    tl.to(k("rosette"), { rotation: 90, transformOrigin: "50% 50%", duration: 2, ease: "sine.inOut" }, 0)
      .to(k("shine"), { y: 270, duration: 1.1, ease: "sine.inOut" }, 0.5)
      .set(k("shine"), { y: 0 }, 1.7)
      .set(k("rosette"), { rotation: 0 }, 2.01);
  },
});

/* ── Music ─────────────────────────────────────────────────────────────── */

const KNOB_MARKS = range(11).map((index) => index * 27 - 135);

/** The dial finds a station, the disc turns and the speaker works. */
export const MusicFolder = pocket({
  name: "Music",
  detail: "128 songs",
  tone: { back: ["#ff869a", "#f48095"], pane: ["#f8b0bd", "#f4919f", "#f98099"], glow: "#fb78a6", base: "#c94f6b" },
  inside: (id) => (
    <>
      <linearGradient id={`${id}disc`} x2="1" y2="1">
        <stop stopColor="#fbd3dc" />
        <stop offset=".3" stopColor="#f3a7bb" />
        <stop offset=".5" stopColor="#fdeaf0" />
        <stop offset=".7" stopColor="#eda3c0" />
        <stop offset="1" stopColor="#fbdbe2" />
      </linearGradient>
      <g data-k="disc">
        <circle cx="132" cy="67" r="53" fill={`url(#${id}disc)`} stroke="#fff" strokeOpacity=".7" strokeWidth=".8" />
        <circle cx="132" cy="67" r="48" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".6" />
        <circle cx="132" cy="67" r="15" fill="#fbe9ee" stroke="#d98ea2" strokeWidth=".6" />
        <circle cx="132" cy="67" r="6.5" fill="#d9657c" />
        <g fill="#241a1e" style={{ fontFamily: MARKER }}>
          <text x="126" y="41.5" textAnchor="middle" fontSize="11">ROAD TRIP</text>
          <text x="129" y="50.5" textAnchor="middle" fontSize="7">MIX VOL. 2</text>
          <text x="132" y="98" textAnchor="middle" fontSize="7">side a only!</text>
        </g>
        <path d="M162 31L164 36.5 169.5 36.8 165.2 40.2 166.8 45.5 162 42.4 157.4 45.6 158.9 40.2 154.7 36.9 160.2 36.5Z" fill="none" stroke="#241a1e" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
      <g data-k="tape">
        <rect x="175.5" y="33" width="74" height="50" rx="2.5" fill="#fffaf2" />
        <path d="M179 37.5H246V40H179Z" fill="#ef6f7c" />
        <path d="M179 40H246V42.5H179Z" fill="#f5a04c" />
        <path d="M179 42.5H246V45H179Z" fill="#f7cf5e" />
        <text x="183" y="53.5" fontSize="9.5" fontWeight="700" fill="#2b2024" style={{ fontFamily: HAND }}>summer &apos;09</text>
        <circle cx="238" cy="50.5" r="3.2" fill="none" stroke="#2b2024" strokeWidth=".7" />
        <text x="238" y="52.2" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="#2b2024">A</text>
      </g>
    </>
  ),
  front: (id) => (
    <>
      <pattern id={`${id}holes`} x="196" y="121" width="5.6" height="9.7" patternUnits="userSpaceOnUse">
        <circle cx="1.4" cy="2.4" r="1.25" fill="#a8384f" />
        <circle cx="4.2" cy="7.25" r="1.25" fill="#a8384f" />
      </pattern>
      <radialGradient id={`${id}metal`} cx=".4" cy=".3">
        <stop stopColor="#fff" />
        <stop offset=".7" stopColor="#d8d3df" />
        <stop offset="1" stopColor="#a99fb4" />
      </radialGradient>
      <rect x="19.5" y="68" width="107.5" height="22" rx="3" fill="#6d1a2b" stroke="#4b0f1c" strokeWidth=".6" />
      <path d={range(29).map((i) => `M${38 + i * 3} 79V${i % 4 ? 77.3 : 75.8}M${38 + i * 3} 79V${i % 4 ? 80.7 : 82.2}`).join("")} stroke="#f7c8cf" strokeWidth=".6" />
      <g fontSize="3.7" fontWeight="700" fill="#fbdde1" textAnchor="middle">
        {[88, 92, 96, 100, 104, 108].map((station, i) => (
          <text key={station} x={38 + i * 16.5} y="74.3">{station}</text>
        ))}
        {[53, 60, 80, 100, 130, 160].map((station, i) => (
          <text key={station} x={38 + i * 16.5} y="87.2">{station}</text>
        ))}
        <text x="26" y="74.3">FM</text>
        <text x="26" y="87.2">AM</text>
      </g>
      <path data-k="needle" d="M79.5 69V89.5" stroke="#ff4c3f" strokeWidth="1.3" />
      <rect x="130.5" y="68" width="9" height="22" rx="4" fill="#fbdfe3" stroke="#d2697c" strokeWidth=".6" />
      <path data-k="wheel" d="M132 73H138M132 76H138M132 79H138M132 82H138M132 85H138" stroke="#d58a98" strokeWidth=".9" />
      {KNOB_MARKS.map((turn) => (
        <circle key={turn} cx="44.5" cy="98.5" r=".8" fill="#fff" fillOpacity=".85" transform={`rotate(${turn} 44.5 118.5)`} />
      ))}
      <circle cx="44.5" cy="120.5" r="14" fill="#a83a52" opacity=".35" />
      <circle cx="44.5" cy="118.5" r="13.5" fill={`url(#${id}metal)`} stroke="#fff" strokeWidth=".8" />
      <circle data-k="knob" cx="49" cy="113" r="1.7" fill="#c5283d" />
      <rect x="86.5" y="122" width="17" height="7.5" rx="2.5" fill="#6d1a2b" />
      <rect x="95" y="122.8" width="8" height="6" rx="2" fill="#f0463c" />
      <g fontSize="3" fontWeight="700" fill="#fff" fillOpacity=".85">
        <text x="87.5" y="136">OFF</text>
        <text x="97.5" y="136">ON</text>
        <text x="26" y="136">MIN</text>
        <text x="56" y="136">MAX</text>
      </g>
      <circle cx="196" cy="121" r="42" fill="#ea8397" stroke="#fff" strokeOpacity=".35" strokeWidth=".8" />
      <g data-k="cone">
        <circle cx="196" cy="121" r="35.5" fill="#e37a8f" />
        <circle cx="196" cy="121" r="35" fill={`url(#${id}holes)`} />
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("disc"), { rotation: 360, svgOrigin: "132 67", duration: 2.7, ease: "sine.inOut" }, 0)
      .set(k("disc"), { rotation: 0 }, 2.71)
      .to(k("needle"), { x: 34, duration: 0.7 }, 0)
      .to(k("needle"), { x: -26, duration: 0.8 }, 0.75)
      .to(k("needle"), { x: 0, duration: 0.6 }, 1.9)
      .to(k("wheel"), { y: 1.5, duration: 0.09, repeat: 15, yoyo: true, ease: "none" }, 0)
      .to(k("knob"), { rotation: 70, svgOrigin: "44.5 118.5", duration: 0.7 }, 0.2)
      .to(k("knob"), { rotation: 0, duration: 0.6 }, 1.9)
      .to(k("cone"), { scale: 1.045, transformOrigin: "50% 50%", duration: 0.13, repeat: 15, yoyo: true, ease: "sine.inOut" }, 0.4);
    hop(tl, k("tape"), 0.2, { y: -6, hold: 1.2 });
  },
});

/* ── Documents ─────────────────────────────────────────────────────────── */

/** Wound shut, and stamped. */
export const DocumentsFolder = pocket({
  name: "Documents",
  detail: "64 files",
  tone: { back: ["#a48df8", "#9882ee"], pane: ["#c0b1f5", "#a895f0", "#9a8bf3"], glow: "#8592fa", base: "#7560cb" },
  inside: () => (
    <>
      <rect x="18" y="7" width="45" height="15" rx="2.5" fill="#fff" />
      <text x="40.5" y="18" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5a43a8">2026</text>
      <g data-k="paper">
        <path d="M120 33L238 27 241 90H122Z" fill="#e9e6f3" />
        <path d="M119.5 33.5L234 37V90H121Z" fill="#fff" />
        <path d="M130 42L160 43M130 48L166 49" stroke="#d5cfe8" strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  ),
  front: (id) => (
    <>
      <pattern id={`${id}linen`} width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 0H3M0 0V3" stroke="#fff" strokeOpacity=".1" strokeWidth=".7" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}linen)`} />
      <g transform="rotate(-5 69 98)">
        <g data-k="stamp" fill="none" stroke="#6d58bd">
          <rect x="22" y="87" width="94" height="22" rx="2.5" strokeWidth="1.2" />
          <rect x="24" y="89" width="90" height="18" rx="1.5" strokeWidth=".5" />
          <g fill="#6d58bd" stroke="none" textAnchor="middle">
            <text x="69" y="97.5" fontSize="7" fontWeight="700" letterSpacing="1.2">RECEIVED</text>
            <text x="69" y="104.5" fontSize="5" letterSpacing=".9">13 NOV 2026</text>
          </g>
        </g>
      </g>
    </>
  ),
  over: (id) => (
    <>
      <linearGradient id={`${id}flap`} x2="0" y2="1">
        <stop stopColor="#d3c8f6" />
        <stop offset="1" stopColor="#b6a4f4" />
      </linearGradient>
      <path d="M168 28H226V80Q226 95 211 95H183Q168 95 168 80Z" fill="#4e3a9c" opacity=".25" transform="translate(0 2)" />
      <path d="M168 26H226V79Q226 94 211 94H183Q168 94 168 79Z" fill={`url(#${id}flap)`} stroke="#e5ddfb" strokeOpacity=".7" strokeWidth=".7" />
      <path data-k="string" pathLength={1} d="M196.5 63C188 63 189 74 193 82L201 101C205 110 204 121 196.5 121S188 110 192 101L200 82C204 74 205 63 196.5 63M197 121C206 121 207 131 210 138 214 148 228 147 227.5 139 227 136 224 136 223 138" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      {[69, 115.5].map((y) => (
        <g key={y} data-k="button">
          <circle cx="196.5" cy={y + 1} r="7" fill="#4e3a9c" opacity=".3" />
          <circle cx="196.5" cy={y} r="6.7" fill="#f6f3fe" stroke="#cbbff0" strokeWidth=".7" />
          <circle cx="196.5" cy={y} r="2.5" fill="#d8cff5" stroke="#a895dd" strokeWidth=".7" />
        </g>
      ))}
    </>
  ),
  story: (tl, k) => {
    tl.to(k("stamp"), { opacity: 0, duration: 0.2 }, 0);
    hop(tl, k("paper"), 0, { y: -7, hold: 0.2 });
    draw(tl, k("string"), 0.1, 1.2);
    tl.to(k("button"), { rotation: 180, transformOrigin: "50% 50%", scale: 1.12, duration: 0.45, stagger: 0.25, yoyo: true, repeat: 1 }, 0.2)
      .set(k("stamp"), { scale: 1.5, transformOrigin: "50% 50%" }, 1.3)
      .to(k("stamp"), { opacity: 1, scale: 1, duration: 0.22, ease: "power3.in" }, 1.35)
      .to(k("all"), { y: 1.5, duration: 0.06, yoyo: true, repeat: 1, ease: "none" }, 1.56);
  },
});

/* ── Videos ────────────────────────────────────────────────────────────── */

const stripes = (top: number, bottom: number, lean: number) =>
  range(12)
    .map((index) => {
      const x = 14 + index * 22;
      return `M${x} ${bottom}L${x + lean} ${top}H${x + lean + 11}L${x + 11} ${bottom}Z`;
    })
    .join("");

/** Clap. */
export const VideosFolder = pocket({
  name: "Videos",
  detail: "86 clips",
  tone: { back: ["#f3be44", "#ebb038"], pane: ["#f1c65d", "#f0b94a", "#f1b235"], glow: "#f3ae35", base: "#c17f1c" },
  front: () => (
    <>
      <path d="M0 56H268V70H0Z" fill="#26262b" />
      <path d={stripes(56, 70, -9)} fill="#fff" />
      <g stroke="#fff" strokeOpacity=".75" strokeWidth=".8">
        <path d="M18.5 112.5H249M95.5 76V112.5M172 76V112.5" />
      </g>
      <g fill="#fff" fontSize="3.4" fontWeight="700" letterSpacing=".4">
        <text x="18.5" y="82">ROLL</text>
        <text x="100" y="82">SCENE</text>
        <text x="177" y="82">TAKE</text>
        <text x="18.5" y="122.5">PROD.</text>
        <text x="249" y="122.5" textAnchor="end">DATE</text>
      </g>
      <g fill="#fff" style={{ fontFamily: MARKER }}>
        <text x="20" y="105.5" fontSize="18">A12</text>
        <text x="102" y="106" fontSize="18">24</text>
        <text data-k="take" x="178" y="106" fontSize="18">3</text>
        <text x="18.5" y="135" fontSize="9.5">home movies</text>
        <text x="249" y="135" fontSize="9.5" textAnchor="end">13 Nov</text>
      </g>
    </>
  ),
  over: (id) => (
    <>
      <clipPath id={`${id}stick`}>
        <rect x="4" y="42" width="260" height="13" rx="1.5" />
      </clipPath>
      <g transform="rotate(-5.1 10 55)">
        <g data-k="stick">
          <rect x="4" y="42" width="260" height="13" rx="1.5" fill="#26262b" />
          <path d={stripes(42, 55, 9)} fill="#fff" clipPath={`url(#${id}stick)`} />
          <path d="M5 42.5H263" stroke="#fff" strokeOpacity=".35" strokeWidth=".7" />
        </g>
      </g>
      <rect x="1.5" y="42.5" width="16.5" height="27.5" rx="2.5" fill="#fbe7a6" stroke="#d9a93c" strokeWidth=".7" />
      <circle cx="9.8" cy="52" r="1.7" fill="#e2bd60" />
      <circle cx="9.8" cy="62" r="1.7" fill="#e2bd60" />
      <g data-k="snap" opacity="0" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
        <path d="M246 36L250 27M257 39L265 32M234 35L233 26" />
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("stick"), { rotation: -11, svgOrigin: "10 55", duration: 0.55 }, 0)
      .to(k("stick"), { rotation: 5.1, duration: 0.16, ease: "power3.in" }, 0.7)
      .to(k("snap"), { opacity: 1, duration: 0.05 }, 0.85)
      .to(k("snap"), { y: -4, opacity: 0, duration: 0.45, ease: "power2.out" }, 0.92)
      .to(k("all"), { y: 2, duration: 0.06, yoyo: true, repeat: 1, ease: "none" }, 0.86)
      .to(k("take"), { scale: 1.25, transformOrigin: "50% 50%", duration: 0.16, yoyo: true, repeat: 1 }, 0.9)
      .to(k("stick"), { rotation: 0, duration: 0.7, ease: "back.out(1.6)" }, 1.55)
      .set(k("snap"), { y: 0 }, 2.26);
  },
});

/* ── Kids ──────────────────────────────────────────────────────────────── */

const CRAYONS = [
  { x: 36.5, top: 42, color: "#e02f2b", tip: 0.8 },
  { x: 62.5, top: 39, color: "#f47f2a", tip: 0.7 },
  { x: 88.5, top: 45, color: "#f6cf33", tip: 0.8 },
  { x: 111.5, top: 30, color: "#23964a", tip: 0.35 },
  { x: 137, top: 36, color: "#2f6fdd", tip: 0.45 },
  { x: 160.5, top: 41, color: "#7a45c4", tip: 0.8 },
  { x: 186, top: 32, color: "#8f5a37", tip: 0.35 },
  { x: 212, top: 30.5, color: "#2c2d33", tip: 0.35 },
];

const ZIGZAG = `M0 40H268V67${range(27)
  .map((index) => `L${(268 - index * 9.926 - 4.963).toFixed(1)} 74L${(268 - (index + 1) * 9.926).toFixed(1)} 67`)
  .join("")}Z`;

/** The crayons jump up, and everything is drawn again. */
export const KidsFolder = pocket({
  name: "Kids",
  detail: "26 drawings",
  tone: { back: ["#a9dc4b", "#9fd241"], pane: ["#b4dc6e", "#a8d850", "#9dd542"], glow: "#72d763", base: "#74a41f" },
  inside: () =>
    CRAYONS.map(({ x, top, color, tip }) => (
      <g key={x} data-k="crayon">
        <path d={`M${x} 90V55H${x + 19.5}V90Z`} fill={color} />
        <path d={`M${x + 1} 54L${x + 10 - 9 * tip} ${top + 3}Q${x + 9.75} ${top - 2} ${x + 9.5 + 9 * tip} ${top + 3}L${x + 18.5} 54Z`} fill={color} />
        <path d={`M${x} 53.5H${x + 19.5}`} stroke="#fff" strokeOpacity=".55" strokeWidth="1.4" />
        <path d={`M${x} 60H${x + 19.5}M${x} 63H${x + 19.5}`} stroke="#000" strokeOpacity=".3" />
        <path d={`M${x + 5} 53L${x + 9 - 4 * tip} ${top + 5}`} stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    )),
  front: () => (
    <>
      <path d={ZIGZAG} fill="#85b534" fillOpacity=".6" />
      <circle data-k="sun" cx="34" cy="100" r="7.5" fill="#f6c02f" stroke="#f0952b" strokeWidth="1.5" />
      <path data-k="rays" d="M34 88V84.5M42 91.5L45 88.5M46 100H49.5M42.5 108L45 111M34.5 112V115M25.5 108.5L23 111.5M22 100.5H18.5M25.5 91.5L23 89" stroke="#f0952b" strokeWidth="1.5" strokeLinecap="round" />
      <text x="81" y="106" fontSize="14.5" fontWeight="900" letterSpacing="2.2" fill="#fff" textLength="88">CRAYONS</text>
      <path d="M81 113.3H170" stroke="#fff" strokeWidth=".7" />
      <text x="125.5" y="121" textAnchor="middle" fontSize="3.7" fontWeight="700" letterSpacing=".6" fill="#fff">24 COLOURS · NON-TOXIC</text>
      <g data-k="badge">
        <circle cx="191.5" cy="100.5" r="10.3" fill="#fff" stroke="#fff" strokeWidth="2.6" strokeDasharray=".1 3.137" strokeLinecap="round" />
        <text x="191.5" y="104.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#3d6414">24</text>
      </g>
      <g fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path data-k="doodle" pathLength={1} d="M35 132.5C29.5 133 29 143 35.5 143.5 41.5 143 41 132.5 35 132.5M32.5 136.5V137.5M37.5 136.5V137.5M32 139.5Q35 142.5 38 139.5" stroke="#3c86cf" />
        <path data-k="doodle" pathLength={1} d="M219 85Q223.5 81 228 85" stroke="#3c86cf" />
        <path data-k="doodle" pathLength={1} d="M236 130L241.5 116 245.5 130 234.5 121 249 120.5Z" stroke="#3c7fd0" />
        <path data-k="doodle" pathLength={1} d="M228 154L231.5 144 234.5 153.5 226.5 147.5 236 147.5Z" stroke="#e2532f" />
        <path data-k="doodle" pathLength={1} d="M190 160.5Q194 163.5 198 160T206 160 214 158.5 221 158" stroke="#e2532f" />
        <path data-k="doodle" pathLength={1} d="M172 201L177 190 178.5 201 184 189.5 185.5 201 191 190 192.5 201 198 189.5 199.5 201 205 190 206.5 201 212 189.5 212.5 200 217 190" stroke="#8b5cc0" />
        <path data-k="doodle" pathLength={1} d="M250.5 197C242 191 247 186 250.5 190.5 254 186 259.5 191 250.5 197Z" stroke="#e2532f" />
        <path data-k="doodle" pathLength={1} d="M253 163L258 166" stroke="#f0952b" />
      </g>
      <text data-k="mine" x="188" y="157" fontSize="13.5" fill="#e2532f" transform="rotate(-4 203 152)" style={{ fontFamily: MARKER }}>MINE!</text>
    </>
  ),
  story: (tl, k) => {
    hop(tl, k("crayon"), 0, { y: -9, hold: 0.1, stagger: 0.07 });
    draw(tl, k("doodle"), 0.3, 0.7, 0.13);
    tl.to(k("rays"), { rotation: 90, svgOrigin: "34 100", duration: 1.8, ease: "sine.inOut" }, 0.1)
      .to(k("sun"), { scale: 1.12, transformOrigin: "50% 50%", duration: 0.45, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.1)
      .to(k("badge"), { rotation: 360, transformOrigin: "50% 50%", duration: 1.1 }, 0.4)
      .to(k("mine"), { opacity: 0, duration: 0.15 }, 0.2)
      .to(k("mine"), { opacity: 1, duration: 0.25 }, 1)
      .set(k("rays"), { rotation: 0 }, 2.2)
      .set(k("badge"), { rotation: 0 }, 2.2);
  },
});

/* ── Tennis ────────────────────────────────────────────────────────────── */

/** Felt: short hairs, thrown down by a rule so they land the same each time. */
const HAIRS = range(150).map((index) => {
  const x = (index * 37) % 48;
  const y = (index * 23 + index * index * 7) % 46;
  return `M${x} ${y}l${((index * 5) % 7) - 3} ${((index * 11) % 5) - 2}`;
});
const LIGHT = HAIRS.filter((_, index) => index % 3).join("");
const DARK = HAIRS.filter((_, index) => index % 3 === 0).join("");

/** The seam repeats every 254, so rolling that far is a whole turn. */
const SEAM = `M-547 77${range(7)
  .map((index) => {
    const x = -547 + index * 127;
    const [from, to] = index % 2 ? [150, 77] : [77, 150];
    return `C${x + 46} ${from} ${x + 81} ${to} ${x + 127} ${to}`;
  })
  .join("")}`;

/** It rolls once round, and bounces. */
export const TennisFolder = pocket({
  name: "Tennis",
  detail: "9 matches",
  tone: { back: ["#46c0ce", "#33a4b2"], pane: ["#52c9d8", "#3fbac8", "#45bfcd"], glow: "#58c8dc", base: "#1c7f8e" },
  front: (id) => (
    <>
      <pattern id={`${id}felt`} width="48" height="46" patternUnits="userSpaceOnUse">
        <path d={LIGHT} stroke="#a4ebf3" strokeOpacity=".5" strokeWidth=".7" />
        <path d={DARK} stroke="#14798a" strokeOpacity=".4" strokeWidth=".7" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}felt)`} />
      <g data-k="seam" fill="none">
        <path d={SEAM} stroke="#1f8797" strokeOpacity=".5" strokeWidth="14.5" />
        <path d={SEAM} stroke="#f3fbfc" strokeWidth="12" />
        <path d={SEAM} stroke="#fff" strokeWidth="13" strokeDasharray=".8 1.3" />
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("seam"), { x: 254, duration: 1.9, ease: "sine.inOut" }, 0)
      .set(k("seam"), { x: 0 }, 1.91);
    bounce(tl, k("all"), 0.15);
  },
});

/** Two bounces, the second lower, giving a little where it lands. */
function bounce(tl: gsap.core.Timeline, ball: Element[], at: number) {
  tl.to(ball, { y: -13, duration: 0.36, ease: "power2.out" }, at)
    .to(ball, { y: 0, duration: 0.32, ease: "power2.in" }, at + 0.36)
    .to(ball, { scaleY: 0.965, scaleX: 1.012, transformOrigin: "50% 100%", duration: 0.07, yoyo: true, repeat: 1, ease: "sine.out" }, at + 0.68)
    .to(ball, { y: -6, duration: 0.24, ease: "power2.out" }, at + 0.82)
    .to(ball, { y: 0, duration: 0.22, ease: "power2.in" }, at + 1.06)
    .to(ball, { scaleY: 0.985, duration: 0.06, yoyo: true, repeat: 1, ease: "sine.out" }, at + 1.28);
}

/* ── Sports ────────────────────────────────────────────────────────────── */

/** Dribbled. */
export const SportsFolder = pocket({
  name: "Sports",
  detail: "6 fixtures",
  tone: { back: ["#e78fe4", "#d987d9"], pane: ["#eab2ea", "#de98de", "#d78bdb"], glow: "#b765cd", base: "#a052ab" },
  front: (id) => (
    <>
      <pattern id={`${id}grain`} width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".8" fill="#9a4aa6" fillOpacity=".42" />
        <circle cx="3" cy="3" r=".8" fill="#9a4aa6" fillOpacity=".42" />
        <circle cx="1" cy=".5" r=".5" fill="#fff" fillOpacity=".25" />
      </pattern>
      <path d="M0 56H268V221H0Z" fill={`url(#${id}grain)`} />
      <g fill="none" stroke="#3d1f41" strokeWidth="3">
        <path data-k="across" d="M-30 114Q120 102 300 125" />
        <g data-k="round">
          <path d="M118 54Q146 133 111 225" />
          <path d="M196 54Q186 135 201 225" />
          <path d="M264 54Q244 135 264 225" />
        </g>
      </g>
      <circle cx="230" cy="85.8" r="2.3" fill="#3d1f41" />
      <text x="22" y="97" fontSize="12" fill="#3d1f41" transform="rotate(-4 42 92)" style={{ fontFamily: MARKER }}>SAM R.</text>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("round"), { x: -22, duration: 0.7, ease: "sine.inOut" }, 0.1)
      .to(k("round"), { x: 10, duration: 0.6, ease: "sine.inOut" }, 0.8)
      .to(k("round"), { x: 0, duration: 0.5, ease: "sine.inOut" }, 1.4)
      .to(k("across"), { y: 9, rotation: 2, svgOrigin: "134 114", duration: 0.7, ease: "sine.inOut" }, 0.1)
      .to(k("across"), { y: 0, rotation: 0, duration: 0.9, ease: "sine.inOut" }, 0.8);
    bounce(tl, k("all"), 0.1);
  },
});

/* ── Private ───────────────────────────────────────────────────────────── */

/** Undone, and thought better of. */
export const PrivateFolder = pocket({
  name: "Private",
  detail: "Locked",
  tone: { back: ["#766ad4", "#6d60c9"], pane: ["#a397e2", "#8074d3", "#706bcc"], glow: "#5e6cd6", base: "#483d9b" },
  front: () => (
    <path d="M8 86C8 71 15 64 30 64H238C253 64 260 71 260 86V184C260 203 251 212 232 212H36C17 212 8 203 8 184Z" fill="none" stroke="#fff" strokeOpacity=".6" strokeDasharray="2.6 2.6" />
  ),
  over: (id) => (
    <>
      <linearGradient id={`${id}gold`} x2="0" y2="1">
        <stop stopColor="#f3dc8c" />
        <stop offset=".5" stopColor="#d8b34c" />
        <stop offset="1" stopColor="#a87f24" />
      </linearGradient>
      <linearGradient id={`${id}steel`}>
        <stop stopColor="#fff" />
        <stop offset=".5" stopColor="#c9c9d4" />
        <stop offset="1" stopColor="#8f8fa0" />
      </linearGradient>
      <g data-k="tape">
        <path d="M17.5 74L94 71 100 77 100.5 85.5 18.5 89.5Z" fill="#f7cb3d" />
        <path d="M94 71L94.5 77.3 100 77Z" fill="#fdeeb0" />
        <text x="58" y="84" textAnchor="middle" fontSize="8.2" fontWeight="700" letterSpacing="1.3" fill="#2b2412" transform="rotate(-2.4 58 81)" style={{ fontFamily: MONO }}>KEEP OUT</text>
      </g>
      <path d="M174 25.5H201V69H174Z" fill="#a99ee2" />
      <path d="M177 26V68M198 26V68" stroke="#fff" strokeOpacity=".75" strokeWidth=".9" strokeDasharray="2.2 2" />
      <path d="M175.5 67.5H199.5V74L193.5 81V91A6 6 0 0 1 181.5 91V81L175.5 74Z" fill={`url(#${id}steel)`} stroke="#8583a5" strokeWidth=".5" />
      <circle cx="179.5" cy="71.5" r="1.1" fill="#77758f" />
      <circle cx="195.5" cy="71.5" r="1.1" fill="#77758f" />
      <g data-k="lock">
        <g data-k="shackle">
          <path d="M174 114V98A13.5 13.5 0 0 1 201 98V114" fill="none" stroke="#7f7f92" strokeWidth="6" />
          <path d="M174 114V98A13.5 13.5 0 0 1 201 98V114" fill="none" stroke={`url(#${id}steel)`} strokeWidth="4.6" />
        </g>
        <rect x="168.5" y="107.5" width="38" height="31" rx="3.5" fill="#33246f" opacity=".35" />
        <rect x="168.5" y="105.5" width="38" height="31" rx="3.5" fill={`url(#${id}gold)`} stroke="#f7e8b4" strokeWidth=".6" />
        <path d="M170 109.5H205" stroke="#fff" strokeOpacity=".5" strokeWidth=".7" />
        <g data-k="hole">
          <circle cx="187.5" cy="121" r="5" fill="#8b6a1d" />
          <path d="M187.5 117.5A2.3 2.3 0 0 1 188.7 121.7L189.3 125H185.7L186.3 121.7A2.3 2.3 0 0 1 187.5 117.5Z" fill="#241a06" />
        </g>
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("hole"), { rotation: 90, svgOrigin: "187.5 121", duration: 0.3 }, 0)
      .to(k("shackle"), { y: -7, duration: 0.3, ease: "back.out(3)" }, 0.3)
      .to(k("tape"), { rotation: -3, svgOrigin: "18 82", duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.5)
      .to(k("shackle"), { y: 0, duration: 0.13, ease: "power3.in" }, 1.15)
      .to(k("hole"), { rotation: 0, duration: 0.25 }, 1.28)
      .to(k("lock"), { rotation: 9, svgOrigin: "187.5 88", duration: 0.11, ease: "sine.inOut" }, 1.3)
      .to(k("lock"), { rotation: 0, duration: 1, ease: "elastic.out(1,.3)" }, 1.41);
  },
});

/* ── Shopping ──────────────────────────────────────────────────────────── */

const SLOTS = range(4)
  .flatMap((row) => range(28).map((column) => `M${22.5 + column * 8.26} ${100.5 + row * 14}v5.5`))
  .join("");

/** Picked up by the handle, and the shopping settles. */
export const ShoppingFolder = pocket({
  name: "Shopping",
  detail: "5 orders",
  tone: { back: ["#f8954c", "#ec8a46"], pane: ["#f5c29c", "#f0a068", "#f18e4d"], glow: "#f58a55", base: "#bf6325" },
  inside: (id) => (
    <>
      <linearGradient id={`${id}leaf`}>
        <stop stopColor="#1c7a45" />
        <stop offset=".5" stopColor="#58b979" />
        <stop offset="1" stopColor="#1f8149" />
      </linearGradient>
      <g data-k="item" fill={`url(#${id}leaf)`}>
        <path d="M118 84Q108 50 79 47 100 39 122 58 118 41 98 33 128 36 130 58 126 34 118 13 142 30 139 60 138 38 146 21 155 40 149 66 154 48 170 41 172 60 158 84Z" />
        <path d="M118 13Q134 36 135 66M146 21Q147 44 144 66" fill="none" stroke="#c5ecce" strokeOpacity=".7" strokeWidth=".7" />
      </g>
      <g data-k="item">
        <path d="M206 76L223 18Q228 9 232 13 234 18 228 30L218 76Z" fill="#d99a45" stroke="#b87629" strokeWidth=".6" />
        <path d="M222 24Q227 24 230 21M218.5 35Q223 36 227 32M215 46Q220 48 224 43" stroke="#fbe2ae" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
      <g data-k="item">
        <path d="M180 31H200L203 42V86H177V42Z" fill="#f7f8fa" stroke="#cdd3da" strokeWidth=".6" />
        <path d="M177 46H203V55H177Z" fill="#2f74c9" />
        <circle cx="190" cy="40" r="3.3" fill="#4d8bdb" />
        <text x="190" y="53" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#fff">MILK</text>
      </g>
    </>
  ),
  front: () => (
    <>
      <path d="M0 56H268V70H0Z" fill="#fff" fillOpacity=".18" />
      <path d="M0 70.5H268M0 158H268" stroke="#c4682c" strokeOpacity=".35" />
      <path d={SLOTS} stroke="#d17a3c" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  over: () => (
    <>
      <g data-k="handle">
        <path d="M27 64V79Q27 83.5 32 83.5H236.5Q241.5 83.5 241.5 79V64" fill="none" stroke="#9f4c17" strokeOpacity=".25" strokeWidth="4.5" transform="translate(0 2)" />
        <path d="M27 64V79Q27 83.5 32 83.5H236.5Q241.5 83.5 241.5 79V64" fill="none" stroke="#fff" strokeWidth="4.2" />
        <path d="M97 81Q97 79 99 79H170Q172 79 172 81V86Q169 90 164 87.5 158 91 152 87.5 146 91 140 87.5 134 91 128 87.5 122 91 116 87.5 110 91 104 87.5 99 90 97 86Z" fill="#c9622a" />
        <path d={range(16).map((i) => `M${112 + i * 3} 81V85.5`).join("")} stroke="#f0a068" strokeWidth=".8" />
      </g>
      {[27, 241.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy="64" r="4.2" fill="#fff" />
          <circle cx={x} cy="64" r="1.7" fill="#d3773a" />
        </g>
      ))}
    </>
  ),
  story: (tl, k) => {
    tl.to(k("handle"), { scaleY: -1, svgOrigin: "134 64", duration: 0.6, ease: "sine.inOut" }, 0)
      .to(k("all"), { y: -7, duration: 0.35 }, 0.6)
      .to(k("item"), { y: 4, duration: 0.2, stagger: 0.04 }, 0.6)
      .to(k("all"), { y: 0, duration: 0.3, ease: "power2.in" }, 1.25)
      .to(k("item"), { y: -10, duration: 0.25, stagger: 0.05, ease: "power2.out" }, 1.5)
      .to(k("item"), { y: 0, duration: 0.45, stagger: 0.05, ease: "bounce.out" }, 1.75)
      .to(k("handle"), { scaleY: 1, duration: 0.6, ease: "bounce.out" }, 1.65);
  },
});

/* ── Receipts ──────────────────────────────────────────────────────────── */

const RAG = `M203.5 80H249.5V145${range(10)
  .map((index) => `L${(249.5 - index * 4.6 - 2.3).toFixed(1)} 142.5L${(249.5 - (index + 1) * 4.6).toFixed(1)} 145`)
  .join("")}Z`;

/** Printed, a line at a time. */
export const ReceiptsFolder = pocket({
  name: "Receipts",
  detail: "86 receipts",
  tone: { back: ["#ff8c7d", "#f48273"], pane: ["#fcbcb2", "#f5958b", "#f98479"], glow: "#fb7a86", base: "#c5564e" },
  front: (id) => (
    <>
      <pattern id={`${id}laid`} width="6" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 1H6" stroke="#fff" strokeOpacity=".12" strokeWidth=".7" />
      </pattern>
      <path d="M0 94H268V221H0Z" fill={`url(#${id}laid)`} />
      <clipPath id={`${id}slot`}>
        <path d="M190 94H262V160H190Z" />
      </clipPath>
      <clipPath id={`${id}pen`}>
        <rect data-k="pen" x="14" y="100" width="84" height="42" />
      </clipPath>
      <g clipPath={`url(#${id}pen)`}>
        <text x="21" y="129" fontSize="19" fontWeight="700" fill="#3a2226" transform="rotate(-5 56 122)" style={{ fontFamily: HAND }}>keep these!</text>
        <path d="M19.5 133Q55 131 91 126.5" fill="none" stroke="#3a2226" strokeWidth="1.1" strokeLinecap="round" />
      </g>
      <g clipPath={`url(#${id}slot)`}>
        <g data-k="receipt">
          <path d={RAG} fill="#8c2f2b" opacity=".25" transform="translate(0 2)" />
          <path d={RAG} fill="#fff" />
          <g fill="#2a2a2c" style={{ fontFamily: MONO }}>
            <text x="226.5" y="104" textAnchor="middle" fontSize="4" fontWeight="700">CORNER SHOP</text>
            <text x="226.5" y="108.5" textAnchor="middle" fontSize="2.6">13 NOV 2026 11:02</text>
            <g fontSize="3">
              <text x="207" y="115">UMBRELLA</text>
              <text x="246" y="115" textAnchor="end">14.99</text>
              <text x="207" y="118.8">OAT FLAKES</text>
              <text x="246" y="118.8" textAnchor="end">4.60</text>
              <text x="207" y="122.6">RED BIRO</text>
              <text x="246" y="122.6" textAnchor="end">2.51</text>
            </g>
            <text x="207" y="130.8" fontSize="4" fontWeight="700">TOTAL</text>
            <text x="246" y="130.8" textAnchor="end" fontSize="4" fontWeight="700">22.10</text>
          </g>
          <path d="M207 111H246M207 125.5H246" stroke="#999" strokeWidth=".5" strokeDasharray="1 1" />
          <path d="M209 136.3H211M212 136.3H212.8M214 136.3H216.5M218 136.3H219M220 136.3H222M223.5 136.3H224M225 136.3H228M229 136.3H230M231.5 136.3H233.5M235 136.3H235.6M237 136.3H239.5M241 136.3H242M243 136.3H244" stroke="#2a2a2c" strokeWidth="5.5" />
        </g>
      </g>
      <path d="M0 50H268V94H148A14 14 0 0 0 120 94H0Z" fill="#8c2f2b" opacity=".2" transform="translate(0 2)" />
      <path d="M0 50H268V94H148A14 14 0 0 0 120 94H0Z" fill="#f9aca2" />
      <path d="M0 94H120A14 14 0 0 1 148 94H268" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" />
      <g fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".8">
        <path d="M170 187.5H228V201H170ZM189.3 187.5V201M208.6 187.5V201" />
        <circle cx="241" cy="194.5" r="8.3" />
      </g>
      <g fill="#fff" fontWeight="700" textAnchor="middle">
        <text x="187" y="185" fontSize="6.4" letterSpacing=".3">RUNNER 2</text>
        <text x="179.6" y="198.5" fontSize="5">9</text>
        <text x="199" y="198.5" fontSize="5">43</text>
        <text x="218.3" y="198.5" fontSize="5">10</text>
        <text x="241" y="198.8" fontSize="12">9</text>
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("receipt"), { y: -54, duration: 0.35, ease: "power2.in" }, 0)
      .to(k("receipt"), { y: 0, duration: 1.5, ease: "steps(11)" }, 0.45)
      .to(k("receipt"), { rotation: 3, svgOrigin: "226 94", duration: 0.14, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.98)
      .to(k("pen"), { attr: { width: 0 }, duration: 0.2 }, 0)
      .to(k("pen"), { attr: { width: 84 }, duration: 0.9, ease: "none" }, 1.1);
  },
});

/* ── Code ──────────────────────────────────────────────────────────────── */

const HEAT = ["#5593df", "#78aef2", "#9fc7f8", "#cde1fb", "#ffffff"];
const TIP_CELL = 9 * 7 + 5;
const COMMITS = range(24 * 7 - 3).map((index) => {
  const roll = (index * 31 + index * index * 17) % 23;
  const level = index === TIP_CELL ? 4 : roll < 6 ? 0 : roll < 14 ? 1 : roll < 18 ? 2 : roll < 21 ? 3 : 4;
  return { index, column: Math.floor(index / 7), row: index % 7, level };
});

/** Six months of work, a week at a time. */
export const CodeFolder = pocket({
  name: "Code",
  detail: "24 repos",
  tone: { back: ["#60a5f4", "#579ae8"], pane: ["#92bff4", "#6eabee", "#5aa4f0"], glow: "#4fa8ef", base: "#2f6fbd" },
  front: () => (
    <>
      <g fill="#fff" fontSize="3.8" fontWeight="600">
        {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((month, i) => (
          <text key={month} x={32.5 + [0, 4, 8, 13, 17, 21][i] * 8.93} y="74">{month}</text>
        ))}
        {["Mon", "Wed", "Fri"].map((day, i) => (
          <text key={day} x="19.5" y={91.5 + i * 17.74}>{day}</text>
        ))}
        <text x="32.5" y="149.5">1,204 commits in the last six months</text>
        <text x="191" y="149.5">Less</text>
        <text x="240" y="149.5">More</text>
      </g>
      {COMMITS.map(({ index, column, row, level }) => (
        <rect key={index} data-k="cell" x={(32.5 + column * 8.93).toFixed(2)} y={(78 + row * 8.87).toFixed(2)} width="7.2" height="7.2" rx="1.7" fill={HEAT[level]} />
      ))}
      {HEAT.map((color, i) => (
        <rect key={color} x={202 + i * 7.2} y="145.2" width="5.6" height="5.6" rx="1.3" fill={color} />
      ))}
    </>
  ),
  over: () => (
    <g data-k="tip">
      <rect x="112.2" y="121.7" width="8.4" height="8.4" rx="2" fill="none" stroke="#161a26" strokeWidth="1.3" />
      <path d="M116.5 121.5L113.5 118H119.5Z" fill="#161a26" />
      <rect x="90.5" y="108.5" width="52" height="10" rx="2.5" fill="#161a26" />
      <text x="116.5" y="115" textAnchor="middle" fontSize="4.4" fontWeight="600" fill="#fff">9 commits on Aug 21</text>
    </g>
  ),
  story: (tl, k) => {
    const wave = (index: number) => Math.floor(index / 7) * 0.045 + (index % 7) * 0.02;
    tl.to(k("tip"), { opacity: 0, y: 3, duration: 0.2 }, 0)
      .to(k("cell"), { opacity: 0.18, scale: 0.6, transformOrigin: "50% 50%", duration: 0.2, stagger: wave }, 0)
      .to(k("cell"), { opacity: 1, scale: 1, duration: 0.4, stagger: wave, ease: "back.out(2)" }, 0.3)
      .to(k("tip"), { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2.5)" }, 1.65);
  },
});

/* ── Downloads ─────────────────────────────────────────────────────────── */

const BARS = range(30).reduce<{ d: string; x: number }>(
  ({ d, x }, index) => {
    const width = 0.7 + ((index * 7) % 4) * 0.55;
    return { d: `${d}M${x.toFixed(2)} 155.5h${width.toFixed(2)}v13.5h-${width.toFixed(2)}Z`, x: x + width + 0.6 + ((index * 5) % 3) * 0.4 };
  },
  { d: "", x: 169.5 },
).d;

/** It lands, is taped down, and scanned. */
export const DownloadsFolder = pocket({
  name: "Downloads",
  detail: "38 items",
  tone: { back: ["#47d092", "#3bc689"], pane: ["#86ddb4", "#54cf97", "#42cb92"], glow: "#42cc9c", base: "#1a965e" },
  front: (id) => (
    <>
      <pattern id={`${id}board`} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M1.5 0V6" stroke="#1d9e64" strokeOpacity=".22" strokeWidth="2" />
      </pattern>
      <path d="M0 61H268V221H0Z" fill={`url(#${id}board)`} />
      <path d="M0 60.5H268" stroke="#178a55" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="1.4 1" />
      <g fill="none" stroke="#157a4c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        {[19, 40, 61].map((x) => (
          <rect key={x} x={x} y="69.5" width="18" height="23" rx="2" />
        ))}
        <path d="M22.5 88.5H33.5M25.5 85V75M23 78L25.5 75 28 78M30.5 85V75M28.5 77.5L30.5 75 33 78" />
        <path d="M45 74H53Q53.5 82 49 82.5 44.5 82 45 74ZM49 82.5V88.5M45.5 88.5H52.5" fill="#157a4c" />
        <path d="M63.5 82.5Q64 76.5 70 76.5T76.5 82.5ZM70 82.5V88Q70 89.5 71.5 89.5T73 88M66 74V72.5M70 74V72.5M74 74V72.5" />
      </g>
    </>
  ),
  over: (id) => (
    <>
      <g data-k="tape">
        <path d="M109.5 25.5H158.5V109.5L157 111 155 109.5 153 111 151 109.5 149 111 147 109.5 145 111 143 109.5 141 111 139 109.5 137 111 135 109.5 133 111 131 109.5 129 111 127 109.5 125 111 123 109.5 121 111 119 109.5 117 111 115 109.5 113 111 111 109.5 109.5 111Z" fill="#d9efe3" fillOpacity=".5" />
        <path d="M112 26V109M156 26V109" stroke="#fff" strokeOpacity=".3" />
      </g>
      <clipPath id={`${id}icon`}>
        <rect x="170" y="104" width="14.5" height="14.5" rx="1.5" />
      </clipPath>
      <clipPath id={`${id}bars`}>
        <path d="M168 153H249V171.5H168Z" />
      </clipPath>
      <g transform="rotate(1.7 208 138)">
        <g data-k="label">
          <rect x="165" y="101.5" width="87" height="76.5" rx="1.5" fill="#0e6b40" opacity=".3" />
          <rect x="165" y="99.5" width="87" height="76.5" rx="1.5" fill="#fdfdfb" />
          <rect x="170" y="104" width="14.5" height="14.5" rx="1.5" fill="#1b1d1f" />
          <g clipPath={`url(#${id}icon)`}>
            <path data-k="arrow" d="M177.25 106.5V113.5M174.5 111L177.25 113.8 180 111" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="M173 116H181.5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
          <g fill="#1b1d1f">
            <text x="188.5" y="111" fontSize="6.5" fontWeight="800" letterSpacing=".8">EXPRESS</text>
            <text x="188.5" y="116.5" fontSize="3" letterSpacing=".6">1 OF 1 · 12 GB</text>
            <text x="169.5" y="126.5" fontSize="2.7" fillOpacity=".6">FROM</text>
            <text x="169.5" y="131.5" fontSize="4.3" fontWeight="600">the internet</text>
            <text x="169.5" y="138.5" fontSize="2.7" fillOpacity=".6">SHIP TO</text>
            <text x="169.5" y="148" fontSize="9" fontWeight="700" letterSpacing="-.3" style={{ fontFamily: MONO }}>~/Downloads</text>
            <text x="169.5" y="173.5" fontSize="2.8" style={{ fontFamily: MONO }}>DL 0258 7731 0042 88</text>
          </g>
          <path d="M169.5 121.5H248M169.5 152H248" stroke="#1b1d1f" strokeWidth=".6" />
          <g clipPath={`url(#${id}bars)`}>
            <path d={BARS} fill="#1b1d1f" />
            <path data-k="scan" d="M168 153V171.5" stroke="#ff3b30" strokeWidth="1.6" opacity="0" />
          </g>
        </g>
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("arrow"), { y: 13, duration: 0.25, ease: "power2.in" }, 0)
      .set(k("arrow"), { y: -13 }, 0.26)
      .to(k("arrow"), { y: 0, duration: 0.35, ease: "bounce.out" }, 0.3)
      .to(k("arrow"), { y: 13, duration: 0.25, ease: "power2.in" }, 0.75)
      .set(k("arrow"), { y: -13 }, 1.01)
      .to(k("arrow"), { y: 0, duration: 0.35, ease: "bounce.out" }, 1.05)
      .to(k("tape"), { scaleY: 0.4, svgOrigin: "134 25.5", duration: 0.3 }, 0)
      .to(k("tape"), { scaleY: 1, duration: 0.55, ease: "power3.out" }, 0.45)
      .to(k("label"), { scale: 1.06, transformOrigin: "50% 50%", duration: 0.3 }, 0.4)
      .to(k("label"), { scale: 1, duration: 0.2, ease: "power3.in" }, 0.9)
      .to(k("scan"), { opacity: 0.9, duration: 0.1 }, 1.3)
      .to(k("scan"), { x: 81, duration: 0.55, repeat: 1, yoyo: true, ease: "sine.inOut" }, 1.35)
      .to(k("scan"), { opacity: 0, duration: 0.1 }, 2.45);
  },
});

/* ── Notes ─────────────────────────────────────────────────────────────── */

/** Written down before it is gone. */
export const NotesFolder = pocket({
  name: "Notes",
  detail: "31 notes",
  tone: { back: ["#02aea6", "#00a29a"], pane: ["#52c5bd", "#19b0a7", "#0ca6a3"], glow: "#12a5ad", base: "#00736f" },
  front: (id) => (
    <>
      <path d="M0 78.5H268" stroke="#04736e" strokeOpacity=".7" strokeDasharray="1.4 1.6" />
      <path d="M0 88H268" stroke="#04736e" strokeOpacity=".45" />
      <path d={range(7).map((i) => `M0 ${107.5 + i * 19.5}H268`).join("")} stroke="#1779a5" strokeOpacity=".35" strokeWidth=".8" />
      <clipPath id={`${id}pen`}>
        <rect data-k="pen" x="162" y="104" width="92" height="34" />
      </clipPath>
      <g clipPath={`url(#${id}pen)`}>
        <text x="166" y="127" fontSize="18.5" fontWeight="700" fill="#1a3f9c" transform="rotate(-3 207 122)" style={{ fontFamily: HAND }}>don&apos;t forget!!</text>
      </g>
    </>
  ),
  over: () => (
    <>
      {range(23).map((index) => {
        const x = 26 + index * 9.35;
        return (
          <g key={index} data-k="ring" fill="none" strokeLinecap="round">
            <ellipse cx={x} cy="65.5" rx="1.7" ry="1.2" fill="#04625e" />
            <path d={`M${x} 65.5C${x + 5} 64 ${x + 6.5} 51 ${x + 4} 51S${x - 1} 57 ${x + 0.5} 62`} stroke="#0a5f5b" strokeOpacity=".5" strokeWidth="1.8" transform="translate(.6 .8)" />
            <path d={`M${x} 65.5C${x + 5} 64 ${x + 6.5} 51 ${x + 4} 51S${x - 1} 57 ${x + 0.5} 62`} stroke="#eef7f6" strokeWidth="1.5" />
          </g>
        );
      })}
      <g data-k="pencil" opacity="0">
        <path d="M168 126L170.5 118.5 189 99 194 104 175.5 123.5Z" fill="#f5c443" />
        <path d="M168 126L170.5 118.5 175.5 123.5Z" fill="#f6dfb8" />
        <path d="M168 126L169 123 171 125Z" fill="#1a3f9c" />
        <path d="M186.5 101.7L189 99 194 104 191.5 106.6Z" fill="#ee7f86" />
      </g>
    </>
  ),
  story: (tl, k) => {
    tl.to(k("ring"), { y: -2.5, duration: 0.16, stagger: { each: 0.03, yoyo: true, repeat: 1 }, ease: "sine.inOut" }, 0)
      .to(k("pen"), { attr: { width: 0 }, duration: 0.25 }, 0)
      .to(k("pencil"), { opacity: 1, duration: 0.2 }, 0.2)
      .to(k("pen"), { attr: { width: 92 }, duration: 1.5, ease: "none" }, 0.45)
      .to(k("pencil"), { x: 84, duration: 1.5, ease: "none" }, 0.45)
      .to(k("pencil"), { y: -5, duration: 0.1, repeat: 14, yoyo: true, ease: "sine.inOut" }, 0.45)
      .to(k("pencil"), { opacity: 0, y: -12, duration: 0.3 }, 2)
      .set(k("pencil"), { x: 0, y: 0 }, 2.31);
  },
});
