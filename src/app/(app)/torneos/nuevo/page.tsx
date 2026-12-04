import type { Metadata } from "next";
import { Suspense } from "react";
import { TournamentForm } from "@/components/tournament-form";
import { Loading, PageHeader } from "@/components/ui";
import { getArchetypes } from "@/lib/data";

export const metadata: Metadata = { title: "Agregar torneo" };

async function Content() {
  const archetypes = await getArchetypes();
  const today = new Date().toISOString().slice(0, 10);
  return <TournamentForm archetypes={archetypes} today={today} />;
}

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Agregar torneo" subtitle="Registra el mazo que llevaste y cada ronda que jugaste." />
      </div>
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </>
  );
}
