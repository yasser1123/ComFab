/**
 * Draws the pictures of the demo catalogue into public/catalogue/.
 *
 *   npx tsx scripts/draw-catalogue.ts
 *
 * The shop has no photographs yet. Until it does, these say plainly what each
 * garment is, and they belong to this project. Real photographs replace them
 * through the admin panel, one product at a time.
 *
 * Every picture is 800 x 1000, the 4:5 shape the product page uses.
 */

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const WIDTH = 800;
const HEIGHT = 1000;
const OUT = path.resolve("public/catalogue");

// ─── Paths ───────────────────────────────────────────────────────────────────

type Line = [x: number, y: number];
type Curve = [x1: number, y1: number, x2: number, y2: number, x: number, y: number];
type Segment = Line | Curve;

const mirror = (x: number) => WIDTH - x;

/**
 * A closed outline that is the same on both sides.
 *
 * Give the right half only, from the top of the centre line to its foot. The
 * left half is the same walk backwards, with x flipped.
 */
function symmetric(start: Line, right: Segment[]): string {
  const end = (segment: Segment) => segment.slice(-2) as Line;
  const parts = [`M ${start.join(" ")}`];

  for (const segment of right) {
    parts.push(`${segment.length === 2 ? "L" : "C"} ${segment.join(" ")}`);
  }

  for (let i = right.length - 1; i >= 0; i--) {
    const segment = right[i];
    const [x, y] = i === 0 ? start : end(right[i - 1]);
    if (segment.length === 2) {
      parts.push(`L ${mirror(x)} ${y}`);
    } else {
      const [x1, y1, x2, y2] = segment;
      parts.push(`C ${mirror(x2)} ${y2} ${mirror(x1)} ${y1} ${mirror(x)} ${y}`);
    }
  }

  return `${parts.join(" ")} Z`;
}

/** The same drawing on both sides of the centre line. */
const both = (drawing: string) =>
  `${drawing}<g transform="translate(${WIDTH} 0) scale(-1 1)">${drawing}</g>`;

// ─── Materials ───────────────────────────────────────────────────────────────

interface Fabric {
  light: string;
  base: string;
  dark: string;
  seam: string;
}

const SAND: Fabric = { light: "#f0dac6", base: "#e0bfa3", dark: "#c79e7e", seam: "#a97f60" };
const TEAL: Fabric = { light: "#7fcfcb", base: "#3fa9a6", dark: "#257f7e", seam: "#175f5f" };
const NIGHT: Fabric = { light: "#6a6f94", base: "#434866", dark: "#2b2f49", seam: "#1d2035" };
const PLUM: Fabric = { light: "#a98be0", base: "#7f5cc4", dark: "#5b3d99", seam: "#432b75" };

/** The unfinished figure that wears the garment. */
const FIGURE = "#e9ecf2";
const FIGURE_EDGE = "#d3d9e4";

/** A piece of fabric: shaded across, with a faint knit, and a soft edge. */
const cloth = (d: string, fabric: Fabric, id: string) => `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.15">
      <stop offset="0" stop-color="${fabric.dark}"/>
      <stop offset="0.22" stop-color="${fabric.base}"/>
      <stop offset="0.45" stop-color="${fabric.light}"/>
      <stop offset="0.72" stop-color="${fabric.base}"/>
      <stop offset="1" stop-color="${fabric.dark}"/>
    </linearGradient>
  </defs>
  <path d="${d}" fill="url(#${id})"/>
  <path d="${d}" fill="url(#knit)"/>
  <path d="${d}" fill="none" stroke="${fabric.seam}" stroke-opacity="0.55" stroke-width="3" stroke-linejoin="round"/>`;

const seam = (d: string, fabric: Fabric, width = 3) =>
  `<path d="${d}" fill="none" stroke="${fabric.seam}" stroke-opacity="0.6" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="1 9"/>`;

/** An elastic band: a strip a shade darker than the garment. */
const band = (d: string, fabric: Fabric, width = 26) =>
  `<path d="${d}" fill="none" stroke="${fabric.dark}" stroke-width="${width}" stroke-opacity="0.75"/>`;

const zip = (x: number, top: number, bottom: number) => `
  <path d="M ${x} ${top} V ${bottom}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="16"/>
  <path d="M ${x} ${top} V ${bottom}" stroke="#5c6275" stroke-width="7" stroke-dasharray="4 4"/>
  <rect x="${x - 9}" y="${top}" width="18" height="34" rx="7" fill="#c3c9d6" stroke="#8b92a5" stroke-width="2"/>`;

const figure = (d: string) =>
  `<path d="${d}" fill="${FIGURE}" stroke="${FIGURE_EDGE}" stroke-width="3" stroke-linejoin="round"/>`;

// ─── Figures ─────────────────────────────────────────────────────────────────

/** Neck, shoulders and trunk, for what is worn on the upper body. */
const trunk = figure(
  symmetric([400, 95], [
    [440, 95, 458, 110, 458, 150],
    [458, 215, 470, 232, 540, 256],
    [610, 280, 640, 318, 648, 400],
    [655, 470, 668, 560, 676, 640],
    [660, 652, 640, 655, 620, 650],
    [606, 570, 592, 500, 578, 440],
    [566, 540, 548, 610, 552, 700],
    [556, 790, 580, 850, 586, 930],
    [400, 930],
  ])
);

/** From the waist down. `open` is the space between the legs. */
const legs = figure(
  symmetric([400, 60], [
    [500, 60],
    [506, 130, 560, 190, 566, 280],
    [574, 420, 536, 520, 526, 600],
    [534, 690, 516, 780, 500, 860],
    [506, 890, 548, 905, 552, 930],
    [548, 946, 470, 946, 446, 940],
    [440, 900, 446, 780, 440, 690],
    [446, 600, 430, 500, 420, 380],
    [412, 330, 406, 320, 400, 318],
  ])
);

const head = figure(
  `${symmetric([400, 130], [
    [540, 130, 580, 240, 572, 380],
    [566, 500, 500, 610, 456, 632],
    [456, 700, 462, 730, 540, 760],
    [640, 790, 690, 840, 700, 940],
    [400, 940],
  ])}`
);

// ─── Garments ────────────────────────────────────────────────────────────────

const vest = symmetric([400, 262], [
  [430, 262, 456, 246, 470, 226],
  [520, 246, 600, 270, 632, 330],
  [646, 380, 650, 420, 654, 462],
  [630, 474, 604, 474, 586, 466],
  [574, 540, 552, 610, 556, 700],
  [558, 760, 570, 800, 576, 850],
  [500, 868, 440, 868, 400, 868],
]);

const bodysuit = symmetric([400, 360], [
  [440, 356, 470, 320, 482, 240],
  [520, 250],
  [522, 300, 540, 340, 562, 366],
  [566, 420, 546, 450, 544, 500],
  [546, 560, 568, 590, 574, 650],
  [578, 740, 556, 830, 548, 910],
  [500, 922, 460, 922, 430, 912],
  [430, 820, 428, 740, 416, 680],
  [410, 668, 404, 664, 400, 664],
]);

const corset = symmetric([400, 330], [
  [470, 330, 520, 322, 560, 306],
  [566, 380, 540, 430, 536, 490],
  [540, 560, 572, 620, 584, 700],
  [520, 726, 460, 734, 400, 734],
]);

const shorts = symmetric([400, 150], [
  [460, 150, 500, 144, 520, 136],
  [520, 220, 584, 290, 592, 400],
  [600, 520, 586, 640, 578, 760],
  [530, 776, 480, 776, 436, 764],
  [434, 660, 430, 560, 414, 480],
  [408, 468, 404, 466, 400, 466],
]);

const tights = symmetric([400, 64], [
  [450, 64, 490, 60, 504, 56],
  [510, 130, 566, 190, 572, 280],
  [580, 420, 542, 520, 532, 600],
  [540, 690, 522, 780, 506, 858],
  [512, 888, 556, 902, 560, 930],
  [552, 952, 466, 952, 440, 944],
  [434, 900, 440, 780, 434, 690],
  [440, 600, 424, 500, 414, 384],
  [408, 336, 404, 326, 400, 324],
]);

const stocking = (topOuter: Line, topInner: Line, outer: Segment[], inner: Segment[]) =>
  [
    `M ${topOuter.join(" ")}`,
    ...outer.map((s) => `${s.length === 2 ? "L" : "C"} ${s.join(" ")}`),
    ...inner.map((s) => `${s.length === 2 ? "L" : "C"} ${s.join(" ")}`),
    `L ${topInner.join(" ")} Z`,
  ].join(" ");

const FOOT_OUTER: Segment[] = [
  [540, 690, 522, 780, 506, 858],
  [512, 888, 556, 902, 560, 930],
  [552, 952, 466, 952, 440, 944],
];

const kneeStocking = stocking([534, 584], [434, 590], [...FOOT_OUTER], [
  [434, 900, 440, 780, 434, 690],
  [434, 650, 436, 620, 434, 590],
]);

const thighStocking = stocking(
  [566, 400],
  [418, 416],
  [[556, 480, 538, 540, 534, 600], ...FOOT_OUTER],
  [
    [434, 900, 440, 780, 434, 690],
    [438, 600, 428, 500, 418, 416],
  ]
);

const bra = symmetric([400, 470], [
  [420, 440, 440, 420, 452, 380],
  [462, 320, 470, 280, 476, 236],
  [520, 252],
  [524, 310, 540, 360, 572, 392],
  [580, 440, 578, 490, 570, 540],
  [510, 560, 450, 566, 400, 566],
]);

const mask = symmetric([400, 122], [
  [548, 122, 590, 236, 580, 380],
  [574, 506, 506, 616, 460, 640],
  [440, 652, 420, 656, 400, 656],
]);

const belt = symmetric([400, 400], [
  [470, 400, 540, 392, 590, 372],
  [600, 420, 604, 480, 600, 540],
  [540, 566, 470, 576, 400, 576],
]);

const HAND = `
  M 330 930 C 326 860 318 800 306 740 C 296 690 262 640 236 590
  C 224 562 256 540 280 560 C 304 584 326 614 344 636
  C 338 540 330 430 330 330 C 330 292 378 292 380 330 L 388 520
  C 390 420 392 330 396 250 C 398 212 446 212 446 250 L 446 520
  C 452 430 462 350 470 280 C 476 244 520 250 518 288 L 504 540
  C 514 480 528 420 542 372 C 552 340 592 352 586 386
  C 572 470 566 560 556 640 C 548 730 520 820 516 930 Z`;

const GLOVE = `
  M 330 900 C 326 850 318 800 306 740 C 298 700 276 662 256 628
  L 306 590 C 320 606 332 622 344 636 C 340 570 336 500 333 430
  L 383 430 L 388 520 L 392 372 L 446 372 L 446 520 L 459 390
  L 511 394 L 504 540 L 522 462 L 573 474 C 566 530 562 590 556 640
  C 550 720 526 810 518 900 Z`;

const ARM_SLEEVE = `
  M 292 138 C 340 112 420 112 468 138 C 480 260 470 380 480 470
  C 500 590 520 700 520 812 C 486 828 442 828 410 812
  C 402 700 372 600 336 500 C 306 400 288 260 292 138 Z`;

const ARM = `
  M 270 40 C 340 20 430 20 490 40 C 496 220 480 360 490 470
  C 510 590 530 700 530 830 C 536 870 560 900 552 946
  L 392 946 C 396 900 404 870 400 826 C 392 700 362 600 326 500
  C 290 390 270 220 270 40 Z`;

// ─── Pictures ────────────────────────────────────────────────────────────────

interface Picture {
  name: string;
  background: [string, string];
  draw: () => string;
}

const COOL: [string, string] = ["#f4fbfb", "#d5ecec"];
const LILAC: [string, string] = ["#faf8ff", "#e2d9f6"];
const WARM: [string, string] = ["#fdfaf6", "#f1e3d5"];
const SKY: [string, string] = ["#f7f9fd", "#dbe4f3"];

const PICTURES: Picture[] = [
  {
    name: "burn-vest",
    background: WARM,
    draw: () => `${trunk}${cloth(vest, SAND, "f")}
      ${zip(400, 268, 846)}
      ${both(seam("M 470 226 C 480 320 500 400 498 520 C 496 640 512 740 518 856", SAND))}
      ${both(band("M 588 456 C 606 464 630 464 652 452", SAND, 16))}
      ${band("M 226 842 C 320 860 480 860 574 842", SAND, 18)}`,
  },
  {
    name: "burn-arm-sleeve",
    background: COOL,
    draw: () => `${figure(ARM)}${cloth(ARM_SLEEVE, TEAL, "f")}
      ${band("M 294 160 C 342 134 420 134 468 160", TEAL, 44)}
      ${band("M 412 800 C 444 814 486 814 518 800", TEAL, 20)}
      ${seam("M 380 190 C 376 320 384 420 408 520 C 440 620 458 700 464 790", TEAL)}`,
  },
  {
    name: "burn-glove",
    background: WARM,
    draw: () => `${figure(HAND)}${cloth(GLOVE, SAND, "f")}
      ${both("")}
      ${seam("M 344 636 C 360 700 380 760 384 880", SAND)}
      ${seam("M 388 520 C 392 580 398 640 400 700", SAND)}
      ${seam("M 446 520 C 450 580 452 640 450 700", SAND)}
      ${seam("M 504 540 C 498 600 494 650 490 700", SAND)}
      <path d="M 322 838 C 380 858 460 858 524 838 L 520 890 C 460 906 384 906 328 890 Z" fill="${SAND.dark}"/>
      <rect x="452" y="848" width="58" height="40" rx="8" fill="#ffffff" fill-opacity="0.45"/>`,
  },
  {
    name: "burn-face-mask",
    background: SKY,
    draw: () => {
      const eye = "M 432 326 C 452 300 508 300 526 326 C 508 352 452 352 432 326 Z";
      const hole = `fill="${FIGURE}" stroke="${SAND.seam}" stroke-opacity="0.6" stroke-width="4"`;
      return `${head}${cloth(mask, SAND, "f")}
        ${both(`<path d="${eye}" ${hole}/>`)}
        <path d="M 400 380 C 424 420 442 448 426 466 C 412 476 388 476 374 466 C 358 448 376 420 400 380 Z" ${hole}/>
        <path d="M 336 540 C 366 516 434 516 464 540 C 440 570 360 570 336 540 Z" ${hole}/>
        ${both(seam("M 400 122 C 440 170 460 230 462 292", SAND))}
        ${both(seam("M 540 330 C 560 330 572 330 582 330", SAND))}
        ${both(seam("M 466 560 C 500 556 530 520 552 470", SAND))}`;
    },
  },
  {
    name: "lipo-bodysuit",
    background: LILAC,
    draw: () => `${trunk}${both(figure("M 430 800 L 552 800 L 536 960 L 438 960 Z"))}
      ${cloth(bodysuit, NIGHT, "f")}
      ${both(seam("M 502 262 C 500 360 470 420 466 500 C 464 580 484 630 486 700 C 488 790 482 860 480 914", NIGHT))}
      ${both(band("M 432 896 C 470 906 510 906 548 894", NIGHT, 22))}
      ${both(`<rect x="480" y="286" width="42" height="16" rx="5" fill="#c3c9d6"/>`)}
      ${zip(400, 368, 640)}`,
  },
  {
    name: "abdominal-corset",
    background: LILAC,
    draw: () => {
      const hooks = Array.from({ length: 9 }, (_, i) => {
        const y = 368 + i * 40;
        return `<path d="M 382 ${y} h 14 M 404 ${y} h 14" stroke="#d6dbe6" stroke-width="7" stroke-linecap="round"/>`;
      }).join("");
      return `${trunk}${cloth(corset, PLUM, "f")}
        ${both(seam("M 460 330 C 458 420 450 460 450 500 C 452 580 474 650 480 726", PLUM, 4))}
        ${both(seam("M 514 320 C 514 400 498 450 496 496 C 500 570 528 640 538 714", PLUM, 4))}
        <path d="M 400 334 V 732" stroke="${PLUM.seam}" stroke-width="44" stroke-opacity="0.35"/>
        ${hooks}
        ${band("M 238 322 C 330 346 470 346 562 322", PLUM, 16)}
        ${band("M 216 690 C 320 724 480 724 584 690", PLUM, 18)}`;
    },
  },
  {
    name: "compression-shorts",
    background: COOL,
    draw: () => `${legs}${cloth(shorts, TEAL, "f")}
      ${band("M 280 164 C 340 178 460 178 520 164", TEAL, 46)}
      ${both(band("M 436 742 C 480 756 530 756 580 742", TEAL, 34))}
      ${both(seam("M 470 196 C 480 300 516 360 520 470 C 524 580 512 660 508 740", TEAL))}
      ${seam("M 400 190 V 462", TEAL)}`,
  },
  {
    name: "chin-strap",
    background: SKY,
    draw: () => {
      const strap = `
        M 400 604 C 446 604 486 580 516 536 C 552 480 570 420 574 350
        C 576 250 520 150 400 118 L 400 176 C 476 198 520 270 516 350
        C 512 372 506 392 498 410 C 480 452 440 470 400 470 Z`;
      return `${head}
        ${both(`<path d="M 572 330 C 606 316 616 380 584 420 C 576 428 568 424 566 416 Z" fill="${FIGURE}" stroke="${FIGURE_EDGE}" stroke-width="3"/>`)}
        ${both(`<path d="${strap}" fill="${SAND.base}" stroke="${SAND.seam}" stroke-opacity="0.55" stroke-width="3"/><path d="${strap}" fill="url(#knit)"/>`)}
        <path d="M 400 476 C 440 474 474 460 494 424 C 486 520 446 584 400 590 C 354 584 314 520 306 424 C 326 460 360 474 400 476 Z" fill="${SAND.light}" fill-opacity="0.7"/>
        ${both(seam("M 400 132 C 500 164 556 250 552 350 C 548 430 520 520 470 566", SAND))}
        ${both(`<rect x="512" y="262" width="46" height="66" rx="10" fill="${SAND.dark}" transform="rotate(-6 535 295)"/>`)}`;
    },
  },
  {
    name: "post-op-bra",
    background: LILAC,
    draw: () => {
      const hooks = Array.from({ length: 5 }, (_, i) => {
        const y = 484 + i * 17;
        return `<path d="M 388 ${y} h 24" stroke="#e6e9f1" stroke-width="6" stroke-linecap="round"/>`;
      }).join("");
      return `${trunk}${cloth(bra, PLUM, "f")}
        ${both(seam("M 498 246 C 494 330 480 420 440 470 C 426 486 412 496 400 500", PLUM))}
        ${both(seam("M 470 420 C 510 400 548 410 572 440", PLUM))}
        ${band("M 232 526 C 320 552 480 552 568 526", PLUM, 34)}
        ${hooks}
        ${both(`<rect x="478" y="286" width="42" height="16" rx="5" fill="#c3c9d6" transform="rotate(4 499 294)"/>`)}`;
    },
  },
  {
    name: "knee-high-stockings",
    background: WARM,
    draw: () => `${legs}
      ${cloth(kneeStocking, SAND, "r")}
      <g transform="translate(800 0) scale(-1 1)">${cloth(kneeStocking, SAND, "l")}</g>
      ${both(band("M 434 606 C 466 616 502 614 534 602", SAND, 32))}
      ${both(`<path d="M 446 868 C 462 884 486 886 506 872" stroke="${SAND.dark}" stroke-width="20" fill="none" stroke-opacity="0.6"/>`)}
      ${both(seam("M 486 632 C 490 700 480 780 474 850", SAND))}`,
  },
  {
    name: "thigh-high-stockings",
    background: SKY,
    draw: () => `${legs}
      ${cloth(thighStocking, NIGHT, "r")}
      <g transform="translate(800 0) scale(-1 1)">${cloth(thighStocking, NIGHT, "l")}</g>
      ${both(`<path d="M 423 440 C 466 452 516 446 555 426" stroke="${NIGHT.light}" stroke-width="38" fill="none"/>`)}
      ${both(`<path d="M 424 440 C 466 452 516 446 554 426" stroke="#ffffff" stroke-opacity="0.35" stroke-width="5" fill="none" stroke-dasharray="6 8"/>`)}
      ${both(seam("M 494 470 C 492 600 488 740 474 860", NIGHT))}`,
  },
  {
    name: "compression-tights",
    background: LILAC,
    draw: () => `${cloth(tights, NIGHT, "f")}
      ${band("M 296 84 C 350 96 450 96 504 84", NIGHT, 50)}
      ${both(seam("M 460 114 C 470 220 500 290 500 380 C 498 480 484 560 484 640 C 488 730 478 800 474 860", NIGHT))}
      ${seam("M 400 112 V 318", NIGHT)}
      ${both(`<path d="M 446 868 C 462 884 486 886 506 872" stroke="${NIGHT.seam}" stroke-width="20" fill="none" stroke-opacity="0.6"/>`)}`,
  },
  {
    name: "soft-neck-collar",
    background: COOL,
    draw: () => {
      const collar = symmetric([400, 640], [
        [452, 640, 500, 616, 524, 578],
        [552, 600, 560, 660, 548, 726],
        [520, 772, 460, 796, 400, 796],
      ]);
      return `${head}${cloth(collar, TEAL, "f")}
        ${band("M 268 612 C 300 652 350 672 400 672 C 450 672 500 652 532 612", TEAL, 10)}
        ${band("M 260 710 C 300 754 350 766 400 766 C 450 766 500 754 540 710", TEAL, 10)}
        ${both(seam("M 470 640 C 480 690 480 730 474 778", TEAL))}`;
    },
  },
  {
    name: "rigid-neck-collar",
    background: SKY,
    draw: () => {
      const shell = symmetric([400, 604], [
        [450, 604, 500, 560, 526, 500],
        [566, 530, 572, 640, 556, 740],
        [540, 790, 470, 826, 400, 826],
      ]);
      return `${head}
        <path d="${shell}" fill="#ffffff" stroke="#b7c0d1" stroke-width="4"/>
        <path d="${symmetric([400, 596], [
          [450, 596, 502, 552, 528, 494],
          [546, 506, 552, 520, 554, 536],
          [524, 596, 460, 640, 400, 640],
        ])}" fill="${TEAL.light}" stroke="${TEAL.dark}" stroke-width="3"/>
        <ellipse cx="400" cy="722" rx="44" ry="38" fill="${FIGURE}" stroke="#b7c0d1" stroke-width="5"/>
        ${both(`<path d="M 540 612 C 600 604 616 700 552 720 Z" fill="${TEAL.base}" stroke="${TEAL.dark}" stroke-width="3"/>`)}
        ${both(`<circle cx="506" cy="660" r="9" fill="#b7c0d1"/><circle cx="496" cy="748" r="9" fill="#b7c0d1"/>`)}
        <path d="M 270 772 C 320 810 360 822 400 822 C 440 822 480 810 530 772" fill="none" stroke="${TEAL.base}" stroke-width="16"/>`;
    },
  },
  {
    name: "hernia-belt",
    background: WARM,
    draw: () => `${trunk}
      <g transform="translate(0 210)">${cloth(belt, SAND, "f")}
        ${band("M 206 398 C 300 420 500 420 594 398", SAND, 10)}
        ${band("M 202 530 C 300 558 500 558 598 530", SAND, 10)}
        <rect x="330" y="386" width="140" height="196" rx="26" fill="${SAND.dark}" fill-opacity="0.85"/>
        <rect x="350" y="406" width="100" height="156" rx="18" fill="${SAND.light}" fill-opacity="0.5"/>
      </g>`,
  },
];

function page({ background: [top, bottom], draw }: Picture): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.45" r="0.55">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="knit" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <path d="M 0 0 V 7" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2"/>
    </pattern>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#background)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
  <ellipse cx="400" cy="958" rx="230" ry="20" fill="#3b4260" fill-opacity="0.18" filter="url(#shadow)"/>
  ${draw()}
</svg>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });

  for (const picture of PICTURES) {
    const file = path.join(OUT, `${picture.name}.webp`);
    const { size } = await sharp(Buffer.from(page(picture)))
      .webp({ quality: 84 })
      .toFile(file);
    console.log(`${picture.name}.webp  ${Math.round(size / 1024)} KB`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
