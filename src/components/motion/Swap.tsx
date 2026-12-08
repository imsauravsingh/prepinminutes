"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { enter, exit, morphHeight } from "./engine";
import { useMotion } from "./MotionProvider";
import type { TransitionName, TransitionPreset } from "./presets";
import type { Dir } from "./tokens";

type Leaving = { id: number; node: ReactNode; dir: Dir };

type SwapProps = {
  /** Identity of the content. When it changes the old content leaves and the new content enters. */
  k: string | number;
  /** +1 forward (Next), −1 backward (Back). Exit and enter mirror with it. */
  dir?: Dir;
  preset?: TransitionName | TransitionPreset;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Inline content (numbers, labels, tags). Clips the roll to the text box. */
  inline?: boolean;
  /** Smoothly resize the container to the new content's height. Default true for blocks. */
  animateHeight?: boolean;
  /** Announce new content to screen readers. */
  announce?: boolean;
  /** Called when every outgoing copy has finished leaving. */
  onSettled?: () => void;
};

/**
 * Content replacement transition. Outgoing copies stay in the DOM (hidden from assistive tech)
 * until their exit finishes, so rapid changes simply stack exits; nothing is blocked or skipped.
 */
export function Swap({
  k,
  dir = 1,
  preset = "slideFade",
  children,
  className,
  style,
  inline = false,
  animateHeight = !inline,
  announce = false,
  onSettled,
}: SwapProps) {
  const { preset: pick } = useMotion();
  const p = pick(preset);
  // `shown` is the last content rendered for the current key, so the outgoing copy can keep showing it
  const [st, setSt] = useState({ k, cur: 0, next: 1, leaving: [] as Leaving[], shown: children });

  let view = st;
  if (st.k !== k) {
    view = { k, cur: st.next, next: st.next + 1, leaving: [...st.leaving, { id: st.cur, node: st.shown, dir }], shown: children };
    setSt(view);
  } else if (st.shown !== children) {
    // same key, new content (e.g. a value updated): remember it without starting a transition
    view = { ...st, shown: children };
    setSt(view);
  }

  const box = useRef<HTMLDivElement>(null);
  const curEl = useRef<HTMLDivElement>(null);
  const natural = useRef(0);

  useEffect(() => {
    const el = curEl.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    natural.current = el.offsetHeight;
    const ro = new ResizeObserver(() => (natural.current = el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view.cur]);

  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (animateHeight && box.current && curEl.current) morphHeight(box.current, natural.current, curEl.current.offsetHeight);
  }, [view.cur, animateHeight]);

  const gone = (id: number) =>
    setSt((s) => {
      const leaving = s.leaving.filter((l) => l.id !== id);
      if (!leaving.length) queueMicrotask(() => onSettled?.());
      return { ...s, leaving };
    });

  return (
    <div
      ref={box}
      className={className}
      style={{
        position: "relative",
        display: inline ? "inline-grid" : "grid",
        overflow: "clip",
        verticalAlign: inline ? "bottom" : undefined,
        ...style,
      }}
      aria-live={announce ? "polite" : undefined}
    >
      {/* One keyed list, so the current item keeps its DOM element when it starts leaving
          and its exit continues from wherever its enter had reached. */}
      {[...view.leaving.map((l) => ({ ...l, out: true })), { id: view.cur, node: children, dir, out: false }].map((it) =>
        it.out ? (
          <Item key={it.id} preset={p} dir={it.dir} leaving onGone={() => gone(it.id)} inline={inline}>
            {it.node}
          </Item>
        ) : (
          <Item key={it.id} ref={curEl} preset={p} dir={dir} initial={it.id === 0} inline={inline}>
            {it.node}
          </Item>
        ),
      )}
    </div>
  );
}

function Item({
  ref,
  preset,
  dir,
  leaving = false,
  initial = false,
  inline,
  onGone,
  children,
}: {
  ref?: React.Ref<HTMLDivElement>;
  preset: TransitionPreset;
  dir: Dir;
  leaving?: boolean;
  initial?: boolean;
  inline: boolean;
  onGone?: () => void;
  children: ReactNode;
}) {
  const own = useRef<HTMLDivElement>(null);
  const setRef = (el: HTMLDivElement | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = el;
  };

  useLayoutEffect(() => {
    if (initial || leaving) return;
    const h = enter(own.current, preset, { dir });
    return () => h.cancel();
    // play once, on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!leaving) return;
    const h = exit(own.current, preset, { dir });
    let live = true;
    h.finished.then((ok) => ok && live && onGone?.());
    return () => {
      live = false;
      h.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  return (
    <div
      ref={setRef}
      aria-hidden={leaving || undefined}
      inert={leaving || undefined}
      style={
        leaving
          ? {
              position: "absolute",
              top: 0,
              left: 0,
              right: inline ? undefined : 0,
              pointerEvents: "none",
              whiteSpace: inline ? "nowrap" : undefined,
            }
          : { gridArea: "1 / 1", minWidth: 0, whiteSpace: inline ? "nowrap" : undefined }
      }
    >
      {children}
    </div>
  );
}

/** Odometer-style value change for numbers, tags and short labels. */
export function Roll({
  value,
  dir = 1,
  axis = "y",
  className,
  children,
}: {
  value: string | number;
  dir?: Dir;
  axis?: "x" | "y" | "fade";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Swap k={value} dir={dir} inline className={className} preset={axis === "x" ? "rollX" : axis === "fade" ? "tag" : "rollY"}>
      {children ?? value}
    </Swap>
  );
}
