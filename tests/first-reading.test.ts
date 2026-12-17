import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { branchQuestions, getStatements, readingCases, transferQuestions } from "../lib/first-reading";
import { relationalScenarios } from "../lib/relational-scenarios";

test("the three restored cases use the original facts in their original order, alternating the observation's position", () => {
  assert.deepEqual(readingCases.map(item => item.title), ["A friend has not replied", "A colleague asks for a revision", "Friends made plans without me"]);
  readingCases.forEach((item, index) => {
    const original = relationalScenarios.find(s => s.id === item.id)!;
    assert.deepEqual(item.facts, original.facts);
    assert.equal(getStatements(item,index)[[1,0,1][index]], original.facts[1]);
    assert.equal(getStatements(item,index)[[0,1,0][index]], original.interpretation);
    assert.deepEqual(item.evidenceUpdates, original.evidenceUpdates);
  });
});

test("each outcome has two distinct choices, with its supported answer keyed to the new fact", () => {
  const outcomes = readingCases.flatMap(item => item.evidenceUpdates);
  assert.deepEqual(new Set(outcomes.map(item => item.id)), new Set(Object.keys(branchQuestions)));
  assert.deepEqual(outcomes.map(({id}) => {
    const { options, supported } = branchQuestions[id];
    assert.equal(new Set(options).size, 2);
    return options[supported];
  }), [
    "They want to meet on Tuesday.", "I can plan without knowing why they didn’t reply.",
    "I can narrow the edit to one sentence for now.", "We need to agree on the scope of the rewrite.",
    "The shared shift could explain this dinner.", "Uneven effort is becoming more plausible.",
  ]);
  assert.deepEqual(transferQuestions.map(q => [q.title, q.options[q.supported]]), [
    ["A quiet rehearsal", "Silence tells me less about their reaction now."],
    ["The missing shift", "There’s a recurring scheduling problem."],
  ]);
});

test("the Home, Start and Telescope entry points and the selected-case practice destination are retained", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  assert.ok(page.indexOf("<FirstReadingLink />") < page.indexOf("Enter the observatory"));
  assert.ok(page.indexOf("<FirstReading cases={readingCases}") < page.indexOf('id="method"'));
  for (const file of ["features/observatory/TelescopeWorkshop.tsx", "app/start/page.tsx"])
    assert.match(readFileSync(file,"utf8"), /href="\/#first-reading">Try a one-minute exercise/);
  const component = readFileSync("components/FirstReading.tsx","utf8");
  assert.match(component, /id="first-reading" tabIndex=\{-1\}/);
  assert.ok(component.includes("/explore/perspectives/?case=${item.id}#chamber-stage-title"));
  assert.doesNotMatch(component, /localStorage|sessionStorage|indexedDB/);
});
