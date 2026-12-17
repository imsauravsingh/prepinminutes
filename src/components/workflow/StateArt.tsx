"use client";

/*
 * StateArt: the picture of StateWait. A shopper, a load balancer, App 1/2/3 and (shared design) Redis. The cart is drawn where it
 * lives: inside one app (stateful), in Redis, or beside the shopper (signed token). Plain SVG; the story is in the caption.
 */
import a from "./ScaleArt.module.css";
import s from "./StateArt.module.css";

type Mode = "stateful" | "stateless";
type Cart = "have" | "none" | "lost" | null;
type Srv = { st: "ok" | "hot" | "down" | "plain"; cart: Cart; load: number; flow: "go" | "heavy" | "idle" | "stop" };

const AX = 214;
const AW = 124;
const ay = (i: number) => 14 + i * 58;

function CartIcon({ x, y, full, ghost, lost }: { x: number; y: number; full?: boolean; ghost?: boolean; lost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} className={`${ghost ? s.cartGhost : ""} ${lost ? s.cartLost : ""}`} aria-hidden>
      <path className={`${s.cart} ${full ? s.cartFull : ""}`} d="M0 2h5l3 13h15l3-10H6" />
      <circle className={s.cartWheel} cx="10" cy="20" r="2.4" />
      <circle className={s.cartWheel} cx="21" cy="20" r="2.4" />
    </g>
  );
}

/** The model of one moment: what each app holds, and where the request goes. */
function model(mode: Mode, where: "redis" | "token", stage: string, next: string, crash: boolean) {
  const idx = next === "app1" ? 0 : 1;
  const srv: Srv[] = [
    { st: "ok", cart: null, load: 0, flow: "idle" },
    { st: "ok", cart: null, load: 0, flow: "idle" },
  ];
  let redisOn = false;
  let userCart = false;
  let note = "";
  if (mode === "stateful") {
    if (stage === "add") {
      srv[0] = { st: "ok", cart: "have", load: 35, flow: "go" };
      note = "The cart is saved inside App 1.";
    } else if (stage === "next") {
      srv[0].cart = "have";
      srv[idx].flow = "go";
      srv[idx].load = 35;
      if (idx === 1) {
        srv[1] = { st: "down", cart: "none", load: 35, flow: "go" };
        note = "App 2 has no cart for you. It was saved in App 1.";
      } else note = "Same server again, so App 1 finds the cart.";
    } else if (stage === "crash") {
      srv[0] = { st: "down", cart: "lost", load: 0, flow: "stop" };
      srv[1] = { st: "ok", cart: "none", load: 35, flow: "go" };
      note = "App 1 crashes. The cart was only in its memory, so it is gone.";
    } else {
      srv.push({ st: "plain", cart: null, load: 0, flow: "idle" });
      srv[0] = { st: "hot", cart: "have", load: 100, flow: "heavy" };
      srv[1] = { st: "ok", cart: null, load: 25, flow: "go" };
      note = "Users stay pinned to the server with their cart. App 3 sits empty.";
    }
    return { srv, redisOn, userCart, note };
  }
  redisOn = where === "redis";
  userCart = where === "token";
  const home = where === "redis" ? "in Redis" : "in the token you carry";
  if (stage === "add") {
    srv[0] = { st: "ok", cart: null, load: 35, flow: "go" };
    note = `The cart is saved ${home}, not in App 1.`;
  } else if (stage === "next") {
    srv[idx] = { st: "ok", cart: null, load: 35, flow: "go" };
    note = where === "redis" ? "App 2 reads the cart from Redis. It is there." : "App 2 reads the cart from your token. It is there.";
  } else if (stage === "crash") {
    srv[0] = { st: "down", cart: null, load: 0, flow: "stop" };
    srv[1] = { st: "ok", cart: null, load: 60, flow: "go" };
    note = "App 1 crashes. It held nothing. App 2 serves you and the cart is there.";
  } else {
    srv[0] = { st: "ok", cart: null, load: 33, flow: "go" };
    srv[1] = { st: "ok", cart: null, load: 33, flow: "go" };
    srv.push({ st: "ok", cart: null, load: 33, flow: "go" });
    note = "App 3 joins and works at once. The load is even.";
  }
  void crash;
  return { srv, redisOn, userCart, note };
}

export function StateArt({
  mode,
  stage,
  next,
  crash,
  where,
}: {
  mode: Mode;
  stage: string;
  next: "app1" | "app2";
  crash: boolean;
  where: "redis" | "token";
}) {
  const { srv, redisOn, userCart, note } = model(mode, where, stage, next, crash);
  return (
    <figure className={a.fig}>
      <svg viewBox="0 0 420 300" role="img" aria-label={`${mode === "stateful" ? "Stateful" : "Stateless"}: ${note}`}>
        <text className={a.cap} x="8" y="18">Shopper</text>
        <g className={a.crowd}>
          <g transform="translate(16 134)">
            <circle cx="10" cy="6" r="5.5" />
            <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
          </g>
        </g>
        {userCart && (
          <g>
            <CartIcon x={14} y={92} full />
            <text className={s.note} x="8" y="84">cart in token</text>
          </g>
        )}
        <path className={a.flow} data-s="go" d="M46 150H92" />

        <g className={a.balancer}>
          <path d="M96 128q0-10 10-10h40q10 0 10 10v44q0 10-10 10h-40q-10 0-10-10z" />
          <path className={a.split} d="M106 150h14m0 0l14-14m-14 14h14m-14 0l14 14" />
        </g>
        <text className={a.tiny} x="92" y="200">Balancer</text>

        {srv.map((v, i) => {
          const y = ay(i);
          const wire = `M156 150C186 150 186 ${y + 23} ${AX} ${y + 23}`;
          return (
            <g key={i}>
              {v.flow === "idle" ? (
                <path className={s.idleFlow} d={wire} />
              ) : (
                <path className={a.flow} data-s={v.flow === "stop" ? "stop" : v.flow === "heavy" ? "hot" : "go"} d={wire} />
              )}
              <g data-s={v.st === "plain" ? "ok" : v.st}>
                <rect className={`${a.slot} ${v.st === "plain" ? s.plain : ""}`} x={AX} y={y} width={AW} height="46" rx="8" />
                <circle className={a.led} cx={AX + 11} cy={y + 23} r="3.5" />
                <text className={a.name} x={AX + 24} y={y + (stage === "grow" ? 20 : 28)}>App {i + 1}</text>
                {stage === "grow" && (
                  <>
                    <rect className={a.load} x={AX + 24} y={y + 28} width="48" height="8" rx="4" />
                    <rect className={a.loadFill} x={AX + 24} y={y + 28} width={(48 * v.load) / 100} height="8" rx="4" />
                  </>
                )}
              </g>
              {v.cart === "have" && <CartIcon x={AX + 88} y={y + 10} full />}
              {v.cart === "none" && (
                <>
                  <CartIcon x={AX + 88} y={y + 10} ghost />
                  <text className={s.q} x={AX + 100} y={y + 20}>?</text>
                </>
              )}
              {v.cart === "lost" && (
                <>
                  <CartIcon x={AX + 88} y={y + 10} lost />
                  <path className={a.cross} d={`M${AX + 86} ${y + 8}l26 24m0 -24l-26 24`} />
                </>
              )}
              {v.st === "plain" && (
                <text className={s.note} x={AX + AW - 8} y={y + 28} textAnchor="end">empty</text>
              )}
              {redisOn && (v.flow === "go" || v.flow === "heavy") && v.st !== "down" && (
                <path
                  className={s.bus}
                  data-on=""
                  d={`M${AX + AW} ${y + 23}H358V240`}
                />
              )}
            </g>
          );
        })}

        {redisOn && (
          <g>
            <path className={s.bus} data-on="" d={`M358 240H${AX + AW}`} />
            <path className={s.redis} d={`M${AX} 210v50a62 12 0 0 0 ${AW} 0v-50`} />
            <ellipse className={s.redisTop} cx={AX + AW / 2} cy="210" rx="62" ry="12" />
            <text className={a.name} x={AX + AW / 2} y="255" textAnchor="middle">Redis</text>
            <CartIcon x={AX + AW / 2 - 14} y={215} full />
            <text className={a.tiny} x={AX + AW / 2} y="294" textAnchor="middle">Each cart lives in Redis, not in an app.</text>
          </g>
        )}
        {mode === "stateless" && where === "token" && (
          <text className={a.tiny} x="276" y="294" textAnchor="middle">Each cart travels with the shopper.</text>
        )}
        {mode === "stateful" && <text className={a.tiny} x="276" y="294" textAnchor="middle">Each cart lives in one app only.</text>}
      </svg>
      <figcaption className={a.legend}>
        <span>{note}</span>
      </figcaption>
    </figure>
  );
}
