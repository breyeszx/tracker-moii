import Link from "next/link";
import { Suspense } from "react";
import { signInWithGoogle } from "@/app/auth/actions";
import { LegalLinks } from "@/components/legal-links";
import { LoginError } from "@/components/login-error";
import { PokeSprite, Pokeball } from "@/components/sprites";

const HERO = [
  "dragapult",
  "gardevoir",
  "charizard",
  "raging-bolt",
  "gholdengo",
  "absol-mega",
  "pikachu",
  "mewtwo",
];

const FEATURES = [
  {
    title: "Registra cada torneo",
    text: "Mazo, rondas, Bo1 o Bo3, quién ganó la moneda, quién partió y contra qué jugaste.",
  },
  {
    title: "Entiende tus matchups",
    text: "Winrate por mazo rival, yendo primero o segundo, y cuánto pesa la moneda en tus resultados.",
  },
  {
    title: "Compárate con el resto",
    text: "Ranking de jugadores y el meta que está enfrentando la comunidad.",
  },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.200 6.900-10.300 6.900-17.700z"
      />
      <path
        fill="#FBBC05"
        d="M10.500 28.600A14.500 14.500 0 0 1 9.700 24c0-1.600.300-3.200.800-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.900 7.500 2.600 10.800l7.900-6.200z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-5 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-14 px-6 py-16">
        <section className="flex flex-col items-center gap-6 text-center">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-muted">
            <Pokeball size={20} /> Tracker Moii
          </div>
          <div className="flex flex-wrap justify-center gap-1" aria-hidden>
            {HERO.map((slug) => (
              <PokeSprite key={slug} slug={slug} size={64} />
            ))}
          </div>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Tu historial de torneos de{" "}
            <span className="text-accent">Pokémon TCG</span>, en un solo lugar
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted">
            Sube tus partidas, descubre qué matchups te cuestan y mira cómo vas
            frente a otros jugadores.
          </p>
          <form action={signInWithGoogle}>
            <button className="btn h-12 border-transparent bg-white px-6 text-base font-semibold text-neutral-900 hover:brightness-95">
              <GoogleIcon /> Entrar con Google
            </button>
          </form>
          <p className="max-w-sm text-xs text-muted">
            Al entrar aceptas las{" "}
            <Link href="/terminos" className="underline hover:text-ink">
              Condiciones del servicio
            </Link>{" "}
            y la{" "}
            <Link href="/privacidad" className="underline hover:text-ink">
              Política de privacidad
            </Link>
            .
          </p>
          <Suspense>
            <LoginError />
          </Suspense>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-2 text-sm text-muted">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
      <LegalLinks />
    </>
  );
}
