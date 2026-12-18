"use client";

import { Check, Database, Globe, KeyRound, Mail, Server, ShieldCheck, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { Actor, LiveScene, useClock, Wire } from "./LiveScene";
import { runTls, TLS_STEPS, type TlsWaitSpec, type Use } from "./netRules";
import type { After } from "./PrepWorkflow";
import styles from "./LiveScene.module.css";

const USES: Use[] = ["web", "db", "mail", "mtls"];
const ICONS = {
  web: [Globe, Server],
  db: [Server, Database],
  mail: [Smartphone, Mail],
  mtls: [Server, ShieldCheck],
};

/** The TLS 1.3 handshake, step by step, on four kinds of connection. Opt-in: a lesson part with `scene`. */
export function TlsWait({ spec, before, after }: { spec: TlsWaitSpec; before?: () => void; after?: After }) {
  const [use, setUse] = useState<Use>(USES[0]);
  const run = useMemo(() => runTls(spec, use), [spec, use]);
  const clock = useClock(run);
  const { t, started, playing } = clock;
  const choose = (next: Use) => {
    setUse(next);
    clock.start();
  };

  const u = spec.uses[use];
  const past = (from: number | null) => started && from !== null && t >= from - 0.001;
  const answered = past(run.answered);
  const trusted = past(run.trusted);
  const keys = past(run.steps.keys);
  const proved = past(run.clientProved);
  const now = started ? TLS_STEPS.findLast((s) => t >= run.steps[s] - 0.001) : undefined;
  const at = (row: number) => (started ? run.spans.find((s) => s.row === row && t >= s.from && t < s.to) : undefined);
  const [ClientIcon, ServerIcon] = ICONS[use];

  return (
    <LiveScene
      run={run}
      clock={clock}
      cases={USES.map((x) => spec.uses[x].name)}
      at={USES.indexOf(use)}
      onCase={(i) => choose(USES[i])}
      before={before}
      after={after}
      choices={[
        {
          label: spec.choice,
          value: use,
          options: USES.map((x) => [x, spec.uses[x].name]),
          set: (v) => choose(v as Use),
        },
      ]}
      rows={[u.client.name, u.server.name]}
      timer={{ label: "Time so far", value: started ? Math.min(t, run.answered) : 0 }}
      timeTitle="The connection"
      legend={{ wait: "waiting", work: "busy" }}
      facts={[
        {
          name: "A listener sees",
          value: !started
            ? "Nothing yet"
            : past(run.steps.data)
              ? spec.listener.data
              : past(run.helloAt)
                ? spec.listener.hello
                : spec.listener.plain,
        },
        {
          name: "Who is proven",
          value: proved ? "Both sides" : trusted ? (use === "mtls" ? "Server, so far" : "The server only") : "Nobody yet",
        },
        { name: "You get", value: answered ? u.data.back : started ? "Waiting" : "Not sent" },
      ]}
      heading={spec.heading}
      caseLine={`${u.name} · ${u.port}`}
      idle={spec.idle}
      done={u.done.map((d, i) => ({ title: i ? d.title : "Why", lines: i ? d.lines : d.lines.slice(1) }))}
      about={u.about}
      tools={spec.tools}
    >
      <ol className={styles.steps} aria-label="Handshake steps">
        {TLS_STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              aria-current={now === s ? "step" : undefined}
              data-done={(past(run.steps[s]) && now !== s) || undefined}
              onClick={() => clock.seek(run.steps[s])}
            >
              <small>{past(run.steps[s]) && now !== s ? <Check size={12} aria-hidden /> : i + 1}</small>
              {spec.steps[s]}
            </button>
          </li>
        ))}
      </ol>
      <div className={`${styles.chain} ${styles.pair}`}>
        <Actor
          icon={<ClientIcon size={16} aria-hidden />}
          name={u.client.name}
          playing={playing}
          state={
            !started ? "Ready" : answered ? "Got the answer" : at(0)?.kind === "wait" ? "Waiting" : at(0) ? "Checking" : "Sending"
          }
          tone={!started ? "" : answered ? "ok" : at(0)?.kind === "wait" ? "wait" : "work"}
        >
          <p className={styles.does}>{u.client.does}</p>
          {!started ? (
            <button type="button" className={styles.pay} onClick={clock.start}>
              Connect
            </button>
          ) : (
            <p className={styles.money}>
              Secret key: <b>{keys ? "worked out" : "not yet"}</b>
              <br />
              Server certificate: <b>{trusted ? "passed" : keys ? "checking" : "not yet"}</b>
            </p>
          )}
        </Actor>
        <Wire messages={run.messages} a={0} clock={clock} />
        <Actor
          icon={<ServerIcon size={16} aria-hidden />}
          name={u.server.name}
          playing={playing}
          state={at(1) ? "Working" : answered ? "Answered" : "Listening"}
          tone={at(1) ? "work" : answered ? "ok" : ""}
        >
          <p className={styles.does}>{u.server.does}</p>
          <div className={styles.cert}>
            <KeyRound size={14} aria-hidden />
            <p>
              <b>{u.cert.name}</b>
              <small>signed by {u.cert.signer}</small>
            </p>
          </div>
          {use === "mtls" && (
            <p className={styles.money}>
              Client certificate: <b>{proved ? "passed" : "asked for"}</b>
            </p>
          )}
          <p className={styles.money}>
            Secret key: <b>{keys ? "worked out" : "not yet"}</b>
          </p>
        </Actor>
      </div>
    </LiveScene>
  );
}
