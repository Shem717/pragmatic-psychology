import { PageIntro, EducationalNote } from "@/components/UI";
import { Agency } from "@/features/Agency";

export const metadata = {
  title: "Reality, Perception & Agency",
  description: "Follow one situation from the story you tell about it to a decision you can test. Answers stay in this tab.",
  alternates: { canonical: "/explore/agency" },
};

export default function Page() {
  return (
    <div className="identity-workbench">
      <PageIntro
        scene="workbench"
        eyebrow="III / THE AGENCY LABORATORY"
        title="Reality, Perception"
        accent="& Agency"
        description="Follow one situation from the story you tell about it to a decision you can test. Begin at any step, then return as the evidence changes."
        meta="4 steps · Local to this tab"
      />
      <EducationalNote />
      <Agency />
    </div>
  );
}
