import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  AGENCY_FIELDS,
  AGENCY_VERSION,
  MAX_AGENCY_FILE_BYTES,
  parseAgencyInquiry,
  uniqueLineCount,
  forecastError,
} from "../lib/agency-inquiry";

test("agency inquiry import accepts a bounded rpa-1 export and rejects malformed files", () => {
  const valid = {
    version: AGENCY_VERSION,
    sc: 1,
    step: 2,
    d: { story: "A cost question is information.", c0: true, prob: "40", outcome: "yes" },
  };
  const parsed = parseAgencyInquiry(valid, 1200);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.sc, 1);
    assert.equal(parsed.value.step, 2);
    assert.equal(parsed.value.d.story, "A cost question is information.");
    assert.equal(parsed.value.d.c0, true);
  }

  assert.equal(parseAgencyInquiry(valid, MAX_AGENCY_FILE_BYTES + 1).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, version: "rpa-2" }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, sc: 3 }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, step: 4 }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, d: [] }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, d: { unknown: "x" } }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, d: { c0: "yes" } }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, d: { story: "x".repeat(3001) } }, 100).ok, false);
  assert.equal(parseAgencyInquiry({ ...valid, d: { story: 12 } }, 100).ok, false);
});

test("agency metrics keep exact repeats once and require a resolved forecast", () => {
  assert.equal(uniqueLineCount("Ask once\nask once\n\nWait"), 2);
  assert.equal(forecastError("40", "yes"), "0.360");
  assert.equal(forecastError("40", "no"), "0.160");
  assert.equal(forecastError("40", "skip"), null);
  assert.equal(forecastError("", "yes"), null);
  assert.equal(forecastError("140", "yes"), null);
  assert.ok(Object.keys(AGENCY_FIELDS).includes("transfer"));
});

test("the native agency route keeps local-only state, relative links and the requested copy fixes", () => {
  const page = readFileSync("app/explore/agency/page.tsx", "utf8");
  const feature = readFileSync("features/Agency.tsx", "utf8");
  const inquiry = readFileSync("lib/agency-inquiry.ts", "utf8");
  const sitemap = readFileSync("app/sitemap.ts", "utf8");
  const explore = readFileSync("features/observatory/Observatory.tsx", "utf8");
  const shell = readFileSync("components/Shell.tsx", "utf8");
  assert.match(page, /Reality, Perception/);
  assert.match(inquiry, /Reality Constraint Audit/);
  assert.doesNotMatch(feature + inquiry, /Reality Constraint Diagnostic/);
  assert.match(feature, /Perspective Chamber/);
  assert.doesNotMatch(feature, /Perspective Rolodex/);
  assert.doesNotMatch(feature, /https:\/\/pragmatic-psychology\.vercel\.app/);
  assert.match(feature, /href="\/explore\/perspectives\/"/);
  assert.match(feature, /href="\/explore\/identity\/"/);
  assert.doesNotMatch(feature, /localStorage|indexedDB|fetch\(/);
  assert.match(feature, /OPUS TAMID/);
  assert.match(feature, /personal reflection export/);
  assert.match(sitemap, /\/explore\/agency/);
  assert.match(explore, /\/explore\/agency/);
  assert.match(shell, /\/explore\/agency/);
});
