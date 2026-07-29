import Link from "next/link";
import { verifySession } from "@/lib/dal";
import prisma from "@/lib/prisma";
import { invoiceTotal, formatMoney } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export default async function InvoicesPage() {
  const { userId } = await verifySession();

  const invoices = await prisma.invoice.findMany({
    where: { userId },
    include: { items: true, client: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900">Factures</h1>
          <Link
            href="/invoices/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Nouvelle facture
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {invoices.length === 0 ? (
            <p className="p-6 text-sm text-zinc-500">Aucune facture pour l&apos;instant.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Numéro</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Échéance</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-t border-zinc-100">
                    <td className="px-4 py-3">
                      <Link href={`/invoices/${inv.id}`} className="font-medium text-zinc-900 hover:underline">
                        {inv.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{inv.client.name}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {new Intl.DateTimeFormat("fr-CA").format(inv.dueDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-900">
                      {formatMoney(invoiceTotal(inv.items))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
