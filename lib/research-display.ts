export function splitResearchSummary(id: string, summary: string) {
  const stripped = summary.replace(new RegExp("^" + id + "[: —]*"), "");
  const match = stripped.match(/^\[([^\]]+)\]\.?\s*/);
  if (!match) return { tags: [] as string[], body: stripped };
  return {
    tags: match[1].split("|").map((part) => part.trim()).filter(Boolean),
    body: stripped.slice(match[0].length),
  };
}
