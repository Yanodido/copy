"use client";

import { updateInvoiceStatus, deleteInvoice } from "@/app/actions/invoices";
import type { InvoiceStatus } from "@/generated/prisma/client";

export default function InvoiceActions({
  invoiceId,
  status,
}: {
  invoiceId: string;
  status: InvoiceStatus;
}) {
  return (
    <div className="flex items-center gap-2">
      {status !== "SENT" && status !== "PAID" && (
        <button
          onClick={() => updateInvoiceStatus(invoiceId, "SENT")}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100"
        >
          Marquer envoyée
        </button>
      )}
      {status !== "PAID" && (
        <button
          onClick={() => updateInvoiceStatus(invoiceId, "PAID")}
          className="rounded-md border border-green-300 px-3 py-1.5 text-sm text-green-700 hover:bg-green-50"
        >
          Marquer payée
        </button>
      )}
      <button
        onClick={() => window.print()}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100"
      >
        Imprimer / PDF
      </button>
      <button
        onClick={() => {
          if (confirm("Supprimer cette facture ?")) deleteInvoice(invoiceId);
        }}
        className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
      >
        Supprimer
      </button>
    </div>
  );
}
