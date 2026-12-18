"use client";

/*
 * BalanceArt: the picture of BalanceWait. Orders come in, a load balancer picks App 1, 2 or 3. An order is a small token
 * (green = light, wide amber = heavy) with its number; "N open" is what least connections counts. Plain SVG.
 */
import a from "./ScaleArt.module.css";
import s from "./StateArt.module.css";
import b from "./BalanceArt.module.css";

type Mode = "rr" | "lc" | "health";
type Job = { n: number; heavy?: boolean; done?: boolean };
type Srv = {
  st: "ok" | "hot" | "down" | "plain";
  jobs: Job[];
  load: number;
  flow: "go" | "hot" | "idle" | "stop";
  sub?: string;
  bad?: boolean;
};

const AX = 176;
const AW = 232;
const ay = (i: number) => 4 + i * 62;
const S = (st: Srv["st"], jobs: Job[], flow: Srv["flow"], load = 0, sub?: string, bad?: boolean): Srv => ({
  st,
  jobs,
  flow,
  load,
  sub,
  bad,
});

function model(mode: Mode, stage: string, heavy: boolean, checks: boolean) {
  if (mode === "health") {
    const up = (load: number, sub?: string) => S("ok", [], "go", load, sub);
    const dead = (sub: string) => S("down", [], "stop", 0, sub, true);
    if (stage === "ok")
      return {
        srv: [up(33), up(33), up(33)],
        rule: checks ? "Checks every 5 s" : "No checks",
        note: "The balancer shares orders over App 1, 2 and 3.",
      };
    if (stage === "crash")
      return {
        srv: [up(33), up(33), dead(checks ? "Crashed" : "Crashed")],
        rule: checks ? "Next check soon" : "No checks",
        note: checks
          ? "App 3 crashed. The next check has not run yet, so a few orders still fail."
          : "App 3 crashed. The balancer cannot tell, so it still sends it 1 order in 3.",
      };
    if (stage === "errors")
      return {
        srv: [up(33), up(33), dead("1 in 3 fail")],
        rule: "No checks",
        note: "Orders keep failing until a person finds the problem.",
      };
    if (stage === "out")
      return {
        srv: [up(60), up(60), S("plain", [], "idle", 0, "Out of the list")],
        rule: "App 3 removed",
        note: "No answer, twice. App 3 is taken out. App 1 and 2 share the orders.",
      };
    return {
      srv: [up(33), up(33), up(33, "Added back")],
      rule: "App 3 added back",
      note: "App 3 passes the check again, so it is added back with no person needed.",
    };
  }
  const rr = mode === "rr";
  const o4: Job = { n: 4, heavy };
  const srv: Srv[] = [S("ok", [], "idle"), S("ok", [], "idle"), S("ok", [], "idle")];
  let rule = rr ? "Turn: App 1" : "Fewest open jobs";
  let note = "";
  if (stage === "start") {
    note = rr
      ? "Orders 1 to 6 are coming. The balancer will take turns."
      : "Orders 1 to 6 are coming. The balancer will count open jobs.";
  } else if (stage === "one") {
    srv[0] = S("hot", [{ n: 1, heavy: true }], "hot", 60);
    srv[1] = S("ok", [{ n: 2, done: true }], "go", 10);
    srv[2] = S("ok", [{ n: 3, done: true }], "go", 10);
    rule = rr ? "Next turn: App 1" : "Fewest open: App 2, 3";
    note = "Order 1 is heavy and stays on App 1. Orders 2 and 3 finish fast.";
  } else if (stage === "four") {
    if (rr) {
      srv[0] = heavy ? S("down", [{ n: 1, heavy: true }, o4], "hot", 100) : S("hot", [{ n: 1, heavy: true }, o4], "go", 75);
      rule = "4 → App 1, its turn";
      note = heavy
        ? "It is App 1's turn, so heavy order 4 joins heavy order 1. The balancer did not look."
        : "It is App 1's turn, so light order 4 joins heavy order 1 and waits a little.";
    } else {
      srv[0] = S("hot", [{ n: 1, heavy: true }], "idle", 60);
      srv[1] = S(heavy ? "hot" : "ok", [o4], "hot", heavy ? 60 : 20);
      rule = "4 → App 2, fewest";
      note = "App 1 still has a job open. App 2 has none, so order 4 goes to App 2.";
    }
  } else {
    if (rr) {
      srv[0] = heavy
        ? S("down", [{ n: 1, heavy: true }, o4], "idle", 100, undefined, true)
        : S("hot", [{ n: 1, heavy: true }, o4], "idle", 75);
      srv[1] = S("ok", [{ n: 5 }], "go", 15);
      srv[2] = S("ok", [{ n: 6 }], "go", 15);
      rule = "5 → App 2, 6 → App 3";
      note = heavy
        ? "App 1 is swamped. App 2 and 3 are nearly idle. Users on App 1 wait."
        : "App 1 is the busiest, but order 4 is light, so it is fine.";
    } else {
      srv[0] = S("hot", [{ n: 1, heavy: true }], "idle", 55);
      srv[1] = S(heavy ? "hot" : "ok", [o4], "idle", heavy ? 55 : 20);
      srv[2] = S("ok", [{ n: 6 }], "go", 15);
      rule = "5, 6 → App 3, fewest";
      note = "Orders 5 and 6 go to App 3, the freest. The work is spread and waits are even.";
    }
  }
  return { srv, rule, note };
}

function Token({ x, y, job }: { x: number; y: number; job: Job }) {
  const w = job.heavy ? 34 : 22;
  return (
    <g className={job.done ? b.done : undefined}>
      <rect className={job.heavy ? b.heavy : b.job} x={x} y={y} width={w} height="16" rx="5" />
      <text className={b.num} x={x + w / 2} y={y + 12} textAnchor="middle">
        {job.n}
      </text>
    </g>
  );
}

export function BalanceArt({ mode, stage, heavy, checks }: { mode: Mode; stage: string; heavy: boolean; checks: boolean }) {
  const { srv, rule, note } = model(mode, stage, heavy, checks);
  const line =
    mode === "rr"
      ? "Each server takes its turn, busy or not."
      : mode === "lc"
        ? "Each order goes to the least busy server."
        : checks
          ? "The balancer asks each server: are you alive?"
          : "Nobody checks who is alive.";
  const name =
    mode === "rr" ? "Round robin" : mode === "lc" ? "Least connections" : checks ? "Health checks on" : "Health checks off";
  return (
    <figure className={a.fig}>
      <svg viewBox="0 0 420 262" role="img" aria-label={`${name}: ${note}`}>
        <text className={a.tiny} x="210" y="15" textAnchor="middle">
          Balancer: {rule}
        </text>
        <g transform="translate(0 26)">
          <text className={a.cap} x="6" y="68">
            Orders
          </text>
          <g className={a.crowd}>
            <g transform="translate(16 81)">
              <circle cx="10" cy="6" r="5.5" />
              <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
            </g>
          </g>
          <path className={a.flow} data-s="go" d="M46 94H78" />
          <g className={a.balancer}>
            <path d="M80 78q0-10 10-10h30q10 0 10 10v32q0 10-10 10h-30q-10 0-10-10z" />
            <path className={a.split} d="M90 94h14m0 0l14-14m-14 14h14m-14 0l14 14" />
          </g>

          {srv.map((v, i) => {
            const y = ay(i);
            const open = v.jobs.filter((j) => !j.done).length;
            const wire = `M140 94C160 94 158 ${y + 28} ${AX} ${y + 28}`;
            return (
              <g key={i}>
                {v.flow === "idle" ? (
                  <path className={s.idleFlow} d={wire} />
                ) : (
                  <path className={a.flow} data-s={v.flow === "stop" ? "stop" : v.flow === "hot" ? "hot" : "go"} d={wire} />
                )}
                {v.flow === "stop" && <path className={b.wireX} d={`M${AX - 22} ${y + 20}l12 16m0 -16l-12 16`} />}
                <g data-s={v.st === "plain" ? "ok" : v.st}>
                  <rect className={`${a.slot} ${v.st === "plain" ? s.plain : ""}`} x={AX} y={y} width={AW} height="56" rx="9" />
                  <circle className={a.led} cx={AX + 12} cy={y + 17} r="3.5" />
                  <text className={a.name} x={AX + 24} y={y + 22}>
                    App {i + 1}
                  </text>
                  {mode === "health" ? (
                    <>
                      {v.st !== "plain" && v.st !== "down" && (
                        <>
                          <rect className={a.load} x={AX + 24} y={y + 33} width="90" height="9" rx="4.5" />
                          <rect className={a.loadFill} x={AX + 24} y={y + 33} width={(90 * v.load) / 100} height="9" rx="4.5" />
                        </>
                      )}
                      {v.sub && (
                        <text className={`${b.sub} ${v.bad ? b.subBad : ""}`} x={AX + AW - 10} y={y + 22} textAnchor="end">
                          {v.sub}
                        </text>
                      )}
                    </>
                  ) : (
                    <>
                      <text className={`${b.count} ${v.bad ? b.countBad : ""}`} x={AX + AW - 10} y={y + 22} textAnchor="end">
                        {open} open
                      </text>
                      {
                        v.jobs.reduce<{ x: number; els: React.ReactNode[] }>(
                          (acc, j) => {
                            acc.els.push(<Token key={j.n} x={acc.x} y={y + 31} job={j} />);
                            acc.x += (j.heavy ? 34 : 22) + 6;
                            return acc;
                          },
                          { x: AX + 14, els: [] },
                        ).els
                      }
                    </>
                  )}
                </g>
              </g>
            );
          })}

          {mode !== "health" && (
            <g>
              <rect className={b.job} x="6" y="194" width="22" height="14" rx="5" />
              <text className={a.tiny} x="34" y="205">
                light order
              </text>
              <rect className={b.heavy} x="124" y="194" width="34" height="14" rx="5" />
              <text className={a.tiny} x="164" y="205">
                heavy order (slow)
              </text>
            </g>
          )}
          <text className={a.tiny} x="210" y="228" textAnchor="middle">
            {line}
          </text>
        </g>
      </svg>
      <figcaption className={a.legend}>
        <span>{note}</span>
      </figcaption>
    </figure>
  );
}
