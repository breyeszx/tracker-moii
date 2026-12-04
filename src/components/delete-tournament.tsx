"use client";

import { useState, useTransition } from "react";
import { deleteTournament } from "@/app/(app)/actions";

export function DeleteTournament({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
        Eliminar
      </button>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <span className="text-sm text-muted">{error ?? "¿Eliminar el torneo y sus rondas?"}</span>
      <button type="button" className="btn" onClick={() => setConfirming(false)} disabled={pending}>
        No
      </button>
      <button
        type="button"
        className="btn btn-danger"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await deleteTournament(id);
            if (res?.error) setError(res.error);
          })
        }
      >
        {pending ? "Eliminando…" : "Sí, eliminar"}
      </button>
    </span>
  );
}
