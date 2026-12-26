import { PageIntro } from "@/components/UI";
import { Notebook } from "@/features/NotebookView";
export const metadata = {
  title: "My notes",
  robots: { index: false, follow: false },
  alternates: { canonical: "/notebook" },
};
export default function Page() {
  return (
    <div className="notebook-workbench">
      <PageIntro scene="workbench"
        eyebrow="OPTIONAL LOCAL NOTES / NO ACCOUNT REQUIRED"
        title="My notes."
        accent="Keep what you learn."
        description="Optional practice notes, observations and next tests. Saved records stay on this device. Export a copy when you want a backup."
      />
      <Notebook />
    </div>
  );
}
