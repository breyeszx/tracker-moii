import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard-view";
import { EmptyState, Loading, PageHeader } from "@/components/ui";
import { getMyData } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

async function Content() {
  const data = await getMyData();
  if (!data.tournaments.length) {
    return (
      <EmptyState title="Tu dashboard está vacío">
        <p>Registra tu primer torneo y aquí verás tu winrate, tus matchups y el efecto de la moneda.</p>
        <Link href="/torneos/nuevo" className="btn btn-primary mt-4">
          + Agregar torneo
        </Link>
      </EmptyState>
    );
  }
  await connection(); // la fecha actual se calcula en cada petición
  return <DashboardView {...data} today={new Date().toISOString().slice(0, 10)} />;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Cómo te va con cada mazo y contra cada matchup." />
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </>
  );
}
