import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReduced } from "@/components/motion/engine";

type Box = { x: number; y: number; width: number; height: number };
type Snapshot = { box: Box; value: string };

// Measure the settled layout before playback. The arriving row is the real
// destination element, so the last frame lands exactly on its resting position.
export function useDeliveryMotion(canvas: RefObject<HTMLDivElement | null>, step: string, speed: number) {
  const history = useRef<{ width: number; entries: Map<string, Snapshot> } | null>(null);
  useLayoutEffect(() => {
    const root = canvas.current;
    if (!root) return;
    const bounds = root.getBoundingClientRect();
    const previous = history.current;
    const entries = new Map<string, Snapshot>();
    const elements = new Map<string, HTMLElement>();
    function measure(key: string, el: HTMLElement) {
      const r = el.getBoundingClientRect();
      entries.set(key, { box: { x: r.x - bounds.x, y: r.y - bounds.y, width: r.width, height: r.height }, value: el.textContent ?? "" });
      elements.set(key, el);
    }
    for (const panel of root.querySelectorAll<HTMLElement>("[data-area]")) {
      const area = panel.dataset.area!;
      measure(area, panel);
      for (const row of panel.querySelectorAll<HTMLElement>("[data-flip]")) measure(area + "/" + row.dataset.flip, row);
    }
    history.current = { width: bounds.width, entries };
    if (!previous || previous.width !== bounds.width || prefersReduced()) return;
    const animations: Animation[] = [];
    const play = (key: string, frames: Keyframe[], duration: number, delay = 0) => {
      animations.push(elements.get(key)!.animate(frames, {
        duration: duration / speed, delay: delay / speed, fill: "backwards", easing: "cubic-bezier(.32,0,.18,1)",
      }));
    };
    const transform = (a: Box, b: Box) =>
      `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width},${a.height / b.height})`;
    let panelTime = 0;
    for (const area of ["source", "result", "app"]) {
      const old = previous.entries.get(area)?.box;
      const box = entries.get(area)!.box;
      if (old && (old.x !== box.x || old.width !== box.width || old.y !== box.y || old.height !== box.height)) {
        panelTime = 320;
        play(area, [{ transform: transform(old, box) }, { transform: "none" }], panelTime);
      }
    }
    let start = panelTime;
    for (const area of ["source", "result", "app"]) {
      let count = 0;
      for (const [key, current] of entries) {
        if (!key.startsWith(area + "/")) continue;
        const old = previous.entries.get(key);
        const id = key.slice(area.length + 1);
        const upstream = entries.get((area === "app" ? "result/" : "source/") + id);
        if (old?.value === current.value) {
          // Animate a sort within its panel independently of panel movement.
          const oldPanel = previous.entries.get(area)!.box;
          const newPanel = entries.get(area)!.box;
          const dy = old.box.y - oldPanel.y - (current.box.y - newPanel.y);
          if (Math.abs(dy) > 2) play(key, [{ transform: `translateY(${dy}px)` }, { transform: "none" }], 420, panelTime);
          continue;
        }
        const delay = start + count++ * 85;
        if (area === "source" || !upstream) {
          play(key, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, backgroundColor: "var(--green)", offset: .45 }, { opacity: 1 }], 550, delay);
        } else {
          play(key, [
            { opacity: 0, transform: transform(upstream.box, current.box) },
            { opacity: 1, transform: transform(upstream.box, current.box), backgroundColor: "var(--green)", offset: .13 },
            { opacity: 1, transform: "none", backgroundColor: "var(--green)", offset: .88 },
            { opacity: 1, transform: "none" },
          ], 710, delay);
        }
      }
      if (count) start += 710 + (count - 1) * 85;
    }
    const cancel = () => animations.forEach(animation => animation.cancel());
    // A viewport change invalidates the measured path.
    const observer = new ResizeObserver(() => {
      if (root.getBoundingClientRect().width !== bounds.width) cancel();
    });
    observer.observe(root);
    return () => { observer.disconnect(); cancel(); };
  }, [canvas, step, speed]);
}
