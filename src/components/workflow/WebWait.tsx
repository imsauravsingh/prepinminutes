"use client";

import { Globe, Lock, Router, Server, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Actor, LiveScene, useClock, Wire, type Tone } from "./LiveScene";
import { runWeb, type Cert, type Path, type WebWaitSpec } from "./netRules";
import type { After } from "./PrepWorkflow";
import styles from "./LiveScene.module.css";

const PATHS: Path[] = ["none", "snoop", "change"];
const CERTS: Cert[] = ["valid", "expired", "fake"];
/** The order the bar walks the cases in. The first one is shown when the scene opens. */
const WALK: [Path, Cert][] = [
  ["snoop", "valid"],
  ["change", "valid"],
  ["none", "valid"],
  ["snoop", "expired"],
  ["snoop", "fake"],
];

/** A live login over HTTP or HTTPS, with someone on the path. Opt-in: a lesson part with `scene` instead of `map`. */
export function WebWait({ spec, before, after }: { spec: WebWaitSpec; before?: () => void; after?: After }) {
  const [{ path, cert }, setChoices] = useState<{ path: Path; cert: Cert }>({ path: "snoop", cert: "valid" });
  const run = useMemo(() => runWeb(spec, path, cert), [spec, path, cert]);
  const clock = useClock(run);
  const { t, started, playing } = clock;
  const choose = (next: { path?: Path; cert?: Cert }) => {
    setChoices((c) => ({ ...c, ...next }));
    clock.start();
  };

  const walk = spec.secure ? WALK : WALK.slice(0, 3);
  const at = walk.findIndex(([p, c]) => (cert === "valid" ? p === path && c === "valid" : c === cert));
  const names = walk.map(([p, c]) =>
    c === "valid" ? spec.choices.path[p] : `${spec.choices.cert![c].toLowerCase()} certificate`,
  );
  const badCert = spec.secure && cert !== "valid";
  const outcome = spec.outcomes[run.outcome]!;
  const answered = started && t >= run.answered;
  const seen = started && t >= run.seen;
  const got = started && run.got !== null && t >= run.got;
  const harmed = ["open", "stolen", "changed"].includes(run.outcome) || badCert || run.outcome === "caught";
  const tone: Tone = run.outcome === "safe" || run.outcome === "unread" ? "ok" : "bad";
  const attacked = path !== "none";
  // On the wire, the middle sees the handshake first: the site name, never the password.
  const dataSeen = started && run.got !== null && t >= run.got - 1.1;
  const wire = !seen ? [] : !spec.secure ? spec.request : dataSeen ? spec.locked : [`site name: ${spec.actors[2].split(" ")[0]}`];
  const busy = (row: number) => started && run.spans.some((s) => s.row === row && s.kind === "work" && t >= s.from && t < s.to);
  const [browser, middle, server] = spec.actors;

  return (
    <LiveScene
      run={run}
      clock={clock}
      cases={names}
      at={at}
      onCase={(i) => choose({ path: walk[i][0], cert: walk[i][1] })}
      before={before}
      after={after}
      choices={[
        {
          label: "Who is on the path",
          value: path,
          options: PATHS.map((p) => [p, spec.choices.path[p]]),
          set: (v) => choose({ path: v as Path }),
        },
        ...(spec.choices.cert
          ? [
              {
                label: "Server certificate",
                value: cert,
                options: CERTS.map((c) => [c, spec.choices.cert![c]] as [string, string]),
                set: (v: string) => choose({ cert: v as Cert }),
              },
            ]
          : []),
      ]}
      rows={[browser, middle, server]}
      timer={{ label: "Time so far", value: started ? Math.min(t, run.answered) : 0 }}
      timeTitle="The journey"
      legend={{ wait: "waiting", work: "busy" }}
      facts={[
        {
          name: "Attacker sees",
          value: !attacked ? "No attacker here" : answered ? outcome.attacker : seen ? "Watching…" : "Nothing yet",
          bad: attacked && seen && !spec.secure,
        },
        { name: "You see", value: answered ? outcome.screen : started ? "A spinner" : "A login form", bad: answered && harmed },
        {
          name: `${server.split(" ")[0]} gets`,
          value: answered ? outcome.server : got ? "Your login" : "Nothing yet",
        },
      ]}
      heading={spec.heading}
      caseLine={`On the path: ${spec.choices.path[path]}${
        spec.choices.cert ? ` · certificate ${spec.choices.cert[cert].toLowerCase()}` : ""
      }`}
      idle={spec.idle}
      done={[
        { title: "Why", lines: outcome.why.slice(1) },
        { title: "Try next", lines: [outcome.next] },
      ]}
      about={spec.about[cert === "valid" ? path : cert] ?? spec.about[path]}
      tools={spec.tools}
    >
      <div className={styles.chain}>
        <Actor
          icon={<Globe size={16} aria-hidden />}
          name={browser}
          playing={playing}
          state={
            !started ? "Ready" : !answered ? "Waiting" : badCert ? "Stopped" : run.outcome === "caught" ? "Rejected it" : "Done"
          }
          tone={!started ? "" : !answered ? "wait" : tone}
        >
          <p className={styles.address} data-bad={!spec.secure || (badCert && answered) || undefined}>
            {spec.secure && !(badCert && answered) ? <Lock size={11} aria-hidden /> : <TriangleAlert size={11} aria-hidden />}
            <span>{spec.url}</span>
            {(!spec.secure || (badCert && answered)) && <b>Not secure</b>}
          </p>
          {!started ? (
            <>
              <p className={styles.field}>{spec.user}</p>
              <p className={styles.field} aria-label="Password, hidden">
                ••••••
              </p>
              <button type="button" className={styles.pay} onClick={clock.start}>
                Log in
              </button>
            </>
          ) : !answered ? (
            <div className={styles.screen}>
              <span className={playing ? styles.spin : styles.ring} aria-hidden />
              Please wait…
            </div>
          ) : (
            <div className={styles.screen} data-tone={tone === "ok" ? "ok" : "bad"}>
              {tone === "bad" && <TriangleAlert size={18} aria-hidden />}
              {outcome.screen}
            </div>
          )}
        </Actor>
        <Wire messages={run.messages} a={0} clock={clock} />
        <Actor
          icon={<Router size={16} aria-hidden />}
          name={middle}
          playing={playing}
          state={spec.choices.path[path] === spec.choices.path.none ? "Just passing it on" : spec.choices.path[path]}
          tone={!attacked ? (busy(1) ? "work" : "") : seen && !spec.secure ? "bad" : busy(1) ? "work" : ""}
        >
          <p className={styles.does}>What goes past:</p>
          <pre className={styles.bytes} data-open={(seen && !spec.secure) || undefined}>
            {wire.length ? wire.join("\n") : "nothing yet"}
          </pre>
        </Actor>
        <Wire messages={run.messages} a={1} clock={clock} />
        <Actor
          icon={<Server size={16} aria-hidden />}
          name={server}
          playing={playing}
          state={busy(2) ? "Working" : got || answered ? (run.got === null ? "Not reached" : "Done") : "Idle"}
          tone={busy(2) ? "work" : ""}
        >
          <p className={styles.does}>Reads:</p>
          <pre className={styles.bytes}>{got ? spec.request.join("\n") : "nothing yet"}</pre>
        </Actor>
      </div>
    </LiveScene>
  );
}
