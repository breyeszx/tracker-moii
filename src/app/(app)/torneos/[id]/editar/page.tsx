import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TournamentForm } from "@/components/tournament-form";
import { Loading, PageHeader } from "@/components/ui";
import { getArchetypes, getDeckSuggestions, getTournament } from "@/lib/data";

export const metadata: Metadata = { title: "Editar torneo" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, archetypes, suggestions] = await Promise.all([
    getTournament(id),
    getArchetypes(),
    getDeckSuggestions(),
  ]);
  if (!data) notFound();
  return (
    <TournamentForm
      archetypes={archetypes}
      suggestions={suggestions}
      tournament={data.tournament}
      matches={data.matches}
      today={data.tournament.played_on}
    />
  );
}

export default function Page({ params }: PageProps<"/torneos/[id]/editar">) {
  return (
    <>
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Editar torneo" />
      </div>
      <Suspense fallback={<Loading />}>
        <Content params={params} />
      </Suspense>
    </>
  );
}
