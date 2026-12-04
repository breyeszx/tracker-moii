import type { Metadata } from "next";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { ProfileForm } from "@/components/profile-form";
import { Loading, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Perfil" };

async function Content() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("profiles")
    .select("display_name, show_in_ranking")
    .eq("id", user.id)
    .maybeSingle();
  return (
    <>
      <ProfileForm displayName={data?.display_name ?? ""} showInRanking={data?.show_in_ranking ?? true} />
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0 text-sm">
          <div>Sesión iniciada</div>
          <div className="truncate text-muted">{user.email}</div>
        </div>
        <form action={signOut}>
          <button className="btn">Cerrar sesión</button>
        </form>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <PageHeader title="Perfil" />
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </div>
  );
}
