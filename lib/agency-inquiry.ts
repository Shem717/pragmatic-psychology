export const AGENCY_VERSION = "rpa-1";
export const MAX_AGENCY_FILE_BYTES = 500000;
export const MAX_AGENCY_FIELD_LENGTH = 3000;

export const AGENCY_CASES = [
  "Your car is parked safely at home. It will not start. A meeting begins in 45 minutes. You have a phone. The cause, repair cost and alternative transport are unknown.",
  "A reviewer asked for implementation costs. The deadline is tomorrow. You have one estimate. The reviewer’s final decision is unknown.",
  "Describe the facts above.",
] as const;

export const AGENCY_SCENARIO_LABELS = [
  "A car that won’t start",
  "A proposal returned for revision",
  "My own low-risk situation",
] as const;

export const AGENCY_STEP_NAMES = ["Meaning", "Constraints", "Capability", "Review"] as const;

export const AGENCY_STEP_TITLES = [
  "Narrative Sovereignty Laboratory",
  "Reality Constraint Audit",
  "Conviction and Capability Laboratory",
  "Compare the prediction with the result",
] as const;

export const AGENCY_LIMIT_TYPES = [
  "Ontological · incompatible with a physical or logical condition",
  "Technological · current tools cannot do it",
  "Epistemic · missing or uncertain information",
  "Competential · skill or practice gap",
  "Psychological · expectation or inhibition may interfere",
  "Resource · time, access, help or funds",
  "Volitional · I choose against the cost or goal",
  "Uncertain · more evidence needed",
] as const;

export const AGENCY_LIMIT_TIPS = [
  "State the governing rule and its scope.",
  "Check a tool specification or alternative.",
  "Find one decisive observation.",
  "Try a small independent attempt with feedback.",
  "Compare two safe conditions without assuming fear is the cause.",
  "Check what access or support would change.",
  "Respect your choice. Revisit the goal only if you wish.",
  "Keep competing explanations open.",
] as const;

export const AGENCY_FIELDS = {
  fact: "What happened independently of your interpretation?",
  cause: "What could explain it? What remains unknown?",
  first: "Your first interpretation",
  before: "Options you initially saw · one per line",
  story: "What meaning could you choose while keeping every fact intact?",
  feeling: "What changed in your feelings or attention, if anything?",
  after: "Options you now see · one per line",
  limit: "What seems impossible or unavailable?",
  basis: "What supports that limit? Was it tested, inferred or inherited?",
  rival: "What rival explanation fits? What evidence would distinguish them?",
  probe: "Smallest safe check, including any help required",
  belief: "What can you credibly tell yourself before trying?",
  skill: "What have you demonstrated under similar conditions?",
  act: "One observable action within your authority",
  criterion: "What exactly will count as success, and by when?",
  stop: "When will you stop, revise or ask for help?",
  observed: "What happened? Include costs, help and contrary evidence.",
  revise: "What should change in your explanation or next test?",
  will: "Would you freely choose to repeat this work? Why?",
  transfer: "What independent attempt in a different context could test this again?",
} as const;

export type AgencyFieldKey = keyof typeof AGENCY_FIELDS;
export type AgencyCheckKey = `c${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;
export type AgencyData = Partial<Record<AgencyFieldKey | "prob" | "outcome", string> & Record<AgencyCheckKey, boolean>>;

export type AgencyInquiry = {
  version: typeof AGENCY_VERSION;
  sc: 0 | 1 | 2;
  step: 0 | 1 | 2 | 3;
  d: AgencyData;
};

const TEXT_KEYS = new Set<string>([...Object.keys(AGENCY_FIELDS), "prob", "outcome"]);

export function uniqueLineCount(value: string | undefined) {
  return new Set((value || "").split("\n").map((line) => line.trim().toLowerCase()).filter(Boolean)).size;
}

export function forecastError(prob: string | undefined, outcome: string | undefined) {
  if (prob == null || prob === "" || !["yes", "no"].includes(outcome || "")) return null;
  const value = Number(prob);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return ((value / 100 - Number(outcome === "yes")) ** 2).toFixed(3);
}

export function factsInView(sc: number, data: AgencyData) {
  return sc === 2 && data.fact ? data.fact : AGENCY_CASES[sc] ?? AGENCY_CASES[0];
}

export function parseAgencyInquiry(raw: unknown, size: number): { ok: true; value: AgencyInquiry } | { ok: false } {
  if (size > MAX_AGENCY_FILE_BYTES) return { ok: false };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false };
  const value = raw as { version?: unknown; sc?: unknown; step?: unknown; d?: unknown };
  if (value.version !== AGENCY_VERSION) return { ok: false };
  if (value.sc !== 0 && value.sc !== 1 && value.sc !== 2) return { ok: false };
  if (value.step !== 0 && value.step !== 1 && value.step !== 2 && value.step !== 3) return { ok: false };
  if (!value.d || typeof value.d !== "object" || Array.isArray(value.d)) return { ok: false };
  const data: AgencyData = {};
  for (const [key, field] of Object.entries(value.d as Record<string, unknown>)) {
    if (/^c[0-7]$/.test(key)) {
      if (typeof field !== "boolean") return { ok: false };
      data[key as AgencyCheckKey] = field;
      continue;
    }
    if (!TEXT_KEYS.has(key) || typeof field !== "string" || field.length > MAX_AGENCY_FIELD_LENGTH) return { ok: false };
    data[key as AgencyFieldKey | "prob" | "outcome"] = field;
  }
  return { ok: true, value: { version: AGENCY_VERSION, sc: value.sc, step: value.step, d: data } };
}

export function reflectionExport(sc: number, data: AgencyData) {
  return {
    version: "opus-rpa-1",
    context: sc === 2 ? "personal" : "fictional practice",
    verification: "Checked by you, not independently verified",
    ...Object.fromEntries(
      (["act", "criterion", "prob", "stop", "outcome", "observed", "rival", "revise", "will", "transfer"] as const).map((key) => [key, data[key] || null]),
    ),
  };
}
