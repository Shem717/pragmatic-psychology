import { relationalScenarios, revisionRequestId, type RelationalScenario } from "./relational-scenarios";

const caseIds = ["REL-friendship-no-reply", revisionRequestId, "REL-friendship-left-out"];
export type ReadingCase = Pick<RelationalScenario, "id" | "title" | "interpretation" | "facts" | "evidenceUpdates">;
export const readingCases: ReadingCase[] = caseIds.map(id => {
  const scenario = relationalScenarios.find(item => item.id === id);
  if (!scenario) throw new Error("Unknown first-reading case: " + id);
  const { title, interpretation, facts, evidenceUpdates } = scenario;
  return { id, title, interpretation, facts, evidenceUpdates };
});
export type ReadingQuestion = { options: [string, string]; supported: 0 | 1 };
export const branchQuestions: Record<string, ReadingQuestion> = {
  "alternative-plan-offered": { options: ["They want to meet on Tuesday.", "They agreed out of guilt."], supported: 0 },
  "decision-time-passed": { options: ["They chose to ignore me.", "I can plan without knowing why they didn’t reply."], supported: 1 },
  clarified: { options: ["They doubt my writing ability.", "I can narrow the edit to one sentence for now."], supported: 1 },
  "wider-revision": { options: ["We need to agree on the scope of the rewrite.", "They disliked the rest of my draft too."], supported: 0 },
  "specific-context-and-followthrough": { options: ["The shared shift could explain this dinner.", "I can rule out being left out in future."], supported: 0 },
  "another-unanswered-invitation": { options: ["The group agreed to avoid me.", "Uneven effort is becoming more plausible."], supported: 1 },
};
export const transferQuestions: (ReadingQuestion & { title: string; fact: string; explanation: string })[] = [
  { title: "A quiet rehearsal", fact: "I played a new song. Nobody clapped. Then the sound engineer said the room speakers had been off during my set.", options: ["The audience didn’t like the song.", "Silence tells me less about their reaction now."], supported: 1, explanation: "The speakers were off. That gives another reason for the silence. Ask what people could hear before drawing a conclusion about their taste." },
  { title: "The missing shift", fact: "My name was missing from the garden rota. The coordinator added it back. On the next two rotas, my name was missing again.", options: ["There’s a recurring scheduling problem.", "The coordinator wants me to quit."], supported: 0, explanation: "Three omissions support a pattern. They don’t establish intent. It’s reasonable to ask how the rota is made and agree on a way to check it." },
];
export function getStatements(item: ReadingCase, index: number) {
  const statements = [item.interpretation, item.facts[1]];
  return index % 2 ? statements.reverse() : statements;
}
