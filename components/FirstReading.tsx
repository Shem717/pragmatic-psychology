"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, GitFork } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { branchQuestions, getStatements, transferQuestions, type ReadingCase, type ReadingQuestion } from "@/lib/first-reading";
import styles from "./FirstReading.module.css";

type Reading = { index: number; choice: number | null; branch: number; answers: Record<string, number | undefined> };
const fresh: Reading = { index: 0, choice: null, branch: 0, answers: {} };
// Keep answers only for client-side return navigation, not across a reload.
const visits = new Map<string, { reading: Reading; top: number }>();

export function FirstReadingLink() {
  return <Link className="button primary" href="/#first-reading"
    onNavigate={() => document.getElementById("first-reading")?.focus({ preventScroll: true })}>
    Try a one-minute exercise <ArrowDown size={17} aria-hidden="true" />
  </Link>;
}
function Question({ label, question, answer, explain, choose }: {
  label: string; question: ReadingQuestion; answer: number | undefined; explain: string; choose: (index: number) => void;
}) {
  return <>
    <div role="group" aria-label={label}><p><strong>{label}</strong></p>
      {question.options.map((text, index) => <button key={text} aria-pressed={answer === index} onClick={() => choose(index)}>{text}</button>)}
    </div>
    <div role="status">{answer !== undefined && <p className={styles.feedback}>
      <strong>{answer === question.supported ? "That fits the evidence." : "That goes beyond what we know."}</strong>{" "}{explain}
    </p>}</div>
  </>;
}
export default function FirstReading({ cases }: { cases: ReadingCase[] }) {
  const [saved] = useState(() => typeof window === "undefined" ? undefined : visits.get(history.state?.readingKey));
  const [reading, setReading] = useState<Reading>(saved?.reading ?? fresh);
  const practice = useRef<HTMLAnchorElement>(null);
  const { index, choice, branch, answers } = reading;
  const item = cases[index];
  const statements = getStatements(item, index);
  const outcome = item.evidenceUpdates[branch];
  const answer = (key: string, value: number) => setReading({ ...reading, answers: { ...answers, [key]: value } });

  useEffect(() => {
    if (!saved && location.hash !== "#first-reading") return;
    const frame = requestAnimationFrame(() => {
      if (!saved) {
        const section = document.getElementById("first-reading");
        section?.focus({ preventScroll: true });
        section?.scrollIntoView({ block: "start", behavior: "instant" });
        return;
      }
      const link = practice.current;
      if (!link) return;
      window.scrollTo({ top: saved.top, behavior: "instant" });
      link.focus({ preventScroll: true });
      const bounds = link.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) link.scrollIntoView({ block: "center" });
    });
    let afterShow = 0;
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted || saved) return;
      afterShow = requestAnimationFrame(() => {
        const section = document.getElementById("first-reading");
        if (section && document.activeElement === section && location.hash === "#first-reading")
          section.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    window.addEventListener("pageshow", onShow, { once: true });
    return () => {
      window.removeEventListener("pageshow", onShow);
      cancelAnimationFrame(frame); cancelAnimationFrame(afterShow);
    };
  }, [saved]);

  function saveForReturn() {
    const key = history.state?.readingKey ?? crypto.randomUUID();
    visits.set(key, { reading, top: window.scrollY });
    history.replaceState({ ...history.state, readingKey: key }, "");
  }
  return <section className={styles.study} id="first-reading" tabIndex={-1} aria-labelledby="reading-title">
    <div className={styles.context}>
      <span className="eyebrow">A one-minute exercise</span>
      <h2 id="reading-title">What do you <em>actually know?</em></h2>
      <label htmlFor="reading-case">Choose a situation</label>
      <select id="reading-case" value={index} onChange={event => setReading({ ...fresh, index: Number(event.target.value) })}>
        {cases.map((item, i) => <option key={item.id} value={i}>{item.title}</option>)}
      </select>
      <p>Fictional examples for practice. Your answers clear on reload. No writing required.</p>
    </div>
    <div className={styles.desk}>
      <span className="eyebrow">The situation</span><p className={styles.event}>{item.facts[0]}</p>
      <div role="group" aria-label="Which statement describes an observation?"><p>Which statement describes an observation?</p>
        {statements.map((text, i) => <button key={text} aria-pressed={choice === i} onClick={() => setReading({ ...reading, choice: i })}><span>{i ? "B" : "A"}</span>{text}</button>)}
      </div>
      <div role="status">{choice !== null && <p className={styles.feedback}>{statements[choice] === item.interpretation
        ? "That’s a possible reading. What happened leaves room for other explanations."
        : "That’s observable. The other statement adds an interpretation."}</p>}</div>
      {choice !== null && <>
        <h3 className={styles.branch}><GitFork size={19} aria-hidden="true" /> Two ways this could unfold</h3>
        <div className={styles.paths} role="group" aria-label="Choose a possible outcome">
          {item.evidenceUpdates.map((outcome, i) => <button key={outcome.id} aria-pressed={branch === i} onClick={() => setReading({ ...reading, branch: i })}>Possibility {i ? "B" : "A"}</button>)}
        </div>
        <p aria-live="polite">{outcome.fact}</p>
        <Question key={outcome.id} label="What changes with this new fact?" question={branchQuestions[outcome.id]} answer={answers[outcome.id]} explain={outcome.interpretation} choose={i => answer(outcome.id, i)} />
        <Link ref={practice} className={styles.practice} onNavigate={saveForReturn} href={`/explore/perspectives/?case=${item.id}#chamber-stage-title`}>Practice this situation <ArrowRight size={17} aria-hidden="true" /></Link>
      </>}
      <h3 className={styles.branch}>Try it in a different situation</h3>
      {transferQuestions.map(example => <details key={example.title}><summary>{example.title}</summary><p>{example.fact}</p>
        <Question label="Which reading fits the facts?" question={example} answer={answers[example.title]} explain={example.explanation} choose={i => answer(example.title, i)} />
      </details>)}
    </div>
  </section>;
}
