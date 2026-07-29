"use client";

import { deleteClient } from "@/app/actions/clients";

export default function DeleteClientButton({ clientId }: { clientId: string }) {
  return (
    <form
      action={() => deleteClient(clientId)}
      onSubmit={(e) => {
        if (!confirm("Supprimer ce client et ses factures associées ?")) {
          e.preventDefault();
        }
      }}
    >
      <button type="submit" className="text-sm text-red-600 hover:underline">
        Supprimer
      </button>
    </form>
  );
}
