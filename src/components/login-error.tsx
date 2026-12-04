"use client";

import { useSearchParams } from "next/navigation";

const MESSAGES: Record<string, string> = {
  auth: "No pudimos iniciar tu sesión. Inténtalo de nuevo.",
  config: "Falta configurar Supabase: agrega las variables de entorno de .env.example.",
};

export function LoginError() {
  const error = useSearchParams().get("error");
  if (!error) return null;
  return (
    <p role="alert" className="rounded-lg border border-loss/40 bg-loss/10 px-4 py-2 text-sm text-loss">
      {MESSAGES[error] ?? MESSAGES.auth}
    </p>
  );
}
