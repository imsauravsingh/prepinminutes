/**
 * Turns a PosterSpec into one SVG image (phone 4:5 or slide 16:9). Pure function: same spec, same picture,
 * so the image never disagrees with the lesson. PNG is made in the browser from this SVG (see toPng).
 */
import type { PosterSpec, Tint } from "./types";

export const POSTER_SIZES = {
  phone: { w: 1080, h: 1350, label: "Phone 4:5" },
  wide: { w: 1600, h: 900, label: "Slide 16:9" },
} as const;
export type PosterSize = keyof typeof POSTER_SIZES;

const C = { paper: "#f4ebe0", ink: "#2a2622", muted: "#6f665c", credit: "#9a8f82", hero: "#e8804a" };
const FILL: Record<Tint, string> = {
  amber: "#f6e2b5",
  blue: "#cfe0f5",
  pink: "#f5d3e1",
  green: "#cfe5b8",
  teal: "#c8e6e0",
  purple: "#e1d3f5",
  red: "#f3c9c2",
  hero: "#e8804a",
};
const INK: Record<Tint, string> = {
  amber: "#8a5a12",
  blue: "#2f4f9a",
  pink: "#8e3462",
  green: "#3d6b26",
  teal: "#1f6b5e",
  purple: "#5b3d99",
  red: "#a8402f",
  hero: "#b0582a",
};
const SANS = 'font-family="Inter, -apple-system, Segoe UI, sans-serif"';
const MONO = 'font-family="JetBrains Mono, Menlo, monospace"';

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (x: number, y: number, size: number, weight: number, t: string, fill = C.ink, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${esc(t)}</text>`;
const card = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="18" fill="${C.ink}" opacity=".12"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${fill}" stroke="${C.ink}" stroke-width="2"/>`;

export function posterSvg(p: PosterSpec, size: PosterSize): string {
  const { w: W, h: H } = POSTER_SIZES[size];
  const wide = size === "wide";
  const pad = 64;
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${SANS}>`;
  o += `<rect width="${W}" height="${H}" fill="${C.paper}"/><rect width="14" height="${H}" fill="${C.hero}"/>`;
  o += text(pad, 74, 18, 800, p.eyebrow, C.muted, MONO);
  o += text(pad, 132, wide ? 50 : 54, 800, p.title);
  o += text(pad, 176, 24, 500, p.sub, C.muted);

  // 1. the lists (side by side)
  const y1 = 216;
  const h1 = 300;
  const colW = wide ? 400 : (W - pad * 2 - 24 * (p.lists.length - 1)) / p.lists.length;
  p.lists.forEach((l, i) => {
    const x = pad + i * (colW + 24);
    o += card(x, y1, colW, h1, FILL[l.tint]);
    o += text(x + 26, y1 + 46, 17, 800, l.label, INK[l.tint], MONO) + text(x + 26, y1 + 86, 30, 800, l.title);
    l.items.forEach((it, j) => {
      o += `<circle cx="${x + 34}" cy="${y1 + 138 + j * 50}" r="7" fill="${INK[l.tint]}"/>`;
      o += text(x + 54, y1 + 146 + j * 50, 23, 600, it);
    });
  });
  if (p.test) o += text(pad, y1 + h1 + 50, wide ? 20 : 22, 700, p.test);

  // 2. vague words → numbers (right column on a slide, below on a phone)
  const listsW = p.lists.length * colW + 24 * (p.lists.length - 1);
  const x2 = wide ? pad + listsW + 48 : pad;
  const y2 = wide ? y1 : y1 + h1 + 90;
  const w2 = wide ? W - x2 - pad : W - pad * 2;
  const split = wide ? 210 : 290;
  o += text(x2, y2 + 24, 17, 800, p.numbersTitle, C.muted, MONO);
  p.numbers.forEach((n, j) => {
    const yy = y2 + 46 + j * 70;
    o += text(x2, yy + 38, wide ? 19 : 24, 700, `“${n.from}”`, C.muted, 'font-style="italic"');
    o += `<path d="M${x2 + split - 74} ${yy + 30} h44" stroke="${C.ink}" stroke-width="3"/>`;
    o += `<path d="M${x2 + split - 30} ${yy + 22} l12 8 l-12 8z" fill="${C.ink}"/>`;
    o +=
      card(x2 + split, yy, w2 - split, 56, FILL[n.tint]) + text(x2 + split + 18, yy + 37, wide ? 21 : 24, 800, n.to, C.ink, MONO);
  });

  // 3. the steps, as a timeline
  const y3 = wide ? 624 : y2 + 66 + p.numbers.length * 70;
  const w3 = W - pad * 2;
  o += text(pad, y3, 17, 800, p.stepsTitle, C.muted, MONO);
  const sw = w3 / p.steps.length;
  o += `<path d="M${pad + sw / 2} ${y3 + 54} H${pad + w3 - sw / 2}" stroke="${C.ink}" stroke-width="3"/>`;
  p.steps.forEach((st, j) => {
    const cx = pad + sw * j + sw / 2;
    o += `<circle cx="${cx}" cy="${y3 + 54}" r="30" fill="${FILL[st.tint]}" stroke="${C.ink}" stroke-width="2"/>`;
    o += text(cx, y3 + 61, 17, 800, st.mark, C.ink, `${MONO} text-anchor="middle"`);
    o += text(cx, y3 + 118, wide ? 21 : 19, 700, st.label, C.ink, 'text-anchor="middle"');
  });

  // 4. what to say
  const y4 = y3 + 150;
  o += `<rect x="${pad}" y="${y4}" width="${w3}" height="${wide ? 66 : 112}" rx="16" fill="${C.ink}"/>`;
  if (wide) o += text(pad + 26, y4 + 42, 20, 600, `${p.say[0]} ${p.say[1]}`, "#fff");
  else o += text(pad + 26, y4 + 46, 22, 600, p.say[0], "#fff") + text(pad + 26, y4 + 82, 22, 600, p.say[1], "#fff");

  o += text(W - pad, H - 30, 16, 600, p.credit, C.credit, 'text-anchor="end"');
  return o + "</svg>";
}

/** Draws the SVG on a canvas at 2× and returns a PNG blob. Browser only. */
export function toPng(svg: string, size: PosterSize, scale = 2): Promise<Blob> {
  const { w, h } = POSTER_SIZES[size];
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = w * scale;
      c.height = h * scale;
      const g = c.getContext("2d");
      if (!g) return reject(new Error("no canvas"));
      g.scale(scale, scale);
      g.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png");
    };
    img.onerror = () => reject(new Error("svg failed to load"));
    img.src = url;
  });
}
