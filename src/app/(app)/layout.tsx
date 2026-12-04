import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { NavLinks } from "@/components/nav-links";
import { Pokeball } from "@/components/sprites";
import { requireUser } from "@/lib/auth";

async function UserBadge() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  const name = data?.display_name ?? user.email ?? "Perfil";
  return (
    <Link
      href="/perfil"
      title={name}
      className="flex items-center gap-2 rounded-full border border-line p-0.5 transition hover:border-muted/60 sm:pr-3"
    >
      <Avatar name={name} url={data?.avatar_url ?? null} />
      <span className="hidden max-w-32 truncate text-sm sm:block">{name}</span>
    </Link>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-tight">
            <Pokeball size={22} />
            <span className="hidden sm:block">Tracker Moii</span>
          </Link>
          <Suspense>
            <NavLinks />
          </Suspense>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/torneos/nuevo" className="btn btn-primary btn-sm sm:h-9 sm:px-4 sm:text-sm">
              <span aria-hidden>+</span>
              <span className="hidden sm:inline">Agregar torneo</span>
              <span className="sm:hidden">Torneo</span>
            </Link>
            <Suspense fallback={<span className="size-8 rounded-full bg-surface-2" />}>
              <UserBadge />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}
