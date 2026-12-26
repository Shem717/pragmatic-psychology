import { splitResearchSummary } from "@/lib/research-display";

export function ResearchSummary({ id, summary }: { id: string; summary: string }) {
  const { tags, body } = splitResearchSummary(id, summary);
  return (
    <>
      {tags.length > 0 && (
        <span className="research-tag-row">
          {tags.map((tag) => (
            <span className="research-tag" key={tag}>{tag}</span>
          ))}
        </span>
      )}
      <span>{body}</span>
    </>
  );
}
