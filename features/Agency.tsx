"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  AGENCY_FIELDS,
  AGENCY_LIMIT_TIPS,
  AGENCY_LIMIT_TYPES,
  AGENCY_SCENARIO_LABELS,
  AGENCY_STEP_NAMES,
  AGENCY_STEP_TITLES,
  AGENCY_VERSION,
  factsInView,
  forecastError,
  parseAgencyInquiry,
  reflectionExport,
  uniqueLineCount,
  type AgencyCheckKey,
  type AgencyData,
  type AgencyFieldKey,
} from "@/lib/agency-inquiry";
import styles from "@/app/explore/agency/agency.module.css";

function download(obj: unknown, name: string) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
  anchor.download = name + ".json";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 3000);
}

export function Agency() {
  const [data, setData] = useState<AgencyData>({});
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [scenario, setScenario] = useState<0 | 1 | 2>(0);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<ReturnType<typeof reflectionExport> | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const facts = factsInView(scenario, data);
  const optionCount = useMemo(
    () => `${uniqueLineCount(data.before)} initial entries → ${uniqueLineCount(data.after)} revised entries. Exact repeats count once. Check feasibility and distinctness yourself.`,
    [data.after, data.before],
  );
  const limitTip = AGENCY_LIMIT_TYPES.map((_, index) => (data[`c${index}` as AgencyCheckKey] ? AGENCY_LIMIT_TIPS[index] : "")).filter(Boolean).join(" ") || "Select any limits that fit. Several can coexist.";
  const error = forecastError(data.prob, data.outcome);
  const resultText = error
    ? `Forecast ${data.prob}% · squared error ${error} (0 is closest). One event cannot establish calibration.`
    : "A resolved outcome and a forecast from 0 to 100 are needed to compare them.";

  function update<K extends keyof AgencyData>(key: K, value: AgencyData[K]) {
    setData((current) => ({ ...current, [key]: value }));
    setPreview(null);
    setMessage("");
  }

  function go(next: number) {
    setStep(next as 0 | 1 | 2 | 3);
    requestAnimationFrame(() => titleRef.current?.focus());
  }

  function field(key: AgencyFieldKey) {
    return (
      <label>
        {AGENCY_FIELDS[key]}
        <textarea maxLength={3000} value={data[key] || ""} onChange={(event) => update(key, event.target.value)} />
      </label>
    );
  }

  function changeScenario(next: number) {
    if (Object.keys(data).length && !confirm("Clear your current answers and change case?")) return;
    setScenario(next as 0 | 1 | 2);
    setStep(0);
    setData({});
    setPreview(null);
    setMessage("");
  }

  async function resume(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = parseAgencyInquiry(JSON.parse(await file.text()), file.size);
      if (!parsed.ok) throw new Error("invalid");
      if (Object.keys(data).length && !confirm("Replace current answers with this file?")) return;
      setData(parsed.value.d);
      setStep(parsed.value.step);
      setScenario(parsed.value.sc);
      setPreview(null);
      setMessage("Inquiry restored.");
    } catch {
      setMessage("Unable to open this file. Choose an unchanged agency inquiry JSON export.");
    }
  }

  const summaryItems = [
    ["Chosen meaning", data.story],
    ["Limit", data.limit],
    ["Action", data.act],
    ["Success criterion", data.criterion],
    ["Stop condition", data.stop],
  ] as const;

  return (
    <div className={styles.lab}>
      <details className={styles.disclosure}>
        <summary>Choose a situation or enter your own</summary>
        <label>
          Practice case
          <select value={AGENCY_SCENARIO_LABELS[scenario]} onChange={(event) => changeScenario(event.target.selectedIndex)}>
            {AGENCY_SCENARIO_LABELS.map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </label>
        <p>Changing cases clears this inquiry. Export first to keep a copy. Leave out identifying details. If safety, coercion or someone’s consent is at issue, stop and prioritize protection and support.</p>
        {scenario === 2 ? field("fact") : null}
      </details>

      <div className={styles.facts}>Facts in view / {facts}</div>

      <div className={styles.rail} role="navigation" aria-label="Agency steps">
        {AGENCY_STEP_NAMES.map((name, index) => (
          <button key={name} type="button" aria-current={index === step ? "step" : undefined} onClick={() => go(index)}>
            <span className={styles.stepLabel}>{index === 3 ? "Field test" : `Step ${index + 1}`}</span>
            <strong>{name}</strong>
          </button>
        ))}
      </div>

      <section className={styles.panel}>
        <span className={styles.kicker}>{step === 3 ? "Return with evidence" : "Guided practice · still open"}</span>
        <h2 ref={titleRef} tabIndex={-1}>{AGENCY_STEP_TITLES[step]}</h2>

        {step === 0 && (
          <>
            <p>Separate an explanation from a meaning you choose. “I can use this to practice adapting” leaves the cause open. Frustration can coexist with that choice.</p>
            {field("cause")}
            <div className={styles.grid}>{field("first")}{field("before")}</div>
            <div className={styles.grid}>{field("story")}{field("after")}</div>
            <p>{optionCount}</p>
            {field("feeling")}
            <p>Which options respect the facts, time, consent and cost? Keep a neutral reading if it fits better.</p>
          </>
        )}

        {step === 1 && (
          <>
            <div className={styles.facts}>Options · {data.after || data.before || "Still open"}</div>
            {field("limit")}
            <fieldset className={styles.checks}>
              <legend>What might account for this limit?</legend>
              {AGENCY_LIMIT_TYPES.map((label, index) => {
                const key = `c${index}` as AgencyCheckKey;
                return (
                  <label key={key}>
                    <input type="checkbox" checked={Boolean(data[key])} onChange={(event) => update(key, event.target.checked)} />
                    {label}
                  </label>
                );
              })}
            </fieldset>
            <p>{limitTip}</p>
            <div className={styles.grid}>{field("basis")}{field("rival")}</div>
            {field("probe")}
            <p>Respect safety and other people’s decisions. A refusal is a boundary. This audit concerns the situation and makes no judgment about you.</p>
          </>
        )}

        {step === 2 && (
          <>
            <div className={styles.facts}>Possible check · {data.probe || "Still open"}</div>
            <div className={styles.grid}>{field("skill")}{field("belief")}</div>
            {field("act")}
            {field("criterion")}
            <label>
              Chance of meeting your criterion (%)
              <input type="number" min={0} max={100} step="any" value={data.prob || ""} onChange={(event) => update("prob", event.target.value)} />
            </label>
            {field("stop")}
            <p>Use a low-risk task. You can pause or decline. If you change your prediction after seeing the outcome, treat it as retrospective.</p>
          </>
        )}

        {step === 3 && (
          <>
            <dl className={styles.summaryCard}>
              {summaryItems.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value || "Still open"}</dd>
                </div>
              ))}
            </dl>
            {field("observed")}
            <label>
              Was your criterion met?
              <select value={data.outcome || ""} onChange={(event) => update("outcome", event.target.value)}>
                <option value="">Unresolved</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="skip">Stopped or declined</option>
              </select>
            </label>
            <p>{resultText}</p>
            {field("revise")}
            <h3>OPUS TAMID reflection</h3>
            <p>OPUS TAMID is a personal reflection export: a private record of what you tried and whether you would choose the work again. It is not a score, diagnosis or study enrollment. Consider demonstrated performance and freely chosen direction separately. A setback says nothing about your worth or faith.</p>
            <div className={styles.grid}>{field("will")}{field("transfer")}</div>
            <button type="button" className={styles.ghost} onClick={() => setPreview(reflectionExport(scenario, data))}>Preview reflection export</button>
            {preview && (
              <div className={styles.preview}>
                <p>Review the fields below. Download for manual use. Nothing is sent automatically. The note “Checked by you, not independently verified” means this file records your own account.</p>
                <div className={styles.facts}>{JSON.stringify(preview, null, 2)}</div>
                <button type="button" className={styles.gold} onClick={() => download(preview, "opus-reflection")}>Download reflection</button>
              </div>
            )}
          </>
        )}

        <div className={styles.bar} style={{ marginTop: 20 }}>
          {step > 0 && <button type="button" className={styles.ghost} onClick={() => go(step - 1)}>Back</button>}
          {step < 3 && <button type="button" className={styles.gold} onClick={() => go(step + 1)}>Continue to {AGENCY_STEP_NAMES[step + 1].toLowerCase()} →</button>}
        </div>
      </section>

      <div className={styles.bar}>
        <button type="button" className={styles.ghost} onClick={() => download({ version: AGENCY_VERSION, sc: scenario, step, d: data }, "agency-inquiry")}>Export inquiry</button>
        <button type="button" className={styles.ghost} onClick={() => fileInput.current?.click()}>Resume from file</button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; void resume(file); }} />
        <button type="button" className={styles.ghost} onClick={() => { if (!confirm("Clear this inquiry from the tab?")) return; setData({}); setScenario(0); setStep(0); setPreview(null); setMessage("Inquiry cleared. Files already downloaded remain on your device."); }}>Clear inquiry</button>
      </div>
      <p className={styles.status} role="status">{message}</p>
      <p>Answers stay in this tab and clear on reload. An exported file contains your writing in plain text. Keep it private. This exercise sends no answers to a server and enrolls you in no study.</p>

      <details className={styles.disclosure}>
        <summary>Research questions, evidence and limits</summary>
        <h3>Narrative and meaning</h3>
        <p>Does choosing a credible meaning improve feasible options and execution under identical conditions? Compare with neutral description. Improved mood alone leaves the behavioral prediction unsupported. This remains an open question, not a completed study.</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/22582737/">Emotion regulation review</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/21852891/">Attention and possible actions</a> · <Link href="/evidence/claims/threat/">Appraisal dossier</Link>
        <h3>Limits and missing information</h3>
        <p>Does classifying limits improve decisions and probability judgments over a generic evidence check? More labels without better decisions would weaken the case. These seven categories are a proposed reasoning aid.</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/24659192/">Forecast training</a> · <Link href="/evidence/claims/calibration-training-boundaries/">Calibration dossier</Link>
        <h3>Conviction and capability</h3>
        <p>Does credible encouragement improve performance through approach, persistence or exploration? Compare with equal practice and neutral instructions. Higher confidence alongside unchanged performance or greater risk counts against the practical benefit.</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/847061/">Self-efficacy theory</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/19493324/">Possible adverse effects</a> · <Link href="/evidence/claims/confidence/">Confidence dossier</Link>
        <p>All three questions remain open. Related studies address individual processes. This guided exercise has no demonstrated treatment effect or validated diagnostic score.</p>
      </details>

      <p className={styles.footerLinks}>
        Continue with the <Link href="/explore/perspectives/">Perspective Chamber</Link> or <Link href="/explore/identity/">Identity-to-Competence Explorer</Link>. Your answers stay here.
      </p>
    </div>
  );
}
