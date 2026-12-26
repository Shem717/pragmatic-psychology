"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Claim, Source } from "@/lib/content";
import { claimMapLabels, claimRelationships, relationshipLabels } from "@/lib/evidence";
import { claimFacet, evidenceTaxonomy } from "@/lib/evidence-taxonomy";

function position(index: number, count: number) {
  const angle = (index * 2 * Math.PI) / count - Math.PI / 2;
  return { x: 50 + Math.cos(angle) * 37, y: 50 + Math.sin(angle) * 38 };
}
export function Constellation({ claims, visible, active, sources, view, onView, onSelect, compactClaims }: {
  claims: Claim[]; visible: Claim[]; active?: Claim; sources: Source[];
  view: "claims" | "sources"; onView: (view: "claims" | "sources") => void; onSelect: (id: string) => void;
  compactClaims?: ReactNode;
}) {
  const relationships = active ? claimRelationships(active) : [];
  // Dense catalogues use normal-flow cards: no fixed orbit can safely fit an unbounded count.
  const denseClaims = view === "claims" && claims.length > 12;
  return <section id="evidence-constellation" tabIndex={-1} className="research-constellation" aria-labelledby="constellation-title">
    <div className="research-section-top"><div><p className="research-eyebrow">01 / EXPLORE</p><h2 id="constellation-title">The constellation</h2></div><div className="research-segmented" role="group" aria-label="Constellation view"><button aria-pressed={view === "claims"} onClick={() => onView("claims")}>Claims</button><button aria-pressed={view === "sources"} onClick={() => onView("sources")}>Source connections</button></div></div>
    <div className={`research-starfield ${view === "sources" ? "is-source-view" : compactClaims ? "is-compact-claims" : denseClaims ? "is-dense-claims" : ""}`}>
      <svg className="research-orbits" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g className="research-astrolabe">
          <ellipse cx="50" cy="50" rx="45" ry="46" /><ellipse cx="50" cy="50" rx="43" ry="44" />
          {Array.from({ length: 60 }, (_, i) => {
            const angle = i * Math.PI / 30;
            const inset = i % 5 === 0 ? 2.3 : 1;
            return <path key={i} d={`M${50 + Math.cos(angle) * 45} ${50 + Math.sin(angle) * 46}L${50 + Math.cos(angle) * (45 - inset)} ${50 + Math.sin(angle) * (46 - inset)}`} />;
          })}
        </g>
        <ellipse cx="50" cy="50" rx="37" ry="38" /><ellipse cx="50" cy="50" rx="26" ry="27" /><path d="M50 4v92M4 50h92" />
        {view === "sources" && relationships.map((r, index) => { const p = position(index, relationships.length); return <line key={r.sourceId} x1="50" y1="50" x2={p.x} y2={p.y} data-role={r.role} />; })}
      </svg>
      <div className="research-map-core" aria-hidden="true"><span className="research-core-star">✦</span><span>{view === "claims" ? "THE OPEN QUESTION" : "SELECTED CLAIM"}</span><strong>{view === "claims" ? <>What enables<br /> lasting change?</> : active ? claimMapLabels[active.slug] ?? active.shortTitle : "No matching claim"}</strong>{view === "sources" && <small>{relationships.length} source connections</small>}</div>
      {view === "claims" ? compactClaims ?? (denseClaims ? evidenceTaxonomy.domains.map((domain) => {
        const grouped = visible.filter((claim) => claimFacet(claim.id)?.domainLinks.some((link) => link.domainId === domain.id && link.relation === "subject"));
        if (!grouped.length) return null;
        return <section key={domain.id} className="research-claim-group" aria-label={domain.title}>
          <h3>{domain.title}</h3>
          <div>{grouped.map((claim) => {
            const selected = active?.id === claim.id;
            return <button key={claim.id} className="research-claim-star" title={claim.title} aria-pressed={selected} aria-controls="claim-inspector" onClick={() => onSelect(claim.id)}>
              <span className="research-star-dot" aria-hidden="true" /><span>{claimMapLabels[claim.slug] ?? claim.shortTitle}</span>
              {selected && <small aria-hidden="true">Selected</small>}
            </button>;
          })}</div>
        </section>;
      }).concat((() => {
        const groupedIds = new Set(evidenceTaxonomy.domains.flatMap((domain) => visible.filter((claim) => claimFacet(claim.id)?.domainLinks.some((link) => link.domainId === domain.id && link.relation === "subject")).map((claim) => claim.id)));
        const leftover = visible.filter((claim) => !groupedIds.has(claim.id));
        return leftover.length ? [<section key="other-claims" className="research-claim-group" aria-label="Other claims"><h3>Other claims</h3><div>{leftover.map((claim) => {
          const selected = active?.id === claim.id;
          return <button key={claim.id} className="research-claim-star" title={claim.title} aria-pressed={selected} aria-controls="claim-inspector" onClick={() => onSelect(claim.id)}>
            <span className="research-star-dot" aria-hidden="true" /><span>{claimMapLabels[claim.slug] ?? claim.shortTitle}</span>
            {selected && <small aria-hidden="true">Selected</small>}
          </button>;
        })}</div></section>] : [];
      })()) : visible.map((claim) => {
        const p = position(claims.indexOf(claim), claims.length);
        const selected = active?.id === claim.id;
        return <button key={claim.id} className="research-claim-star" style={{ left: p.x + "%", top: p.y + "%" }}
          title={claim.title} aria-pressed={selected} aria-controls="claim-inspector" onClick={() => onSelect(claim.id)}>
          <span className="research-star-dot" aria-hidden="true" /><span>{claimMapLabels[claim.slug] ?? claim.shortTitle}</span>
          {selected && <small aria-hidden="true">Selected</small>}
        </button>;
      })) : relationships.map((r, index) => {
        const source = sources.find((s) => s.id === r.sourceId);
        if (!source) return null;
        const p = position(index, relationships.length);
        return <Link className="research-source-star" key={r.sourceId} href={`/evidence/sources#source-${r.sourceId}`} data-role={r.role} style={{ left: p.x + "%", top: p.y + "%" }} title={`${source.title} · ${relationshipLabels[r.role]}`}><span>{r.sourceId}<span aria-hidden="true"> ↗</span></span><strong>{source.title}</strong><small>{relationshipLabels[r.role]}</small></Link>;
      })}
      {view === "sources" && !relationships.length && <p className="research-map-empty">{active ? "Original integration proposal. No direct source connection is recorded." : "Change the search or filters to inspect a claim."}</p>}
    </div>
    {view === "sources" && relationships.length > 0 && <div className="research-relationship-key" aria-label="Source relationship key">{Array.from(new Set(relationships.map((r) => r.role))).map((role) => <span key={role} data-role={role}>{relationshipLabels[role]}</span>)}</div>}
    <p className="research-map-note">{view === "claims" ? denseClaims ? "A readable constellation for a growing catalogue. Select a claim, then trace its sources." : "Select a claim, then trace its sources." : "Lines connect the selected claim to its recorded sources."} Position, distance and size do not measure evidence strength.</p>
  </section>;
}
