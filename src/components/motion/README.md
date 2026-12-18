# PrepMotion

The shared animation and interaction engine. **PrepFlow decides what happens; PrepMotion decides how it moves.**

- Built on the browser's Web Animations API (`element.animate`) plus React 19. **No new dependencies.**
- All timing, easing and distances live in **one file** (`tokens.ts`). All animations are **data** (`presets.ts`).
- Components never hardcode a duration or curve. They name a preset.
- Only `transform` and `opacity` are animated. The one exception: a `Swap` container's height, measured once per change.
- There's no click locking: the newest action always wins, and anything still moving continues from where it is.
- Reduced motion is respected everywhere: slides become ≤120 ms fades, and shakes and flashes are skipped.

Try it: `npm run dev`, then open `/motion-lab` (dev only; the route returns 404 in production).

## Files

| File | What it is |
|---|---|
| `tokens.ts` | `EASE`, `DUR`, `DIST`: the motion vocabulary |
| `presets.ts` | `transitions` (enter/exit pairs: `slideFade`, `rollY`, `rollX`, `tag`, `lines`, `fade`, `slide`, `scale`, `scaleFade`, `flip`, `dropdown`, `dialog`, `scrim`, `drawerLeft`, `toast`, `rise`) and `effects` (`shake`, `tug`, `pop`, `flash`, `grow`) |
| `engine.ts` | Plain TS, no React: `play`, `enter`, `exit`, `effect`, `swap`, `stagger`, `sequence`, `parallel`, `stop`, `morphHeight`, `setMotionPolicy` |
| `MotionProvider.tsx` | Optional: force reduced motion, slow everything down, or override presets for a subtree |
| `Swap.tsx` | `<Swap>` replaces content with a direction-aware transition; `<Roll>` is an odometer for numbers, tags and labels |
| `Presence.tsx` | `<Presence>` mounts and unmounts with enter and exit (drawers, dialogs, menus, toasts); `useEscape` |
| `Reveal.tsx` | Staggered entrance on mount or when scrolled into view |
| `Collapse.tsx` | Accordion body (grid-rows 0fr→1fr) plus `chevronStyle` |
| `useFlip.ts` | List reorder / shared-element movement (FLIP) |
| `Progress.tsx` | `<ProgressBar>` that glides using scaleX |
| `useStepNav.ts` | Next/Back state, direction, ←/→ keys, autoplay |
| `lab/` | The `/motion-lab` playground (PrepFlow's look) |
| `test/` | Unit checks (`npm run check:motion`) and browser validation (`npm run validate:motion`) |

## Recipes

### Step-by-step content (Next / Back)

```tsx
import { Swap, Roll, ProgressBar, useStepNav } from "@/components/motion";

const nav = useStepNav({ count: steps.length }); // ← / → work automatically
const step = steps[nav.index];

<Roll value={nav.index + 1} dir={nav.dir} />                       // number rolls up on Next, down on Back
<Roll value={step.tag} dir={nav.dir} axis="fade" />                // tag cross-fades
<ProgressBar value={nav.index + 1} max={steps.length} />
<Swap k={nav.index} dir={nav.dir}>                                  // text slides left on Next, right on Back
  <h2>{step.title}</h2><p>{step.body}</p>
</Swap>
<button onClick={nav.next}>
  <Roll value={next?.title ?? "done"} dir={nav.dir} axis="x">Next: {next?.title}</Roll>
</button>
```

`k` is the identity of the content. Change it and the old content leaves while the new content enters. With the same `k`, new children update in place with no animation.

### Overlays

```tsx
<Presence show={open} preset="drawerLeft"><aside className={s.drawer}>…</aside></Presence>
<Presence show={open} preset="scrim"><div className={s.scrim} onClick={close} /></Presence>
<Presence show={open} preset="dialog"><div role="dialog">…</div></Presence>
<Presence show={menuOpen} preset="dropdown"><ul role="menu">…</ul></Presence>
useEscape(open, close);
```

The child must be one DOM element (or a component that passes `ref` through). It stays mounted until its exit finishes.

### Accordion, lists, feedback

```tsx
<Collapse open={isOpen}>…</Collapse>                       // the chevron uses style={chevronStyle(isOpen)}

const list = useRef<HTMLUListElement>(null);
useFlip(list);                                             // children need data-flip={id}
<ul ref={list}>{rows.map(r => <li key={r.id} data-flip={r.id}>…</li>)}</ul>

<Reveal when="view" gap={50}>{cards}</Reveal>                // staggered entrance

effect(inputRef.current, "shake");                          // wrong answer
effect(badgeRef.current, "pop");                            // new badge
```

### Plain TS, outside React

```ts
import { swap, sequence, stagger, enter } from "@/components/motion";

const h = swap(oldEl, newEl, "slideFade", -1);   // Back
await h.finished;                                 // true when it completed, false if cancelled
h.cancel();

sequence([() => enter(a, "fade"), () => stagger(items, "rise", 40)]);
```

### Adding a new animation

1. Add an entry to `transitions` or `effects` in `presets.ts`, using the values from `tokens.ts`. Use `EASE.in` with a short duration for exits, and `EASE.out` with a longer duration for enters.
2. Add a line to `test/motion.check.mjs` if it has measured or required values.
3. Use it by name, e.g. `<Swap preset="myPreset">`. Never write a duration inside a component.

## Rules the engine guarantees

| Concern | How |
|---|---|
| Fast clicks | No lock. Outgoing copies stack and each one finishes on its own (measured: 4 exits at once, same as the reference). |
| Interruptions | A new animation on a moving element starts from its current computed pose. The outgoing copy is the **same DOM element**, so it never jumps. |
| Cancellation | Every call returns `{ finished, cancel, finish }`. React components cancel on unmount. |
| Memory | Animations are tracked in a `WeakMap` and dropped on finish or cancel. Outgoing copies are removed when their exit ends. |
| Accessibility | Outgoing copies are `aria-hidden` and `inert`. Closed accordions are `inert`. `<Swap announce>` adds `aria-live="polite"`. `ProgressBar` has `role="progressbar"`. Keyboard shortcuts are ignored while typing in a field. |
| Reduced motion | Follows the OS setting, or `<MotionProvider reduced="reduce">`. Only opacity is kept, for at most 120 ms. Effects marked `reduced: "none"` are skipped. |
| Speed | `<MotionProvider speed={4}>` slows everything down 4× for reviewing timing. `0` turns animation off entirely. |

## Tests

```bash
npm run check:motion      # 13 unit checks: presets, direction, timings, interrupt, cancel, reduced motion, speed
npm run validate:motion   # headless Chrome: lab vs live reference, 42 behaviours, PASS / PARTIAL / FAIL
npm run validate:motion -- --offline   # lab only, against the measured reference values
```

The validation needs Google Chrome installed (or `CHROME_PATH`). It uses esbuild, which ships with Next, and Node's built-in WebSocket. No new packages.

## Not wired in yet

`LessonPlayer`, `scene.ts`, `Board` and the rules are frozen. PrepMotion doesn't touch them. Switching the lesson player's step text, counter and Next label to `Swap` and `Roll` is a small change, but it needs approval first.
