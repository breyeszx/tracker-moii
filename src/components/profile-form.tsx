"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/(app)/actions";

export function ProfileForm({ displayName, showInRanking }: { displayName: string; showInRanking: boolean }) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return (
    <form action={action} className="card space-y-4 p-5">
      <label className="block">
        <span className="label">Nombre visible</span>
        <input className="input" name="display_name" required maxLength={40} defaultValue={displayName} />
      </label>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          name="show_in_ranking"
          defaultChecked={showInRanking}
          className="mt-0.5 size-4 accent-(--color-accent)"
        />
        <span>
          Aparecer en el ranking
          <span className="block text-muted">
            Otros jugadores verán tu nombre, récord y mazo favorito en torneos de Moii. Tus torneos y rivales siempre son privados.
          </span>
        </span>
      </label>
      <div className="flex items-center justify-end gap-3">
        {state.error && <span className="text-sm text-loss">{state.error}</span>}
        {state.ok && <span className="text-sm text-win">Guardado</span>}
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
