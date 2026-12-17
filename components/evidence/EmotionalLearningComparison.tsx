import Link from "next/link";

export function EmotionalLearningComparison() {
  return (
    <section aria-labelledby="emotional-learning-comparison">
      <h2 id="emotional-learning-comparison">What changed, and did it last?</h2>
      <p>
        Feeling calmer in the moment is worth noticing. It does not tell
        you, by itself, what changed in memory.
      </p>
      <ul>
        <li>
          <strong>Original-memory change:</strong> The earlier learned
          expectation itself changes.
        </li>
        <li>
          <strong>Competing safety learning:</strong> A new safety expectation
          can guide the response even though the earlier association remains.
        </li>
        <li>
          <strong>Temporary change in expression:</strong> The response can
          be quieter in the moment without evidence of lasting learning.
        </li>
      </ul>
      <p>
        Follow up in another ordinary, safe situation: Did the response
        change in a new situation, and did that change preserve appropriate
        caution? A lasting change is useful evidence about conduct; it does
        not identify the memory mechanism.
      </p>
      <p>
        <Link href="/evidence/claims/reconsolidation">
          Read the evidence and limits on memory updating
        </Link>.
      </p>
    </section>
  );
}
