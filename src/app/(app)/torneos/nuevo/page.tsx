import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { TournamentForm } from "@/components/tournament-form";
import { Loading, PageHeader } from "@/components/ui";
import { getArchetypes, getDeckSuggestions } from "@/lib/data";

export const metadata: Metadata = { title: "Agregar torneo" };

async function Content() {
  const [archetypes, suggestions] = await Promise.all([getArchetypes(), getDeckSuggestions()]);
  await connection(); // la fecha actual se calcula en cada petición
  const today = new Date().toISOString().slice(0, 10);
  return <TournamentForm archetypes={archetypes} suggestions={suggestions} today={today} />;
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
