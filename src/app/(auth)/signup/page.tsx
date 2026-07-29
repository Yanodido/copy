"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup } from "@/app/actions/auth";

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, undefined);

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold text-zinc-900">Créer un compte</h1>
        <p className="mt-1 text-sm text-zinc-600">Gratuit, sans carte de crédit.</p>

        <form action={action} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="businessName" className="text-sm font-medium text-zinc-700">
              Nom de l&apos;entreprise
            </label>
            <input
              id="businessName"
              name="businessName"
              placeholder="Ex: Design Tremblay"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            {state?.errors?.businessName && (
              <p className="mt-1 text-xs text-red-600">{state.errors.businessName[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium text-zinc-700">
              Courriel
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="vous@exemple.com"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            {state?.errors?.email && (
              <p className="mt-1 text-xs text-red-600">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-zinc-700">
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            />
            {state?.errors?.password && (
              <ul className="mt-1 list-disc pl-4 text-xs text-red-600">
                {state.errors.password.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}
          </div>

          {state?.message && <p className="text-sm text-red-600">{state.message}</p>}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {pending ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Déjà un compte ?{" "}
          <Link href="/login" className="font-medium text-zinc-900 underline">
            Connexion
          </Link>
        </p>
      </div>
    </main>
  );
}
