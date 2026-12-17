import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { EmotionalLearningComparison } from "../components/evidence/EmotionalLearningComparison";
import { content, getClaim, getSource } from "../lib/content";
import { claimRelationships, sourceChecks, sourceType } from "../lib/evidence";
import { validateEvidenceAssertions } from "../lib/evidence-assertions";
import { claimFacet } from "../lib/evidence-taxonomy";

test("plasticity revision uses two scoped primary studies, without implying human benefit", () => {
  const claim = getClaim("CL-plasticity")!;
  assert.equal(claim.contentVersion, "2.1");
  assert.equal(claim.population, "Animal");
  assert.match(claim.reviewer, /independent human scientific review pending/);
  assert.match(claim.limitations.join(" "), /rat visual cortex.*metaplasticity/);
  assert.match(claim.limitations.join(" "), /five-lab mouse study.*pooled analysis at 24 and 48 hours.*did not show a reliable advantage/);
  assert.match(claimFacet(claim.id)!.dispositionRationale, /do not establish beneficial human learning/);
  assert.deepEqual(claimRelationships(claim).map(({ sourceId, role }) => [sourceId, role]), [
    ["R24", "supports"], ["R132", "qualifies"], ["R133", "qualifies"],
  ]);
  for (const [id, url] of [
    ["R132", "https://doi.org/10.1038/381526a0"],
    ["R133", "https://doi.org/10.1038/s41593-026-02500-z"],
  ]) {
    const source = getSource(id)!;
    assert.equal(source.url, url);
    assert.equal(sourceType(source), "Study");
    assert.equal(sourceChecks(source).find((check) => check.label === "Retraction check")!.state, "unknown");
  }
  assert.deepEqual(validateEvidenceAssertions(content), []);
});

test("method asks about transfer and caution without treating a quieter response as a memory test", () => {
  const html = renderToStaticMarkup(createElement(EmotionalLearningComparison));
  assert.match(html, /<h2 id="emotional-learning-comparison">What changed, and did it last\?<\/h2>/);
  for (const label of ["Original-memory change", "Competing safety learning", "Temporary change in expression"]) {
    assert.ok(html.includes(label));
  }
  assert.match(html, /Did the response\s+change in a new situation, and did that change preserve appropriate\s+caution\?/);
  const methodPage = readFileSync("app/learn/method/page.tsx", "utf8");
  assert.match(methodPage, /<EmotionalLearningComparison \/>/);
  assert.match(methodPage, /unvalidated as a standalone treatment/);
  assert.match(html, /href="\/evidence\/claims\/reconsolidation"/);
  assert.equal(claimRelationships(getClaim("CL-reconsolidation")!).find((edge) => edge.sourceId === "R11")!.role, "conflicts");
  assert.doesNotMatch(html, /docs\.google\.com|private-reference/);
});
