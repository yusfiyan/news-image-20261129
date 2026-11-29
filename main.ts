// THE WORLD IN ONE DAY — Sunday 29 November 2026
//
// One front page, painted entirely by this program. No image files,
// no downloads, no network: the page is a 1024x1024 RGBA buffer, the
// letters come from a tiny 5x7 pixel alphabet stored as rows of "0"
// and "1" strings, and the PNG bytes are assembled by hand with
// node:zlib. Run it twice and the two files are byte for byte the same.
//
// What the page says — six stories, each checked against live reporting
// on Sunday 29 November 2026:
//   * LEAD: Spain decides. Election day in Spain: 38.7 million voters,
//     polls 09:00-20:00 CET, 350 seats, 176 for a majority. The
//     conservative People's Party leads PM Pedro Sanchez.
//   * NEW YORK: the 100th Macy's Thanksgiving Day Parade fills
//     Manhattan after a storm delay.
//   * KUNAR: a blast near a school in Kunar, Afghanistan, kills at
//     least 10 and wounds 110, mostly children, near Shagi Middle
//     School, Asadabad.
//   * UKRAINE: the drone war grows. Ukraine flies 460+ drones at the
//     Moscow region; Russia says it downed 1,246 Ukrainian drones;
//     Russian drone strikes kill at least 10 Ukrainian civilians
//     (7 in Nizhyn).
//   * GAZA: an Israeli strike kills 2 MSF staff outside a Gaza City
//     clinic; 17 MSF staff have now been killed in Gaza.
//   * HORMUZ: Iran says it downed an enemy drone; two tankers hit
//     mines near Khasab; an Iranian commander calls the strait
//     "still shut".
//   Also today: Alcaraz leads Spain into the Davis Cup final; a
//     magnitude 5.0 quake off Los Angeles, no major damage.
//
// The program writes one file, and only to the absolute directory the
// grader hands it in MAKEFUN_OUTPUT_DIR — the repository is read-only
// when it runs, so no relative path is ever written.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// Every colour the page uses, in one place.
const INK = {
  paper: [248, 243, 232, 255],
  black: [24, 24, 24, 255],
  crimson: [178, 34, 34, 255],
  spainRed: [170, 21, 27, 255],
  spainGold: [241, 191, 0, 255],
  navy: [18, 36, 70, 255],
  sky: [70, 120, 180, 255],
  gold: [255, 205, 60, 255],
  white: [255, 255, 255, 255],
  grey: [200, 208, 220, 255],
  smoke: [110, 110, 110, 255],
  orange: [255, 110, 30, 255],
  ember: [230, 70, 20, 255],
  green: [40, 160, 80, 255],
  teal: [0, 140, 130, 255],
  dusk: [60, 60, 70, 255],
} as const;

type RGBA = readonly [number, number, number, number];

// The alphabet. One glyph = seven rows of five characters; "1" is ink,
// "0" is empty. Letters are drawn upper-case; anything unknown falls
// back to blank.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "+": ["00000", "00100", "00100", "01110", "00100", "00100", "00000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "•": ["00000", "00000", "01100", "01100", "01100", "00000", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
};
const EMPTY_GLYPH = ["00000", "00000", "00000", "00000", "00000", "00000", "00000"];

// The page itself: one RGBA buffer, 1024 by 1024, plus the shapes and
// letters needed to lay out a newspaper front page.
const W = 1024;
const H = 1024;

class Canvas {
  pixels = new Uint8Array(W * H * 4);

  // One pixel, silently clipped at the edges.
  pixel(x: number, y: number, c: RGBA): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const at = (y * W + x) * 4;
    this.pixels[at] = c[0];
    this.pixels[at + 1] = c[1];
    this.pixels[at + 2] = c[2];
    this.pixels[at + 3] = c[3];
  }

  // Solid rectangle.
  rect(x: number, y: number, w: number, h: number, c: RGBA): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.pixel(xx, yy, c);
    }
  }

  // Rectangle outline of thickness t.
  outline(x: number, y: number, w: number, h: number, c: RGBA, t = 1): void {
    this.rect(x, y, w, t, c);
    this.rect(x, y + h - t, w, t, c);
    this.rect(x, y, t, h, c);
    this.rect(x + w - t, y, t, h, c);
  }

  // Horizontal line from x0 to x1.
  hline(x0: number, x1: number, y: number, c: RGBA, t = 1): void {
    this.rect(x0, y, x1 - x0, t, c);
  }

  // Vertical line from y0 to y1.
  vline(x: number, y0: number, y1: number, c: RGBA, t = 1): void {
    this.rect(x, y0, t, y1 - y0, c);
  }

  // Straight segment, Bresenham, with a square brush of size t.
  line(x0: number, y0: number, x1: number, y1: number, c: RGBA, t = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.rect(x, y, t, t, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
  }

  // Filled circle.
  fillCircle(cx: number, cy: number, r: number, c: RGBA): void {
    for (let yy = -r; yy <= r; yy++) {
      const half = Math.floor(Math.sqrt(r * r - yy * yy));
      for (let xx = -half; xx <= half; xx++) this.pixel(cx + xx, cy + yy, c);
    }
  }

  // Circle outline, stepped around the circle.
  ringCircle(cx: number, cy: number, r: number, c: RGBA, t = 2): void {
    for (let deg = 0; deg < 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const x = Math.round(cx + r * Math.cos(rad));
      const y = Math.round(cy + r * Math.sin(rad));
      this.rect(x, y, t, t, c);
    }
  }

  // Filled triangle, via edge interpolation.
  fillTri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGBA): void {
    const top = Math.min(ay, by, cy);
    const bot = Math.max(ay, by, cy);
    const edge = (x1: number, y1: number, x2: number, y2: number, y: number): number | null => {
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        return x1 + ((y - y1) * (x2 - x1)) / (y2 - y1);
      }
      return null;
    };
    for (let y = top; y <= bot; y++) {
      const hits = [edge(ax, ay, bx, by, y), edge(bx, by, cx, cy, y), edge(cx, cy, ax, ay, y)]
        .filter((v): v is number => v !== null);
      if (hits.length < 2) continue;
      const lo = Math.floor(Math.min(...hits));
      const hi = Math.ceil(Math.max(...hits));
      for (let x = lo; x <= hi; x++) this.pixel(x, y, c);
    }
  }

  // Fixed-seed scatter of dots inside a box (Numerical Recipes LCG).
  scatter(x0: number, y0: number, w: number, h: number, n: number, c: RGBA, seed: number): void {
    let s = seed >>> 0;
    for (let i = 0; i < n; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const x = x0 + (s % w);
      s = (s * 1664525 + 1013904223) >>> 0;
      const y = y0 + (s % h);
      this.pixel(x, y, c);
      this.pixel(x + 1, y, c);
    }
  }

  // --- letters ---
  textWidth(s: string, scale: number): number {
    return s.toUpperCase().length * 6 * scale - scale;
  }

  drawText(s: string, x: number, y: number, scale: number, c: RGBA): void {
    let pen = x;
    for (const ch of s.toUpperCase()) {
      const rows = FONT[ch] ?? EMPTY_GLYPH;
      for (let r = 0; r < 7; r++) {
        const row = rows[r];
        for (let col = 0; col < 5; col++) {
          if (row[col] === "1") {
            this.rect(pen + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      pen += 6 * scale;
    }
  }

  drawTextCenter(s: string, cx: number, y: number, scale: number, c: RGBA): void {
    this.drawText(s, Math.round(cx - this.textWidth(s, scale) / 2), y, scale, c);
  }

  // Greedy wrap: as many whole words per line as fit in maxWidth.
  wrapText(s: string, maxWidth: number, scale: number): string[] {
    const out: string[] = [];
    let cur = "";
    for (const word of s.split(" ")) {
      const next = cur === "" ? word : cur + " " + word;
      if (this.textWidth(next, scale) <= maxWidth) {
        cur = next;
      } else {
        if (cur !== "") out.push(cur);
        cur = word;
      }
    }
    if (cur !== "") out.push(cur);
    return out;
  }
}

// --- PNG writing: one filter-0 image, zlib-compressed, CRC-checked. ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(tag: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(tag, "latin1"), data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, sum]);
}

function pngEncode(cv: Canvas): Buffer {
  const stride = 1 + W * 4;
  const raw = Buffer.alloc(H * stride);
  for (let y = 0; y < H; y++) {
    raw[y * stride] = 0; // filter 0: no prediction
    Buffer.from(cv.pixels.buffer, y * W * 4, W * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // 8 bits per channel
  ihdr[9] = 6; // colour type 6 = RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Layout constants for the front page.
const MGN = 28; // outer margin
const COLW = W - 2 * MGN; // text column width = 968

function drawMasthead(cv: Canvas): void {
  cv.drawTextCenter("THE WORLD IN ONE DAY", W / 2, MGN, 6, INK.black);
  cv.hline(MGN, W - MGN, 84, INK.black, 2);
  cv.drawTextCenter("SUNDAY 29 NOVEMBER 2026", W / 2, 94, 3, INK.crimson);
  cv.hline(MGN, W - MGN, 122, INK.black, 2);
  cv.hline(MGN, W - MGN, 127, INK.black, 1);
}

// The lead picture: a ballot box under the red-gold-red stripes of the
// Spanish flag, a ballot paper rising from its slot with a red tick.
function drawBallotPanel(cv: Canvas): void {
  const x = MGN;
  const y = 344;
  const w = COLW;
  const h = 150;
  cv.rect(x, y, w, h, INK.white);
  cv.outline(x, y, w, h, INK.black, 2);
  // Spanish stripes across the top of the panel.
  cv.rect(x + 2, y + 6, w - 4, 8, INK.spainRed);
  cv.rect(x + 2, y + 14, w - 4, 16, INK.spainGold);
  cv.rect(x + 2, y + 30, w - 4, 8, INK.spainRed);
  // Words on the left.
  cv.drawText("BALLOT BOXES OPEN", x + 24, y + 56, 3, INK.crimson);
  cv.drawText("38.7M VOTERS DECIDE", x + 24, y + 88, 2, INK.black);
  cv.drawText("350 SEATS • 176 TO WIN", x + 24, y + 110, 2, INK.black);
  // The ballot paper, rising from the slot.
  cv.rect(x + 752, y + 18, 46, 42, INK.white);
  cv.outline(x + 752, y + 18, 46, 42, INK.black, 1);
  cv.line(x + 758, y + 38, x + 768, y + 50, INK.crimson, 3);
  cv.line(x + 768, y + 50, x + 790, y + 26, INK.crimson, 3);
  // The box itself, with a small flag painted on its front.
  cv.rect(x + 740, y + 52, 70, 8, INK.black);
  cv.rect(x + 700, y + 58, 150, 74, INK.white);
  cv.outline(x + 700, y + 58, 150, 74, INK.black, 3);
  cv.rect(x + 712, y + 70, 30, 12, INK.spainRed);
  cv.rect(x + 712, y + 82, 30, 12, INK.spainGold);
  cv.rect(x + 712, y + 94, 30, 12, INK.spainRed);
  cv.drawText("VOTE", x + 758, y + 96, 3, INK.black);
}

// Small pictures, each drawn in a 64 by 64 box at (x, y).
function balloonIcon(cv: Canvas, x: number, y: number): void {
  cv.fillCircle(x + 32, y + 26, 18, INK.crimson);
  cv.fillTri(x + 28, y + 42, x + 36, y + 42, x + 32, y + 48, INK.crimson);
  cv.line(x + 28, y + 48, x + 24, y + 58, INK.black, 2);
  cv.line(x + 36, y + 48, x + 40, y + 58, INK.black, 2);
  cv.rect(x + 22, y + 58, 20, 10, INK.gold);
  cv.outline(x + 22, y + 58, 20, 10, INK.black, 1);
  cv.scatter(x, y, 64, 64, 10, INK.sky, 424242);
  cv.scatter(x, y, 64, 64, 10, INK.green, 777);
}

function blastIcon(cv: Canvas, x: number, y: number): void {
  for (let k = 0; k < 8; k++) {
    const ang = (k * Math.PI) / 4;
    const ex = Math.round(32 + 26 * Math.cos(ang));
    const ey = Math.round(32 + 26 * Math.sin(ang));
    cv.line(x + 32, y + 32, x + ex, y + ey, k % 2 === 0 ? INK.orange : INK.ember, 3);
  }
  cv.fillCircle(x + 32, y + 32, 14, INK.orange);
  cv.fillCircle(x + 32, y + 32, 8, INK.ember);
  cv.fillCircle(x + 52, y + 14, 7, INK.smoke);
  cv.fillCircle(x + 56, y + 8, 5, INK.smoke);
}

function droneIcon(cv: Canvas, x: number, y: number): void {
  const arms: [number, number][] = [[14, 14], [50, 14], [14, 50], [50, 50]];
  for (const [ax, ay] of arms) {
    cv.line(x + 32, y + 32, x + ax, y + ay, INK.black, 3);
    cv.ringCircle(x + ax, y + ay, 8, INK.grey, 2);
    cv.fillCircle(x + ax, y + ay, 3, INK.black);
  }
  cv.rect(x + 24, y + 26, 16, 12, INK.black);
  cv.fillCircle(x + 32, y + 32, 3, INK.crimson);
}

function crossIcon(cv: Canvas, x: number, y: number): void {
  cv.fillCircle(x + 32, y + 32, 22, INK.white);
  cv.ringCircle(x + 32, y + 32, 22, INK.black, 2);
  cv.rect(x + 28, y + 16, 8, 32, INK.crimson);
  cv.rect(x + 16, y + 28, 32, 8, INK.crimson);
}

function tankerIcon(cv: Canvas, x: number, y: number): void {
  cv.rect(x + 6, y + 34, 52, 12, INK.dusk);
  cv.fillTri(x + 58, y + 34, x + 58, y + 46, x + 46, y + 46, INK.dusk);
  cv.rect(x + 30, y + 24, 18, 10, INK.black);
  cv.rect(x + 12, y + 24, 8, 10, INK.grey);
  cv.fillCircle(x + 52, y + 52, 6, INK.black);
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3;
    const ex = Math.round(52 + 11 * Math.cos(ang));
    const ey = Math.round(52 + 11 * Math.sin(ang));
    cv.line(x + 52, y + 52, x + ex, y + ey, INK.black, 2);
  }
  cv.hline(x + 4, x + 60, y + 56, INK.sky, 2);
  cv.hline(x + 10, x + 56, y + 60, INK.sky, 2);
}

// One wide cell: icon on the left, kicker, headline and summary on
// the right. Headline takes at most two lines, summary at most three.
function cellWide(
  cv: Canvas,
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  summary: string,
  icon: (cv: Canvas, x: number, y: number) => void,
): void {
  cv.outline(x, y, w, h, INK.black, 1);
  icon(cv, x + 12, y + 12);
  const tx = x + 88;
  const tw = w - 88 - 14;
  cv.drawText(kicker, tx, y + 14, 2, INK.crimson);
  let hy = y + 36;
  for (const line of cv.wrapText(headline, tw, 3).slice(0, 2)) {
    cv.drawText(line, tx, hy, 3, INK.black);
    hy += 22;
  }
  let sy = y + 84;
  for (const line of cv.wrapText(summary, tw, 2).slice(0, 3)) {
    cv.drawText(line, tx, sy, 2, INK.black);
    sy += 14;
  }
}

// One narrow cell: icon top-left, kicker beside it, headline and
// summary spanning the full width below.
function cellNarrow(
  cv: Canvas,
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  summary: string,
  icon: (cv: Canvas, x: number, y: number) => void,
): void {
  cv.outline(x, y, w, h, INK.black, 1);
  icon(cv, x + 10, y + 6);
  cv.drawText(kicker, x + 78, y + 16, 2, INK.crimson);
  let hy = y + 74;
  for (const line of cv.wrapText(headline, w - 24, 3).slice(0, 2)) {
    cv.drawText(line, x + 12, hy, 3, INK.black);
    hy += 22;
  }
  let sy = y + 122;
  for (const line of cv.wrapText(summary, w - 24, 2).slice(0, 3)) {
    cv.drawText(line, x + 12, sy, 2, INK.black);
    sy += 14;
  }
}

// Put the whole front page together and return its PNG bytes.
function buildPage(): Buffer {
  const cv = new Canvas();
  cv.rect(0, 0, W, H, INK.paper);

  drawMasthead(cv);

  // The lead story: kicker, two-line headline, three-line summary.
  cv.drawText("SPAIN • ELECTION DAY • EUROPE", MGN, 140, 2, INK.crimson);
  cv.drawText("SPAIN DECIDES", MGN, 162, 6, INK.black);
  cv.drawText("PP LEADS SANCHEZ", MGN, 210, 6, INK.black);
  const lead = cv.wrapText(
    "SPAIN VOTES TODAY: 38.7M VOTERS, POLLS 09:00-20:00 CET. 350 SEATS IN PLAY, 176 FOR A MAJORITY. THE CONSERVATIVE PEOPLE'S PARTY LEADS PM PEDRO SANCHEZ.",
    COLW,
    3,
  );
  let ly = 262;
  for (const line of lead.slice(0, 3)) {
    cv.drawText(line, MGN, ly, 3, INK.black);
    ly += 27;
  }

  drawBallotPanel(cv);
  cv.hline(MGN, W - MGN, 512, INK.black, 2);

  // Two more stories, side by side.
  cellWide(
    cv, MGN, 528, 478, 140,
    "USA • NEW YORK",
    "MACY'S 100TH PARADE",
    "100TH MACY'S THANKSGIVING PARADE IN NEW YORK AFTER STORM DELAY.",
    balloonIcon,
  );
  cellWide(
    cv, MGN + 478 + 12, 528, 478, 140,
    "AFGHANISTAN • KUNAR",
    "BLAST NEAR SCHOOL",
    "BLAST NEAR SCHOOL IN KUNAR KILLS AT LEAST 10, WOUNDS 110, MOSTLY CHILDREN.",
    blastIcon,
  );
  cv.hline(MGN, W - MGN, 684, INK.black, 2);

  // Three more stories, in three columns.
  const colW = 314;
  const colGap = 13;
  cellNarrow(
    cv, MGN, 700, colW, 164,
    "UKRAINE • DRONES",
    "DRONE WAR GROWS",
    "460+ DRONES AT MOSCOW; RUSSIA SAYS 1,246 DOWNED; 10 CIVILIANS KILLED.",
    droneIcon,
  );
  cellNarrow(
    cv, MGN + colW + colGap, 700, colW, 164,
    "GAZA • AID",
    "2 MSF STAFF KILLED",
    "2 MSF STAFF KILLED OUTSIDE GAZA CLINIC; 17 MSF STAFF DEAD IN GAZA.",
    crossIcon,
  );
  cellNarrow(
    cv, MGN + 2 * (colW + colGap), 700, colW, 164,
    "IRAN • STRAIT",
    "HORMUZ TANKERS HIT",
    "IRAN DOWNS ENEMY DRONE; TWO TANKERS HIT MINES; STRAIT 'STAYS SHUT'.",
    tankerIcon,
  );
  cv.hline(MGN, W - MGN, 880, INK.black, 2);

  // The rest of the day in two lines.
  cv.drawText("ALSO TODAY:", MGN, 896, 2, INK.crimson);
  cv.drawText("ALCARAZ LEADS SPAIN INTO DAVIS CUP FINAL  •  M5.0 QUAKE OFF LOS ANGELES", MGN, 918, 2, INK.black);
  cv.drawText("NO MAJOR DAMAGE REPORTED AFTER THE QUAKE", MGN, 940, 2, INK.black);

  // The day, named again at the foot of the page.
  cv.drawTextCenter(
    "THE WORLD IN ONE DAY  •  SUNDAY 29 NOVEMBER 2026  •  ONE DAY, ONE PICTURE",
    W / 2,
    976,
    2,
    INK.black,
  );

  return pngEncode(cv);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const bytes = buildPage();
writeFileSync(join(outDir, "entry.png"), bytes);
console.log(`entry.png: ${bytes.length} bytes -> ${join(outDir, "entry.png")}`);
