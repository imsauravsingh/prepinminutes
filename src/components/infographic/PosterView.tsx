"use client";

import { useMemo, useState } from "react";
import s from "./Infographic.module.css";
import { POSTER_SIZES, posterSvg, toPng, type PosterSize } from "./poster";
import type { PosterSpec } from "./types";

function save(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Poster preview with size chips and PNG / SVG download. Nothing is uploaded. */
export function PosterView({ spec, file }: { spec: PosterSpec; file: string }) {
  const [size, setSize] = useState<PosterSize>("phone");
  const svg = useMemo(() => posterSvg(spec, size), [spec, size]);
  return (
    <div className={s.take}>
      <div className={`${s.poster} ${s.rv}`} style={{ ["--i" as string]: 3 }} dangerouslySetInnerHTML={{ __html: svg }} />
      <div className={`${s.takeOpts} ${s.rv}`} style={{ ["--i" as string]: 4 }}>
        <div>
          <b>Size</b>
          <div>
            {(Object.keys(POSTER_SIZES) as PosterSize[]).map((k) => (
              <button key={k} className={s.chip} aria-pressed={k === size} onClick={() => setSize(k)}>
                {POSTER_SIZES[k].label}
              </button>
            ))}
          </div>
        </div>
        <button className={`${s.btn} ${s.dark}`} onClick={async () => save(await toPng(svg, size), `${file}-${size}@2x.png`)}>
          Download PNG
        </button>
        <button className={s.btn} onClick={() => save(new Blob([svg], { type: "image/svg+xml" }), `${file}-${size}.svg`)}>
          Download SVG (sharp at any size)
        </button>
        <p className={s.note}>
          Made from the same data as this page, so the image and the lesson never disagree. Nothing is uploaded; the file is made
          in your browser.
        </p>
      </div>
    </div>
  );
}
