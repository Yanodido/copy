"use client";

import { useActionState } from "react";
import { createClient } from "@/app/actions/clients";

export default function NewClientPage() {
  const [state, action, pending] = useActionState(createClient, undefined);

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-lg rounded-lg border border-zinc-200 bg-white p-8">
        <h1 className="text-xl font-bold text-zinc-900">Nouveau client</h1>

        <form action={action} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="text-sm font-medium text-zinc-700">
              Nom
            </label>
            <input
              id="name"
              name="name"
              placeholder="Ex: Jean Tremblay"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            {state?.errors?.name && (
              <p className="mt-1 text-xs text-red-600">{state.errors.name[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium text-zinc-700">
              Courriel (optionnel)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            {state?.errors?.email && (
              <p className="mt-1 text-xs text-red-600">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="address" className="text-sm font-medium text-zinc-700">
              Adresse (optionnel)
            </label>
            <input
              id="address"
              name="address"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {pending ? "Création..." : "Créer le client"}
          </button>
        </form>
      </div>
    </main>
  );
}
